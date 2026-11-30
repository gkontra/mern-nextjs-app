import Link from 'next/link';
import type { QuestionRow } from '@/lib/data/questions';
import QuestionPreview from '@/components/questions/QuestionPreview';
import QuestionStatusBadge from '@/components/questions/QuestionStatusBadge';
import QuestionStatusForm from '@/components/questions/QuestionStatusForm';

type QuestionTableProps = {
  questions: QuestionRow[];
};

export default function QuestionTable({ questions }: QuestionTableProps) {
  return (
    <div className="table-responsive">
      <table className="table table-vcenter card-table">
        <caption className="visually-hidden">Fragen mit Kategorie, Antworten und Status</caption>
        <thead>
          <tr>
            <th scope="col">Frage</th>
            <th scope="col" className="d-none d-md-table-cell">
              Kategorie
            </th>
            <th scope="col" className="d-none d-lg-table-cell">
              Antworten
            </th>
            <th scope="col">Status</th>
            <th scope="col">Aktionen</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((question) => (
            <tr key={question.id}>
              <td>
                <div>{question.excerpt}</div>
                {question.seedKey && (
                  <div className="text-secondary small">
                    Seed: <code>{question.seedKey}</code>
                  </div>
                )}
                <QuestionPreview label={question.label} preview={question.preview} />
              </td>
              <td className="d-none d-md-table-cell">{question.categoryName}</td>
              <td className="d-none d-lg-table-cell text-nowrap">
                {question.answerCount}, davon {question.correctCount} richtig
              </td>
              <td aria-live="polite">
                <QuestionStatusBadge status={question.status} />
              </td>
              <td>
                <div className="btn-list">
                  <Link
                    href={`/questions/${question.id}/edit`}
                    className="btn btn-sm"
                    aria-label={`Bearbeiten: ${question.label}`}
                  >
                    Bearbeiten
                  </Link>
                  <QuestionStatusForm
                    questionId={question.id}
                    label={question.label}
                    status={question.status}
                    canPublish={question.canPublish}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
