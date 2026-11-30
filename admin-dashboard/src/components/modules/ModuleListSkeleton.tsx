const SKELETON_ROWS = 5;

export default function ModuleListSkeleton() {
  return (
    <div className="card" role="status">
      <div className="card-header">
        <p className="card-title mb-0">Module werden geladen …</p>
      </div>
      <div className="card-body placeholder-glow" aria-hidden="true">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className="d-flex gap-3 mb-3">
            <span className="placeholder col-1" />
            <span className="placeholder col-6" />
            <span className="placeholder col-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
