import { z } from 'zod';

export const nameSchema = z
  .string()
  .min(2, 'El nombre debe tener al menos 2 caracteres')
  .optional();

export type Name = z.infer<typeof nameSchema>;
