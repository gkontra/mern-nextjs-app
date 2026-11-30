import Link from 'next/link';
import EmptyState from '@/components/layout/EmptyState';
import PageHeader from '@/components/layout/PageHeader';

export default function CategoryNotFound() {
  return (
    <>
      <PageHeader title="Kategorie nicht gefunden" />
      <div className="page-body">
        <div className="container-xl">
          <EmptyState
            title="Diese Kategorie gibt es nicht."
            text="Der Link ist veraltet oder falsch. Wähle die Kategorie in der Liste aus."
            action={
              <Link href="/categories" className="btn btn-primary">
                Zur Kategorienliste
              </Link>
            }
          />
        </div>
      </div>
    </>
  );
}
