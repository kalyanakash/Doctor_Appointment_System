import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Calendar, Clock, ArrowLeft, CheckCircle } from 'lucide-react';
import { Doctor } from '../lib/types';
import { getAvatarColor, getInitials, formatDate, formatTime } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import { Textarea } from '../components/ui/Input';
import PageTransition from '../components/layout/PageTransition';

const CONFETTI_DOTS = [
  { color: '#E8A87C', x: -60, y: -80, delay: 0 },
  { color: '#A8C5A0', x: 60, y: -90, delay: 0.1 },
  { color: '#F2C4CE', x: -90, y: 10, delay: 0.2 },
  { color: '#B8D4E8', x: 90, y: 20, delay: 0.15 },
  { color: '#F7D9B0', x: -40, y: 60, delay: 0.25 },
  { color: '#A8C5A0', x: 50, y: 70, delay: 0.05 },
  { color: '#E8A87C', x: 0, y: -110, delay: 0.3 },
  { color: '#F2C4CE', x: 30, y: -50, delay: 0.18 },
];

import api, { getErrorMessage } from '../api/axios';

export default function Booking() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const selectedDate = searchParams.get('date') || '';
  const selectedTime = searchParams.get('time') || '';
  const slotId = searchParams.get('slotId') || '';

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!doctorId) return;
    api.get(`/doctors/${doctorId}`).then(({ data }) => {
      if (data) setDoctor(data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, [doctorId]);

  const handleBook = async () => {
    if (!user || !slotId || !doctor) return;
    setSubmitting(true);
    setError('');

    try {
      await api.post('/appointments', {
        slotId,
        doctorId,
        mode: doctor.mode,
        notes: notes.trim() || undefined
      });
      setConfirmed(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
        <div style={{ color: '#9B8B7A' }}>Loading...</div>
      </div>
    );
  }

  if (!doctor || !selectedDate || !selectedTime) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
        <p style={{ color: '#9B8B7A', marginBottom: 16 }}>Invalid booking details.</p>
        <Button onClick={() => navigate('/doctors')}>Find Doctors</Button>
      </div>
    );
  }

  const spec_name = doctor.specialtyName;
  const avatarColor = getAvatarColor(doctor.name);

  if (confirmed) {
    return (
      <PageTransition>
        <div style={{ maxWidth: 540, margin: '0 auto', padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 32 }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              style={{ width: 100, height: 100, borderRadius: '50%', background: 'rgba(130,185,154,0.15)', border: '2px solid #82B99A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}
            >
              <CheckCircle size={48} color="#82B99A" strokeWidth={1.5} />
            </motion.div>
            {CONFETTI_DOTS.map((dot, i) => (
              <motion.div
                key={i}
                className="confetti-dot"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: dot.delay + 0.4, duration: 0.4 }}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  marginLeft: dot.x,
                  marginTop: dot.y,
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: dot.color,
                  animationDelay: `${dot.delay}s`,
                }}
              />
            ))}
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{ fontSize: 36, color: '#3D2C1E', marginBottom: 12 }}
          >
            Appointment Confirmed!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            style={{ color: '#9B8B7A', fontSize: 15, marginBottom: 28, lineHeight: 1.7 }}
          >
            Your appointment with <strong style={{ color: '#3D2C1E' }}>{doctor.name}</strong> has been successfully booked.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            style={{ background: '#fff', borderRadius: 20, padding: 24, border: '1px solid #EDE0D4', marginBottom: 28, textAlign: 'left' }}
          >
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, color: '#3D2C1E' }}>
                {getInitials(doctor.name)}
              </div>
              <div>
                <p style={{ fontWeight: 600, color: '#3D2C1E', fontSize: 15 }}>{doctor.name}</p>
                <p style={{ color: '#9B8B7A', fontSize: 12 }}>{spec_name}</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calendar size={14} color="#E8A87C" />
                <span style={{ fontSize: 13, color: '#3D2C1E' }}>{formatDate(selectedDate)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={14} color="#E8A87C" />
                <span style={{ fontSize: 13, color: '#3D2C1E' }}>{formatTime(selectedTime)}</span>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Button fullWidth onClick={() => navigate('/appointments')}>View My Appointments</Button>
            <Button fullWidth variant="secondary" onClick={() => navigate('/doctors')}>Book Another</Button>
          </motion.div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, marginBottom: 28, fontFamily: 'inherit', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back
        </button>

        <h1 style={{ fontSize: 32, color: '#3D2C1E', marginBottom: 8, letterSpacing: '-0.01em' }}>Confirm Booking</h1>
        <p style={{ color: '#9B8B7A', fontSize: 14, marginBottom: 32 }}>Review your appointment details before confirming</p>

        <div className="flex flex-col md:flex-row gap-6">
          <div style={{ flex: '0 0 auto', width: '100%', maxWidth: 340 }}>
            <div style={{ background: '#fff', borderRadius: 20, padding: 24, border: '1px solid #EDE0D4', boxShadow: '0 4px 24px rgba(180,120,80,0.08)', position: 'sticky', top: 88 }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#9B8B7A', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 16 }}>Appointment Summary</p>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, color: '#3D2C1E', flexShrink: 0 }}>
                  {getInitials(doctor.name)}
                </div>
                <div>
                  <p style={{ fontWeight: 600, color: '#3D2C1E', fontSize: 15, marginBottom: 2 }}>{doctor.name}</p>
                  <p style={{ color: '#9B8B7A', fontSize: 12 }}>{spec_name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 4 }}>
                    <Star size={10} fill="#E8A87C" color="#E8A87C" />
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#3D2C1E' }}>{doctor.rating}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid #EDE0D4', paddingTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: '#9B8B7A' }}>Date</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#3D2C1E' }}>{formatDate(selectedDate)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: '#9B8B7A' }}>Time</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#3D2C1E' }}>{formatTime(selectedTime)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: '#9B8B7A' }}>Mode</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#3D2C1E' }}>{doctor.mode === 'ONLINE' ? 'Online' : 'In-Person'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #EDE0D4', paddingTop: 10, marginTop: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#3D2C1E' }}>Consultation Fee</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#E8A87C' }}>₹{doctor.consultationFee}</span>
                </div>
              </div>
              {user && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #EDE0D4' }}>
                  <p style={{ fontSize: 12, color: '#9B8B7A', marginBottom: 6 }}>Booking as</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#3D2C1E' }}>{user.name}</p>
                  <p style={{ fontSize: 12, color: '#9B8B7A' }}>{user.email}</p>
                </div>
              )}
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ background: '#fff', borderRadius: 20, padding: 28, border: '1px solid #EDE0D4', boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
              <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, color: '#3D2C1E', marginBottom: 20 }}>Additional Information</h3>
              <Textarea
                label="Notes for the doctor (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder=" "
              />

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 12, fontSize: 13, marginTop: 16 }}
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Button fullWidth onClick={handleBook} loading={submitting}>
                  Confirm Appointment
                </Button>
                <p style={{ fontSize: 12, color: '#9B8B7A', textAlign: 'center', lineHeight: 1.6 }}>
                  By confirming, you agree to attend or cancel at least 24 hours in advance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
