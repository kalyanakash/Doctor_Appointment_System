import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Users, Calendar, CheckCircle, XCircle, Stethoscope, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import PageTransition from '../../components/layout/PageTransition';
import api from '../../api/axios';

interface Stats {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  totalRevenue: number;
  appointmentsBySpecialty: Record<string, number>;
}

function CountUp({ to }: { to: number }) {
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 60, damping: 20 });
  const display = useTransform(spring, (v) => Math.round(v).toString());
  useEffect(() => { mv.set(to); }, [to, mv]);
  return <motion.span>{display}</motion.span>;
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalDoctors: 0, totalPatients: 0, totalAppointments: 0, confirmedCount: 0, completedCount: 0, cancelledCount: 0, totalRevenue: 0, appointmentsBySpecialty: {} });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'ADMIN') return;
    api.get('/admin/dashboard').then(({ data }) => {
      setStats({
        totalDoctors: data.totalDoctors || 0,
        totalPatients: data.totalPatients || 0,
        totalAppointments: data.totalAppointments || 0,
        confirmedCount: data.confirmedCount || 0,
        completedCount: data.completedCount || 0,
        cancelledCount: data.cancelledCount || 0,
        totalRevenue: data.totalRevenue || 0,
        appointmentsBySpecialty: data.appointmentsBySpecialty || {},
      });
      setStatsLoading(false);
    }).catch(() => setStatsLoading(false));
  }, [user]);

  if (authLoading) return <div style={{ padding: 60, textAlign: 'center', color: '#9B8B7A' }}>Loading...</div>;
  if (user?.role !== 'ADMIN') return null;

  const cards = [
    { label: 'Total Revenue', value: stats.totalRevenue, icon: <TrendingUp size={20} />, color: '#E8A87C', bg: 'rgba(232,168,124,0.15)' },
    { label: 'Total Doctors', value: stats.totalDoctors, icon: <Stethoscope size={20} />, color: '#7EB8C9', bg: 'rgba(126,184,201,0.10)' },
    { label: 'Registered Patients', value: stats.totalPatients, icon: <Users size={20} />, color: '#A8C5A0', bg: 'rgba(168,197,160,0.10)' },
    { label: 'Confirmed Appts', value: stats.confirmedCount, icon: <Calendar size={20} />, color: '#B8D4E8', bg: 'rgba(184,212,232,0.15)' },
    { label: 'Completed', value: stats.completedCount, icon: <CheckCircle size={20} />, color: '#82B99A', bg: 'rgba(130,185,154,0.10)' },
    { label: 'Cancelled', value: stats.cancelledCount, icon: <XCircle size={20} />, color: '#E09090', bg: 'rgba(224,144,144,0.10)' },
  ];

  return (
    <PageTransition>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
          <p style={{ color: '#E8A87C', fontWeight: 600, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Admin Panel</p>
          <h1 style={{ fontSize: 36, color: '#3D2C1E', letterSpacing: '-0.01em', marginBottom: 8 }}>Dashboard</h1>
          <p style={{ color: '#9B8B7A', fontSize: 15 }}>Welcome back, {user.name || 'Admin'}</p>
        </motion.div>

        <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20, marginBottom: 48 }}>
          {cards.map((card) => (
            <motion.div key={card.label} variants={item} whileHover={{ y: -3, boxShadow: '0 12px 40px rgba(180,120,80,0.12)' }}
              style={{ background: '#fff', borderRadius: 20, padding: 24, border: '1px solid #EDE0D4', borderLeft: `4px solid ${card.color}`, boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#9B8B7A', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{card.label}</p>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>{card.icon}</div>
              </div>
              <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 40, color: '#3D2C1E', lineHeight: 1 }}>
                {statsLoading ? '—' : <CountUp to={card.value} />}
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48 }}>
          <div style={{ background: '#fff', borderRadius: 24, padding: 32, border: '1px solid #EDE0D4', boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
            <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: '#3D2C1E', marginBottom: 24 }}>Appointments by Specialty</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {Object.entries(stats.appointmentsBySpecialty).length > 0 ? (
                Object.entries(stats.appointmentsBySpecialty).map(([spec, count], idx) => {
                  const max = Math.max(...Object.values(stats.appointmentsBySpecialty));
                  return (
                    <div key={spec}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, color: '#3D2C1E', marginBottom: 6 }}>
                        <span>{spec}</span><span>{count}</span>
                      </div>
                      <div style={{ height: 8, background: '#F8F1EA', borderRadius: 4, overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${(count / max) * 100}%` }} transition={{ duration: 1, delay: idx * 0.1 }}
                          style={{ height: '100%', background: cards[idx % cards.length].color }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p style={{ color: '#9B8B7A', textAlign: 'center', padding: '20px 0' }}>No appointment data available yet.</p>
              )}
            </div>
          </div>

          <div style={{ background: 'linear-gradient(135deg, #E8A87C 0%, #C38D9E 100%)', borderRadius: 24, padding: 32, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <Calendar size={48} style={{ marginBottom: 20, opacity: 0.9 }} />
            <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 28, marginBottom: 16 }}>Daily Summaries</h2>
            <p style={{ marginBottom: 24, opacity: 0.9, fontSize: 15, maxWidth: 300 }}>View historical revenue and appointment breakdowns.</p>
            <Link to="/admin/reports" style={{ background: '#fff', color: '#E8A87C', textDecoration: 'none', padding: '12px 32px', borderRadius: 12, fontWeight: 700, fontSize: 14 }}>
              View Detailed Reports
            </Link>
          </div>
        </div>

        <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: '#3D2C1E', marginBottom: 20 }}>Quick Actions</h2>
        <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
          {[
            { icon: <Stethoscope size={24} />, title: 'Manage Doctors', desc: 'Add, edit or delete doctors', href: '/admin/doctors', color: '#E8A87C' },
            { icon: <Users size={24} />, title: 'Manage Users', desc: 'View, edit or delete users', href: '/admin/users', color: '#A8C5A0' },
            { icon: <Calendar size={24} />, title: 'All Appointments', desc: 'View appointment history', href: '/admin/appointments', color: '#B8D4E8' },
          ].map((card) => (
            <motion.div key={card.title} variants={item} whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(180,120,80,0.12)' }}>
              <Link to={card.href} style={{ textDecoration: 'none', display: 'block', background: '#fff', borderRadius: 20, padding: 24, border: '1px solid #EDE0D4', boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: `rgba(${card.color === '#E8A87C' ? '232,168,124' : card.color === '#A8C5A0' ? '168,197,160' : '184,212,232'},0.15)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color, marginBottom: 14 }}>{card.icon}</div>
                <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, color: '#3D2C1E', marginBottom: 6 }}>{card.title}</h3>
                <p style={{ color: '#9B8B7A', fontSize: 13 }}>{card.desc}</p>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </PageTransition>
  );
}
