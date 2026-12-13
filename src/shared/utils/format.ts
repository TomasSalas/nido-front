import type { ExpenseCategory, Period } from '../types/domain';

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

const clpNumberFormatter = new Intl.NumberFormat('es-CL', {
  maximumFractionDigits: 0,
});

export function formatClp(amount: number): string {
  return clpFormatter.format(Math.round(amount));
}

const clpCompactFormatter = new Intl.NumberFormat('es-CL', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Short axis label: "$1,2 M", "$850 mil". */
export function formatClpCompact(amount: number): string {
  return `$${clpCompactFormatter.format(Math.round(amount))}`;
}

export function formatClpInput(raw: string | number): string {
  const digits = String(raw).replace(/[^\d]/g, '');
  if (!digits) return '';
  return clpNumberFormatter.format(Number.parseInt(digits, 10));
}

export function parseClpInput(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  return digits ? Number.parseInt(digits, 10) : 0;
}

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

const MONTH_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

export function formatShortMonth(period: Period): string {
  return MONTH_SHORT[period.month - 1] ?? '';
}

export function formatPeriodLabel(period: Period): string {
  const name = MONTH_NAMES[period.month - 1] ?? '';
  return `${name} ${period.year}`;
}

export function getCurrentPeriod(): Period {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };
}

export function isSamePeriod(a: Period, b: Period): boolean {
  return a.year === b.year && a.month === b.month;
}

export function stepPeriod(period: Period, deltaMonths: number): Period {
  const totalMonths = period.year * 12 + (period.month - 1) + deltaMonths;
  const year = Math.floor(totalMonths / 12);
  const month = (totalMonths % 12) + 1;
  return { year, month };
}

export function formatEstimatedEndMonth(
  year: number,
  month: number,
  currentInstallment: number,
  totalInstallments: number,
): string {
  const remaining = Math.max(0, totalInstallments - currentInstallment);
  if (remaining === 0) return 'Última cuota';
  const end = stepPeriod({ year, month }, remaining);
  const shortMonth = MONTH_SHORT[end.month - 1] ?? '';
  return `Termina en ${shortMonth} ${end.year}`;
}

export interface CategoryMeta {
  label: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  vivienda: { label: 'Vivienda', dotColor: '#16211b', badgeBg: '#e3e8e3', badgeText: '#16211b' },
  creditos: { label: 'Créditos y cuotas', dotColor: '#7b2d52', badgeBg: '#f3e3eb', badgeText: '#6a2446' },
  servicios: { label: 'Servicios básicos', dotColor: '#2f6286', badgeBg: '#e2ecf3', badgeText: '#24506e' },
  alimentacion: { label: 'Alimentación', dotColor: '#2e6b52', badgeBg: '#dcebe1', badgeText: '#245641' },
  transporte: { label: 'Transporte', dotColor: '#b07a12', badgeBg: '#f8ecca', badgeText: '#7a4f00' },
  salud: { label: 'Salud', dotColor: '#b4483a', badgeBg: '#f8e4e0', badgeText: '#8e3428' },
  suscripciones: { label: 'Suscripciones', dotColor: '#5a5498', badgeBg: '#e9e8f5', badgeText: '#454080' },
  ahorro: { label: 'Ahorro', dotColor: '#1f7a7a', badgeBg: '#dcefee', badgeText: '#165f5f' },
  otros: { label: 'Otros', dotColor: '#7d867f', badgeBg: '#e6eae3', badgeText: '#454e48' },
};
