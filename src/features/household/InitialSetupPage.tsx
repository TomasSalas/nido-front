import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../shared/ui/Alert';
import { Wordmark } from '../../shared/ui/BrandMark';
import { getErrorMessage } from '../../shared/utils/errors';
import { useAuthStore } from '../auth/auth.store';
import { HouseholdIncomesForm } from './HouseholdIncomesForm';

export function InitialSetupPage() {
  const household = useAuthStore((s) => s.household);
  const members = useAuthStore((s) => s.members);
  const user = useAuthStore((s) => s.user);
  const updateHouseholdIncomes = useAuthStore((s) => s.updateHouseholdIncomes);
  const navigate = useNavigate();
  const [skipError, setSkipError] = useState<string | null>(null);

  async function handleSkip() {
    setSkipError(null);
    try {
      // Saving current values marks the household as configured.
      await updateHouseholdIncomes(
        members.map((member) => ({ userId: member.id, monthlyIncomeClp: member.monthlyIncomeClp })),
      );
      navigate('/', { replace: true });
    } catch (err) {
      setSkipError(getErrorMessage(err, 'No pudimos continuar. Intenta nuevamente.'));
    }
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-stone-ground px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-8 flex items-baseline justify-between gap-3">
          <Wordmark size="lg" />
          <span className="text-sm text-stone-muted">{household?.name}</span>
        </div>

        <section className="nido-card p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-stone-ink sm:text-3xl">
            Sueldos mensuales del hogar
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-muted">
            Ingresa el sueldo líquido de cada integrante en CLP para calcular tu saldo disponible
            mes a mes. Puedes editarlos cuando quieras en <strong>Mi Nido</strong>.
          </p>

          <div className="mt-6">
            <HouseholdIncomesForm
              members={members}
              currentUserId={user?.id}
              submitLabel="Guardar y comenzar"
              onSave={updateHouseholdIncomes}
              onSaved={() => navigate('/', { replace: true })}
            />
          </div>

          {skipError ? (
            <Alert tone="error" className="mt-4">
              {skipError}
            </Alert>
          ) : null}

          <div className="mt-4 text-right">
            <button
              type="button"
              onClick={() => void handleSkip()}
              className="text-xs font-semibold text-stone-muted underline underline-offset-4 hover:text-stone-ink"
            >
              Configurar sueldos más tarde
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
