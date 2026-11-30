import { IconPlus } from '@tabler/icons-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import CategoryList from '@/components/categories/CategoryList';
import ListSkeleton from '@/components/layout/ListSkeleton';
import PageHeader from '@/components/layout/PageHeader';
import { getSavedCategoryName } from '@/lib/data/categories';

export const metadata: Metadata = {
  title: 'Kategorien',
};

type SavedCategoryNoticeProps = {
  searchParams: PageProps<'/categories'>['searchParams'];
};

async function SavedCategoryNotice({ searchParams }: SavedCategoryNoticeProps) {
  const { saved } = await searchParams;
  const name = typeof saved === 'string' ? await getSavedCategoryName(saved) : null;

  if (!name) {
    return null;
  }

  return (
    <div className="alert alert-success" role="status">
      Kategorie „{name}“ gespeichert.
    </div>
  );
}

export default function CategoriesPage({ searchParams }: PageProps<'/categories'>) {
  return (
    <>
      <PageHeader title="Kategorien" />
      <div className="page-body">
        <div className="container-xl">
          <Suspense fallback={null}>
            <SavedCategoryNotice searchParams={searchParams} />
          </Suspense>
          <div className="mb-3">
            <Link href="/categories/new" className="btn btn-primary">
              <IconPlus aria-hidden="true" />
              Neue Kategorie
            </Link>
          </div>
          <Suspense fallback={<ListSkeleton label="Kategorien werden geladen …" />}>
            <CategoryList />
          </Suspense>
        </div>
      </div>
    </>
  );
}
