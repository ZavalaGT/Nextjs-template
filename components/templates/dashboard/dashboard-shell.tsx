'use client';

import { type ReactNode, useState } from 'react';

import { DashboardHeader } from './dashboard-header';
import { DashboardSidebar, type NavItem } from './dashboard-sidebar';

interface DashboardShellProps {
  children: ReactNode;
  navItems: NavItem[];
  sidebarHeader?: ReactNode;
  sidebarFooter?: ReactNode;
  headerContent?: ReactNode;
}

export function DashboardShell({
  children,
  navItems,
  sidebarHeader,
  sidebarFooter,
  headerContent,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar
        items={navItems}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        header={sidebarHeader}
        footer={sidebarFooter}
      />

      <div className="flex flex-1 flex-col">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)}>
          {headerContent}
        </DashboardHeader>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
