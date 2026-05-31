import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, ChevronRight } from 'lucide-react';
import { Appointment } from '../lib/types';
import { getAvatarColor, getInitials, formatDate, formatTime, getDateGroupLabel } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import StatusBadge from '../components/ui/StatusBadge';
import { AppointmentCardSkeleton } from '../components/ui/Skeleton';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';
import api from '../api/axios';

const STATUS_BORDER: Record<string, string> = {
  CONFIRMED: '#7EB8C9',
  COMPLETED: '#82B99A',
  CANCELLED: '#E09090',
  NO_SHOW: '#C4B8AE',
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function MyAppointments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [filter, setFilter] = useState<string>('ALL');

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.get('/appointments/my');
      setAppointments(data.content || data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.put(`/appointments/${cancelTarget}/cancel`);
      fetchAppointments();
    } catch (err) {
      console.error(err);
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  };

  const filtered = filter === 'ALL' ? appointments : appointments.filter((a) => a.status === filter);

  const grouped = filtered.reduce<Record<string, Appointment[]>>((acc, a) => {
    const label = getDateGroupLabel(a.slotDate);
    if (!acc[label]) acc[label] = [];
    acc[label].push(a);
    return acc;
  }, {});

  const groupOrder = ['Today', 'Tomorrow', 'This Week', 'Last Week', 'Earlier'];
  const sortedGroups = Object.keys(grouped).sort((a, b) => {
    const ai = groupOrder.indexOf(a);
    const bi = groupOrder.indexOf(b);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });

  return (
    <PageTransition>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 36, color: '#3D2C1E', letterSpacing: '-0.01em', marginBottom: 8 }}>My Appointments</h1>
          <p style={{ color: '#9B8B7A', fontSize: 15 }}>Manage and track all your scheduled visits</p>
        </motion.div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
          {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((s) => (
            <motion.button
              key={s}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setFilter(s)}
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                border: `1.5px solid ${filter === s ? '#E8A87C' : '#EDE0D4'}`,
                background: filter === s ? '#E8A87C' : 'transparent',
                color: filter === s ? '#fff' : '#9B8B7A',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.15s',
              }}
            >
              {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </motion.button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[...Array(4)].map((_, i) => <AppointmentCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
            <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 22, color: '#3D2C1E', marginBottom: 8 }}>
              {filter === 'ALL' ? 'No appointments yet' : `No ${filter.toLowerCase()} appointments`}
            </h3>
            <p style={{ color: '#9B8B7A', fontSize: 14, marginBottom: 20 }}>
              {filter === 'ALL' ? 'Book your first appointment with a specialist' : 'Try a different filter'}
            </p>
            {filter === 'ALL' && <Button onClick={() => navigate('/doctors')}>Find a Doctor</Button>}
          </motion.div>
        ) : (
          sortedGroups.map((group) => (
            <div key={group} style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#9B8B7A', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{group}</span>
                <div style={{ flex: 1, height: 1, background: '#EDE0D4' }} />
              </div>
              <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {grouped[group].map((appt) => {
                  const avatarColor = getAvatarColor(appt.doctorName);
                  return (
                    <motion.div
                      key={appt.id}
                      variants={item}
                      whileHover={{ boxShadow: '0 8px 32px rgba(180,120,80,0.12)' }}
                      style={{
                        background: '#fff',
                        borderRadius: 20,
                        padding: 20,
                        border: '1px solid #EDE0D4',
                        borderLeft: `4px solid ${STATUS_BORDER[appt.status]}`,
                        boxShadow: '0 2px 12px rgba(180,120,80,0.06)',
                        display: 'flex',
                        gap: 14,
                        alignItems: 'flex-start',
                        cursor: 'pointer',
                      }}
                      onClick={() => navigate(`/doctors/${appt.doctorId}`)}
                    >
                      <div style={{ width: 48, height: 48, borderRadius: '50%', background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, color: '#3D2C1E', flexShrink: 0 }}>
                        {getInitials(appt.doctorName)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                          <div>
                            <p style={{ fontWeight: 600, color: '#3D2C1E', fontSize: 15, marginBottom: 2 }}>{appt.doctorName}</p>
                            <p style={{ color: '#9B8B7A', fontSize: 12, marginBottom: 8 }}>{appt.specialtyName}</p>
                          </div>
                          <StatusBadge status={appt.status} />
                        </div>
                        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <Calendar size={12} color="#9B8B7A" />
                            <span style={{ fontSize: 12, color: '#9B8B7A' }}>{formatDate(appt.slotDate)}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <Clock size={12} color="#9B8B7A" />
                            <span style={{ fontSize: 12, color: '#9B8B7A' }}>{formatTime(appt.startTime)}</span>
                          </div>
                        </div>
                        {appt.notes && (
                          <p style={{ marginTop: 8, fontSize: 12, color: '#9B8B7A', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            "{appt.notes}"
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                        <ChevronRight size={16} color="#9B8B7A" />
                        {appt.status === 'CONFIRMED' && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={(e) => { e.stopPropagation(); setCancelTarget(appt.id); }}
                            style={{ fontSize: 11, color: '#B05050', background: 'transparent', border: '1px solid #E09090', padding: '3px 10px', borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}
                          >
                            Cancel
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={!!cancelTarget}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment? This action cannot be undone."
        icon="⚠️"
        confirmLabel="Yes, Cancel"
        confirmVariant="primary"
        onConfirm={cancelAppointment}
        onCancel={() => setCancelTarget(null)}
        loading={cancelling}
      />
    </PageTransition>
  );
}
