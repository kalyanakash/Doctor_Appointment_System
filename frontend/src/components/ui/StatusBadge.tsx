import { motion } from 'framer-motion';

type Status = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

const CONFIG: Record<Status, { bg: string; border: string; text: string; label: string }> = {
  CONFIRMED: { bg: 'rgba(126,184,201,0.15)', border: '#7EB8C9', text: '#4A8FA0', label: 'Confirmed' },
  COMPLETED: { bg: 'rgba(130,185,154,0.15)', border: '#82B99A', text: '#3D7A5A', label: 'Completed' },
  CANCELLED: { bg: 'rgba(224,144,144,0.15)', border: '#E09090', text: '#B05050', label: 'Cancelled' },
  NO_SHOW: { bg: 'rgba(196,184,174,0.15)', border: '#C4B8AE', text: '#7A6A5E', label: 'No Show' },
};

export default function StatusBadge({ status }: { status: Status }) {
  const c = CONFIG[status];
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: [1, 1.08, 1] }}
      transition={{ duration: 0.4, times: [0, 0.5, 1] }}
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: '0.02em',
        display: 'inline-flex',
        alignItems: 'center',
        whiteSpace: 'nowrap',
      }}
    >
      {c.label}
    </motion.span>
  );
}
