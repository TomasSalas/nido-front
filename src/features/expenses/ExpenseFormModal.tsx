import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ModalDialog } from '../../shared/components/ModalDialog';
import { EXPENSE_CATEGORIES, type Expense, type Period } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { Field, invalidProps } from '../../shared/ui/Field';
import { MoneyInput } from '../../shared/ui/MoneyInput';
import { getErrorMessage } from '../../shared/utils/errors';
import {
  CATEGORY_META,
  formatClpInput,
  formatEstimatedEndMonth,
  formatPeriodLabel,
  parseClpInput,
} from '../../shared/utils/format';
import { useExpensesStore, type CreateExpensePayload } from './expenses.store';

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
type ExpenseFields = Omit<CreateExpensePayload, 'year' | 'month'>;

const EMPTY_FORM: ExpenseFormValues = {
  name: '',
  category: 'creditos',
  amountText: '',
  isInstallment: false,
  currentInstallment: '1',
  totalInstallments: '12',
  dueDay: '',
  isPaid: false,
  notes: '',
};

function toFormValues(expense: Expense | null): ExpenseFormValues {
  if (!expense) return EMPTY_FORM;
  return {
    name: expense.name,
    category: expense.category,
    amountText: formatClpInput(expense.amountClp),
    isInstallment: expense.isInstallment,
    currentInstallment: String(expense.currentInstallment ?? EMPTY_FORM.currentInstallment),
    totalInstallments: String(expense.totalInstallments ?? EMPTY_FORM.totalInstallments),
    dueDay: expense.dueDay ? String(expense.dueDay) : '',
    isPaid: expense.isPaid,
    notes: expense.notes ?? '',
  };
}

function parseOptionalInt(value: string | undefined): number | null {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function toExpenseFields(values: ExpenseFormValues): ExpenseFields {
  return {
    name: values.name,
    category: values.category,
    amountClp: parseClpInput(values.amountText),
    isInstallment: values.isInstallment,
    currentInstallment: values.isInstallment ? parseOptionalInt(values.currentInstallment) : null,
    totalInstallments: values.isInstallment ? parseOptionalInt(values.totalInstallments) : null,
    isPaid: values.isPaid,
    dueDay: parseOptionalInt(values.dueDay),
    notes: values.notes || null,
  };
}

function InstallmentHint({
  period,
  current,
  total,
}: {
  period: Period;
  current: number | null;
  total: number | null;
}) {
  if (!current || !total || current > total) return null;
  const next = current < total ? `${current + 1}/${total}` : 'Finalizada (se excluirá)';

  return (
    <p className="tabular-nums rounded-lg bg-pine-50 px-3 py-2 text-xs font-medium text-pine-900">
      Cuota {current} de {total}. {formatEstimatedEndMonth(period.year, period.month, current, total)}.
      Al copiar al mes siguiente avanzará a <strong>{next}</strong>.
    </p>
  );
}

interface ExpenseFormModalProps {
  open: boolean;
  period: Period;
  editingExpense: Expense | null;
  onClose: () => void;
}

export function ExpenseFormModal({ open, period, editingExpense, onClose }: ExpenseFormModalProps) {
  const createExpense = useExpensesStore((s) => s.createExpense);
  const updateExpense = useExpensesStore((s) => s.updateExpense);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    mode: 'onTouched',
    defaultValues: EMPTY_FORM,
  });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    form.reset(toFormValues(editingExpense));
  }, [open, editingExpense, form]);

  const isInstallment = form.watch('isInstallment');
  const currentInstallment = parseOptionalInt(form.watch('currentInstallment'));
  const totalInstallments = parseOptionalInt(form.watch('totalInstallments'));

  const amountField = form.register('amountText', {
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      e.target.value = formatClpInput(e.target.value);
    },
  });

  async function onSubmit(values: ExpenseFormValues) {
    setSubmitError(null);
    const fields = toExpenseFields(values);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, fields);
      } else {
        await createExpense({ ...fields, year: period.year, month: period.month });
      }
      onClose();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'No pudimos guardar el gasto.'));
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
        {submitError ? <Alert tone="error">{submitError}</Alert> : null}

        <Field id="expense-name" label="Nombre del gasto" error={errors.name?.message}>
          <input
            id="expense-name"
            type="text"
            autoFocus
            enterKeyHint="next"
            {...invalidProps('expense-name', errors.name?.message)}
            {...form.register('name')}
            className="nido-input"
            placeholder="Ej. Crédito Banco Estado, Arriendo, Luz"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="expense-amount" label="Monto mensual" error={errors.amountText?.message}>
            <MoneyInput
              id="expense-amount"
              enterKeyHint="next"
              {...invalidProps('expense-amount', errors.amountText?.message)}
              {...amountField}
              placeholder="185.000"
            />
          </Field>

          <Field id="expense-category" label="Categoría">
            <select id="expense-category" {...form.register('category')} className="nido-input">
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_META[category].label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="rounded-lg border border-stone-border bg-stone-ground/70 p-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-stone-ink">
            <input
              type="checkbox"
              {...form.register('isInstallment')}
              className="h-4 w-4 accent-accent-500"
            />
            Es una deuda o compra en cuotas (ej. 3/48)
          </label>

          {isInstallment ? (
            <div className="mt-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field
                  id="expense-current-inst"
                  label="Cuota actual"
                  size="sm"
                  error={errors.currentInstallment?.message}
                >
                  <input
                    id="expense-current-inst"
                    type="text"
                    inputMode="numeric"
                    {...invalidProps('expense-current-inst', errors.currentInstallment?.message)}
                    {...form.register('currentInstallment')}
                    className="nido-input tabular-nums min-h-11"
                    placeholder="3"
                  />
                </Field>
                <Field
                  id="expense-total-inst"
                  label="Total de cuotas"
                  size="sm"
                  error={errors.totalInstallments?.message}
                >
                  <input
                    id="expense-total-inst"
                    type="text"
                    inputMode="numeric"
                    {...invalidProps('expense-total-inst', errors.totalInstallments?.message)}
                    {...form.register('totalInstallments')}
                    className="nido-input tabular-nums min-h-11"
                    placeholder="48"
                  />
                </Field>
              </div>
              <InstallmentHint period={period} current={currentInstallment} total={totalInstallments} />
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="expense-due-day" label="Día de vencimiento (opcional)" error={errors.dueDay?.message}>
            <input
              id="expense-due-day"
              type="text"
              inputMode="numeric"
              {...invalidProps('expense-due-day', errors.dueDay?.message)}
              {...form.register('dueDay')}
              className="nido-input tabular-nums"
              placeholder="Ej. 10"
            />
          </Field>

          <div className="flex items-end sm:pb-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-stone-ink">
              <input type="checkbox" {...form.register('isPaid')} className="h-4 w-4 accent-moss-700" />
              Marcar como pagado este mes
            </label>
          </div>
        </div>

        <Field id="expense-notes" label="Notas (opcional)">
          <textarea
            id="expense-notes"
            rows={2}
            {...form.register('notes')}
            className="nido-input"
            placeholder="Ej. Cargo automático tarjeta CMR o transferencia día 5"
          />
        </Field>

        <div className="flex items-center justify-end gap-3 border-t border-stone-subtle pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting} className="px-5">
            {isSubmitting ? 'Guardando...' : editingExpense ? 'Guardar cambios' : 'Agregar gasto'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
