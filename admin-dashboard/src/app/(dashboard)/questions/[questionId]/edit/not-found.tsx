import Link from 'next/link';
import EmptyState from '@/components/layout/EmptyState';
import PageHeader from '@/components/layout/PageHeader';

export default function QuestionNotFound() {
  return (
    <>
      <PageHeader title="Frage nicht gefunden" />
      <div className="page-body">
        <div className="container-xl">
          <EmptyState
            title="Diese Frage gibt es nicht."
            text="Der Link ist veraltet oder falsch. Wähle die Frage in der Liste aus."
            action={
              <Link href="/questions" className="btn btn-primary">
                Zur Fragenliste
              </Link>
            }
          />
        </div>
      </div>
    </>
  );
}
