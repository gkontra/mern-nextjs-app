import { IconPlus } from '@tabler/icons-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import ListSkeleton from '@/components/layout/ListSkeleton';
import PageHeader from '@/components/layout/PageHeader';
import QuestionList from '@/components/questions/QuestionList';
import { questionExists } from '@/lib/data/questions';
import { isObjectIdString } from '@/lib/forms/formData';

export const metadata: Metadata = {
  title: 'Fragen',
};

type SearchParamsProps = {
  searchParams: PageProps<'/questions'>['searchParams'];
};

type NewQuestionButtonProps = {
  href: string;
};

function NewQuestionButton({ href }: NewQuestionButtonProps) {
  return (
    <div className="mb-3">
      <Link href={href} className="btn btn-primary">
        <IconPlus aria-hidden="true" />
        Neue Frage
      </Link>
    </div>
  );
}

async function NewQuestionLink({ searchParams }: SearchParamsProps) {
  const { category } = await searchParams;
  const href =
    typeof category === 'string' && isObjectIdString(category) ? `/questions/new?category=${category}` : '/questions/new';

  return <NewQuestionButton href={href} />;
}

async function SavedQuestionNotice({ searchParams }: SearchParamsProps) {
  const { saved } = await searchParams;
  const found = typeof saved === 'string' && (await questionExists(saved));

  if (!found) {
    return null;
  }

  return (
    <div className="alert alert-success" role="status">
      Frage gespeichert.
    </div>
  );
}

async function QuestionListLoader({ searchParams }: SearchParamsProps) {
  return <QuestionList query={await searchParams} />;
}

export default function QuestionsPage({ searchParams }: PageProps<'/questions'>) {
  return (
    <>
      <PageHeader title="Fragen" />
      <div className="page-body">
        <div className="container-xl">
          <Suspense fallback={null}>
            <SavedQuestionNotice searchParams={searchParams} />
          </Suspense>
          <Suspense fallback={<NewQuestionButton href="/questions/new" />}>
            <NewQuestionLink searchParams={searchParams} />
          </Suspense>
          <Suspense fallback={<ListSkeleton label="Fragen werden geladen …" />}>
            <QuestionListLoader searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
