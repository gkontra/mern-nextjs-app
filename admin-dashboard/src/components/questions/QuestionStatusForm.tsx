import { QUESTION_MESSAGES } from '@mearn/shared/question';
import { setQuestionStatus } from '@/lib/actions/questions';

type QuestionStatusFormProps = {
  questionId: string;
  label: string;
  status: string;
  canPublish: boolean;
};

const STATUS_ACTIONS = {
  published: { nextStatus: 'draft', label: 'Zurückziehen' },
  draft: { nextStatus: 'published', label: 'Veröffentlichen' },
};

export default function QuestionStatusForm({ questionId, label, status, canPublish }: QuestionStatusFormProps) {
  const action = status === 'published' ? STATUS_ACTIONS.published : STATUS_ACTIONS.draft;

  if (action.nextStatus === 'published' && !canPublish) {
    return (
      <div>
        <div>Nicht veröffentlichbar</div>
        <div className="text-secondary small">{QUESTION_MESSAGES.answers()}</div>
      </div>
    );
  }

  return (
    <form action={setQuestionStatus}>
      <input type="hidden" name="questionId" value={questionId} />
      <input type="hidden" name="status" value={action.nextStatus} />
      <button type="submit" className="btn btn-sm text-wrap" aria-label={`${action.label}: ${label}`}>
        {action.label}
      </button>
    </form>
  );
}
