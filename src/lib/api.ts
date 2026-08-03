const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('mediguide-token');
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Request failed');
  }

  return payload as T;
}

export async function signup(name: string, email: string, password: string) {
  const response = await request<{ token: string; user: any }>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  localStorage.setItem('mediguide-token', response.token);
  return response;
}

export async function login(email: string, password: string) {
  const response = await request<{ token: string; user: any }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('mediguide-token', response.token);
  return response;
}

export async function getMe() {
  return request<{ token: string; user: any }>('/api/auth/me');
}

export async function logout() {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } finally {
    localStorage.removeItem('mediguide-token');
  }
}

export async function getProfile() {
  return request<{ profile: any }>('/api/profile');
}

export async function saveProfile(profile: any) {
  return request<{ profile: any }>('/api/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export async function getVideos() {
  return request<{ videos: any[] }>('/api/videos');
}

export async function generateVideo(payload: { language: string; fileName: string; title: string }) {
  return request<{ video: any }>('/api/videos/generate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
