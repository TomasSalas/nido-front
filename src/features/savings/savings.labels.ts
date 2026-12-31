import type { SavingsMovementType } from '../../shared/types/domain';

export const MOVEMENT_LABELS: Record<SavingsMovementType, string> = {
  initial: 'Saldo inicial',
  deposit: 'Depósito',
  withdrawal: 'Retiro',
  interest: 'Intereses',
};
