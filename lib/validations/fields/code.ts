import { z } from 'zod';

export const codeSchema = z
  .string()
  .length(6, 'El código debe tener 6 dígitos')
  .regex(/^\d+$/, 'El código solo debe contener números');

export type Code = z.infer<typeof codeSchema>;
