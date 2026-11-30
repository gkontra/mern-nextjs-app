'use client';

import { ANSWER_COUNT, QUESTION_MESSAGES, QUESTION_STATUS, QUESTION_STATUS_LABELS } from '@mearn/shared/question';
import { IconPlus } from '@tabler/icons-react';
import Link from 'next/link';
import { useActionState, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import FormAlert from '@/components/forms/FormAlert';
import SelectField from '@/components/forms/SelectField';
import TextField from '@/components/forms/TextField';
import { useFocusOnError } from '@/components/forms/useFocusOnError';
import AnswerRow from '@/components/questions/AnswerRow';
import { saveQuestion, type AnswerErrors, type QuestionFormState } from '@/lib/actions/questions';
import type { CategoryOption, QuestionFormData } from '@/lib/data/questions';
import type { AnswerValues, QuestionValues } from '@/lib/forms/questionForm';

type QuestionFormProps = {
  categories: CategoryOption[];
  question?: QuestionFormData;
  categoryId?: string;
};

type AnswerRowData = {
  key: string;
  answer: AnswerValues;
  errors?: AnswerErrors;
};

type RowChanges = {
  basis: QuestionFormState;
  rows: AnswerRowData[];
  added: number;
};

const statusLabels: Record<string, string> = QUESTION_STATUS_LABELS;

const emptyAnswer = (): AnswerValues => ({ id: '', text: '', isCorrect: false, explanation: '' });

const emptyValues = (categoryId: string): QuestionValues => ({
  categoryId,
  text: '',
  code: '',
  answers: Array.from({ length: ANSWER_COUNT.min }, emptyAnswer),
  successMessage: '',
  errorMessage: '',
  note: '',
  status: 'draft',
});

const toRows = ({ values, errors }: QuestionFormState): AnswerRowData[] =>
  values.answers.map((answer, index) => ({
    key: `${index}-${answer.id}`,
    answer,
    errors: errors.answerErrors?.[index],
  }));

export default function QuestionForm({ categories, question, categoryId = '' }: QuestionFormProps) {
  const [state, formAction, pending] = useActionState(saveQuestion, {
    values: question?.values ?? emptyValues(categoryId),
    errors: {},
  });
  const [changes, setChanges] = useState<RowChanges | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useFocusOnError(formRef, state);
  const baseId = useId();
  const { values, errors, message } = state;
  const locked = question?.locked ?? false;
  const current = changes?.basis === state ? changes : { basis: state, rows: toRows(state), added: 0 };
  const { rows } = current;
  const groupErrorId = `${baseId}-answers-error`;
  const rowId = (key: string) => `${baseId}-answer-${key}`;
  const listCategory = question?.values.categoryId ?? categoryId;

  const focusAnswerText = (key: string) => document.getElementById(`${rowId(key)}-text`)?.focus();

  const addRow = () => {
    const key = `new-${current.added + 1}`;
    flushSync(() => {
      setChanges({ basis: state, rows: [...rows, { key, answer: emptyAnswer() }], added: current.added + 1 });
      setAnnouncement(`Antwort ${rows.length + 1} hinzugefügt.`);
    });
    focusAnswerText(key);
  };

  const removeRow = (position: number) => {
    const remaining = rows.filter((_, index) => index !== position);
    flushSync(() => {
      setChanges({ ...current, rows: remaining });
      setAnnouncement(`Antwort ${position + 1} entfernt, noch ${remaining.length} Antworten.`);
    });
    focusAnswerText(remaining[Math.max(position - 1, 0)].key);
  };

  return (
    <form ref={formRef} action={formAction} noValidate className="card">
      <div className="card-body">
        <p className="text-secondary">Felder mit * sind Pflichtfelder.</p>
        {question?.seedKey && (
          <p className="text-secondary">
            Aus dem Seed (<code>{question.seedKey}</code>). Ein neuer Import überschreibt Änderungen nicht.
          </p>
        )}
        {message && <FormAlert ref={alertRef} message={message} />}
        {question && <input type="hidden" name="questionId" value={question.id} />}
        <SelectField
          key={values.categoryId}
          id="question-category"
          name="categoryId"
          label="Kategorie"
          required
          options={[{ value: '', label: 'Bitte wählen …' }, ...categories.map(({ id, name }) => ({ value: id, label: name }))]}
          defaultValue={values.categoryId}
          error={errors.categoryId}
        />
        <TextField
          id="question-text"
          name="text"
          label="Fragetext"
          required
          rows={3}
          defaultValue={values.text}
          error={errors.text}
          hint={QUESTION_MESSAGES.allowedTags()}
        />
        <TextField
          id="question-code"
          name="code"
          label="Code"
          rows={5}
          monospace
          spellCheck={false}
          defaultValue={values.code}
          error={errors.code}
          hint="Nur Text, kein HTML. Erscheint im Quiz als Codeblock."
        />
        <fieldset className="mb-3">
          <legend className="form-label required">Antworten</legend>
          {locked && (
            <div className="alert alert-info">
              Diese Frage kommt in Testdurchläufen vor. Antworten lassen sich nur noch im Text ändern, damit alte
              Ergebnisse stimmen.
            </div>
          )}
          {errors.answers && (
            <div id={groupErrorId} className="invalid-feedback d-block mb-3">
              {errors.answers}
            </div>
          )}
          {!locked && !errors.answers && <p className="form-hint mb-3">{QUESTION_MESSAGES.answers()}</p>}
          {rows.map((row, index) => (
            <AnswerRow
              key={row.key}
              idPrefix={rowId(row.key)}
              position={index}
              answer={row.answer}
              errors={row.errors}
              locked={locked}
              groupErrorId={index === 0 && errors.answers ? groupErrorId : undefined}
              onRemove={!locked && rows.length > ANSWER_COUNT.min ? () => removeRow(index) : undefined}
            />
          ))}
          {!locked && rows.length < ANSWER_COUNT.max && (
            <button type="button" className="btn" onClick={addRow}>
              <IconPlus aria-hidden="true" />
              Antwort hinzufügen
            </button>
          )}
          <p className="visually-hidden" aria-live="polite">
            {announcement}
          </p>
        </fieldset>
        <TextField
          id="question-success-message"
          name="successMessage"
          label="Erfolgsmeldung"
          rows={2}
          defaultValue={values.successMessage}
          error={errors.successMessage}
          hint="Nur Text. Leer lassen: Das Quiz zeigt einen Standardtext."
        />
        <TextField
          id="question-error-message"
          name="errorMessage"
          label="Fehlermeldung"
          rows={2}
          defaultValue={values.errorMessage}
          error={errors.errorMessage}
          hint="Nur Text. Leer lassen: Das Quiz zeigt einen Standardtext."
        />
        <TextField
          id="question-note"
          name="note"
          label="Hinweis"
          rows={3}
          defaultValue={values.note}
          error={errors.note}
          hint={QUESTION_MESSAGES.allowedTags()}
        />
        <fieldset>
          <legend className="form-label">Status</legend>
          {QUESTION_STATUS.map((status) => (
            <label key={status} className="form-check form-check-inline">
              <input
                type="radio"
                name="status"
                value={status}
                defaultChecked={values.status === status}
                className="form-check-input"
                aria-describedby={errors.status ? 'question-status-error' : undefined}
              />
              <span className="form-check-label">{statusLabels[status] ?? status}</span>
            </label>
          ))}
          {errors.status && (
            <div id="question-status-error" className="invalid-feedback d-block">
              {errors.status}
            </div>
          )}
        </fieldset>
      </div>
      <div className="card-footer">
        <div className="btn-list">
          <button type="submit" className="btn btn-primary">
            {pending ? 'Wird gespeichert …' : 'Speichern'}
          </button>
          <Link href={listCategory ? `/questions?category=${listCategory}` : '/questions'} className="btn">
            Abbrechen
          </Link>
        </div>
      </div>
    </form>
  );
}
