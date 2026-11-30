'use client';

import { IconLogout } from '@tabler/icons-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/lib/actions/auth';
import { NAV_ITEMS, isActivePath } from '@/lib/navigation';

export default function Sidebar() {
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const isOpen = openedAt === pathname;

  const toggle = () => setOpenedAt(isOpen ? null : pathname);
  const close = () => setOpenedAt(null);

  return (
    <header className="navbar navbar-vertical navbar-expand-lg" data-bs-theme="dark">
      <div className="container-fluid">
        <button
          type="button"
          className="navbar-toggler"
          aria-controls="sidebar-menu"
          aria-expanded={isOpen}
          aria-label="Menü"
          onClick={toggle}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <Link href="/" className="navbar-brand gap-2" onClick={close}>
          <span className="brand-mark" aria-hidden="true">M</span>
          MEARN-Admin
        </Link>
        <div id="sidebar-menu" className={isOpen ? 'collapse navbar-collapse show' : 'collapse navbar-collapse'}>
          <nav aria-label="Hauptnavigation">
            <ul className="navbar-nav pt-lg-3">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = isActivePath(pathname, href);
                return (
                  <li key={href} className={active ? 'nav-item active' : 'nav-item'}>
                    <Link
                      href={href}
                      className="nav-link"
                      aria-current={active ? 'page' : undefined}
                      onClick={close}
                    >
                      <span className="nav-link-icon">
                        <Icon aria-hidden="true" />
                      </span>
                      <span className="nav-link-title">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <ul className="navbar-nav">
            <li className="nav-item">
              <form action={logout}>
                <button type="submit" className="nav-link w-100">
                  <span className="nav-link-icon">
                    <IconLogout aria-hidden="true" />
                  </span>
                  <span className="nav-link-title">Abmelden</span>
                </button>
              </form>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
