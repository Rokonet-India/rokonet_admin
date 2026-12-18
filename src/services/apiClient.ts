import { API_BASE_URL } from "@/config/apiConfig";
import { clearAuthSession } from "@/services/authSession";

export interface ApiJsonBody {
  status?: string;
  message?: string;
}

function redirectToSignIn() {
  if (typeof window === "undefined") {
    return;
  }

  const path = window.location.pathname;
  if (path.includes("/signin") || path.includes("/signup")) {
    return;
  }

  window.location.href = "/signin?reason=session_expired";
}

/**
 * Calls the API through the same-origin /api/proxy, which attaches the httpOnly
 * access token and refreshes it server-side. A 401 here means the session is gone.
 */
export async function authFetchJson<T extends ApiJsonBody>(
  input: string | URL,
  init?: RequestInit
): Promise<{ response: Response; data: T }> {
  const url = String(input).replace(API_BASE_URL, "/api/proxy");
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type") && init?.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, { ...init, headers, credentials: "same-origin" });

  if (response.status === 401) {
    clearAuthSession();
    redirectToSignIn();
    throw new Error("Session expired. Please sign in again.");
  }

  let data = {} as T;
  try {
    data = (await response.json()) as T;
  } catch {
    throw new Error("Invalid response from server.");
  }
  return { response, data };
}
