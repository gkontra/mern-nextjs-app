import { Fragment } from 'react';
import type { ModuleRow } from '@/lib/data/modules';
import ModuleStatusBadge from '@/components/modules/ModuleStatusBadge';
import ModuleStatusForm from '@/components/modules/ModuleStatusForm';

type ModuleTableProps = {
  modules: ModuleRow[];
};

const dateFormat = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Berlin',
});

export default function ModuleTable({ modules }: ModuleTableProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Alle Module</h2>
        <div className="card-actions text-secondary">
          {modules.length === 1 ? '1 Modul' : `${modules.length} Module`}
        </div>
      </div>
      <div className="table-responsive">
        <table className="table table-vcenter card-table">
          <caption className="visually-hidden">Module mit Status</caption>
          <thead>
            <tr>
              <th scope="col">Nr.</th>
              <th scope="col">Titel</th>
              <th scope="col">Status</th>
              <th scope="col" className="d-none d-lg-table-cell">
                Tags
              </th>
              <th scope="col" className="d-none d-lg-table-cell">
                Bild-Schlüssel
              </th>
              <th scope="col" className="d-none d-md-table-cell">
                Geändert
              </th>
              <th scope="col">Aktion</th>
            </tr>
          </thead>
          <tbody>
            {modules.map((module) => (
              <tr key={module.moduleId}>
                <th scope="row">{module.moduleId}</th>
                <td>
                  <div>{module.title}</div>
                  <div className="text-secondary small d-none d-md-block">{module.description}</div>
                </td>
                <td aria-live="polite">
                  <ModuleStatusBadge status={module.status} />
                </td>
                <td className="d-none d-lg-table-cell">
                  <div className="badge-list">
                    {module.tags.map((tag, index) => (
                      <Fragment key={tag}>
                        {index > 0 && <span className="visually-hidden">, </span>}
                        <span className="badge bg-secondary-lt">{tag}</span>
                      </Fragment>
                    ))}
                  </div>
                </td>
                <td className="d-none d-lg-table-cell">
                  <code>{module.imageKey}</code>
                </td>
                <td className="d-none d-md-table-cell text-secondary">
                  <time dateTime={module.updatedAt}>{dateFormat.format(new Date(module.updatedAt))}</time>
                </td>
                <td>
                  <ModuleStatusForm moduleId={module.moduleId} title={module.title} status={module.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
