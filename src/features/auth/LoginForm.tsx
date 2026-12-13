import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../shared/ui/Button';
import { Field, invalidProps } from '../../shared/ui/Field';
import { PasswordInput } from './PasswordInput';
import { loginSchema, type LoginValues } from './auth.schemas';

interface LoginFormProps {
  onSubmit: (values: LoginValues) => Promise<void>;
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  });
  const { errors, isSubmitting } = form.formState;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="pb-1">
        <h2 className="text-3xl font-bold text-stone-ink">Entrar</h2>
        <p className="mt-1 text-sm text-stone-muted">
          Ingresa con tu correo para revisar los gastos del mes.
        </p>
      </div>

      <Field id="login-email" label="Correo electrónico" error={errors.email?.message}>
        <input
          id="login-email"
          type="email"
          autoComplete="username"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          {...invalidProps('login-email', errors.email?.message)}
          {...form.register('email')}
          className="nido-input"
          placeholder="tu@correo.cl"
        />
      </Field>

      <Field id="login-password" label="Contraseña" error={errors.password?.message}>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          enterKeyHint="done"
          {...invalidProps('login-password', errors.password?.message)}
          {...form.register('password')}
          placeholder="Tu contraseña"
        />
      </Field>

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Ingresando...' : 'Entrar a mi Nido'}
      </Button>
    </form>
  );
}
