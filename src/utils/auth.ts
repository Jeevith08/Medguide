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
  window.localStorage.removeItem('authToken');
  window.localStorage.removeItem('mediguide-user');
  window.localStorage.removeItem('user');
  window.localStorage.removeItem('mediguide-profile-data');
  window.localStorage.removeItem('mediguide-last-output');
  window.sessionStorage.removeItem('mediguide-last-output');
}

type DummyLoginOptions = {
  profileComplete?: boolean;
  name?: string;
  email?: string;
};

export function dummyLogin(options: DummyLoginOptions = {}) {
  if (typeof window === 'undefined') {
    return;
  }

  // Clear old cached user objects to prevent state leaks across accounts
  window.localStorage.removeItem('mediguide-user');
  window.localStorage.removeItem('user');
  window.localStorage.removeItem('mediguide-credits');

  const profileComplete = options.profileComplete ?? false;

  window.localStorage.setItem('mediguide-token', 'dummy-token');
  window.localStorage.setItem('authToken', 'dummy-token');
  setAuthState({ authenticated: true, profileComplete });
  const userData = {
    name: options.name ?? 'Demo User',
    email: options.email ?? 'demo@mediguide.app',
    credits: 110,
    isPro: false,
    is_pro: false,
  };
  window.localStorage.setItem('mediguide-credits', '110');
  window.localStorage.setItem('mediguide-user', JSON.stringify(userData));
  window.localStorage.setItem('user', JSON.stringify(userData));
}
