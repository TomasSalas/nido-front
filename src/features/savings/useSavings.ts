import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/http';
import type { SavingsMovementType, SavingsOverview } from '../../shared/types/domain';
import { getErrorMessage } from '../../shared/utils/errors';

export interface CreateSavingsMovementPayload {
  type: SavingsMovementType;
  amountClp: number;
  year: number;
  month: number;
  note: string | null;
}

export function useSavings() {
  const [overview, setOverview] = useState<SavingsOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setOverview(await apiRequest<SavingsOverview>('/api/savings'));
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, 'No pudimos cargar los ahorros.'));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createMovement = useCallback(
    async (payload: CreateSavingsMovementPayload) => {
      await apiRequest('/api/savings', { method: 'POST', body: payload });
      await refresh();
    },
    [refresh],
  );

  const deleteMovement = useCallback(
    async (id: string) => {
      await apiRequest<void>(`/api/savings/${id}`, { method: 'DELETE' });
      await refresh();
    },
    [refresh],
  );

  return { overview, error, createMovement, deleteMovement };
}
