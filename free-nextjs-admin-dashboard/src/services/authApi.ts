import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";

export interface AuthApiResponse {
  status: string;
  message?: string;
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  id?: number;
  name?: string;
  role?: string;
  [key: string]: unknown;
}

async function postJson<T>(
  endpoint: string,
  body: Record<string, unknown>
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as T & { message?: string };

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export interface SignupPayload {
  name: string;
  mobile: string;
  pin: string;
}

export interface LoginPayload {
  mobile: string;
  pin: string;
}

export function signupUser(payload: SignupPayload) {
  return postJson<AuthApiResponse>(apiEndpoints.auth.signup, {
    name: payload.name,
    mobile: payload.mobile,
    type: "admin",
    pin: payload.pin,
  });
}

export function loginUser(payload: LoginPayload) {
  return postJson<AuthApiResponse>(apiEndpoints.auth.login, {
    mobile: payload.mobile,
    pin: payload.pin,
  });
}

export function refreshTokens(refreshToken: string) {
  return postJson<AuthApiResponse>(apiEndpoints.auth.refresh, {
    refresh_token: refreshToken,
  });
}

export async function logoutUser(accessToken: string): Promise<AuthApiResponse> {
  const response = await fetch(`${API_BASE_URL}${apiEndpoints.auth.logout}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = (await response.json()) as AuthApiResponse;

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Logout failed");
  }

  return data;
}

export interface CheckUserResponse {
  status: string;
  message?: string;
  name?: string;
  role?: string;
  login_method?: string;
}

export async function verifyMobileExists(
  mobile: string
): Promise<{ exists: boolean; message?: string; role?: string; name?: string }> {
  try {
    const res = await postJson<CheckUserResponse>(apiEndpoints.auth.checkUser, {
      mobile: mobile.trim(),
      app: "admin",
    });
    if (res.status === "success") {
      return {
        exists: true,
        message: res.message,
        role: res.role,
        name: res.name,
      };
    }
    return {
      exists: false,
      message: res.message || "User not found. Please contact your administrator.",
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : "";
    const isNotFound =
      rawMsg.toLowerCase().includes("user not found") ||
      rawMsg.toLowerCase().includes("not found");
    return {
      exists: false,
      message: isNotFound
        ? "User not found. Please contact your administrator."
        : rawMsg || "User not found. Please contact your administrator.",
    };
  }
}

export function isAdminOrSuperAdminRole(role?: string): boolean {
  if (!role) return false;
  const normalized = role.trim().toLowerCase().replace(/[\s_]+/g, "");
  return normalized === "admin" || normalized === "superadmin";
}

