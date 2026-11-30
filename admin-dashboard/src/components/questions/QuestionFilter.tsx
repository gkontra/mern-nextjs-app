import { QUESTION_STATUS, QUESTION_STATUS_LABELS } from '@mearn/shared/question';
import Form from 'next/form';
import Link from 'next/link';
import type { CategoryOption, QuestionFilters } from '@/lib/data/questions';

type QuestionFilterProps = {
  categories: CategoryOption[];
  filters: QuestionFilters;
};

const labels: Record<string, string> = QUESTION_STATUS_LABELS;

export default function QuestionFilter({ categories, filters }: QuestionFilterProps) {
  const category = filters.category ?? '';
  const status = filters.status ?? '';

  return (
    <div className="card mb-3">
      <div className="card-body">
        <Form action="/questions" className="row g-3 align-items-end">
          <div className="col-12 col-md-5">
            <label htmlFor="filter-category" className="form-label">
              Kategorie
            </label>
            <select key={category} id="filter-category" name="category" className="form-select" defaultValue={category}>
              <option value="">Alle Kategorien</option>
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-3">
            <label htmlFor="filter-status" className="form-label">
              Status
            </label>
            <select key={status} id="filter-status" name="status" className="form-select" defaultValue={status}>
              <option value="">Alle</option>
              {QUESTION_STATUS.map((value) => (
                <option key={value} value={value}>
                  {labels[value] ?? value}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-4">
            <div className="btn-list">
              <button type="submit" className="btn btn-primary">
                Filtern
              </button>
              <Link href="/questions" className="btn">
                Zurücksetzen
              </Link>
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
}
