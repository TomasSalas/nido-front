import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ModalDialog } from '../../shared/components/ModalDialog';
import { SAVINGS_MOVEMENT_TYPES, type SavingsMovementType } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { Field, invalidProps } from '../../shared/ui/Field';
import { Input } from '../../shared/ui/Input';
import { MoneyInput } from '../../shared/ui/MoneyInput';
import { Select } from '../../shared/ui/Select';
import { getErrorMessage } from '../../shared/utils/errors';
import {
  formatClpInput,
  formatPeriodLabel,
  getCurrentPeriod,
  parseClpInput,
  stepPeriod,
} from '../../shared/utils/format';
import { MOVEMENT_LABELS } from './savings.labels';
import type { CreateSavingsMovementPayload } from './useSavings';

const movementSchema = z.object({
  type: z.enum(SAVINGS_MOVEMENT_TYPES),
  amountText: z.string().refine((value) => parseClpInput(value) > 0, 'Ingresa un monto mayor a $0.'),
  period: z.string(),
  note: z.string().trim().max(160, 'Máximo 160 caracteres.'),
});

type MovementValues = z.infer<typeof movementSchema>;

const TYPE_OPTIONS = SAVINGS_MOVEMENT_TYPES.map((type) => ({ value: type, label: MOVEMENT_LABELS[type] }));

/** From next month back to two years ago, newest first. Values are "year-month". */
function buildPeriodOptions() {
  const current = getCurrentPeriod();
  return Array.from({ length: 26 }, (_, index) => {
    const period = stepPeriod(current, 1 - index);
    return { value: `${period.year}-${period.month}`, label: formatPeriodLabel(period) };
  });
}

interface SavingsMovementModalProps {
  open: boolean;
  initialType: SavingsMovementType;
  onClose: () => void;
  onCreate: (payload: CreateSavingsMovementPayload) => Promise<void>;
}

export function SavingsMovementModal({ open, initialType, onClose, onCreate }: SavingsMovementModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const periodOptions = useMemo(buildPeriodOptions, []);
  const form = useForm<MovementValues>({
    resolver: zodResolver(movementSchema),
    mode: 'onTouched',
    defaultValues: { type: initialType, amountText: '', period: '', note: '' },
  });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (!open) return;
    const { year, month } = getCurrentPeriod();
    setSubmitError(null);
    form.reset({ type: initialType, amountText: '', period: `${year}-${month}`, note: '' });
  }, [open, initialType, form]);

  async function onSubmit(values: MovementValues) {
    setSubmitError(null);
    const [year = 0, month = 0] = values.period.split('-').map(Number);
    try {
      await onCreate({
        type: values.type,
        amountClp: parseClpInput(values.amountText),
        year,
        month,
        note: values.note || null,
      });
      onClose();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'No pudimos guardar el movimiento.'));
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Registrar movimiento"
      description="Para dinero que no pasa por la lista de gastos."
    >
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {submitError ? <Alert tone="error">{submitError}</Alert> : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="movement-type" label="Tipo">
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => <Select id="movement-type" {...field} options={TYPE_OPTIONS} />}
            />
          </Field>
          <Field id="movement-period" label="Mes">
            <Controller
              control={form.control}
              name="period"
              render={({ field }) => <Select id="movement-period" {...field} options={periodOptions} />}
            />
          </Field>
        </div>

        <Field id="movement-amount" label="Monto" error={errors.amountText?.message}>
          <MoneyInput
            id="movement-amount"
            {...invalidProps('movement-amount', errors.amountText?.message)}
            {...form.register('amountText', {
              onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                event.target.value = formatClpInput(event.target.value);
              },
            })}
            placeholder="100.000"
          />
        </Field>

        <Field id="movement-note" label="Detalle (opcional)" error={errors.note?.message}>
          <Input
            id="movement-note"
            {...invalidProps('movement-note', errors.note?.message)}
            {...form.register('note')}
            placeholder="Ej. Aguinaldo, intereses cuenta"
          />
        </Field>

        <div className="flex items-center justify-end gap-3 border-t border-stone-subtle pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar movimiento'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
