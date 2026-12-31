export interface CustomerUser {
  id: number;
  email: string;
  username: string;
  name: string;
}

const TOKEN_KEY = 'wishy_customer_token';
const USER_KEY = 'wishy_customer_user';

export const API_BASE =
  (import.meta as unknown as { env?: { PUBLIC_API_URL?: string } }).env
    ?.PUBLIC_API_URL ?? 'http://localhost:8787';

export function getCustomerToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getCustomerUser(): CustomerUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CustomerUser;
  } catch {
    return null;
  }
}

export function setCustomerSession(token: string, user: CustomerUser): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new CustomEvent('wishy-auth-changed'));
}

export function clearCustomerSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new CustomEvent('wishy-auth-changed'));
}

export async function logoutCustomer(): Promise<void> {
  const token = getCustomerToken();
  if (token) {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Ignore network errors on logout
    }
  }
  clearCustomerSession();
}

export async function fetchCurrentCustomer(): Promise<CustomerUser | null> {
  const token = getCustomerToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      clearCustomerSession();
      return null;
    }
    const json = (await res.json()) as { success?: boolean; data?: { customer?: CustomerUser } };
    if (json.success && json.data?.customer) {
      localStorage.setItem(USER_KEY, JSON.stringify(json.data.customer));
      return json.data.customer;
    }
    clearCustomerSession();
    return null;
  } catch {
    return getCustomerUser();
  }
}
