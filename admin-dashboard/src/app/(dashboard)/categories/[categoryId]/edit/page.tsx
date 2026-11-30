import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import CategoryForm from '@/components/categories/CategoryForm';
import EmptyState from '@/components/layout/EmptyState';
import ListSkeleton from '@/components/layout/ListSkeleton';
import PageHeader from '@/components/layout/PageHeader';
import { getCategory } from '@/lib/data/categories';
import { getModuleOptions } from '@/lib/data/modules';

export const metadata: Metadata = {
  title: 'Kategorie bearbeiten',
};

type EditCategoryLoaderProps = {
  params: PageProps<'/categories/[categoryId]/edit'>['params'];
};

async function EditCategoryLoader({ params }: EditCategoryLoaderProps) {
  const { categoryId } = await params;
  const [result, modules] = await Promise.all([getCategory(categoryId), getModuleOptions()]);

  if (result.status === 'not-found') {
    notFound();
  }

  if (result.status === 'unreachable' || modules.status === 'unreachable') {
    return (
      <EmptyState
        title="Datenbank nicht erreichbar"
        text="Die Kategorie konnte nicht geladen werden. Läuft MongoDB? Starte den Datenbankserver und lade die Seite neu."
        action={
          <a href="/categories" className="btn btn-primary">
            Zur Liste
          </a>
        }
      />
    );
  }

  return <CategoryForm category={result.category} moduleOptions={modules.options} />;
}

export default function EditCategoryPage({ params }: PageProps<'/categories/[categoryId]/edit'>) {
  return (
    <>
      <PageHeader title="Kategorie bearbeiten" />
      <div className="page-body">
        <div className="container-xl">
          <div className="row">
            <div className="col-12 col-lg-8">
              <Suspense fallback={<ListSkeleton label="Kategorie wird geladen …" />}>
                <EditCategoryLoader params={params} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
