import { useState } from 'react';
import { ModalDialog } from '../../shared/components/ModalDialog';
import type { Expense } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { getErrorMessage } from '../../shared/utils/errors';
import { getInstallment } from '../../shared/utils/expense';
import { formatClp } from '../../shared/utils/format';
import { useExpensesStore } from './expenses.store';

interface DeleteExpenseDialogProps {
  expense: Expense | null;
  onClose: () => void;
}

export function DeleteExpenseDialog({ expense, onClose }: DeleteExpenseDialogProps) {
  const deleteExpense = useExpensesStore((s) => s.deleteExpense);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClose() {
    setError(null);
    onClose();
  }

  async function handleConfirm() {
    if (!expense) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteExpense(expense.id);
      handleClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No pudimos eliminar el gasto.'));
    } finally {
      setIsDeleting(false);
    }
  }

  const installment = expense ? getInstallment(expense) : null;

  return (
    <ModalDialog
      open={Boolean(expense)}
      onClose={handleClose}
      lightDismiss
      title="Eliminar gasto"
      description="Esta acción quita el gasto únicamente del mes seleccionado."
    >
      {expense ? (
        <div className="space-y-5">
          {error ? <Alert tone="error">{error}</Alert> : null}

          <div className="rounded-lg border border-stone-border bg-stone-ground p-4">
            <p className="text-sm font-semibold text-stone-ink">{expense.name}</p>
            <p className="tabular-nums mt-1 text-sm text-stone-muted">
              {formatClp(expense.amountClp)}
              {installment ? `, cuota ${installment.current} de ${installment.total}` : ''}
            </p>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button variant="secondary" autoFocus onClick={handleClose}>
              Cancelar
            </Button>
            <Button variant="danger" disabled={isDeleting} onClick={() => void handleConfirm()}>
              {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
            </Button>
          </div>
        </div>
      ) : null}
    </ModalDialog>
  );
}
