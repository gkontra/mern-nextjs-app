import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Seite nicht gefunden',
};

export default function NotFound() {
  return (
    <main className="page page-center">
      <div className="container-tight py-4">
        <div className="empty">
          <h1 className="empty-title">Seite nicht gefunden</h1>
          <p className="empty-subtitle text-secondary">Diese Adresse gibt es im MEARN-Admin nicht.</p>
          <div className="empty-action">
            <Link href="/" className="btn btn-primary">
              Zur Übersicht
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
