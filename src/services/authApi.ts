export interface AuthApiResponse {
  status: string;
  message?: string;
  id?: number;
  name?: string;
  role?: string;
  [key: string]: unknown;
}

/** Signs in via the admin server, which keeps the tokens in httpOnly cookies. */
export async function googleLogin(idToken: string): Promise<AuthApiResponse> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_token: idToken }),
    credentials: "same-origin",
  });
  const data = (await response.json()) as AuthApiResponse;
  if (!response.ok) {
    throw new Error(data.message || "Google sign-in failed");
  }
  return data;
}

export async function logoutUser(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
}

export function isAdminOrSuperAdminRole(role?: string): boolean {
  if (!role) return false;
  const normalized = role.trim().toLowerCase().replace(/[\s_]+/g, "");
  return normalized === "admin" || normalized === "superadmin";
}
