import type { ReactNode } from 'react';

import { PageHeader } from './page-header';

interface PageTemplateProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function PageTemplate({
  title,
  description,
  actions,
  children,
  className,
}: PageTemplateProps) {
  return (
    <div className={className}>
      <PageHeader title={title} description={description} actions={actions} />
      <div className="mt-6">{children}</div>
    </div>
  );
}
