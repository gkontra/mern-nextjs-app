type RuleCardProps = {
  title: string;
  value: string;
  message?: string;
  source: string;
};

export default function RuleCard({ title, value, message, source }: RuleCardProps) {
  return (
    <div className="card h-100">
      <div className="card-body">
        <h2 className="card-title">{title}</h2>
        <p className="h1 mb-3">{value}</p>
        <dl className="mb-0">
          {message ? (
            <>
              <dt>Meldung</dt>
              <dd className="text-secondary">{message}</dd>
            </>
          ) : null}
          <dt>Quelle</dt>
          <dd className="mb-0">
            <code>{source}</code>
          </dd>
        </dl>
      </div>
    </div>
  );
}
