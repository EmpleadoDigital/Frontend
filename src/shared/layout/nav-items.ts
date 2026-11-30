import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Calendar,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  Shield,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import type { UserRole } from '@/core/auth/auth.types';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  roles: UserRole[];
  highlight?: boolean;
}

export function getNavItems(
  role: UserRole,
  labels?: { customerLabel?: string | null; resourceLabel?: string | null },
): NavItem[] {
  const customerName = labels?.customerLabel || 'Clientes';

  const items: NavItem[] = [
    {
      label: 'Copiloto Gemini',
      to: '/copilot',
      icon: Sparkles,
      roles: ['OWNER'],
      highlight: true,
    },
    {
      label: 'Inbox WhatsApp',
      to: '/inbox',
      icon: MessageSquare,
      roles: ['OWNER', 'STAFF'],
    },
    {
      label: 'Agenda',
      to: '/appointments',
      icon: Calendar,
      roles: ['OWNER', 'STAFF'],
    },
    {
      label: customerName,
      to: '/customers',
      icon: Users,
      roles: ['OWNER', 'STAFF'],
    },
    {
      label: 'Cobranza',
      to: '/payments',
      icon: Wallet,
      roles: ['OWNER'],
    },
    {
      label: 'Reportes',
      to: '/reports',
      icon: BarChart3,
      roles: ['OWNER'],
    },
    {
      label: 'Seguridad 2FA',
      to: '/settings/security',
      icon: Shield,
      roles: ['OWNER', 'STAFF', 'SUPER_ADMIN'],
    },
    {
      label: 'Planes y Cuotas',
      to: '/settings/billing',
      icon: CreditCard,
      roles: ['OWNER'],
    },
    {
      label: 'SuperAdmin',
      to: '/admin',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN'],
    },
  ];

  return items.filter((item) => item.roles.includes(role));
}
