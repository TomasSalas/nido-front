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

type SessionState = Pick<AuthState, 'token' | 'user' | 'household' | 'members' | 'isHydrating'>;

const SIGNED_OUT: SessionState = {
  token: null,
  user: null,
  household: null,
  members: [],
  isHydrating: false,
};

function toSessionState(data: SessionResponse, token: string | null): SessionState {
  return {
    token,
    user: data.user,
    household: data.household,
    members: data.members,
    isHydrating: false,
  };
}

async function authenticate(path: string, body: unknown): Promise<SessionState> {
  const data = await apiRequest<AuthResponse>(path, { method: 'POST', body });
  setAuthTokens(data.token, data.refreshToken);
  return toSessionState(data, data.token);
}

export const useAuthStore = create<AuthState>((set) => ({
  token: getAccessToken(),
  user: null,
  household: null,
  members: [],
  isHydrating: Boolean(getAccessToken() || getRefreshToken()),

  async login(email, password) {
    set(await authenticate('/api/auth/login', { email, password }));
  },

  async register(payload) {
    set(await authenticate('/api/auth/register', payload));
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
      set(toSessionState(data, getAccessToken()));
    } catch {
      clearAuthTokens();
      set(SIGNED_OUT);
    }
  },

  logout() {
    const refreshToken = getRefreshToken();
    clearAuthTokens();
    set(SIGNED_OUT);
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
  useAuthStore.setState(token === null ? SIGNED_OUT : { token });
});
