import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import EmptyState from '@/components/layout/EmptyState';
import ListSkeleton from '@/components/layout/ListSkeleton';
import PageHeader from '@/components/layout/PageHeader';
import QuestionForm from '@/components/questions/QuestionForm';
import { getCategoryOptions, getQuestion } from '@/lib/data/questions';

export const metadata: Metadata = {
  title: 'Frage bearbeiten',
};

type EditQuestionLoaderProps = {
  params: PageProps<'/questions/[questionId]/edit'>['params'];
};

async function EditQuestionLoader({ params }: EditQuestionLoaderProps) {
  const { questionId } = await params;
  const [result, categories] = await Promise.all([getQuestion(questionId), getCategoryOptions()]);

  if (result.status === 'not-found') {
    notFound();
  }

  if (result.status === 'unreachable' || categories.status === 'unreachable') {
    return (
      <EmptyState
        title="Datenbank nicht erreichbar"
        text="Die Frage konnte nicht geladen werden. Läuft MongoDB? Starte den Datenbankserver und lade die Seite neu."
        action={
          <a href="/questions" className="btn btn-primary">
            Zur Liste
          </a>
        }
      />
    );
  }

  return <QuestionForm categories={categories.categories} question={result.question} />;
}

export default function EditQuestionPage({ params }: PageProps<'/questions/[questionId]/edit'>) {
  return (
    <>
      <PageHeader title="Frage bearbeiten" />
      <div className="page-body">
        <div className="container-xl">
          <div className="row">
            <div className="col-12 col-lg-8">
              <Suspense fallback={<ListSkeleton label="Frage wird geladen …" />}>
                <EditQuestionLoader params={params} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
