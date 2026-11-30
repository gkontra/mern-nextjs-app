import { IconCheck, IconX } from '@tabler/icons-react';
import type { QuestionPreviewData } from '@/lib/data/questions';
import RichText from '@/components/content/RichText';

type QuestionPreviewProps = {
  label: string;
  preview: QuestionPreviewData;
};

export default function QuestionPreview({ label, preview }: QuestionPreviewProps) {
  return (
    <details className="mt-2">
      <summary className="text-secondary small">
        Vorschau<span className="visually-hidden">: {label}</span>
      </summary>
      <dl className="mt-2 mb-0">
        <dt>Frage</dt>
        <dd>
          <RichText html={preview.text} />
        </dd>
        {preview.code && (
          <>
            <dt>Code</dt>
            <dd>
              <pre>
                <code>{preview.code}</code>
              </pre>
            </dd>
          </>
        )}
        <dt>Antworten</dt>
        <dd>
          <ul className="list-unstyled mb-0">
            {preview.answers.map((answer) => (
              <li key={answer.id} className="mb-2">
                <div className="d-flex gap-2">
                  <span className={answer.isCorrect ? 'text-success text-nowrap' : 'text-danger text-nowrap'}>
                    {answer.isCorrect ? <IconCheck size={16} aria-hidden="true" /> : <IconX size={16} aria-hidden="true" />}{' '}
                    {answer.isCorrect ? 'richtig' : 'falsch'}
                  </span>
                  <RichText html={answer.text} />
                </div>
                {answer.explanation && <div className="text-secondary small">{answer.explanation}</div>}
              </li>
            ))}
          </ul>
        </dd>
        {preview.successMessage && (
          <>
            <dt>Erfolgsmeldung</dt>
            <dd>{preview.successMessage}</dd>
          </>
        )}
        {preview.errorMessage && (
          <>
            <dt>Fehlermeldung</dt>
            <dd>{preview.errorMessage}</dd>
          </>
        )}
        {preview.note && (
          <>
            <dt>Hinweis</dt>
            <dd>
              <RichText html={preview.note} />
            </dd>
          </>
        )}
      </dl>
    </details>
  );
}
