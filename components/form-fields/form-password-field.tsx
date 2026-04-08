'use client';

import { Eye, EyeOff } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import {
  Controller,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface FormPasswordFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  description?: string;
  autoComplete?: 'current-password' | 'new-password';
  disabled?: boolean;
  showToggle?: boolean;
  labelAction?: ReactNode;
}

export function FormPasswordField<T extends FieldValues>({
  form,
  name,
  label,
  placeholder = '********',
  description,
  autoComplete = 'current-password',
  disabled,
  showToggle = true,
  labelAction,
}: FormPasswordFieldProps<T>) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            {labelAction}
          </div>
          <div className="relative">
            <Input
              id={field.name}
              type={showPassword ? 'text' : 'password'}
              placeholder={placeholder}
              autoComplete={autoComplete}
              disabled={disabled}
              className={showToggle ? 'pr-10' : undefined}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            {showToggle && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute right-1 top-1/2 -translate-y-1/2"
                onClick={() => setShowPassword(!showPassword)}
                disabled={disabled}
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
                <span className="sr-only">
                  {showPassword ? 'Ocultar contrasena' : 'Mostrar contrasena'}
                </span>
              </Button>
            )}
          </div>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
