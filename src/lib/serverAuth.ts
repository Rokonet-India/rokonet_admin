import type { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";

/** Where route handlers send API calls (override for local/staging). */
export const API_UPSTREAM = process.env.API_UPSTREAM_URL || API_BASE_URL;

// Tokens live only in httpOnly cookies on the admin origin; browser JS never sees them.
export const ACCESS_COOKIE = "rk_at";
export const REFRESH_COOKIE = "rk_rt";

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function setAuthCookies(res: NextResponse, accessToken: string, refreshToken?: string) {
  res.cookies.set(ACCESS_COOKIE, accessToken, { ...base, maxAge: 60 * 60 });
  if (refreshToken) {
    res.cookies.set(REFRESH_COOKIE, refreshToken, { ...base, maxAge: 30 * 24 * 60 * 60 });
  }
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE, "", { ...base, maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, "", { ...base, maxAge: 0 });
}

/** Exchange the refresh cookie for new tokens; null when the session is gone. */
export async function refreshWithCookie(
  req: NextRequest
): Promise<{ access: string; refresh?: string } | null> {
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return null;
  try {
    const r = await fetch(`${API_UPSTREAM}${apiEndpoints.auth.refresh}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    const data = await r.json();
    if (!r.ok || !data?.access_token) return null;
    return { access: data.access_token, refresh: data.refresh_token };
  } catch {
    return null;
  }
}

/** Block cross-site state-changing requests (CSRF) on top of SameSite=Lax. */
export function isCrossSite(req: NextRequest): boolean {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return false;
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.get("host");
  } catch {
    return true;
  }
}
