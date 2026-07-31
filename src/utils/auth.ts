export type AuthState = {
  authenticated: boolean;
  profileComplete: boolean;
};

const AUTH_STORAGE_KEY = 'mediguide-auth-state';

export function getAuthState(): AuthState {
  if (typeof window === 'undefined') {
    return { authenticated: false, profileComplete: false };
  }

  try {
    const savedState = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!savedState) {
      return { authenticated: false, profileComplete: false };
    }

    const parsed = JSON.parse(savedState) as Partial<AuthState>;
    return {
      authenticated: Boolean(parsed.authenticated),
      profileComplete: Boolean(parsed.profileComplete),
    };
  } catch {
    return { authenticated: false, profileComplete: false };
  }
}

export function setAuthState(nextState: AuthState) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
}

export function clearAuthState() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}
