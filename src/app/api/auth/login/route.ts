import { NextRequest, NextResponse } from "next/server";
import { apiEndpoints } from "@/config/apiConfig";
import { API_UPSTREAM, isCrossSite, setAuthCookies } from "@/lib/serverAuth";

const ADMIN_ROLES = new Set(["admin", "superadmin"]);

export async function POST(req: NextRequest) {
  if (isCrossSite(req)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const idToken = typeof body?.id_token === "string" ? body.id_token : "";
  if (!idToken) return NextResponse.json({ message: "id_token is required" }, { status: 422 });

  const upstream = await fetch(`${API_UPSTREAM}${apiEndpoints.auth.googleLogin}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_token: idToken, app: "admin" }),
    cache: "no-store",
  });
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok || !data?.access_token) {
    return NextResponse.json(
      { message: data?.message || "Google sign-in failed" },
      { status: upstream.ok ? 502 : upstream.status }
    );
  }

  const role = String(data.role || "").toLowerCase().replace(/[\s_]+/g, "");
  if (!ADMIN_ROLES.has(role)) {
    return NextResponse.json(
      { message: "Only Admin and Super Admin users are allowed to log in." },
      { status: 403 }
    );
  }

  const { access_token, refresh_token, token_type: _t, ...profile } = data;
  const res = NextResponse.json(profile);
  setAuthCookies(res, access_token, refresh_token);
  return res;
}
