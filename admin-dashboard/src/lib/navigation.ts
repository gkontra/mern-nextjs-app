import type { TablerIcon } from '@tabler/icons-react';
import { IconBooks, IconCategory, IconLayoutDashboard, IconMessageQuestion } from '@tabler/icons-react';

export type NavItem = {
  href: string;
  label: string;
  icon: TablerIcon;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: '/', label: 'Übersicht', icon: IconLayoutDashboard },
  { href: '/modules', label: 'Module', icon: IconBooks },
  { href: '/categories', label: 'Kategorien', icon: IconCategory },
  { href: '/questions', label: 'Fragen', icon: IconMessageQuestion },
];

export const isActivePath = (pathname: string, href: string): boolean =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
