import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, Plus, Trash2 } from 'lucide-react';
import PageTransition from '../../components/layout/PageTransition';
import api from '../../api/axios';
import { Slot } from '../../lib/types';
import { formatDate, formatTime } from '../../lib/utils';
import Button from '../../components/ui/Button';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1 } };

export default function ManageSlots() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:30');
  const [creating, setCreating] = useState(false);

  useEffect(() => { fetchSlots(); }, [selectedDate]);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/doctors/me/slots', { params: { date: selectedDate } });
      setSlots(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/doctors/slots', { slotDate: selectedDate, startTime: `${startTime}:00`, endTime: `${endTime}:00` });
      setShowAddModal(false);
      fetchSlots();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Error creating slot.';
      alert(msg);
    } finally { setCreating(false); }
  };

  const toggleSlotLock = async (id: string, isBooked: boolean) => {
    if (isBooked) { alert('Cannot unlock a slot that is already booked.'); return; }
    try { await api.patch(`/doctors/slots/${id}/toggle`); fetchSlots(); }
    catch (err) { console.error(err); }
  };

  const deleteSlot = async (id: string) => {
    if (!confirm('Remove this availability?')) return;
    try { await api.delete(`/doctors/slots/${id}`); fetchSlots(); }
    catch (err) { console.error(err); }
  };

  return (
    <PageTransition>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 24px' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40, flexWrap: 'wrap', gap: 20 }}>
          <div>
            <h1 style={{ fontSize: 32, color: '#3D2C1E', fontFamily: 'DM Serif Display, serif', marginBottom: 6 }}>Manage Availability</h1>
            <p style={{ color: '#9B8B7A', fontSize: 14 }}>Set your working hours and available time slots.</p>
          </div>
          <Button onClick={() => setShowAddModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={18} /> Add New Slot
          </Button>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) 2fr', gap: 32, alignItems: 'flex-start' }}>
          <div style={{ background: '#fff', borderRadius: 24, padding: 24, border: '1px solid #EDE0D4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <CalendarIcon size={20} color="#E8A87C" />
              <h3 style={{ fontWeight: 600, color: '#3D2C1E' }}>Select Date</h3>
            </div>
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
              style={{ width: '100%', padding: '12px 16px', borderRadius: 14, border: '1.5px solid #EDE0D4', background: '#FDFAF7', color: '#3D2C1E', fontFamily: 'inherit', fontSize: 14, outline: 'none', marginBottom: 20 }} />
            <div style={{ padding: 16, background: 'rgba(232,168,124,0.06)', borderRadius: 16 }}>
              <p style={{ fontSize: 12, color: '#9B8B7A', lineHeight: 1.6 }}>Slots created here will be visible to patients for booking.</p>
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 24, padding: 32, border: '1px solid #EDE0D4', minHeight: 400 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontSize: 20, color: '#3D2C1E', fontWeight: 600 }}>Slots for {formatDate(selectedDate)}</h3>
              <span style={{ fontSize: 13, color: '#9B8B7A' }}>{slots.length} slots</span>
            </div>

            {loading ? (
              <div style={{ padding: '60px 0', textAlign: 'center', color: '#9B8B7A' }}>Loading your schedule...</div>
            ) : slots.length === 0 ? (
              <div style={{ padding: '80px 20px', textAlign: 'center', border: '2px dashed #FDF6EE', borderRadius: 20 }}>
                <Clock size={40} color="#EDE0D4" style={{ marginBottom: 16 }} />
                <p style={{ color: '#9B8B7A', fontSize: 15 }}>No slots defined for this day.</p>
                <Button variant="ghost" onClick={() => setShowAddModal(true)} style={{ marginTop: 12 }}>Create one now</Button>
              </div>
            ) : (
              <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
                {slots.map((s) => (
                  <motion.div key={s.id} variants={item} style={{ padding: 16, borderRadius: 16, background: s.isBooked ? 'rgba(130,185,154,0.08)' : s.isLocked ? 'rgba(126,184,201,0.08)' : '#FDF6EE', border: `1.5px solid ${s.isBooked ? '#82B99A' : s.isLocked ? '#7EB8C9' : '#EDE0D4'}`, display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#3D2C1E' }}>{formatTime(s.startTime)}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: s.isBooked ? '#82B99A' : s.isLocked ? '#7EB8C9' : '#9B8B7A', textTransform: 'uppercase' }}>
                        {s.isBooked ? 'Booked' : s.isLocked ? 'Blocked' : 'Free'}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#9B8B7A' }}>ends {formatTime(s.endTime)}</div>
                    {!s.isBooked && (
                      <button onClick={() => toggleSlotLock(s.id, s.isBooked)} style={{ padding: '6px', borderRadius: 8, fontSize: 10, fontWeight: 700, cursor: 'pointer', background: s.isLocked ? '#7EB8C9' : 'transparent', color: s.isLocked ? '#fff' : '#7EB8C9', border: '1px solid #7EB8C9' }}>
                        {s.isLocked ? 'Mark Free' : 'Mark Filled'}
                      </button>
                    )}
                    {!s.isBooked && (
                      <button onClick={() => deleteSlot(s.id)} style={{ position: 'absolute', top: 44, right: 12, background: 'none', border: 'none', cursor: 'pointer', color: '#B05050', padding: 4, opacity: 0.6 }}>
                        <Trash2 size={12} />
                      </button>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showAddModal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(61,44,30,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}
              onClick={() => setShowAddModal(false)}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                style={{ background: '#fff', borderRadius: 28, padding: 32, width: '100%', maxWidth: 400, boxShadow: '0 20px 50px rgba(0,0,0,0.15)' }}
                onClick={(e) => e.stopPropagation()}>
                <h3 style={{ fontSize: 24, fontFamily: 'DM Serif Display, serif', color: '#3D2C1E', marginBottom: 24 }}>Add New Slot</h3>
                <form onSubmit={handleAddSlot} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9B8B7A', textTransform: 'uppercase', marginBottom: 8 }}>Selected Date</label>
                    <div style={{ padding: '12px 16px', background: '#FDF6EE', borderRadius: 12, color: '#3D2C1E', fontWeight: 600 }}>{formatDate(selectedDate)}</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9B8B7A', textTransform: 'uppercase', marginBottom: 8 }}>Start Time</label>
                      <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: 12, border: '1.5px solid #EDE0D4', outline: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9B8B7A', textTransform: 'uppercase', marginBottom: 8 }}>End Time</label>
                      <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: 12, border: '1.5px solid #EDE0D4', outline: 'none' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <Button type="submit" fullWidth loading={creating}>Create Slot</Button>
                    <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
