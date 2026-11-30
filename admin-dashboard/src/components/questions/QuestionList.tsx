import Link from 'next/link';
import { getQuestionList, type QuestionQuery } from '@/lib/data/questions';
import EmptyState from '@/components/layout/EmptyState';
import QuestionFilter from '@/components/questions/QuestionFilter';
import QuestionTable from '@/components/questions/QuestionTable';

type QuestionListProps = {
  query: QuestionQuery;
};

export default async function QuestionList({ query }: QuestionListProps) {
  const result = await getQuestionList(query);

  if (result.status === 'unreachable') {
    return (
      <EmptyState
        title="Datenbank nicht erreichbar"
        text="Die Fragen konnten nicht geladen werden. Läuft MongoDB? Starte den Datenbankserver und lade die Seite neu."
        action={
          <a href="/questions" className="btn btn-primary">
            Erneut versuchen
          </a>
        }
      />
    );
  }

  const { categories, filters, questions } = result;
  const filtered = filters.category !== null || filters.status !== null;

  if (questions.length === 0 && !filtered) {
    return (
      <EmptyState
        title="Noch keine Fragen"
        text="In der Datenbank gibt es noch keine Fragen. Lege sie im Ordner backend/ mit npm run import an."
      />
    );
  }

  return (
    <>
      <QuestionFilter categories={categories} filters={filters} />
      {filters.ignored && (
        <div className="alert alert-warning" role="status">
          Ein unbekannter Filter wurde ignoriert.
        </div>
      )}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">{filtered ? 'Gefilterte Fragen' : 'Alle Fragen'}</h2>
          <div className="card-actions text-secondary" aria-live="polite">
            {questions.length === 1 ? '1 Frage' : `${questions.length} Fragen`}
          </div>
        </div>
        {questions.length === 0 ? (
          <div className="card-body">
            <EmptyState
              title="Keine Fragen für diesen Filter."
              text="Wähle eine andere Kategorie oder einen anderen Status."
              action={
                <Link href="/questions" className="btn">
                  Filter zurücksetzen
                </Link>
              }
            />
          </div>
        ) : (
          <QuestionTable questions={questions} />
        )}
      </div>
    </>
  );
}
