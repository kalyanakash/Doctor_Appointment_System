import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { ReactNode } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  icon?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'secondary' | 'ghost';
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function ConfirmDialog({
  open, title, message, icon,
  confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  confirmVariant = 'primary', onConfirm, onCancel, loading = false,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onCancel}
          style={{ position: 'fixed', inset: 0, background: 'rgba(61,44,30,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.92 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: 24, padding: 32, maxWidth: 420, width: '100%', boxShadow: '0 24px 80px rgba(61,44,30,0.18)' }}
          >
            {icon && (
              <div className="flex justify-center mb-4">
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#FDF6EE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                  {icon}
                </div>
              </div>
            )}
            <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 22, color: '#3D2C1E', textAlign: 'center', marginBottom: 10 }}>{title}</h3>
            <p style={{ color: '#9B8B7A', fontSize: 14, textAlign: 'center', lineHeight: 1.6, marginBottom: 28 }}>{message}</p>
            <div className="flex gap-3">
              <Button variant="secondary" fullWidth onClick={onCancel} disabled={loading}>{cancelLabel}</Button>
              <Button variant={confirmVariant} fullWidth onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
