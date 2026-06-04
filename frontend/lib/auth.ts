export type AuthToken = string;

export function saveAuthToken(token: AuthToken) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', token);
}

export function clearAuthToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
}

export function getAuthToken(): AuthToken | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}
