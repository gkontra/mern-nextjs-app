import { setModuleStatus } from '@/lib/actions/modules';

type ModuleStatusFormProps = {
  moduleId: number;
  title: string;
  status: string;
};

const STATUS_ACTIONS = {
  published: { nextStatus: 'draft', label: 'Auf Entwurf setzen' },
  draft: { nextStatus: 'published', label: 'Veröffentlichen' },
};

export default function ModuleStatusForm({ moduleId, title, status }: ModuleStatusFormProps) {
  const { nextStatus, label } = status === 'published' ? STATUS_ACTIONS.published : STATUS_ACTIONS.draft;

  return (
    <form action={setModuleStatus}>
      <input type="hidden" name="moduleId" value={moduleId} />
      <input type="hidden" name="status" value={nextStatus} />
      <button type="submit" className="btn btn-sm text-wrap" aria-label={`${label}: Modul ${moduleId} „${title}“`}>
        {label}
      </button>
    </form>
  );
}
