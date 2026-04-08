'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { useThemeBrandColors } from '@/hooks/use-theme-custom';
import { cn } from '@/lib/utils';

const brandButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  {
    variants: {
      variant: {
        default:
          'bg-brand-primary text-brand-primary-foreground hover:bg-brand-primary/90',
        secondary:
          'bg-brand-secondary text-brand-secondary-foreground hover:bg-brand-secondary/90',
        outline:
          'border border-brand-primary text-brand-primary bg-background hover:bg-brand-primary/10',
        'outline-secondary':
          'border border-brand-secondary text-brand-secondary bg-background hover:bg-brand-secondary/10',
        destructive:
          'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
        ghost: 'text-brand-primary hover:bg-brand-primary/10',
        'ghost-secondary': 'text-brand-secondary hover:bg-brand-secondary/10',
        link: 'text-brand-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-xs': "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function BrandButton({
  className,
  variant = 'default',
  size = 'default',
  style,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof brandButtonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';
  const brandColors = useThemeBrandColors();

  const brandStyle = brandColors
    ? ({
        '--brand-primary': brandColors.primary,
        '--brand-secondary': brandColors.secondary,
        ...style,
      } as React.CSSProperties)
    : style;

  return (
    <Comp
      data-slot="brand-button"
      data-variant={variant}
      data-size={size}
      className={cn(brandButtonVariants({ variant, size, className }))}
      style={brandStyle}
      {...props}
    />
  );
}

export { BrandButton, brandButtonVariants };
