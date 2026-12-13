import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../shared/ui/Alert';
import { Wordmark } from '../../shared/ui/BrandMark';
import { cn } from '../../shared/utils/cn';
import { getErrorMessage } from '../../shared/utils/errors';
import { AuthBrandPanel } from './AuthBrandPanel';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { useAuthStore } from './auth.store';
import type { LoginValues, RegisterValues } from './auth.schemas';

type AuthTab = 'login' | 'register';

const TABS: { id: AuthTab; label: string }[] = [
  { id: 'login', label: 'Iniciar sesión' },
  { id: 'register', label: 'Crear cuenta' },
];

export function LoginPage() {
  const [tab, setTab] = useState<AuthTab>('login');
  const [serverError, setServerError] = useState<string | null>(null);
  const login = useAuthStore((s) => s.login);
  const registerAccount = useAuthStore((s) => s.register);
  const navigate = useNavigate();

  function selectTab(next: AuthTab) {
    setTab(next);
    setServerError(null);
  }

  async function runAuth(action: () => Promise<void>, fallback: string) {
    setServerError(null);
    try {
      await action();
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, fallback));
    }
  }

  const handleLogin = (values: LoginValues) =>
    runAuth(() => login(values.email, values.password), 'No pudimos iniciar sesión.');

  const handleRegister = (values: RegisterValues) =>
    runAuth(
      () =>
        registerAccount({
          name: values.name,
          email: values.email,
          password: values.password,
          ...(values.householdMode === 'create'
            ? { householdName: values.householdName }
            : { inviteCode: values.inviteCode?.toUpperCase() }),
        }),
      'No pudimos crear tu cuenta.',
    );

  return (
    <div className="flex min-h-dvh flex-col bg-stone-ground lg:grid lg:grid-cols-[1.05fr_1fr]">
      <AuthBrandPanel />

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-12 sm:px-10">
        <div className="mb-8 w-full max-w-md lg:hidden">
          <Wordmark size="lg" />
          <p className="mt-3 text-lg font-semibold leading-snug">Las cuentas del mes, claras para los dos.</p>
        </div>

        <div className="w-full max-w-md">
          <div role="tablist" aria-label="Tipo de acceso" className="flex gap-7 border-b border-stone-border">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                id={`auth-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="auth-panel"
                onClick={() => selectTab(id)}
                className={cn(
                  '-mb-px min-h-11 border-b-[3px] text-[15px] font-semibold transition-colors',
                  tab === id
                    ? 'border-stone-ink text-stone-ink'
                    : 'border-transparent text-stone-muted hover:text-stone-ink',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {serverError ? (
            <Alert tone="error" className="mt-5">
              {serverError}
            </Alert>
          ) : null}

          <div id="auth-panel" role="tabpanel" aria-labelledby={`auth-tab-${tab}`} className="mt-6">
            {tab === 'login' ? <LoginForm onSubmit={handleLogin} /> : <RegisterForm onSubmit={handleRegister} />}
          </div>
        </div>
      </main>
    </div>
  );
}
