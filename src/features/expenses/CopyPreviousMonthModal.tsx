import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Copy } from 'lucide-react';
import { ModalDialog } from '../../shared/components/ModalDialog';
import type { CopyPreviewResponse, Period } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Badge, CategoryBadge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { SkeletonRows } from '../../shared/ui/Skeleton';
import { cn } from '../../shared/utils/cn';
import { getErrorMessage } from '../../shared/utils/errors';
import { pluralize } from '../../shared/utils/expense';
import { formatClp, formatPeriodLabel } from '../../shared/utils/format';
import { useExpensesStore } from './expenses.store';

interface CopyPreviousMonthModalProps {
  open: boolean;
  period: Period;
  onClose: () => void;
  onSuccess?: (copiedCount: number) => void;
}

export function CopyPreviousMonthModal({
  open,
  period,
  onClose,
  onSuccess,
}: CopyPreviousMonthModalProps) {
  const fetchCopyPreview = useExpensesStore((s) => s.fetchCopyPreview);
  const copyFromPrevious = useExpensesStore((s) => s.copyFromPrevious);
  const [preview, setPreview] = useState<CopyPreviewResponse | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setIsLoading(true);
    setError(null);

    fetchCopyPreview(period)
      .then((data) => {
        if (!active) return;
        setPreview(data);
        setSelectedIds(
          new Set(
            data.items
              .filter((item) => item.selectedByDefault)
              .map((item) => item.sourceExpense.id),
          ),
        );
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, 'No pudimos cargar el mes anterior.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, period, fetchCopyPreview]);

  const selectedTotalClp = useMemo(() => {
    if (!preview) return 0;
    return preview.items
      .filter((item) => selectedIds.has(item.sourceExpense.id))
      .reduce((acc, item) => acc + item.sourceExpense.amountClp, 0);
  }, [preview, selectedIds]);

  function toggleItem(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function handleConfirm() {
    if (selectedIds.size === 0) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await copyFromPrevious(Array.from(selectedIds), period);
      onSuccess?.(result.copiedCount);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No pudimos copiar los gastos.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  const sourceLabel = preview ? formatPeriodLabel(preview.sourcePeriod) : 'el mes anterior';
  const targetLabel = formatPeriodLabel(period);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Copiar gastos desde ${sourceLabel}`}
      description={`Selecciona qué gastos traer a ${targetLabel}. Las cuotas activas avanzan automáticamente y las terminadas se excluyen.`}
    >
      {error ? (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      ) : null}

      {isLoading ? (
        <SkeletonRows className="py-6" rowClassName="h-14" />
      ) : !preview || preview.items.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm font-semibold text-stone-ink">
            No hay gastos registrados en {sourceLabel}.
          </p>
          <p className="mt-1 text-sm text-stone-muted">
            Agrega tus primeros gastos directamente en {targetLabel}.
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {preview.items.map((item) => {
              const { sourceExpense, nextInstallment, totalInstallments, isFinished, alreadyCopied } =
                item;
              const disabled = isFinished || alreadyCopied;
              const checked = selectedIds.has(sourceExpense.id);

              return (
                <li key={sourceExpense.id}>
                  <label
                    className={cn(
                      'flex items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors',
                      disabled
                        ? 'cursor-not-allowed border-stone-subtle bg-stone-ground/60 opacity-75'
                        : checked
                          ? 'cursor-pointer border-pine-900/35 bg-pine-50/70'
                          : 'cursor-pointer border-stone-border bg-stone-surface hover:bg-stone-ground/50',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleItem(sourceExpense.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-pine-900"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-stone-ink">
                          {sourceExpense.name}
                        </span>
                        <span className="tabular-nums shrink-0 text-sm font-bold text-stone-ink">
                          {formatClp(sourceExpense.amountClp)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <CategoryBadge category={sourceExpense.category} />

                        {sourceExpense.isInstallment &&
                        sourceExpense.currentInstallment &&
                        totalInstallments ? (
                          isFinished ? (
                            <Badge tone="success">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Última cuota pagada ({sourceExpense.currentInstallment} de {totalInstallments})
                            </Badge>
                          ) : (
                            <Badge tone="accent">
                              {sourceExpense.currentInstallment}/{totalInstallments}
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              {nextInstallment}/{totalInstallments}
                            </Badge>
                          )
                        ) : null}

                        {alreadyCopied ? (
                          <Badge>Ya copiado en este mes</Badge>
                        ) : null}
                      </div>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-3 border-t border-stone-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <span className="text-stone-muted">Seleccionados: </span>
              <span className="tabular-nums font-bold text-stone-ink">
                {selectedIds.size} ({formatClp(selectedTotalClp)})
              </span>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <Button variant="secondary" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                disabled={selectedIds.size === 0 || isSubmitting}
                onClick={() => void handleConfirm()}
                className="px-5"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? 'Copiando...' : `Copiar ${pluralize(selectedIds.size, 'gasto')}`}
              </Button>
            </div>
          </div>
        </>
      )}
    </ModalDialog>
  );
}
