'use client';

import {
  Controller,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from 'react-hook-form';

import { Field, FieldDescription, FieldError } from '@/components/ui/field';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

interface FormOTPFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: FieldPath<T>;
  length?: number;
  description?: string;
  disabled?: boolean;
}

export function FormOTPField<T extends FieldValues>({
  form,
  name,
  length = 6,
  description,
  disabled,
}: FormOTPFieldProps<T>) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          data-invalid={fieldState.invalid || undefined}
          className="flex flex-col items-center"
        >
          <InputOTP
            id={field.name}
            maxLength={length}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
            {...field}
          >
            <InputOTPGroup>
              {Array.from({ length }).map((_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
