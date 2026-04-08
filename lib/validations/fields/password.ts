import { z } from 'zod';

/** Password with security requirements (for registration/reset) */
export const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .regex(/[A-Z]/, 'La contraseña debe contener al menos una mayúscula')
  .regex(/[a-z]/, 'La contraseña debe contener al menos una minúscula')
  .regex(/[0-9]/, 'La contraseña debe contener al menos un número');

/** Simple password (for login - just required) */
export const passwordRequiredSchema = z.string().min(1, 'La contraseña es requerida');

/** Current password (for change password) */
export const currentPasswordSchema = z
  .string()
  .min(1, 'La contraseña actual es requerida');

/** Confirm password */
export const confirmPasswordSchema = z.string().min(1, 'Confirma tu contraseña');

export type Password = z.infer<typeof passwordSchema>;
