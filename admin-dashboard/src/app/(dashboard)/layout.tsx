import { Suspense } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import SidebarFallback from '@/components/layout/SidebarFallback';

export default function DashboardLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="page">
      <a href="#main-content" className="skip-link visually-hidden-focusable">
        Zum Inhalt springen
      </a>
      <Suspense fallback={<SidebarFallback />}>
        <Sidebar />
      </Suspense>
      <main id="main-content" className="page-wrapper">
        {children}
      </main>
    </div>
  );
}
