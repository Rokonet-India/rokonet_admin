import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  API_UPSTREAM,
  clearAuthCookies,
  isCrossSite,
  refreshWithCookie,
  setAuthCookies,
} from "@/lib/serverAuth";

const PASS_RESPONSE_HEADERS = ["content-type", "content-disposition", "cache-control"];

async function handle(req: NextRequest) {
  if (isCrossSite(req)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  const { pathname, search } = new URL(req.url);
  const target = `${API_UPSTREAM}${pathname.replace(/^\/api\/proxy/, "")}${search}`;
  const body = ["GET", "HEAD"].includes(req.method) ? undefined : await req.arrayBuffer();

  const send = (token: string) => {
    const headers = new Headers();
    const contentType = req.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    headers.set("accept", req.headers.get("accept") || "application/json");
    headers.set("authorization", `Bearer ${token}`);
    return fetch(target, { method: req.method, headers, body, cache: "no-store" });
  };

  let access = req.cookies.get(ACCESS_COOKIE)?.value;
  let renewed: { access: string; refresh?: string } | null = null;
  if (!access) {
    renewed = await refreshWithCookie(req);
    access = renewed?.access;
  }

  if (!access) {
    const res = NextResponse.json({ message: "Session expired. Please sign in again." }, { status: 401 });
    clearAuthCookies(res);
    return res;
  }

  let upstream = await send(access);
  if (upstream.status === 401 && !renewed) {
    renewed = await refreshWithCookie(req);
    if (renewed) upstream = await send(renewed.access);
  }

  const headers = new Headers();
  for (const h of PASS_RESPONSE_HEADERS) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  const res = new NextResponse(upstream.body, { status: upstream.status, headers });
  if (renewed) setAuthCookies(res, renewed.access, renewed.refresh);
  else if (upstream.status === 401) clearAuthCookies(res);
  return res;
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
