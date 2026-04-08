'use client';

import { Home, Key, LayoutDashboard, Mail, Shield, User, Users } from 'lucide-react';

import type { NavItem } from '@/components/templates/dashboard/dashboard-sidebar';
import type { UserRole } from '@/types/auth';

const sharedItems: NavItem[] = [
  { title: 'Perfil', href: '/profile', icon: <User className="h-4 w-4" /> },
  {
    title: 'Cambiar contraseña',
    href: '/profile/change_password',
    icon: <Key className="h-4 w-4" />,
  },
  {
    title: 'Cambiar email',
    href: '/profile/change-email',
    icon: <Mail className="h-4 w-4" />,
  },
];

const roleItems: Partial<Record<UserRole, NavItem[]>> = {
  admin: [
    {
      title: 'Dashboard',
      href: '/admin/dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      title: 'Usuarios',
      href: '/admin/users',
      icon: <Users className="h-4 w-4" />,
    },
    {
      title: 'Roles',
      href: '/admin/roles',
      icon: <Shield className="h-4 w-4" />,
    },
  ],
  administrator: [
    {
      title: 'Dashboard',
      href: '/admin/dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      title: 'Usuarios',
      href: '/admin/users',
      icon: <Users className="h-4 w-4" />,
    },
    {
      title: 'Roles',
      href: '/admin/roles',
      icon: <Shield className="h-4 w-4" />,
    },
  ],
  user: [
    {
      title: 'Home',
      href: '/home',
      icon: <Home className="h-4 w-4" />,
    },
  ],
};

export function getNavItems(userType: string): NavItem[] {
  const role = userType as UserRole;
  return [...(roleItems[role] ?? []), ...sharedItems];
}
