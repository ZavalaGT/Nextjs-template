import { z } from 'zod';

import { permissionIdsSchema, roleDescriptionSchema, roleNameSchema } from './fields';

export const roleFormSchema = z.object({
  name: roleNameSchema,
  description: roleDescriptionSchema,
  permission_codes: permissionIdsSchema,
});

export type RoleFormData = z.infer<typeof roleFormSchema>;
