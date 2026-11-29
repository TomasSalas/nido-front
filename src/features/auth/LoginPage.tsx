import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Eye, EyeOff, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from './auth.store';

const loginSchema = z.object({
  email: z.string().trim().email('Ingresa un correo electrónico válido.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Ingresa tu nombre (mínimo 2 caracteres).'),
    email: z.string().trim().email('Ingresa un correo electrónico válido.'),
    password: z.string().min(6, 'Usa al menos 6 caracteres para tu contraseña.'),
    householdMode: z.enum(['create', 'join']),
    householdName: z.string().trim().optional(),
    inviteCode: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.householdMode === 'create' && (!data.householdName || data.householdName.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['householdName'],
        message: 'Ponle un nombre a tu Nido (ej. Casa Tomás y Javiera).',
      });
    }
    if (data.householdMode === 'join' && (!data.inviteCode || data.inviteCode.length < 4)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['inviteCode'],
        message: 'Ingresa el código de invitación de tu pareja.',
      });
    }
  });

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { login, register: registerAccount } = useAuthStore();
  const navigate = useNavigate();

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      householdMode: 'create',
      householdName: '',
      inviteCode: '',
    },
  });

  const householdMode = registerForm.watch('householdMode');

  async function onLoginSubmit(values: LoginValues) {
    setServerError(null);
    try {
      await login(values.email, values.password);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No pudimos iniciar sesión.');
    }
  }

  async function onRegisterSubmit(values: RegisterValues) {
    setServerError(null);
    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
        ...(values.householdMode === 'create'
          ? { householdName: values.householdName }
          : { inviteCode: values.inviteCode?.toUpperCase() }),
      });
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No pudimos crear tu cuenta.');
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-stone-ground lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand Panel: compact Oxford Navy header on mobile, full editorial split on desktop */}
      <section className="flex flex-col justify-between bg-pine-900 px-6 py-5 text-pine-ink sm:px-10 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between lg:justify-start lg:gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-ground text-pine-900 shadow-xs lg:h-11 lg:w-11">
              <Home className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block font-display text-xl font-bold tracking-tight text-white lg:text-2xl">
                Nido
              </span>
              <span className="block text-xs text-pine-200 lg:hidden">
                Cuentas claras en pareja
              </span>
            </div>
          </div>
        </div>

        <div className="hidden max-w-lg lg:block">
          <h1 className="font-display text-4xl font-semibold leading-tight text-white">
            Las cuentas del mes, claras para los dos.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-pine-150">
            Lleva el resumen mensual de tu hogar en pesos chilenos, sigue tus créditos en cuotas y
            copia el mes anterior en un clic para avanzar de cuota sin volver a escribir todo.
          </p>

          {/* Realistic Product Mechanism Preview (desktop only) */}
          <div className="mt-8 rounded-2xl border border-white/12 bg-pine-950/60 p-5">
            <div className="flex items-center justify-between text-xs text-pine-300">
              <span>Ejemplo de traspaso mensual</span>
              <span className="tabular-nums font-semibold text-terracotta-200">Automático</span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Crédito Banco Estado</p>
                <p className="mt-0.5 text-xs text-pine-200">Créditos y cuotas</p>
              </div>
              <div className="text-right">
                <p className="tabular-nums text-sm font-bold text-white">$185.000</p>
                <p className="tabular-nums mt-0.5 inline-flex items-center gap-1 rounded-md bg-terracotta-500/25 px-2 py-0.5 text-xs font-semibold text-terracotta-200">
                  3/48 <ArrowRight className="h-3 w-3" aria-hidden="true" /> 4/48
                </p>
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/12 rounded-full bg-terracotta-200" />
            </div>
          </div>
        </div>

        <p className="hidden text-xs text-pine-300 lg:block">
          Un solo espacio compartido para ambos integrantes del hogar.
        </p>
      </section>

      {/* Authentication Form Panel — immediately visible above the fold on mobile */}
      <main className="flex flex-1 items-start justify-center px-5 py-7 sm:items-center sm:px-10 lg:py-10">
        <div className="w-full max-w-md rounded-2xl border border-stone-border bg-stone-surface p-6 shadow-xs sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <div
            role="tablist"
            aria-label="Tipo de acceso"
            className="grid grid-cols-2 rounded-xl bg-stone-subtle p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => {
                setTab('login');
                setServerError(null);
              }}
              className={`min-h-11 rounded-lg text-sm font-semibold transition-colors ${
                tab === 'login'
                  ? 'bg-stone-surface text-stone-ink shadow-xs'
                  : 'text-stone-muted hover:text-stone-ink'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => {
                setTab('register');
                setServerError(null);
              }}
              className={`min-h-11 rounded-lg text-sm font-semibold transition-colors ${
                tab === 'register'
                  ? 'bg-stone-surface text-stone-ink shadow-xs'
                  : 'text-stone-muted hover:text-stone-ink'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {serverError ? (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-crimson-700/25 bg-crimson-100 px-4 py-3 text-sm font-medium text-crimson-700"
            >
              {serverError}
            </div>
          ) : null}

          {tab === 'login' ? (
            <form
              onSubmit={loginForm.handleSubmit(onLoginSubmit)}
              className="mt-6 space-y-5"
              noValidate
            >
              <div>
                <h2 className="text-2xl font-semibold text-stone-ink">
                  Bienvenido de vuelta
                </h2>
                <p className="mt-1 text-sm text-stone-muted">
                  Ingresa con tu correo para revisar los gastos del mes.
                </p>
              </div>

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-semibold text-stone-ink"
                >
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-invalid={Boolean(loginForm.formState.errors.email)}
                  aria-describedby={loginForm.formState.errors.email ? 'login-email-err' : undefined}
                  {...loginForm.register('email')}
                  className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5 text-stone-ink placeholder:text-stone-muted/70"
                  placeholder="tomas@nido.cl"
                />
                {loginForm.formState.errors.email ? (
                  <p id="login-email-err" className="mt-1.5 text-xs font-medium text-crimson-700">
                    {loginForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-semibold text-stone-ink"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    aria-invalid={Boolean(loginForm.formState.errors.password)}
                    aria-describedby={
                      loginForm.formState.errors.password ? 'login-password-err' : undefined
                    }
                    {...loginForm.register('password')}
                    className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface pl-3.5 pr-12 text-stone-ink"
                    placeholder="Tu contraseña"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-stone-muted hover:text-stone-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {loginForm.formState.errors.password ? (
                  <p id="login-password-err" className="mt-1.5 text-xs font-medium text-crimson-700">
                    {loginForm.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={loginForm.formState.isSubmitting}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pine-900 px-5 font-semibold text-white transition-colors hover:bg-pine-800 disabled:opacity-60"
              >
                {loginForm.formState.isSubmitting ? 'Ingresando...' : 'Entrar a mi Nido'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
              className="mt-6 space-y-4"
              noValidate
            >
              <div>
                <h2 className="text-2xl font-semibold text-stone-ink">
                  Crea tu espacio compartido
                </h2>
                <p className="mt-1 text-sm text-stone-muted">
                  Arma un Nido nuevo o únete al de tu pareja con su código.
                </p>
              </div>

              <div>
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-sm font-semibold text-stone-ink"
                >
                  Tu nombre
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  aria-invalid={Boolean(registerForm.formState.errors.name)}
                  {...registerForm.register('name')}
                  className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5"
                  placeholder="Ej. Tomás"
                />
                {registerForm.formState.errors.name ? (
                  <p className="mt-1 text-xs font-medium text-crimson-700">
                    {registerForm.formState.errors.name.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-sm font-semibold text-stone-ink"
                >
                  Correo electrónico
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-invalid={Boolean(registerForm.formState.errors.email)}
                  {...registerForm.register('email')}
                  className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5"
                  placeholder="tu@correo.cl"
                />
                {registerForm.formState.errors.email ? (
                  <p className="mt-1 text-xs font-medium text-crimson-700">
                    {registerForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="mb-1.5 block text-sm font-semibold text-stone-ink"
                >
                  Contraseña
                </label>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  aria-invalid={Boolean(registerForm.formState.errors.password)}
                  {...registerForm.register('password')}
                  className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5"
                  placeholder="Mínimo 6 caracteres"
                />
                {registerForm.formState.errors.password ? (
                  <p className="mt-1 text-xs font-medium text-crimson-700">
                    {registerForm.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <fieldset className="space-y-2.5 pt-1">
                <legend className="text-sm font-semibold text-stone-ink">
                  ¿Cómo quieres comenzar?
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-border bg-stone-surface px-3.5 py-2.5 text-sm font-medium has-checked:border-pine-900 has-checked:bg-pine-50">
                    <input
                      type="radio"
                      value="create"
                      {...registerForm.register('householdMode')}
                      className="accent-pine-900"
                    />
                    <span>Crear Nido</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-border bg-stone-surface px-3.5 py-2.5 text-sm font-medium has-checked:border-pine-900 has-checked:bg-pine-50">
                    <input
                      type="radio"
                      value="join"
                      {...registerForm.register('householdMode')}
                      className="accent-pine-900"
                    />
                    <span>Tengo código</span>
                  </label>
                </div>
              </fieldset>

              {householdMode === 'create' ? (
                <div>
                  <label
                    htmlFor="reg-household-name"
                    className="mb-1.5 block text-sm font-semibold text-stone-ink"
                  >
                    Nombre del hogar
                  </label>
                  <input
                    id="reg-household-name"
                    type="text"
                    enterKeyHint="done"
                    aria-invalid={Boolean(registerForm.formState.errors.householdName)}
                    {...registerForm.register('householdName')}
                    className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5"
                    placeholder="Ej. Casa Tomás y Javiera"
                  />
                  {registerForm.formState.errors.householdName ? (
                    <p className="mt-1 text-xs font-medium text-crimson-700">
                      {registerForm.formState.errors.householdName.message}
                    </p>
                  ) : null}
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="reg-invite-code"
                    className="mb-1.5 block text-sm font-semibold text-stone-ink"
                  >
                    Código de invitación
                  </label>
                  <input
                    id="reg-invite-code"
                    type="text"
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    enterKeyHint="done"
                    aria-invalid={Boolean(registerForm.formState.errors.inviteCode)}
                    {...registerForm.register('inviteCode')}
                    className="min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface px-3.5 uppercase tracking-widest"
                    placeholder="Ej. NIDO26"
                  />
                  {registerForm.formState.errors.inviteCode ? (
                    <p className="mt-1 text-xs font-medium text-crimson-700">
                      {registerForm.formState.errors.inviteCode.message}
                    </p>
                  ) : null}
                </div>
              )}

              <button
                type="submit"
                disabled={registerForm.formState.isSubmitting}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pine-900 px-5 font-semibold text-white transition-colors hover:bg-pine-800 disabled:opacity-60"
              >
                {registerForm.formState.isSubmitting ? 'Creando cuenta...' : 'Crear cuenta y entrar'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
