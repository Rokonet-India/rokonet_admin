export interface AuthSession {
  mobile: string;
  loggedIn: boolean;
  accessToken?: string;
  refreshToken?: string;
  tokenType?: string;
  userId?: number;
  name?: string;
  role?: string;
}

const AUTH_STORAGE_KEY = "rokonet_auth";
const AUTH_COOKIE_KEY = "rokonet_authenticated";

function setAuthCookie() {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${AUTH_COOKIE_KEY}=1; path=/; SameSite=Lax`;
}

function clearAuthCookie() {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${AUTH_COOKIE_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

export function saveAuthSession(session: AuthSession) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));

  if (session.loggedIn) {
    setAuthCookie();
  }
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
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  clearAuthCookie();
}

export function syncAuthCookie() {
  const session = getAuthSession();
  if (session?.loggedIn && session.accessToken) {
    setAuthCookie();
  } else {
    clearAuthCookie();
  }
}

export function isAuthenticated(): boolean {
  const session = getAuthSession();
  return Boolean(session?.loggedIn && session?.accessToken);
}

export function updateAuthTokens(tokens: {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string;
}) {
  const session = getAuthSession();
  if (!session) {
    return;
  }

  saveAuthSession({
    ...session,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken ?? session.refreshToken,
    tokenType: tokens.tokenType ?? session.tokenType,
  });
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
