import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, DollarSign, ArrowLeft, Calendar } from 'lucide-react';
import api from '../api/axios';
import { Doctor, Slot } from '../lib/types';
import { getAvatarColor, getInitials, formatDate, formatTime, generateDateOptions } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import PageTransition from '../components/layout/PageTransition';

const MODE_LABELS: Record<string, string> = { ONLINE: 'Online', OFFLINE: 'In-Person', BOTH: 'Online & In-Person' };
const MODE_COLORS: Record<string, string> = { ONLINE: '#B8D4E8', OFFLINE: '#A8C5A0', BOTH: '#E8A87C' };

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function DoctorProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const dates = generateDateOptions(14);

  useEffect(() => {
    if (id) fetchDoctor();
  }, [id]);

  useEffect(() => {
    if (id && selectedDate) fetchSlots();
  }, [id, selectedDate]);

  const fetchDoctor = async () => {
    try {
      const { data } = await api.get(`/doctors/${id}`);
      setDoctor(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async () => {
    setSlotsLoading(true);
    setSelectedSlot(null);
    try {
      const { data } = await api.get(`/doctors/${id}/slots`, {
        params: { date: selectedDate }
      });
      setSlots(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBooking = () => {
    if (!user) { navigate('/login'); return; }
    if (!selectedSlot) return;
    navigate(`/book/${id}?date=${selectedDate}&time=${encodeURIComponent(selectedSlot.startTime)}&slotId=${selectedSlot.id}`);
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px' }}>
        <Skeleton style={{ height: 28, width: 200, marginBottom: 32 }} />
        <div style={{ display: 'flex', gap: 24, marginBottom: 40 }}>
          <Skeleton style={{ width: 96, height: 96, borderRadius: '50%', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <Skeleton style={{ height: 28, width: '50%', marginBottom: 10 }} />
            <Skeleton style={{ height: 18, width: '30%', marginBottom: 10 }} />
            <Skeleton style={{ height: 14, width: '70%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
        <p style={{ color: '#9B8B7A' }}>Doctor not found.</p>
        <Button variant="secondary" onClick={() => navigate('/doctors')} style={{ marginTop: 20 }}>Back to Search</Button>
      </div>
    );
  }

  const avatarColor = getAvatarColor(doctor.name);
  const modeColor = MODE_COLORS[doctor.mode] || '#E8A87C';

  return (
    <PageTransition>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, marginBottom: 28, fontFamily: 'inherit', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#fff', borderRadius: 24, padding: 32, border: '1px solid #EDE0D4', boxShadow: '0 4px 24px rgba(180,120,80,0.08)', marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              style={{ width: 80, height: 80, borderRadius: '50%', background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 24, color: '#3D2C1E' }}
            >
              {getInitials(doctor.name)}
            </motion.div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <h1 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#3D2C1E', marginBottom: 4 }}>{doctor.name}</h1>
                  <p style={{ color: '#E8A87C', fontWeight: 600, fontSize: 14 }}>{doctor.specialtyName}</p>
                </div>
                <span style={{ background: `rgba(${modeColor === '#B8D4E8' ? '184,212,232' : modeColor === '#A8C5A0' ? '168,197,160' : '232,168,124'},0.15)`, border: `1px solid ${modeColor}`, color: '#3D2C1E', fontSize: 12, fontWeight: 600, padding: '4px 12px', borderRadius: 999 }}>
                  {MODE_LABELS[doctor.mode] || doctor.mode}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Star size={14} fill="#E8A87C" color="#E8A87C" />
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#3D2C1E' }}>{doctor.rating || '5.0'}</span>
                  <span style={{ color: '#9B8B7A', fontSize: 12 }}>rating</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={14} color="#9B8B7A" />
                  <span style={{ fontSize: 13, color: '#3D2C1E', fontWeight: 500 }}>{doctor.experienceYears || 0} years experience</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <DollarSign size={14} color="#9B8B7A" />
                  <span style={{ fontSize: 13, color: '#3D2C1E', fontWeight: 500 }}>₹{doctor.consultationFee} per visit</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid #EDE0D4' }}>
            <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, color: '#3D2C1E', marginBottom: 10 }}>About</h3>
            <p style={{ color: '#9B8B7A', fontSize: 14, lineHeight: 1.8 }}>{doctor.bio || 'No biography available.'}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#fff', borderRadius: 24, padding: 32, border: '1px solid #EDE0D4', boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <Calendar size={20} color="#E8A87C" />
            <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 22, color: '#3D2C1E' }}>Book Appointment</h2>
          </div>

          <div style={{ marginBottom: 24 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#9B8B7A', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 12 }}>Select Date</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {dates.map((d) => {
                const date = new Date(d + 'T00:00:00');
                const isSelected = selectedDate === d;
                return (
                  <motion.button
                    key={d}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { setSelectedDate(d); }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${isSelected ? '#E8A87C' : '#EDE0D4'}`,
                      background: isSelected ? '#E8A87C' : '#FDF6EE',
                      color: isSelected ? '#fff' : '#3D2C1E',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      textAlign: 'center',
                    }}
                  >
                    <div>{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                    <div>{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {selectedDate && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#9B8B7A', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 12 }}>Select Time</p>
              {slotsLoading ? (
                <div style={{ color: '#9B8B7A', fontSize: 13 }}>Loading available slots...</div>
              ) : slots.length === 0 ? (
                <div style={{ padding: '48px 24px', textAlign: 'center', background: 'rgba(232,168,124,0.05)', borderRadius: 16, border: '1px dashed #EDE0D4' }}>
                  <p style={{ color: '#9B8B7A', fontSize: 16, marginBottom: 4 }}>No open slots scheduled for this date.</p>
                  <p style={{ color: '#E8A87C', fontSize: 13 }}>Please select another day from the calendar.</p>
                </div>
              ) : (
                <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8 }}>
                  {slots.map((s) => {
                    const isSelected = selectedSlot?.id === s.id;
                    return (
                      <motion.button
                        key={s.id}
                        variants={item}
                        whileHover={{ scale: 1.05, backgroundColor: isSelected ? '#C97B4B' : '#E8A87C' }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedSlot(s)}
                        style={{
                          padding: '10px 0',
                          borderRadius: 12,
                          border: `1.5px solid ${isSelected ? '#E8A87C' : '#EDE0D4'}`,
                          background: isSelected ? '#E8A87C' : '#FDF6EE',
                          color: isSelected ? '#fff' : '#3D2C1E',
                          cursor: 'pointer',
                          fontSize: 12,
                          fontWeight: 600,
                          fontFamily: 'inherit',
                          boxShadow: isSelected ? '0 4px 12px rgba(232,168,124,0.3)' : 'none',
                          transition: 'background 0.15s',
                        }}
                      >
                        {formatTime(s.startTime)}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </motion.div>
          )}

          {selectedSlot && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 16, background: 'rgba(168,197,160,0.10)', border: '1px solid #A8C5A0', borderRadius: 14, marginBottom: 20 }}>
              <p style={{ fontSize: 13, color: '#3D7A5A', fontWeight: 500 }}>
                Selected: <strong>{formatDate(selectedDate)}</strong> at <strong>{formatTime(selectedSlot.startTime)}</strong>
              </p>
            </motion.div>
          )}

          <Button
            fullWidth
            disabled={!selectedSlot}
            onClick={handleBooking}
          >
            {user ? 'Proceed to Booking' : 'Sign In to Book'}
          </Button>
        </motion.div>
      </div>
    </PageTransition>
  );
}
