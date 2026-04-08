'use client';

import type { VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { type buttonVariants } from '@/components/ui/button';

import { BrandButton } from '../custom-ui';

interface SubmitButtonProps extends VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  loadingText?: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}

export function SubmitButton({
  isLoading,
  loadingText,
  children,
  className = 'w-full',
  disabled,
  variant,
  size,
}: SubmitButtonProps) {
  return (
    <BrandButton
      type="submit"
      className={className}
      disabled={isLoading || disabled}
      variant={variant}
      size={size}
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 size-4 animate-spin" />
          {loadingText || 'Cargando...'}
        </>
      ) : (
        children
      )}
    </BrandButton>
  );
}
