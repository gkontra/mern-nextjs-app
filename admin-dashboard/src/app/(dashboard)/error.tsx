'use client';

import EmptyState from '@/components/layout/EmptyState';
import PageHeader from '@/components/layout/PageHeader';

type DashboardErrorProps = {
  error: unknown;
  retry: () => void;
};

export default function DashboardError({ retry }: DashboardErrorProps) {
  return (
    <>
      <PageHeader title="Fehler" />
      <div className="page-body">
        <div className="container-xl">
          <EmptyState
            title="Etwas ist schiefgelaufen"
            text="Die Seite konnte nicht geladen oder die Änderung nicht gespeichert werden. Details stehen im Terminal des Dev-Servers."
            action={
              <button type="button" className="btn btn-primary" onClick={() => retry()}>
                Erneut versuchen
              </button>
            }
          />
        </div>
      </div>
    </>
  );
}
