import { IconCheck, IconTrash, IconX } from '@tabler/icons-react';
import TextField from '@/components/forms/TextField';
import type { AnswerErrors } from '@/lib/actions/questions';
import type { AnswerValues } from '@/lib/forms/questionForm';

type AnswerRowProps = {
  idPrefix: string;
  position: number;
  answer: AnswerValues;
  errors?: AnswerErrors;
  locked: boolean;
  groupErrorId?: string;
  onRemove?: () => void;
};

export default function AnswerRow({
  idPrefix,
  position,
  answer,
  errors = {},
  locked,
  groupErrorId,
  onRemove,
}: AnswerRowProps) {
  const number = position + 1;
  const correctId = `${idPrefix}-correct`;

  return (
    <fieldset className="form-fieldset">
      <legend className="form-label">Antwort {number}</legend>
      <input type="hidden" name="answerId" value={answer.id} />
      <TextField
        id={`${idPrefix}-text`}
        name="answerText"
        label="Antworttext"
        required
        defaultValue={answer.text}
        error={errors.text}
      />
      {locked ? (
        <p className="mb-3">
          <span className={answer.isCorrect ? 'text-success' : 'text-danger'}>
            {answer.isCorrect ? <IconCheck size={16} aria-hidden="true" /> : <IconX size={16} aria-hidden="true" />}{' '}
            {answer.isCorrect ? 'richtig' : 'falsch'}
          </span>
          {answer.isCorrect && <input type="hidden" name="answerCorrect" value={position} />}
        </p>
      ) : (
        <div className="mb-3">
          <label htmlFor={correctId} className="form-check">
            <input
              id={correctId}
              type="checkbox"
              name="answerCorrect"
              value={position}
              defaultChecked={answer.isCorrect}
              className="form-check-input"
              aria-invalid={groupErrorId ? true : undefined}
              aria-describedby={groupErrorId}
            />
            <span className="form-check-label">Richtige Antwort</span>
          </label>
        </div>
      )}
      <TextField
        id={`${idPrefix}-explanation`}
        name="answerExplanation"
        label="Erklärung"
        rows={2}
        defaultValue={answer.explanation}
        error={errors.explanation}
      />
      {onRemove && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRemove}>
          <IconTrash aria-hidden="true" />
          Entfernen<span className="visually-hidden">: Antwort {number}</span>
        </button>
      )}
    </fieldset>
  );
}
