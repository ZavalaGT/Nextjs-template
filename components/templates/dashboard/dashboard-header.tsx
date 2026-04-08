'use client';

import { Menu } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
  onMenuClick?: () => void;
  showMenuButton?: boolean;
  children?: ReactNode;
}

export function DashboardHeader({
  onMenuClick,
  showMenuButton = true,
  children,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
      {showMenuButton && (
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      )}
      <div className="flex flex-1 items-center justify-between">{children}</div>
    </header>
  );
}
