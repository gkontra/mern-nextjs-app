import { IconLogout } from '@tabler/icons-react';
import Link from 'next/link';
import { logout } from '@/lib/actions/auth';
import { NAV_ITEMS } from '@/lib/navigation';

export default function SidebarFallback() {
  return (
    <header className="navbar navbar-vertical navbar-expand-lg" data-bs-theme="dark">
      <div className="container-fluid">
        <button
          type="button"
          className="navbar-toggler"
          aria-controls="sidebar-menu"
          aria-expanded={false}
          aria-label="Menü"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <Link href="/" className="navbar-brand gap-2">
          <span className="brand-mark" aria-hidden="true">M</span>
          MEARN-Admin
        </Link>
        <div id="sidebar-menu" className="collapse navbar-collapse">
          <nav aria-label="Hauptnavigation">
            <ul className="navbar-nav pt-lg-3">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                <li key={href} className="nav-item">
                  <Link href={href} className="nav-link">
                    <span className="nav-link-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="nav-link-title">{label}</span>
                  </Link>
                </li>
              ))}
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
