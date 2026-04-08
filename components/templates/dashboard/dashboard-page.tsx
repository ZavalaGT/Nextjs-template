import type { ReactNode } from 'react';

import { PageHeader } from '../page/page-header';

interface DashboardPageProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function DashboardPage({
  title,
  description,
  actions,
  children,
}: DashboardPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  );
}
