export const EXPENSE_CATEGORIES = [
  'vivienda',
  'creditos',
  'servicios',
  'alimentacion',
  'transporte',
  'salud',
  'suscripciones',
  'ahorro',
  'otros',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Household {
  id: string;
  name: string;
  inviteCode: string;
  incomesConfigured: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  householdId: string;
  name: string;
  email: string;
  monthlyIncomeClp: number;
  createdAt: string;
}

export interface Period {
  year: number;
  month: number;
}

export interface Expense {
  id: string;
  householdId: string;
  createdBy: string;
  name: string;
  category: ExpenseCategory;
  amountClp: number;
  year: number;
  month: number;
  isInstallment: boolean;
  currentInstallment: number | null;
  totalInstallments: number | null;
  isPaid: boolean;
  paidAt: string | null;
  dueDay: number | null;
  notes: string | null;
  copiedFromId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  totalClp: number;
  count: number;
}

export interface MonthlySummary {
  householdIncomeClp: number;
  availableClp: number;
  totalClp: number;
  paidClp: number;
  pendingClp: number;
  totalCount: number;
  paidCount: number;
  pendingCount: number;
  installmentCount: number;
  installmentTotalClp: number;
  previousMonthCount: number;
  byCategory: CategoryBreakdownItem[];
}

export interface CopyPreviewItem {
  sourceExpense: Expense;
  nextInstallment: number | null;
  totalInstallments: number | null;
  isFinished: boolean;
  alreadyCopied: boolean;
  selectedByDefault: boolean;
}

export interface CopyPreviewResponse {
  sourcePeriod: Period;
  targetPeriod: Period;
  items: CopyPreviewItem[];
}

export interface CopyPreviousResponse {
  created: Expense[];
  copiedCount: number;
  skippedFinishedCount: number;
  skippedAlreadyCopiedCount: number;
}
