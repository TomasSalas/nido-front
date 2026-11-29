import { useState } from 'react';
import { ModalDialog } from '../../shared/components/ModalDialog';
import type { Expense } from '../../shared/types/domain';
import { formatClp } from '../../shared/utils/format';
import { useExpensesStore } from './expenses.store';

interface DeleteExpenseDialogProps {
  expense: Expense | null;
  onClose: () => void;
}

export function DeleteExpenseDialog({ expense, onClose }: DeleteExpenseDialogProps) {
  const deleteExpense = useExpensesStore((s) => s.deleteExpense);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirm() {
    if (!expense) return;
    setIsDeleting(true);
    try {
      await deleteExpense(expense.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <ModalDialog
      open={Boolean(expense)}
      onClose={onClose}
      lightDismiss
      title="Eliminar gasto"
      description="Esta acción quita el gasto únicamente del mes seleccionado."
    >
      {expense ? (
        <div>
          <div className="rounded-xl border border-stone-border bg-stone-ground p-4">
            <p className="text-sm font-semibold text-stone-ink">{expense.name}</p>
            <p className="tabular-nums mt-1 text-sm text-stone-muted">
              {formatClp(expense.amountClp)}
              {expense.isInstallment && expense.currentInstallment && expense.totalInstallments
                ? ` · Cuota ${expense.currentInstallment}/${expense.totalInstallments}`
                : ''}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-end gap-3">
            <button
              type="button"
              autoFocus
              onClick={onClose}
              className="min-h-11 rounded-xl border border-stone-border bg-stone-surface px-4 text-sm font-semibold text-stone-ink hover:bg-stone-subtle"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirm}
              className="min-h-11 rounded-xl bg-crimson-700 px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
            </button>
          </div>
        </div>
      ) : null}
    </ModalDialog>
  );
}
