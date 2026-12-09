// variant: "success" | "danger" | "primary"
export default function SummaryCard({ title, value, icon, variant = 'primary' }) {
  return (
    <div className="card summary-card h-100">
      <div className="card-body d-flex align-items-center gap-3">
        <div className={`summary-icon bg-${variant}-subtle text-${variant}`}>
          <i className={`bi ${icon}`} />
        </div>
        <div>
          <div className="text-muted small">{title}</div>
          <div className="fs-4 fw-semibold">{value}</div>
        </div>
      </div>
    </div>
  );
}
