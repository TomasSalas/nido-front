import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ModalDialog } from '../../shared/components/ModalDialog';
import { EXPENSE_CATEGORIES, type Expense, type Period } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { Field, invalidProps } from '../../shared/ui/Field';
import { Input } from '../../shared/ui/Input';
import { MoneyInput } from '../../shared/ui/MoneyInput';
import { Select } from '../../shared/ui/Select';
import { Textarea } from '../../shared/ui/Textarea';
import { Toggle } from '../../shared/ui/Toggle';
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
      .refine((val) => /\d/.test(val), 'Ingresa un monto (puede ser 0).'),
    isInstallment: z.boolean(),
    currentInstallment: z.string().trim().optional(),
    totalInstallments: z.string().trim().optional(),
    dueDay: z.string().trim().optional(),
    clientNumber: z.string().trim().optional(),
    isPaid: z.boolean(),
    fromSavings: z.boolean(),
    notes: z.string().trim().max(500, 'Máximo 500 caracteres.').optional(),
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

    // Hidden and discarded for installments, so its limit only applies otherwise.
    if (!data.isInstallment && (data.clientNumber ?? '').length > 60) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['clientNumber'],
        message: 'Máximo 60 caracteres.',
      });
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

const CATEGORY_OPTIONS = EXPENSE_CATEGORIES.map((category) => ({
  value: category,
  label: CATEGORY_META[category].label,
}));

const EMPTY_FORM: ExpenseFormValues = {
  name: '',
  category: 'creditos',
  amountText: '',
  isInstallment: false,
  currentInstallment: '1',
  totalInstallments: '12',
  dueDay: '',
  clientNumber: '',
  isPaid: false,
  fromSavings: false,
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
    clientNumber: expense.clientNumber ?? '',
    isPaid: expense.isPaid,
    fromSavings: expense.paidFrom === 'ahorros',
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
    paidFrom: values.fromSavings && values.category !== 'ahorro' ? 'ahorros' : 'sueldo',
    dueDay: parseOptionalInt(values.dueDay),
    clientNumber: values.isInstallment ? null : values.clientNumber || null,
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
  onDelete: (expense: Expense) => void;
}

export function ExpenseFormModal({ open, period, editingExpense, onClose, onDelete }: ExpenseFormModalProps) {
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
  const isSavingsDeposit = form.watch('category') === 'ahorro';
  const fromSavings = form.watch('fromSavings');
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
      title={editingExpense ? 'Editar gasto' : `Nuevo gasto en ${formatPeriodLabel(period).toLowerCase()}`}
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {submitError ? <Alert tone="error">{submitError}</Alert> : null}

        <Field id="expense-name" label="Nombre del gasto" error={errors.name?.message}>
          <Input
            id="expense-name"
            autoFocus
            enterKeyHint="next"
            {...invalidProps('expense-name', errors.name?.message)}
            {...form.register('name')}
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
            <Controller
              control={form.control}
              name="category"
              render={({ field }) => (
                <Select
                  id="expense-category"
                  ref={field.ref}
                  value={field.value}
                  options={CATEGORY_OPTIONS}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </Field>
        </div>

        <div className="rounded-lg border border-stone-border bg-stone-ground/70 p-4">
          <Toggle
            {...form.register('isInstallment')}
            label="Es en cuotas"
          />

          {isInstallment ? (
            <div className="mt-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field
                  id="expense-current-inst"
                  label="Cuota actual"
                  size="sm"
                  error={errors.currentInstallment?.message}
                >
                  <Input
                    id="expense-current-inst"
                    inputMode="numeric"
                    {...invalidProps('expense-current-inst', errors.currentInstallment?.message)}
                    {...form.register('currentInstallment')}
                    className="tabular-nums min-h-11"
                    placeholder="3"
                  />
                </Field>
                <Field
                  id="expense-total-inst"
                  label="Total de cuotas"
                  size="sm"
                  error={errors.totalInstallments?.message}
                >
                  <Input
                    id="expense-total-inst"
                    inputMode="numeric"
                    {...invalidProps('expense-total-inst', errors.totalInstallments?.message)}
                    {...form.register('totalInstallments')}
                    className="tabular-nums min-h-11"
                    placeholder="48"
                  />
                </Field>
              </div>
              <InstallmentHint period={period} current={currentInstallment} total={totalInstallments} />
            </div>
          ) : null}
        </div>

        <div className="rounded-lg border border-stone-border bg-stone-ground/70 p-4">
          {isSavingsDeposit ? (
            <p className="text-sm text-stone-muted">
              Al marcarlo como pagado, este monto se suma a sus ahorros.
            </p>
          ) : (
            <>
              <Toggle
                {...form.register('fromSavings')}
                aria-describedby="expense-from-savings-hint"
                label="Se paga con los ahorros"
              />
              <p id="expense-from-savings-hint" className="mt-2 text-xs text-stone-muted">
                {fromSavings
                  ? 'No descuenta del sueldo. Baja el saldo de ahorros al marcarlo como pagado.'
                  : 'Se paga con el sueldo del mes.'}
              </p>
            </>
          )}
        </div>

        {!isInstallment ? (
          <Field
            id="expense-client-number"
            label="N° de cliente (opcional)"
            error={errors.clientNumber?.message}
          >
            <Input
              id="expense-client-number"
              autoComplete="off"
              {...invalidProps('expense-client-number', errors.clientNumber?.message)}
              {...form.register('clientNumber')}
              placeholder="Ej. 1234567-8, como aparece en la boleta"
            />
          </Field>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="expense-due-day" label="Día de vencimiento (opcional)" error={errors.dueDay?.message}>
            <Input
              id="expense-due-day"
              inputMode="numeric"
              {...invalidProps('expense-due-day', errors.dueDay?.message)}
              {...form.register('dueDay')}
              className="tabular-nums"
              placeholder="Ej. 10"
            />
          </Field>

          <div className="flex items-end sm:pb-3">
            <Toggle {...form.register('isPaid')} label="Pagado este mes" />
          </div>
        </div>

        <Field id="expense-notes" label="Notas (opcional)" error={errors.notes?.message}>
          <Textarea
            id="expense-notes"
            {...invalidProps('expense-notes', errors.notes?.message)}
            {...form.register('notes')}
            placeholder="Ej. Cargo automático tarjeta CMR o transferencia día 5"
          />
        </Field>

        <div className="flex items-center justify-end gap-3 border-t border-stone-subtle pt-4">
          {editingExpense ? (
            <Button
              variant="ghost-danger"
              className="-ml-5 mr-auto"
              onClick={() => onDelete(editingExpense)}
            >
              Eliminar
            </Button>
          ) : null}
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
