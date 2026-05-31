export function Skeleton({ className = '', style = {} }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ minHeight: 16, ...style }}
    />
  );
}

export function DoctorCardSkeleton() {
  return (
    <div style={{ background: '#fff', border: '1px solid #EDE0D4', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
      <div className="flex items-start gap-4">
        <Skeleton style={{ width: 64, height: 64, borderRadius: '50%' }} />
        <div className="flex-1">
          <Skeleton style={{ height: 20, width: '60%', marginBottom: 8 }} />
          <Skeleton style={{ height: 14, width: '40%', marginBottom: 12 }} />
          <Skeleton style={{ height: 14, width: '80%' }} />
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <Skeleton style={{ height: 28, width: 70, borderRadius: 999 }} />
        <Skeleton style={{ height: 28, width: 90, borderRadius: 999 }} />
      </div>
    </div>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <div style={{ background: '#fff', border: '1px solid #EDE0D4', borderRadius: 20, padding: 24, boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <Skeleton style={{ height: 18, width: '50%', marginBottom: 8 }} />
          <Skeleton style={{ height: 14, width: '30%', marginBottom: 8 }} />
          <Skeleton style={{ height: 14, width: '45%' }} />
        </div>
        <Skeleton style={{ height: 26, width: 80, borderRadius: 999 }} />
      </div>
    </div>
  );
}
