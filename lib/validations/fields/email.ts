import { z } from 'zod';

export const emailSchema = z.string().email('Correo electrónico inválido');

export type Email = z.infer<typeof emailSchema>;
