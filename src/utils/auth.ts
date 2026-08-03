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
    const token = window.localStorage.getItem('mediguide-token');
    const savedState = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!savedState && !token) {
      return { authenticated: false, profileComplete: false };
    }

    const parsed = savedState ? (JSON.parse(savedState) as Partial<AuthState>) : {};
    return {
      authenticated: Boolean(token) || Boolean(parsed.authenticated),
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
  window.localStorage.removeItem('mediguide-token');
}
