import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowLeft, Plus, Pencil, Trash2, X } from 'lucide-react';
import { Doctor } from '../../lib/types';
import { getAvatarColor, getInitials } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { DoctorCardSkeleton } from '../../components/ui/Skeleton';
import Button from '../../components/ui/Button';
import PageTransition from '../../components/layout/PageTransition';
import api from '../../api/axios';

const MODES = ['ONLINE', 'OFFLINE'];
const SPECIALIZATIONS = [
  'General Physician','Pediatrics','Dermatology','Gynecology','Orthopedics',
  'Cardiology','Neurology','Ophthalmology','ENT','Psychiatry','Psychology',
  'Gastroenterology','Nephrology','Urology','Pulmonology','Endocrinology',
  'Oncology','Rheumatology','Dentistry','Physiotherapy','Nutrition',
  'Homeopathy','Ayurveda','General Surgery','Plastic Surgery','Vascular Surgery',
  'Spine','Diabetology','Pain Management',
];

interface DoctorForm {
  name: string;
  specialization: string;
  mode: string;
  consultationFee: number;
}

const emptyForm: DoctorForm = { name: '', specialization: 'General Physician', mode: 'ONLINE', consultationFee: 500 };

export default function AdminDoctors() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Doctor | null>(null);
  const [form, setForm] = useState<DoctorForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Doctor | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user?.role !== 'ADMIN') return;
    fetchDoctors();
  }, [user]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/doctors');
      setDoctors(data.content || data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (d: Doctor) => {
    setEditTarget(d);
    setForm({
      name: d.name,
      specialization: d.specialtyName || d.specialization || '',
      mode: d.mode,
      consultationFee: d.consultationFee,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setFormError('Name is required'); return; }
    if (!form.consultationFee || form.consultationFee <= 0) { setFormError('Fee must be positive'); return; }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: form.name.trim(),
        specialization: form.specialization,
        mode: form.mode,
        consultationFee: Number(form.consultationFee),
      };
      if (editTarget) {
        await api.put(`/admin/doctors/${editTarget.id}`, payload);
      } else {
        await api.post('/admin/doctors', payload);
      }
      setModalOpen(false);
      fetchDoctors();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setFormError(msg || 'Failed to save. Please try again.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/doctors/${deleteTarget.id}`);
      fetchDoctors();
    } catch (err) { console.error(err); }
    finally { setDeleting(false); setDeleteTarget(null); }
  };

  const filtered = q
    ? doctors.filter(d => d.name.toLowerCase().includes(q.toLowerCase()) || d.specialtyName?.toLowerCase().includes(q.toLowerCase()))
    : doctors;

  return (
    <PageTransition>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, marginBottom: 24, fontFamily: 'inherit', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 32, color: '#3D2C1E', letterSpacing: '-0.01em', marginBottom: 6 }}>Doctors</h1>
            <p style={{ color: '#9B8B7A', fontSize: 14 }}>{doctors.length} registered doctors</p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9B8B7A' }} />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search doctors..."
                style={{ padding: '10px 14px 10px 34px', borderRadius: 12, border: '1.5px solid #EDE0D4', background: '#FDFAF7', fontSize: 13, color: '#3D2C1E', fontFamily: 'inherit', width: 220 }} />
            </div>
            <Button onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={16} /> Add Doctor
            </Button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {[...Array(6)].map((_, i) => <DoctorCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#9B8B7A' }}>
            <p style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, color: '#3D2C1E', marginBottom: 8 }}>No doctors found</p>
            <p>Try a different search term.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {filtered.map((d) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                style={{ background: '#fff', border: '1px solid #EDE0D4', borderRadius: 20, padding: 22, boxShadow: '0 4px 24px rgba(180,120,80,0.08)' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: getAvatarColor(d.name), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, color: '#3D2C1E', flexShrink: 0 }}>
                    {getInitials(d.name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 16, color: '#3D2C1E', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</h3>
                    <p style={{ color: '#E8A87C', fontSize: 12, fontWeight: 600 }}>{d.specialtyName}</p>
                    <p style={{ color: '#9B8B7A', fontSize: 11, marginTop: 2 }}>{d.mode === 'ONLINE' ? 'Online' : 'In-Person'} · ₹{d.consultationFee}</p>
                  </div>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8, paddingTop: 14, borderTop: '1px solid #EDE0D4' }}>
                  <button onClick={() => openEdit(d)}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '8px', borderRadius: 10, border: '1.5px solid #EDE0D4', background: 'transparent', color: '#3D2C1E', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                    <Pencil size={13} /> Edit
                  </button>
                  <button onClick={() => setDeleteTarget(d)}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '8px', borderRadius: 10, border: '1.5px solid #E09090', background: 'transparent', color: '#B05050', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(61,44,30,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <motion.div initial={{ opacity: 0, y: 32, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 32, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              style={{ background: '#fff', borderRadius: 24, padding: 32, width: '100%', maxWidth: 480, boxShadow: '0 24px 80px rgba(61,44,30,0.18)' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 22, color: '#3D2C1E' }}>
                  {editTarget ? 'Edit Doctor' : 'Add New Doctor'}
                </h2>
                <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9B8B7A', padding: 4 }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Dr. John Smith" style={inputStyle} />
                </div>

                <div>
                  <label style={labelStyle}>Specialization</label>
                  <select value={form.specialization} onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))} style={inputStyle}>
                    {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Consultation Mode</label>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {MODES.map(m => (
                      <button key={m} type="button" onClick={() => setForm(f => ({ ...f, mode: m }))}
                        style={{ flex: 1, padding: '10px', borderRadius: 10, border: `1.5px solid ${form.mode === m ? '#E8A87C' : '#EDE0D4'}`, background: form.mode === m ? 'rgba(232,168,124,0.1)' : 'transparent', color: form.mode === m ? '#C97B4B' : '#9B8B7A', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                        {m === 'ONLINE' ? 'Online' : 'In-Person'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Consultation Fee (₹)</label>
                  <input type="number" value={form.consultationFee} onChange={e => setForm(f => ({ ...f, consultationFee: Number(e.target.value) }))}
                    min={0} style={inputStyle} />
                </div>

                {formError && (
                  <div style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 10, fontSize: 13 }}>
                    {formError}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <Button variant="secondary" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
                  <Button fullWidth onClick={handleSave} loading={saving}>
                    {editTarget ? 'Save Changes' : 'Add Doctor'}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Doctor"
        message={`Are you sure you want to permanently delete Dr. ${deleteTarget?.name}? This cannot be undone.`}
        icon="🗑️"
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </PageTransition>
  );
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: '#9B8B7A', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 12, border: '1.5px solid #EDE0D4', background: '#FDFAF7', fontSize: 14, color: '#3D2C1E', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' };
