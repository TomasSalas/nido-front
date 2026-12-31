import { create } from 'zustand';
import { apiRequest } from '../../shared/api/http';
import { getErrorMessage } from '../../shared/utils/errors';
import type {
  CopyPreviewResponse,
  CopyPreviousResponse,
  Expense,
  ExpenseCategory,
  MonthlySummary,
  PaymentSource,
  Period,
} from '../../shared/types/domain';
import { getCurrentPeriod, stepPeriod } from '../../shared/utils/format';

export interface CreateExpensePayload {
  name: string;
  category: ExpenseCategory;
  amountClp: number;
  year: number;
  month: number;
  isInstallment: boolean;
  currentInstallment?: number | null;
  totalInstallments?: number | null;
  isPaid: boolean;
  paidFrom: PaymentSource;
  dueDay?: number | null;
  clientNumber?: string | null;
  notes?: string | null;
}

export type UpdateExpensePayload = Partial<Omit<CreateExpensePayload, 'year' | 'month'>>;

interface ListExpensesResponse {
  period: Period;
  expenses: Expense[];
  summary: MonthlySummary;
}

const EMPTY_SUMMARY: MonthlySummary = {
  householdIncomeClp: 0,
  availableClp: 0,
  totalClp: 0,
  paidClp: 0,
  pendingClp: 0,
  fromSavingsClp: 0,
  fromSavingsPaidClp: 0,
  totalCount: 0,
  paidCount: 0,
  pendingCount: 0,
  installmentCount: 0,
  installmentTotalClp: 0,
  previousMonthCount: 0,
  byCategory: [],
};

interface ExpensesState {
  period: Period;
  expenses: Expense[];
  summary: MonthlySummary;
  isLoading: boolean;
  error: string | null;
  setPeriod: (period: Period) => void;
  navigateMonth: (delta: number) => void;
  fetchPeriod: (period?: Period) => Promise<void>;
  createExpense: (payload: CreateExpensePayload) => Promise<Expense>;
  updateExpense: (id: string, payload: UpdateExpensePayload) => Promise<Expense>;
  togglePaid: (expense: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  fetchCopyPreview: (period?: Period) => Promise<CopyPreviewResponse>;
  copyFromPrevious: (sourceExpenseIds: string[], period?: Period) => Promise<CopyPreviousResponse>;
  reset: () => void;
}

function periodQuery(period: Period): string {
  return `year=${period.year}&month=${period.month}`;
}

let latestFetchId = 0;

function initialState(): Pick<
  ExpensesState,
  'period' | 'expenses' | 'summary' | 'isLoading' | 'error'
> {
  return {
    period: getCurrentPeriod(),
    expenses: [],
    summary: EMPTY_SUMMARY,
    // Both pages fetch on mount; starting as loading avoids a flash of $0 or "no expenses".
    isLoading: true,
    error: null,
  };
}

export const useExpensesStore = create<ExpensesState>((set, get) => ({
  ...initialState(),

  setPeriod(period) {
    // Drop the old month at once: its expenses must never show, or be edited, under the new name.
    set({ period, expenses: [], summary: EMPTY_SUMMARY });
    void get().fetchPeriod(period);
  },

  navigateMonth(delta) {
    get().setPeriod(stepPeriod(get().period, delta));
  },

  async fetchPeriod(explicitPeriod) {
    const period = explicitPeriod ?? get().period;
    const requestId = ++latestFetchId;
    set({ isLoading: true, error: null });
    try {
      const data = await apiRequest<ListExpensesResponse>(`/api/expenses?${periodQuery(period)}`);
      // Ignore stale responses when the user navigates months quickly.
      if (requestId !== latestFetchId) return;
      set({
        period: data.period,
        expenses: data.expenses,
        summary: data.summary,
        isLoading: false,
      });
    } catch (err) {
      if (requestId !== latestFetchId) return;
      set({
        isLoading: false,
        error: getErrorMessage(err, 'No pudimos cargar los gastos del mes.'),
      });
    }
  },

  async createExpense(payload) {
    const data = await apiRequest<{ expense: Expense }>('/api/expenses', {
      method: 'POST',
      body: payload,
    });
    await get().fetchPeriod({ year: payload.year, month: payload.month });
    return data.expense;
  },

  async updateExpense(id, payload) {
    const data = await apiRequest<{ expense: Expense }>(`/api/expenses/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    await get().fetchPeriod();
    return data.expense;
  },

  async togglePaid(expense) {
    const prevExpenses = get().expenses;
    const prevSummary = get().summary;
    const nextPaid = !expense.isPaid;

    const nextExpenses = prevExpenses.map((item) =>
      item.id === expense.id
        ? { ...item, isPaid: nextPaid, paidAt: nextPaid ? new Date().toISOString() : null }
        : item,
    );

    const delta = nextPaid ? expense.amountClp : -expense.amountClp;
    const countDelta = nextPaid ? 1 : -1;

    set({
      expenses: nextExpenses,
      summary: {
        ...prevSummary,
        paidClp: prevSummary.paidClp + delta,
        pendingClp: prevSummary.pendingClp - delta,
        fromSavingsPaidClp:
          prevSummary.fromSavingsPaidClp + (expense.paidFrom === 'ahorros' ? delta : 0),
        paidCount: prevSummary.paidCount + countDelta,
        pendingCount: prevSummary.pendingCount - countDelta,
      },
    });

    try {
      const data = await apiRequest<{ expense: Expense }>(`/api/expenses/${expense.id}`, {
        method: 'PATCH',
        body: { isPaid: nextPaid },
      });
      set((state) => ({
        expenses: state.expenses.map((item) =>
          item.id === expense.id ? data.expense : item,
        ),
      }));
    } catch (err) {
      const error = getErrorMessage(err, 'No pudimos actualizar el estado del gasto.');
      // If the user moved to another month meanwhile, there is nothing to roll back here.
      const { year, month } = get().period;
      const isSameMonth = year === expense.year && month === expense.month;
      set(isSameMonth ? { expenses: prevExpenses, summary: prevSummary, error } : { error });
    }
  },

  async deleteExpense(id) {
    await apiRequest<void>(`/api/expenses/${id}`, {
      method: 'DELETE',
    });
    await get().fetchPeriod();
  },

  async fetchCopyPreview(explicitPeriod) {
    const period = explicitPeriod ?? get().period;
    return apiRequest<CopyPreviewResponse>(
      `/api/expenses/copy-preview?${periodQuery(period)}`,
    );
  },

  async copyFromPrevious(sourceExpenseIds, explicitPeriod) {
    const period = explicitPeriod ?? get().period;
    const result = await apiRequest<CopyPreviousResponse>('/api/expenses/copy-previous', {
      method: 'POST',
      body: {
        year: period.year,
        month: period.month,
        sourceExpenseIds,
      },
    });
    await get().fetchPeriod(period);
    return result;
  },

  reset() {
    set(initialState());
  },
}));
