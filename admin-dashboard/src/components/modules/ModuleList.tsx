import { getModules } from '@/lib/data/modules';
import EmptyState from '@/components/layout/EmptyState';
import ModuleTable from '@/components/modules/ModuleTable';

export default async function ModuleList() {
  const result = await getModules();

  if (result.status === 'unreachable') {
    return (
      <EmptyState
        title="Datenbank nicht erreichbar"
        text="Die Module konnten nicht geladen werden. Läuft MongoDB? Starte den Datenbankserver und lade die Seite neu."
        action={
          <a href="/modules" className="btn btn-primary">
            Erneut versuchen
          </a>
        }
      />
    );
  }

  if (result.modules.length === 0) {
    return (
      <EmptyState
        title="Noch keine Module"
        text="In der Datenbank gibt es noch keine Module. Lege sie im Ordner backend/ mit npm run seed an."
      />
    );
  }

  return <ModuleTable modules={result.modules} />;
}
