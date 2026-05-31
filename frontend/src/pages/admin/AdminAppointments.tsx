import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import api from '../../api/axios';
import { Appointment } from '../../lib/types';
import { formatDate, formatTime, getAvatarColor, getInitials } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import StatusBadge from '../../components/ui/StatusBadge';
import { AppointmentCardSkeleton } from '../../components/ui/Skeleton';
import PageTransition from '../../components/layout/PageTransition';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function AdminAppointments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (user?.role !== 'ADMIN') return;
    fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/appointments');
      setAppointments(data.content || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      fetchAppointments();
    } catch (err) { console.error(err); }
  };

  const filtered = statusFilter === 'ALL' ? appointments : appointments.filter((a) => a.status === statusFilter);

  return (
    <PageTransition>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>
        <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, marginBottom: 24, fontFamily: 'inherit', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, color: '#3D2C1E', letterSpacing: '-0.01em', marginBottom: 6 }}>All Appointments</h1>
          <p style={{ color: '#9B8B7A', fontSize: 14 }}>Overview of all patient appointments</p>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].map((s) => (
            <motion.button key={s} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setStatusFilter(s)}
              style={{ padding: '6px 14px', borderRadius: 999, border: `1.5px solid ${statusFilter === s ? '#E8A87C' : '#EDE0D4'}`, background: statusFilter === s ? '#E8A87C' : 'transparent', color: statusFilter === s ? '#fff' : '#9B8B7A', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
              {s === 'ALL' ? 'All' : s.replace('_', ' ')}
            </motion.button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[...Array(5)].map((_, i) => <AppointmentCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#9B8B7A' }}>
            <p style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, color: '#3D2C1E', marginBottom: 8 }}>No appointments found</p>
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((appt) => (
              <motion.div key={appt.id} variants={item} style={{ background: '#fff', borderRadius: 16, padding: '16px 20px', border: '1px solid #EDE0D4', boxShadow: '0 2px 12px rgba(180,120,80,0.05)', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: getAvatarColor(appt.doctorName), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: '#3D2C1E', flexShrink: 0 }}>
                  {getInitials(appt.doctorName)}
                </div>
                <div style={{ flex: 2, minWidth: 160 }}>
                  <p style={{ fontWeight: 600, fontSize: 14, color: '#3D2C1E', marginBottom: 2 }}>{appt.doctorName}</p>
                  <p style={{ color: '#9B8B7A', fontSize: 12 }}>{appt.specialtyName}</p>
                </div>
                <div style={{ flex: 2, minWidth: 140 }}>
                  <p style={{ fontSize: 12, color: '#9B8B7A', marginBottom: 2 }}>Patient</p>
                  <p style={{ fontSize: 13, fontWeight: 500, color: '#3D2C1E' }}>{appt.patientName}</p>
                </div>
                <div style={{ flex: 2, minWidth: 160 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
                    <Calendar size={11} color="#9B8B7A" />
                    <span style={{ fontSize: 12, color: '#3D2C1E' }}>{formatDate(appt.slotDate)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={11} color="#9B8B7A" />
                    <span style={{ fontSize: 12, color: '#9B8B7A' }}>{formatTime(appt.startTime)}</span>
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}><StatusBadge status={appt.status} /></div>
                {appt.status === 'CONFIRMED' && (
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => updateStatus(appt.id, 'COMPLETED')} style={{ fontSize: 11, color: '#3D7A5A', background: 'rgba(130,185,154,0.15)', border: '1px solid #82B99A', padding: '4px 10px', borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Mark Completed</motion.button>
                    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => updateStatus(appt.id, 'NO_SHOW')} style={{ fontSize: 11, color: '#7A6A5E', background: 'rgba(196,184,174,0.15)', border: '1px solid #C4B8AE', padding: '4px 10px', borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>No Show</motion.button>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
