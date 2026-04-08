import { z } from 'zod';

export const roleNameSchema = z
  .string()
  .min(1, 'El nombre es requerido')
  .max(100, 'Máximo 100 caracteres');

export const roleDescriptionSchema = z
  .string()
  .min(1, 'La descripción es requerida')
  .max(255, 'Máximo 255 caracteres');

export const permissionIdsSchema = z.array(z.string());
