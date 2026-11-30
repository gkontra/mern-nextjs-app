const SKELETON_ROWS = 5;

type ListSkeletonProps = {
  label: string;
};

export default function ListSkeleton({ label }: ListSkeletonProps) {
  return (
    <div className="card" role="status">
      <div className="card-header">
        <p className="card-title mb-0">{label}</p>
      </div>
      <div className="card-body placeholder-glow" aria-hidden="true">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className="d-flex gap-3 mb-3">
            <span className="placeholder col-6" />
            <span className="placeholder col-2" />
            <span className="placeholder col-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
