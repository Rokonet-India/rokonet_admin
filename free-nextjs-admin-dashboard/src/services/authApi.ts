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
