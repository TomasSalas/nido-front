import { Copy, Plus } from 'lucide-react';
import { Button } from '../../shared/ui/Button';

interface MonthActionsProps {
  canCopyPrevious: boolean;
  onCopyPrevious: () => void;
  onCreate: () => void;
}

/** Page-header actions shared by the dashboard and the expenses ledger. */
export function MonthActions({ canCopyPrevious, onCopyPrevious, onCreate }: MonthActionsProps) {
  return (
    <>
      {canCopyPrevious ? (
        <Button variant="secondary" onClick={onCopyPrevious}>
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copiar mes anterior
        </Button>
      ) : null}
      <Button onClick={onCreate}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Nuevo gasto
      </Button>
    </>
  );
}
