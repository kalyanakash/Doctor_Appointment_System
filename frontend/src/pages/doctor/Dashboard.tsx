import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import PageTransition from '../../components/layout/PageTransition';
import api from '../../api/axios';
import { Appointment } from '../../lib/types';
import StatusBadge from '../../components/ui/StatusBadge';
import { getAvatarColor, getInitials, formatDate, formatTime } from '../../lib/utils';
import Button from '../../components/ui/Button';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });

  useEffect(() => { fetchAppointments(); }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments/doctor');
      const list: Appointment[] = data.content || data || [];
      setAppointments(list);
      setStats(list.reduce((acc, curr) => {
        acc.total++;
        if (curr.status === 'CONFIRMED') acc.pending++;
        if (curr.status === 'COMPLETED') acc.completed++;
        return acc;
      }, { total: 0, pending: 0, completed: 0 }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      fetchAppointments();
    } catch (err) { console.error(err); }
  };

  return (
    <PageTransition>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <header style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, color: '#3D2C1E', fontFamily: 'DM Serif Display, serif', marginBottom: 8 }}>
            Welcome back, Dr. {user?.name.split(' ')[1] || user?.name}
          </h1>
          <p style={{ color: '#9B8B7A', fontSize: 15 }}>Here's what's happening with your practice today.</p>
        </header>

        <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, marginBottom: 48 }}>
          {[
            { label: 'Upcoming Appts', value: stats.total, icon: <Calendar size={24} color="#E8A87C" />, bg: 'rgba(232,168,124,0.1)' },
            { label: 'Completed', value: stats.completed, icon: <TrendingUp size={24} color="#82B99A" />, bg: 'rgba(130,185,154,0.1)' },
            { label: 'Pending', value: stats.pending, icon: <Clock size={24} color="#7EB8C9" />, bg: 'rgba(126,184,201,0.1)' },
          ].map((card) => (
            <motion.div key={card.label} variants={item} style={{ background: '#fff', padding: 24, borderRadius: 24, border: '1px solid #EDE0D4', display: 'flex', gap: 20, alignItems: 'center' }}>
              <div style={{ padding: 16, background: card.bg, borderRadius: 20 }}>{card.icon}</div>
              <div>
                <p style={{ fontSize: 13, color: '#9B8B7A', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{card.label}</p>
                <h2 style={{ fontSize: 28, color: '#3D2C1E', fontWeight: 700 }}>{card.value}</h2>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ fontSize: 24, color: '#3D2C1E', fontFamily: 'DM Serif Display, serif' }}>Upcoming Appointments</h2>
            <Button variant="secondary" onClick={fetchAppointments}>Refresh</Button>
          </div>

          <div style={{ background: '#fff', borderRadius: 24, border: '1px solid #EDE0D4', overflow: 'hidden' }}>
            {loading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#9B8B7A' }}>Loading appointments...</div>
            ) : appointments.length === 0 ? (
              <div style={{ padding: 60, textAlign: 'center' }}>
                <p style={{ color: '#9B8B7A', fontSize: 15 }}>No upcoming appointments scheduled.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #EDE0D4', background: '#FDFAF7' }}>
                      {['Patient', 'Date & Time', 'Status', 'Actions'].map((h, i) => (
                        <th key={h} style={{ padding: '16px 24px', fontSize: 12, fontWeight: 700, color: '#9B8B7A', textTransform: 'uppercase', textAlign: i === 3 ? 'right' : 'left' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => (
                      <tr key={appt.id} style={{ borderBottom: '1px solid #FDF6EE' }}>
                        <td style={{ padding: '20px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 40, height: 40, borderRadius: '50%', background: getAvatarColor(appt.patientName), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: '#3D2C1E' }}>
                              {getInitials(appt.patientName)}
                            </div>
                            <div>
                              <p style={{ fontWeight: 600, color: '#3D2C1E', fontSize: 14 }}>{appt.patientName}</p>
                              <p style={{ color: '#9B8B7A', fontSize: 11 }}>{appt.patientEmail}</p>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '20px 24px' }}>
                          <div style={{ fontSize: 14, color: '#3D2C1E', fontWeight: 500 }}>{formatDate(appt.slotDate)}</div>
                          <div style={{ fontSize: 12, color: '#9B8B7A' }}>{formatTime(appt.startTime)}</div>
                        </td>
                        <td style={{ padding: '20px 24px' }}><StatusBadge status={appt.status} /></td>
                        <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                          {appt.status === 'CONFIRMED' && (
                            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                              <Button variant="secondary" onClick={() => updateStatus(appt.id, 'COMPLETED')} style={{ padding: '6px 12px', fontSize: 12 }}>Mark Complete</Button>
                              <Button variant="ghost" onClick={() => updateStatus(appt.id, 'NO_SHOW')} style={{ padding: '6px 12px', fontSize: 12, color: '#B05050' }}>No Show</Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
