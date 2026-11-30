import Link from 'next/link';
import type { CategoryRow } from '@/lib/data/categories';

type CategoryTableProps = {
  categories: CategoryRow[];
};

const moduleLabel = ({ moduleId, moduleTitle }: CategoryRow): string => {
  if (moduleId === null) {
    return 'kein Modul';
  }
  return moduleTitle ? `Modul ${moduleId} · ${moduleTitle}` : `Modul ${moduleId}`;
};

export default function CategoryTable({ categories }: CategoryTableProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Alle Kategorien</h2>
        <div className="card-actions text-secondary">
          {categories.length === 1 ? '1 Kategorie' : `${categories.length} Kategorien`}
        </div>
      </div>
      <div className="table-responsive">
        <table className="table table-vcenter card-table">
          <caption className="visually-hidden">Kategorien mit Modul und Zahl der Fragen</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col" className="d-none d-md-table-cell">
                Slug
              </th>
              <th scope="col" className="d-none d-md-table-cell">
                Modul
              </th>
              <th scope="col">Veröffentlicht</th>
              <th scope="col">Entwürfe</th>
              <th scope="col">Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <th scope="row" className="fw-normal">
                  <div>{category.name}</div>
                  {category.published === 0 && <div className="text-secondary small">im Quiz nicht wählbar</div>}
                </th>
                <td className="d-none d-md-table-cell">
                  <code>{category.slug}</code>
                </td>
                <td className="d-none d-md-table-cell">{moduleLabel(category)}</td>
                <td>{category.published}</td>
                <td>{category.draft}</td>
                <td>
                  <div className="btn-list">
                    <Link
                      href={`/categories/${category.id}/edit`}
                      className="btn btn-sm"
                      aria-label={`Bearbeiten: ${category.name}`}
                    >
                      Bearbeiten
                    </Link>
                    <Link
                      href={`/questions?category=${category.id}`}
                      className="btn btn-sm text-wrap"
                      aria-label={`Fragen ansehen: ${category.name}`}
                    >
                      Fragen ansehen
                    </Link>
                    <Link
                      href={`/questions/new?category=${category.id}`}
                      className="btn btn-sm text-wrap"
                      aria-label={`Neue Frage: ${category.name}`}
                    >
                      Neue Frage
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
