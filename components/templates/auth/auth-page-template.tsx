import type { ReactNode } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

type AuthVariant = 'default' | 'success' | 'error';

interface AuthPageTemplateProps {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  icon?: ReactNode;
  variant?: AuthVariant;
}

const variantStyles: Record<AuthVariant, { title?: string; iconBg?: string }> = {
  default: {},
  success: {
    iconBg: 'bg-green-100',
  },
  error: {
    title: 'text-destructive',
    iconBg: 'bg-red-100',
  },
};

export function AuthPageTemplate({
  title,
  description,
  children,
  footer,
  icon,
  variant = 'default',
}: AuthPageTemplateProps) {
  const styles = variantStyles[variant];

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {icon && (
            <div
              className={cn(
                'mx-auto mb-4 flex size-16 items-center justify-center rounded-full',
                styles.iconBg,
              )}
            >
              {icon}
            </div>
          )}
          <CardTitle className={cn('text-2xl', styles.title)}>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>{children}</CardContent>
        {footer && <div className="px-6 pb-6 text-center text-sm">{footer}</div>}
      </Card>
    </div>
  );
}
