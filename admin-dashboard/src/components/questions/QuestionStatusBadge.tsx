import { QUESTION_STATUS_LABELS } from '@mearn/shared/question';

type QuestionStatusBadgeProps = {
  status: string;
};

const labels: Record<string, string> = QUESTION_STATUS_LABELS;

export default function QuestionStatusBadge({ status }: QuestionStatusBadgeProps) {
  const className = status === 'published' ? 'badge bg-success-lt' : 'badge bg-secondary-lt';

  return <span className={className}>{labels[status] ?? status}</span>;
}
