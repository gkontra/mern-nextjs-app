import type { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  text: string;
  action?: ReactNode;
};

export default function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="empty">
      <h2 className="empty-title">{title}</h2>
      <p className="empty-subtitle text-secondary">{text}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}
