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
  return `Termina ${shortMonth} ${end.year}`;
}

export interface CategoryMeta {
  label: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  vivienda: {
    label: 'Vivienda',
    dotColor: '#13294b',
    badgeBg: '#e4ecf6',
    badgeText: '#13294b',
  },
  creditos: {
    label: 'Créditos y cuotas',
    dotColor: '#1d4ed8',
    badgeBg: '#dbeafe',
    badgeText: '#1e3a8a',
  },
  servicios: {
    label: 'Servicios básicos',
    dotColor: '#2a6f8f',
    badgeBg: '#e3f0f6',
    badgeText: '#1f536b',
  },
  alimentacion: {
    label: 'Alimentación',
    dotColor: '#1e6b47',
    badgeBg: '#e2f4ea',
    badgeText: '#175438',
  },
  transporte: {
    label: 'Transporte',
    dotColor: '#9a5b13',
    badgeBg: '#fdf1dc',
    badgeText: '#7c470b',
  },
  salud: {
    label: 'Salud',
    dotColor: '#9e3b5c',
    badgeBg: '#f9e6ec',
    badgeText: '#7d2945',
  },
  suscripciones: {
    label: 'Suscripciones',
    dotColor: '#5b4b8a',
    badgeBg: '#edeaf7',
    badgeText: '#44366b',
  },
  otros: {
    label: 'Otros',
    dotColor: '#5c584f',
    badgeBg: '#eeebe3',
    badgeText: '#423f38',
  },
};
