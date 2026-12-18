import { NextRequest, NextResponse } from "next/server";
import { apiEndpoints } from "@/config/apiConfig";
import { ACCESS_COOKIE, API_UPSTREAM, clearAuthCookies, isCrossSite } from "@/lib/serverAuth";

export async function POST(req: NextRequest) {
  if (isCrossSite(req)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  const access = req.cookies.get(ACCESS_COOKIE)?.value;
  if (access) {
    // Revoke server-side; local cookies are cleared regardless.
    await fetch(`${API_UPSTREAM}${apiEndpoints.auth.logout}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${access}` },
      cache: "no-store",
    }).catch(() => undefined);
  }
  const res = NextResponse.json({ status: "success" });
  clearAuthCookies(res);
  return res;
}
