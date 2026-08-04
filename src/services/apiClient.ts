import { API_BASE_URL, apiEndpoints } from "@/config/apiConfig";
import {
  clearAuthSession,
  getAuthSession,
  updateAuthTokens,
} from "@/services/authSession";

export interface ApiJsonBody {
  status?: string;
  message?: string;
}

let refreshInFlight: Promise<boolean> | null = null;

function isTokenExpiredError(
  response: Response,
  data: ApiJsonBody
): boolean {
  if (response.status === 401 || response.status === 403) {
    return true;
  }

  const message = data.message?.toLowerCase() ?? "";
  return (
    message.includes("expired") ||
    message.includes("invalid or expired") ||
    (message.includes("invalid") && message.includes("token")) ||
    message.includes("refresh token") ||
    message.includes("login again")
  );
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

export async function refreshAuthTokens(): Promise<boolean> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    const session = getAuthSession();
    const refreshToken = session?.refreshToken;

    if (!refreshToken) {
      return false;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}${apiEndpoints.auth.refresh}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        }
      );

      const data = (await response.json()) as ApiJsonBody & {
        access_token?: string;
        refresh_token?: string;
        token_type?: string;
      };

      if (
        !response.ok ||
        data.status !== "success" ||
        !data.access_token
      ) {
        return false;
      }

      updateAuthTokens({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        tokenType: data.token_type,
      });

      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function authFetchJson<T extends ApiJsonBody>(
  input: string | URL,
  init?: RequestInit
): Promise<{ response: Response; data: T }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const session = getAuthSession();
    const headers = new Headers(init?.headers);

    if (!headers.has("Content-Type") && init?.body) {
      headers.set("Content-Type", "application/json");
    }

    if (session?.accessToken) {
      headers.set("Authorization", `Bearer ${session.accessToken}`);
    }

    const response = await fetch(input, { ...init, headers });

    let data = {} as T;
    try {
      data = (await response.json()) as T;
    } catch {
      if (response.status === 401 || response.status === 403) {
        if (attempt === 0) {
          const refreshed = await refreshAuthTokens();
          if (!refreshed) {
            clearAuthSession();
            redirectToSignIn();
            throw new Error("Session expired. Please sign in again.");
          }
          continue;
        }
      }
      throw new Error("Invalid response from server.");
    }

    const shouldRefresh =
      attempt === 0 && isTokenExpiredError(response, data);

    if (shouldRefresh) {
      const refreshed = await refreshAuthTokens();
      if (!refreshed) {
        clearAuthSession();
        redirectToSignIn();
        throw new Error(
          data.message || "Session expired. Please sign in again."
        );
      }
      continue;
    }

    return { response, data };
  }

  clearAuthSession();
  redirectToSignIn();
  throw new Error("Session expired. Please sign in again.");
}
