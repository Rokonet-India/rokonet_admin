// Non-secret profile info only. Access/refresh tokens are httpOnly cookies set by /api/auth/*.
export interface AuthSession {
  mobile?: string;
  loggedIn: boolean;
  userId?: number;
  name?: string;
  role?: string;
}

const AUTH_STORAGE_KEY = "rokonet_auth";

export function saveAuthSession(session: AuthSession) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const { accessToken: _a, refreshToken: _r, tokenType: _t, ...session } = JSON.parse(raw);
    return session as AuthSession;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function isAuthenticated(): boolean {
  return Boolean(getAuthSession()?.loggedIn);
}

export function updateAuthProfile(fields: {
  name?: string;
  mobile?: string;
  role?: string;
}) {
  const session = getAuthSession();
  if (!session) {
    return;
  }

  saveAuthSession({
    ...session,
    ...fields,
  });
}

/** The signed-in admin's id; throws instead of guessing when there is none. */
export function requireAdminId(adminId?: number | null): number {
  const id = adminId || getAuthSession()?.userId;
  if (!id) {
    throw new Error("Not signed in. Please sign in again.");
  }
  return id;
}
