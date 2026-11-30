import { MODULE_STATUS_LABELS } from '@mearn/shared/module';

type ModuleStatusBadgeProps = {
  status: string;
};

const labels: Record<string, string> = MODULE_STATUS_LABELS;

export default function ModuleStatusBadge({ status }: ModuleStatusBadgeProps) {
  const className = status === 'published' ? 'badge bg-success-lt' : 'badge bg-secondary-lt';

  return <span className={className}>{labels[status] ?? status}</span>;
}
