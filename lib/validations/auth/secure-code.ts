import { z } from 'zod';

import { codeSchema } from '../fields';

export const secureCodeSchema = z.object({
  code: codeSchema,
});

export type SecureCodeFormData = z.infer<typeof secureCodeSchema>;
