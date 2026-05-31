import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import api, { getErrorMessage } from '../../api/axios';
import { Input } from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import PageTransition from '../../components/layout/PageTransition';
import { Specialty, Doctor, ConsultationMode } from '../../lib/types';

export default function DoctorAccount() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', specialtyId: '', mode: 'ONLINE' as ConsultationMode, clinicAddress: '', consultationFee: 0, bio: '', experienceYears: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [specRes, profileRes] = await Promise.all([api.get('/specialties'), api.get('/doctors/me')]);
        setSpecialties(specRes.data || []);
        const d: Doctor = profileRes.data;
        setForm({ name: d.name, email: d.email, phone: d.phone || '', specialtyId: d.specialtyId, mode: d.mode, clinicAddress: d.clinicAddress || '', consultationFee: d.consultationFee, bio: d.bio || '', experienceYears: d.experienceYears });
      } catch { setError('Failed to load profile data'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setSaving(true);
    try {
      await api.put('/users/me', { name: form.name, phone: form.phone });
      await api.put('/doctors/me', { specialtyId: form.specialtyId, mode: form.mode, clinicAddress: form.clinicAddress, consultationFee: form.consultationFee, bio: form.bio, experienceYears: form.experienceYears });
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>🌿</motion.div>
    </div>
  );

  return (
    <PageTransition>
      <div style={{ maxWidth: 1000, margin: '40px auto', padding: '0 20px' }}>
        <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontSize: 28, color: '#3D2C1E', marginBottom: 8 }}>Professional Profile</h1>
            <p style={{ color: '#9B8B7A' }}>Manage your clinical details and public profile information.</p>
          </div>
          <Button variant={isEditing ? 'secondary' : 'primary'} onClick={() => setIsEditing(!isEditing)}>
            {isEditing ? 'Cancel Editing' : 'Edit Profile'}
          </Button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <section style={{ background: 'white', borderRadius: 24, padding: 32, border: '1px solid #F5E8DA' }}>
              <h2 style={{ fontSize: 18, color: '#3D2C1E', marginBottom: 24, borderBottom: '1px solid #FDF6EE', paddingBottom: 12 }}>Basic Information</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <Input label="Display Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} disabled={!isEditing} required />
                <Input label="Email (Login ID)" value={form.email} disabled />
                <Input label="Contact Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={!isEditing} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 500, color: '#3D2C1E' }}>Primary Specialty</label>
                  <select value={form.specialtyId} onChange={(e) => setForm({ ...form, specialtyId: e.target.value })} disabled={!isEditing}
                    style={{ padding: '11px 14px', borderRadius: 12, border: '1.5px solid #EDE0D4', background: isEditing ? '#FDFAF7' : '#F5F5F5', fontSize: 14, color: '#3D2C1E', outline: 'none' }}>
                    {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </section>

            <section style={{ background: 'white', borderRadius: 24, padding: 32, border: '1px solid #F5E8DA' }}>
              <h2 style={{ fontSize: 18, color: '#3D2C1E', marginBottom: 24, borderBottom: '1px solid #FDF6EE', paddingBottom: 12 }}>Professional Details</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 13, fontWeight: 500, color: '#3D2C1E' }}>Consultation Mode</label>
                    <div style={{ display: 'flex', gap: 12 }}>
                      {(['ONLINE', 'OFFLINE'] as ConsultationMode[]).map((m) => (
                        <button key={m} type="button" disabled={!isEditing} onClick={() => setForm({ ...form, mode: m })
                        } style={{ flex: 1, padding: '10px', borderRadius: 10, border: `1.5px solid ${form.mode === m ? '#A8C5A0' : '#EDE0D4'}`, background: form.mode === m ? '#F0F7F0' : 'white', color: form.mode === m ? '#4A7A4A' : '#9B8B7A', fontSize: 13, fontWeight: 500, cursor: isEditing ? 'pointer' : 'default' }}>
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input label="Consultation Fee (₹)" type="number" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: parseFloat(e.target.value) })} disabled={!isEditing} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <Input label="Years of Experience" type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: parseInt(e.target.value) })} disabled={!isEditing} required />
                  <Input label="Clinic Address" value={form.clinicAddress} onChange={(e) => setForm({ ...form, clinicAddress: e.target.value })} disabled={!isEditing} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 13, fontWeight: 500, color: '#3D2C1E' }}>Professional Bio</label>
                  <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} disabled={!isEditing} rows={4}
                    style={{ padding: '12px 14px', borderRadius: 12, border: '1.5px solid #EDE0D4', background: isEditing ? '#FDFAF7' : '#F5F5F5', fontSize: 14, color: '#3D2C1E', width: '100%', resize: 'vertical', outline: 'none' }} />
                </div>
              </div>
            </section>
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'sticky', top: 24 }}>
            <div style={{ background: '#3D2C1E', borderRadius: 24, padding: 32, color: 'white', textAlign: 'center' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#E8A87C', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>🩺</div>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>Dr. {form.name}</h3>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 20 }}>{form.email}</p>
              <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Rating</div><div style={{ fontSize: 16, fontWeight: 600 }}>⭐ 4.9</div></div>
                <div><div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Status</div><div style={{ fontSize: 16, fontWeight: 600, color: '#A8C5A0' }}>Active</div></div>
              </div>
            </div>

            {isEditing && (
              <div style={{ background: '#FDF6EE', borderRadius: 24, padding: 24, border: '1.5px dashed #E8A87C' }}>
                <p style={{ fontSize: 13, color: '#3D2C1E', lineHeight: 1.5, marginBottom: 16 }}>You are in editing mode. Save your changes to update your public profile.</p>
                <Button fullWidth loading={saving} type="submit">Save All Changes</Button>
              </div>
            )}

            {error && <div style={{ color: '#B05050', fontSize: 13, padding: 12, background: 'rgba(224,144,144,0.1)', borderRadius: 16, border: '1px solid #E09090' }}>{error}</div>}
            {success && <div style={{ color: '#4A7A4A', fontSize: 13, padding: 12, background: 'rgba(168,197,160,0.1)', borderRadius: 16, border: '1px solid #A8C5A0' }}>{success}</div>}
          </aside>
        </form>
      </div>
    </PageTransition>
  );
}
