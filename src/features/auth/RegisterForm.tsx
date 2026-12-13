import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../shared/ui/Button';
import { Field, invalidProps } from '../../shared/ui/Field';
import { PasswordInput } from './PasswordInput';
import { registerSchema, type RegisterValues } from './auth.schemas';

interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => Promise<void>;
}

const MODE_OPTION_CLASS =
  'flex cursor-pointer items-center gap-2 rounded-lg border border-stone-border bg-stone-surface px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-pine-300 has-checked:border-pine-900 has-checked:bg-pine-50';

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const form = useForm<RegisterValues>({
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
  const { errors, isSubmitting } = form.formState;
  const householdMode = form.watch('householdMode');

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="pb-1">
        <h2 className="text-3xl font-bold text-stone-ink">Crear cuenta</h2>
        <p className="mt-1 text-sm text-stone-muted">
          Arma un Nido nuevo o únete al de tu pareja con su código.
        </p>
      </div>

      <Field id="reg-name" label="Tu nombre" error={errors.name?.message}>
        <input
          id="reg-name"
          type="text"
          autoComplete="name"
          enterKeyHint="next"
          {...invalidProps('reg-name', errors.name?.message)}
          {...form.register('name')}
          className="nido-input"
          placeholder="Ej. Camila"
        />
      </Field>

      <Field id="reg-email" label="Correo electrónico" error={errors.email?.message}>
        <input
          id="reg-email"
          type="email"
          autoComplete="username"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          {...invalidProps('reg-email', errors.email?.message)}
          {...form.register('email')}
          className="nido-input"
          placeholder="tu@correo.cl"
        />
      </Field>

      <Field id="reg-password" label="Contraseña" error={errors.password?.message}>
        <PasswordInput
          id="reg-password"
          autoComplete="new-password"
          enterKeyHint="next"
          {...invalidProps('reg-password', errors.password?.message)}
          {...form.register('password')}
          placeholder="Mínimo 6 caracteres"
        />
      </Field>

      <fieldset className="space-y-2.5">
        <legend className="mb-1.5 text-sm font-semibold text-stone-ink">¿Cómo quieres comenzar?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          <label className={MODE_OPTION_CLASS}>
            <input type="radio" value="create" {...form.register('householdMode')} className="accent-pine-900" />
            <span>Crear Nido</span>
          </label>
          <label className={MODE_OPTION_CLASS}>
            <input type="radio" value="join" {...form.register('householdMode')} className="accent-pine-900" />
            <span>Tengo código</span>
          </label>
        </div>
      </fieldset>

      {householdMode === 'create' ? (
        <Field id="reg-household-name" label="Nombre del hogar" error={errors.householdName?.message}>
          <input
            id="reg-household-name"
            type="text"
            enterKeyHint="done"
            {...invalidProps('reg-household-name', errors.householdName?.message)}
            {...form.register('householdName')}
            className="nido-input"
            placeholder="Ej. Casa Pérez"
          />
        </Field>
      ) : (
        <Field id="reg-invite-code" label="Código de invitación" error={errors.inviteCode?.message}>
          <input
            id="reg-invite-code"
            type="text"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="done"
            {...invalidProps('reg-invite-code', errors.inviteCode?.message)}
            {...form.register('inviteCode')}
            className="nido-input font-semibold uppercase tracking-[0.2em]"
            placeholder="Ej. NIDO26"
          />
        </Field>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta y entrar'}
      </Button>
    </form>
  );
}
