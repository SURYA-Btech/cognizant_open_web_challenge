import type { AuthSession, LoginRequest, User } from '@/types/auth';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { DEMO_ACCOUNTS, DEMO_USERS } from '../mocks/mockData';

const SESSION_KEY = 'medisure_auth_session';

export const authService = {
  async login(payload: LoginRequest): Promise<AuthSession> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<AuthSession>('/auth/login', payload);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
      return data;
    }

    await delay(550);
    const id = payload.identifier.trim().toLowerCase();
    const account = DEMO_ACCOUNTS.find(
      (a) =>
        a.identifier.toLowerCase() === id ||
        (payload.role && a.role === payload.role && (id === 'demo' || id === a.role)),
    );

    if (!account) {
      throw new Error(
        'Invalid credentials. Please use one of the demo accounts listed below.',
      );
    }

    if (payload.password !== account.password && payload.password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const user = DEMO_USERS[account.identifier];
    const session: AuthSession = {
      token: `mock-jwt-${account.role}-${Date.now()}`,
      user,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  async logout(): Promise<void> {
    if (!API_CONFIG.useMocks) {
      await apiClient.post('/auth/logout');
    } else {
      await delay(150);
    }
    sessionStorage.removeItem(SESSION_KEY);
  },

  async getCurrentUser(): Promise<User | null> {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      if (!API_CONFIG.useMocks) {
        const { data } = await apiClient.get<User>('/auth/me');
        return data;
      }
      const parsed = JSON.parse(raw) as AuthSession;
      return parsed.user ?? null;
    } catch {
      return null;
    }
  },

  getStoredSession(): AuthSession | null {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  },
};
