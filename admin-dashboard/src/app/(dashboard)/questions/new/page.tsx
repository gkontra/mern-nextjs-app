import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import EmptyState from '@/components/layout/EmptyState';
import ListSkeleton from '@/components/layout/ListSkeleton';
import PageHeader from '@/components/layout/PageHeader';
import QuestionForm from '@/components/questions/QuestionForm';
import { getCategoryOptions } from '@/lib/data/questions';

export const metadata: Metadata = {
  title: 'Neue Frage',
};

type NewQuestionLoaderProps = {
  searchParams: PageProps<'/questions/new'>['searchParams'];
};

async function NewQuestionLoader({ searchParams }: NewQuestionLoaderProps) {
  const [{ category }, result] = await Promise.all([searchParams, getCategoryOptions()]);

  if (result.status === 'unreachable') {
    return (
      <EmptyState
        title="Datenbank nicht erreichbar"
        text="Das Formular konnte nicht geladen werden. Läuft MongoDB? Starte den Datenbankserver und lade die Seite neu."
        action={
          <a href="/questions/new" className="btn btn-primary">
            Erneut versuchen
          </a>
        }
      />
    );
  }

  if (result.categories.length === 0) {
    return (
      <EmptyState
        title="Noch keine Kategorien"
        text="Jede Frage gehört zu einer Kategorie. Lege zuerst eine Kategorie an."
        action={
          <Link href="/categories/new" className="btn btn-primary">
            Neue Kategorie
          </Link>
        }
      />
    );
  }

  const categoryId =
    typeof category === 'string' && result.categories.some(({ id }) => id === category) ? category : '';

  return <QuestionForm categories={result.categories} categoryId={categoryId} />;
}

export default function NewQuestionPage({ searchParams }: PageProps<'/questions/new'>) {
  return (
    <>
      <PageHeader title="Neue Frage" />
      <div className="page-body">
        <div className="container-xl">
          <div className="row">
            <div className="col-12 col-lg-8">
              <Suspense fallback={<ListSkeleton label="Formular wird geladen …" />}>
                <NewQuestionLoader searchParams={searchParams} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
