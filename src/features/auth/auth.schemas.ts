import { z } from 'zod';

const emailField = z.string().trim().email('Ingresa un correo electrónico válido.');

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Ingresa tu nombre (mínimo 2 caracteres).'),
    email: emailField,
    password: z.string().min(6, 'Usa al menos 6 caracteres para tu contraseña.'),
    householdMode: z.enum(['create', 'join']),
    householdName: z.string().trim().optional(),
    inviteCode: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.householdMode === 'create' && (data.householdName?.length ?? 0) < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['householdName'],
        message: 'Ponle un nombre a tu Nido (ej. Casa Pérez).',
      });
    }
    if (data.householdMode === 'join' && (data.inviteCode?.length ?? 0) < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['inviteCode'],
        message: 'Ingresa el código de invitación de tu pareja.',
      });
    }
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
