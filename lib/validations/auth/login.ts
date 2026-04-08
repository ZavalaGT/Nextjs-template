import { z } from 'zod';

import { emailSchema, passwordRequiredSchema } from '../fields';

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordRequiredSchema,
});

export type LoginFormData = z.infer<typeof loginSchema>;
