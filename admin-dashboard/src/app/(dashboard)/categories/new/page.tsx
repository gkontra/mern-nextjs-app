import type { Metadata } from 'next';
import { Suspense } from 'react';
import CategoryForm from '@/components/categories/CategoryForm';
import EmptyState from '@/components/layout/EmptyState';
import ListSkeleton from '@/components/layout/ListSkeleton';
import PageHeader from '@/components/layout/PageHeader';
import { getModuleOptions } from '@/lib/data/modules';

export const metadata: Metadata = {
  title: 'Neue Kategorie',
};

async function NewCategoryLoader() {
  const modules = await getModuleOptions();

  if (modules.status === 'unreachable') {
    return (
      <EmptyState
        title="Datenbank nicht erreichbar"
        text="Das Formular konnte nicht geladen werden. Läuft MongoDB? Starte den Datenbankserver und lade die Seite neu."
        action={
          <a href="/categories/new" className="btn btn-primary">
            Erneut versuchen
          </a>
        }
      />
    );
  }

  return <CategoryForm moduleOptions={modules.options} />;
}

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader title="Neue Kategorie" />
      <div className="page-body">
        <div className="container-xl">
          <div className="row">
            <div className="col-12 col-lg-8">
              <Suspense fallback={<ListSkeleton label="Formular wird geladen …" />}>
                <NewCategoryLoader />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
