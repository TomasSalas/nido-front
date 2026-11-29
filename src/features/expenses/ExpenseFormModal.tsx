import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ModalDialog } from '../../shared/components/ModalDialog';
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type Period,
} from '../../shared/types/domain';
import {
  CATEGORY_META,
  formatClpInput,
  formatEstimatedEndMonth,
  formatPeriodLabel,
  parseClpInput,
} from '../../shared/utils/format';
import { useExpensesStore } from './expenses.store';

const expenseFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Ingresa un nombre para el gasto.').max(160),
    category: z.enum(EXPENSE_CATEGORIES),
    amountText: z
      .string()
      .trim()
      .refine((val) => parseClpInput(val) > 0, 'Ingresa un monto mayor a $0.'),
    isInstallment: z.boolean(),
    currentInstallment: z.string().trim().optional(),
    totalInstallments: z.string().trim().optional(),
    dueDay: z.string().trim().optional(),
    isPaid: z.boolean(),
    notes: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.dueDay) {
      const day = Number.parseInt(data.dueDay, 10);
      if (Number.isNaN(day) || day < 1 || day > 31) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['dueDay'],
          message: 'El día debe estar entre 1 y 31.',
        });
      }
    }

    if (!data.isInstallment) return;

    const current = Number.parseInt(data.currentInstallment ?? '', 10);
    const total = Number.parseInt(data.totalInstallments ?? '', 10);

    if (Number.isNaN(current) || current < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['currentInstallment'],
        message: 'Indica la cuota actual (mín. 1).',
      });
    }
    if (Number.isNaN(total) || total < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['totalInstallments'],
        message: 'Indica el total de cuotas.',
      });
    }
    if (!Number.isNaN(current) && !Number.isNaN(total) && current > total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['currentInstallment'],
        message: 'La cuota actual no puede superar el total.',
      });
    }
  });

type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

interface ExpenseFormModalProps {
  open: boolean;
  period: Period;
  editingExpense: Expense | null;
  onClose: () => void;
}

