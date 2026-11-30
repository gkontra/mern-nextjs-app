import { getCategoryOverview } from '@/lib/data/categories';
import CategoryTable from '@/components/categories/CategoryTable';
import EmptyState from '@/components/layout/EmptyState';

export default async function CategoryList() {
  const result = await getCategoryOverview();

  if (result.status === 'unreachable') {
    return (
      <EmptyState
        title="Datenbank nicht erreichbar"
        text="Die Kategorien konnten nicht geladen werden. Läuft MongoDB? Starte den Datenbankserver und lade die Seite neu."
        action={
          <a href="/categories" className="btn btn-primary">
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
        text="In der Datenbank gibt es noch keine Kategorien. Lege sie im Ordner backend/ mit npm run import an."
      />
    );
  }

  return <CategoryTable categories={result.categories} />;
}
