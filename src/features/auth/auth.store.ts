import { create } from 'zustand';
import { apiRequest, AUTH_TOKEN_KEY } from '../../shared/api/http';
import type { Household, User } from '../../shared/types/domain';

interface AuthResponse {
  token: string;
  user: User;
  household: Household;
  members: User[];
}

interface SessionResponse {
  user: User;
  household: Household;
  members: User[];
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  householdName?: string;
  inviteCode?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  household: Household | null;
  members: User[];
  isHydrating: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  updateHouseholdIncomes: (
    incomes: Array<{ userId: string; monthlyIncomeClp: number }>,
  ) => Promise<void>;
  hydrate: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem(AUTH_TOKEN_KEY),
  user: null,
  household: null,
  members: [],
  isHydrating: Boolean(localStorage.getItem(AUTH_TOKEN_KEY)),

  async login(email, password) {
    const data = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    set({
      token: data.token,
      user: data.user,
      household: data.household,
      members: data.members,
      isHydrating: false,
    });
  },

  async register(payload) {
    const data = await apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    set({
      token: data.token,
      user: data.user,
      household: data.household,
      members: data.members,
      isHydrating: false,
    });
  },

  async updateHouseholdIncomes(incomes) {
    const data = await apiRequest<SessionResponse>('/api/auth/household/incomes', {
      method: 'PATCH',
      body: { incomes },
    });
    set({
      user: data.user,
      household: data.household,
      members: data.members,
    });
  },

  async hydrate() {
    const token = get().token;
    if (!token) {
      set({ isHydrating: false });
      return;
    }

    set({ isHydrating: true });
    try {
      const data = await apiRequest<SessionResponse>('/api/auth/me', { token });
      set({
        user: data.user,
        household: data.household,
        members: data.members,
        isHydrating: false,
      });
    } catch {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      set({
        token: null,
        user: null,
        household: null,
        members: [],
        isHydrating: false,
      });
    }
  },

  logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    set({
      token: null,
      user: null,
      household: null,
      members: [],
      isHydrating: false,
    });
  },
}));
