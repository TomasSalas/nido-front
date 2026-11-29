import { create } from 'zustand';
import {
  apiRequest,
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
  subscribeTokenChanges,
} from '../../shared/api/http';
import type { Household, User } from '../../shared/types/domain';

interface AuthResponse {
  token: string;
  refreshToken: string;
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

export const useAuthStore = create<AuthState>((set) => ({
  token: getAccessToken(),
  user: null,
  household: null,
  members: [],
  isHydrating: Boolean(getAccessToken() || getRefreshToken()),

  async login(email, password) {
    const data = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAuthTokens(data.token, data.refreshToken);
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
    setAuthTokens(data.token, data.refreshToken);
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
    const hasSession = Boolean(getAccessToken() || getRefreshToken());
    if (!hasSession) {
      set({ isHydrating: false });
      return;
    }

    set({ isHydrating: true });
    try {
      const data = await apiRequest<SessionResponse>('/api/auth/me');
      set({
        token: getAccessToken(),
        user: data.user,
        household: data.household,
        members: data.members,
        isHydrating: false,
      });
    } catch {
      clearAuthTokens();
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
    const refreshToken = getRefreshToken();
    clearAuthTokens();
    set({
      token: null,
      user: null,
      household: null,
      members: [],
      isHydrating: false,
    });
    if (refreshToken) {
      void apiRequest<void>('/api/auth/logout', {
        method: 'POST',
        body: { refreshToken },
        skipRefresh: true,
      }).catch(() => undefined);
    }
  },
}));

subscribeTokenChanges(({ token }) => {
  useAuthStore.setState((state) =>
    token === null
      ? { token: null, user: null, household: null, members: [], isHydrating: false }
      : { ...state, token },
  );
});