export function ExpenseFormModal({
  open,
  period,
  editingExpense,
  onClose,
}: ExpenseFormModalProps) {
  const { createExpense, updateExpense } = useExpensesStore();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      category: 'otros',
      amountText: '',
      isInstallment: false,
      currentInstallment: '1',
      totalInstallments: '12',
      dueDay: '',
      isPaid: false,
      notes: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    if (editingExpense) {
      form.reset({
        name: editingExpense.name,
        category: editingExpense.category,
        amountText: formatClpInput(editingExpense.amountClp),
        isInstallment: editingExpense.isInstallment,
        currentInstallment: editingExpense.currentInstallment
          ? String(editingExpense.currentInstallment)
          : '1',
        totalInstallments: editingExpense.totalInstallments
          ? String(editingExpense.totalInstallments)
          : '12',
        dueDay: editingExpense.dueDay ? String(editingExpense.dueDay) : '',
        isPaid: editingExpense.isPaid,
        notes: editingExpense.notes ?? '',
      });
    } else {
      form.reset({
        name: '',
        category: 'creditos',
        amountText: '',
        isInstallment: false,
        currentInstallment: '1',
        totalInstallments: '12',
        dueDay: '',
        isPaid: false,
        notes: '',
      });
    }
  }, [open, editingExpense, form]);

  const isInstallment = form.watch('isInstallment');
  const currentInst = Number.parseInt(form.watch('currentInstallment') ?? '', 10);
  const totalInst = Number.parseInt(form.watch('totalInstallments') ?? '', 10);
  const amountField = form.register('amountText', {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      e.target.value = formatClpInput(e.target.value);
    },
  });

  async function onSubmit(values: ExpenseFormValues) {
    setSubmitError(null);
    const amountClp = parseClpInput(values.amountText);
    const dueDay = values.dueDay ? Number.parseInt(values.dueDay, 10) : null;
    const currentInstallment = values.isInstallment
      ? Number.parseInt(values.currentInstallment ?? '1', 10)
      : null;
    const totalInstallments = values.isInstallment
      ? Number.parseInt(values.totalInstallments ?? '1', 10)
      : null;

    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, {
          name: values.name,
          category: values.category,
          amountClp,
          isInstallment: values.isInstallment,
          currentInstallment,
          totalInstallments,
          isPaid: values.isPaid,
          dueDay,
          notes: values.notes || null,
        });
      } else {
        await createExpense({
          name: values.name,
          category: values.category,
          amountClp,
          year: period.year,
          month: period.month,
          isInstallment: values.isInstallment,
          currentInstallment,
          totalInstallments,
          isPaid: values.isPaid,
          dueDay,
          notes: values.notes || null,
        });
      }
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'No pudimos guardar el gasto.');
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingExpense ? 'Editar gasto' : `Nuevo gasto — ${formatPeriodLabel(period)}`}
      description="Registra gastos fijos, compras puntuales o créditos con cuotas avanzadas."
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {submitError ? (
          <div
            role="alert"
            className="rounded-xl border border-crimson-700/25 bg-crimson-100 px-3.5 py-2.5 text-sm font-medium text-crimson-700"
          >
            {submitError}
          </div>
        ) : null}

        <div>
          <label
            htmlFor="expense-name"
            className="mb-1.5 block text-sm font-semibold text-stone-ink"
          >
            Nombre del gasto
          </label>
          <input
            id="expense-name"
            type="text"
            autoFocus
            enterKeyHint="next"
            aria-invalid={Boolean(form.formState.errors.name)}
            {...form.register('name')}
            className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5"
            placeholder="Ej. Crédito Banco Estado, Arriendo, Luz"
          />
          {form.formState.errors.name ? (
            <p className="mt-1 text-xs font-medium text-crimson-700">
              {form.formState.errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expense-amount"
              className="mb-1.5 block text-sm font-semibold text-stone-ink"
            >
              Monto mensual (CLP)
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-muted"
              >
                $
              </span>
              <input
                id="expense-amount"
                type="text"
                inputMode="numeric"
                enterKeyHint="next"
                aria-invalid={Boolean(form.formState.errors.amountText)}
                {...amountField}
                className="tabular-nums min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface pl-8 pr-12 font-semibold text-stone-ink"
                placeholder="185.000"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-muted"
              >
                CLP
              </span>
            </div>
            {form.formState.errors.amountText ? (
              <p className="mt-1 text-xs font-medium text-crimson-700">
                {form.formState.errors.amountText.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="mb-1.5 block text-sm font-semibold text-stone-ink"
            >
              Categoría
            </label>
            <select
              id="expense-category"
              {...form.register('category')}
              className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Installment toggle & inputs */}
        <div className="rounded-xl border border-stone-border bg-stone-ground/70 p-4">
          <div className="flex items-center gap-2.5">
            <input
              id="expense-is-installment"
              type="checkbox"
              {...form.register('isInstallment')}
              className="h-4 w-4 accent-terracotta-500"
            />
            <label
              htmlFor="expense-is-installment"
              className="text-sm font-semibold text-stone-ink"
            >
              Es una deuda o compra en cuotas (ej. 3/48)
            </label>
          </div>

          {isInstallment ? (
            <div className="mt-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="expense-current-inst"
                    className="mb-1 block text-xs font-semibold text-stone-muted"
                  >
                    Cuota actual
                  </label>
                  <input
                    id="expense-current-inst"
                    type="text"
                    inputMode="numeric"
                    aria-invalid={Boolean(form.formState.errors.currentInstallment)}
                    {...form.register('currentInstallment')}
                    className="tabular-nums min-h-11 w-full rounded-lg border border-stone-border bg-stone-surface px-3"
                    placeholder="3"
                  />
                  {form.formState.errors.currentInstallment ? (
                    <p className="mt-1 text-xs font-medium text-crimson-700">
                      {form.formState.errors.currentInstallment.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label
                    htmlFor="expense-total-inst"
                    className="mb-1 block text-xs font-semibold text-stone-muted"
                  >
                    Total de cuotas
                  </label>
                  <input
                    id="expense-total-inst"
                    type="text"
                    inputMode="numeric"
                    aria-invalid={Boolean(form.formState.errors.totalInstallments)}
                    {...form.register('totalInstallments')}
                    className="tabular-nums min-h-11 w-full rounded-lg border border-stone-border bg-stone-surface px-3"
                    placeholder="48"
                  />
                  {form.formState.errors.totalInstallments ? (
                    <p className="mt-1 text-xs font-medium text-crimson-700">
                      {form.formState.errors.totalInstallments.message}
                    </p>
                  ) : null}
                </div>
              </div>

              {!Number.isNaN(currentInst) &&
              !Number.isNaN(totalInst) &&
              currentInst >= 1 &&
              currentInst <= totalInst ? (
                <p className="tabular-nums text-xs font-medium text-pine-900">
                  Cuota {currentInst}/{totalInst} ·{' '}
                  {formatEstimatedEndMonth(period.year, period.month, currentInst, totalInst)}. Al
                  copiar al mes siguiente avanzará automáticamente a{' '}
                  {currentInst < totalInst
                    ? `${currentInst + 1}/${totalInst}`
                    : 'Finalizada (se excluirá)'}
                  .
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expense-due-day"
              className="mb-1.5 block text-sm font-semibold text-stone-ink"
            >
              Día de vencimiento (opcional)
            </label>
            <input
              id="expense-due-day"
              type="text"
              inputMode="numeric"
              aria-invalid={Boolean(form.formState.errors.dueDay)}
              {...form.register('dueDay')}
              className="tabular-nums min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5"
              placeholder="Ej. 10"
            />
            {form.formState.errors.dueDay ? (
              <p className="mt-1 text-xs font-medium text-crimson-700">
                {form.formState.errors.dueDay.message}
              </p>
            ) : null}
          </div>

          <div className="flex items-end pb-2">
            <div className="flex items-center gap-2.5">
              <input
                id="expense-is-paid"
                type="checkbox"
                {...form.register('isPaid')}
                className="h-4 w-4 accent-moss-700"
              />
              <label
                htmlFor="expense-is-paid"
                className="text-sm font-semibold text-stone-ink"
              >
                Marcar como pagado este mes
              </label>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="expense-notes"
            className="mb-1.5 block text-sm font-semibold text-stone-ink"
          >
            Notas (opcional)
          </label>
          <textarea
            id="expense-notes"
            rows={2}
            {...form.register('notes')}
            className="w-full rounded-xl border border-stone-border bg-stone-surface px-3.5 py-2.5"
            placeholder="Ej. Cargo automático tarjeta CMR o transferencia día 5"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-stone-subtle pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-stone-border bg-stone-surface px-4 text-sm font-semibold text-stone-ink hover:bg-stone-subtle"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="min-h-11 rounded-xl bg-pine-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-pine-800 disabled:opacity-60"
          >
            {form.formState.isSubmitting
              ? 'Guardando...'
              : editingExpense
                ? 'Guardar cambios'
                : 'Agregar gasto'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
