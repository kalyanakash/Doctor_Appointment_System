import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowLeft, Pencil, Trash2, X, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Button from '../../components/ui/Button';
import PageTransition from '../../components/layout/PageTransition';
import { getAvatarColor, getInitials } from '../../lib/utils';
import api from '../../api/axios';

interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  dob?: string;
  aadhaar?: string;
}

interface UserForm {
  name: string;
  phone: string;
}

export default function AdminUsers() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Edit modal
  const [editTarget, setEditTarget] = useState<UserRecord | null>(null);
  const [form, setForm] = useState<UserForm>({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user?.role !== 'ADMIN') return;
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openEdit = (u: UserRecord) => {
    setEditTarget(u);
    setForm({ name: u.name, phone: u.phone || '' });
    setFormError('');
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setFormError('Name is required'); return; }
    setSaving(true);
    setFormError('');
    try {
      await api.put(`/admin/users/${editTarget!.id}`, { name: form.name.trim(), phone: form.phone.trim() });
      setEditTarget(null);
      fetchUsers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setFormError(msg || 'Failed to save. Please try again.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`);
      fetchUsers();
    } catch (err) { console.error(err); }
    finally { setDeleting(false); setDeleteTarget(null); }
  };

  const filtered = users.filter(u => {
    const matchQ = !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase());
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchQ && matchRole;
  });

  const roleColor: Record<string, { bg: string; text: string; border: string }> = {
    ADMIN: { bg: 'rgba(232,168,124,0.15)', text: '#C97B4B', border: '#E8A87C' },
    USER:  { bg: 'rgba(126,184,201,0.15)', text: '#4A8FA0', border: '#7EB8C9' },
    PATIENT: { bg: 'rgba(126,184,201,0.15)', text: '#4A8FA0', border: '#7EB8C9' },
  };

  return (
    <PageTransition>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>
        <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, marginBottom: 24, fontFamily: 'inherit', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 32, color: '#3D2C1E', letterSpacing: '-0.01em', marginBottom: 6 }}>Users</h1>
            <p style={{ color: '#9B8B7A', fontSize: 14 }}>{users.length} registered users</p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Role filter */}
            <div style={{ display: 'flex', gap: 6 }}>
              {['ALL', 'USER', 'ADMIN'].map(r => (
                <button key={r} onClick={() => setRoleFilter(r)}
                  style={{ padding: '7px 14px', borderRadius: 999, border: `1.5px solid ${roleFilter === r ? '#E8A87C' : '#EDE0D4'}`, background: roleFilter === r ? '#E8A87C' : 'transparent', color: roleFilter === r ? '#fff' : '#9B8B7A', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {r === 'ALL' ? 'All' : r}
                </button>
              ))}
            </div>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9B8B7A' }} />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search users..."
                style={{ padding: '10px 14px 10px 34px', borderRadius: 12, border: '1.5px solid #EDE0D4', background: '#FDFAF7', fontSize: 13, color: '#3D2C1E', fontFamily: 'inherit', width: 200 }} />
            </div>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{ height: 64, background: '#fff', borderRadius: 14, border: '1px solid #EDE0D4', animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#9B8B7A' }}>
            <Users size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, color: '#3D2C1E', marginBottom: 6 }}>No users found</p>
            <p style={{ fontSize: 14 }}>Try a different search or filter.</p>
          </div>
        ) : (
          <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #EDE0D4', overflow: 'hidden', boxShadow: '0 4px 24px rgba(180,120,80,0.06)' }}>
            {/* Table header */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 120px', gap: 0, padding: '14px 20px', background: '#FDFAF7', borderBottom: '1px solid #EDE0D4' }}>
              {['User', 'Email', 'Phone', 'Role', 'Actions'].map(h => (
                <span key={h} style={{ fontSize: 11, fontWeight: 700, color: '#9B8B7A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
              ))}
            </div>

            {/* Rows */}
            {filtered.map((u, idx) => {
              const rc = roleColor[u.role] || roleColor['USER'];
              return (
                <motion.div key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                  style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 120px', gap: 0, padding: '14px 20px', borderBottom: idx < filtered.length - 1 ? '1px solid #F5EDE4' : 'none', alignItems: 'center' }}>

                  {/* Name + avatar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: getAvatarColor(u.name), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: '#3D2C1E', flexShrink: 0 }}>
                      {getInitials(u.name)}
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#3D2C1E', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</span>
                  </div>

                  {/* Email */}
                  <span style={{ fontSize: 13, color: '#9B8B7A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</span>

                  {/* Phone */}
                  <span style={{ fontSize: 13, color: '#9B8B7A' }}>{u.phone || '—'}</span>

                  {/* Role badge */}
                  <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: rc.bg, border: `1px solid ${rc.border}`, color: rc.text, width: 'fit-content' }}>
                    {u.role}
                  </span>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} onClick={() => openEdit(u)}
                      style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #EDE0D4', background: 'transparent', color: '#3D2C1E', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title="Edit user">
                      <Pencil size={14} />
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} onClick={() => setDeleteTarget(u)}
                      style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #E09090', background: 'transparent', color: '#B05050', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title="Delete user">
                      <Trash2 size={14} />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editTarget && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setEditTarget(null)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(61,44,30,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <motion.div initial={{ opacity: 0, y: 32, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 32, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              style={{ background: '#fff', borderRadius: 24, padding: 32, width: '100%', maxWidth: 440, boxShadow: '0 24px 80px rgba(61,44,30,0.18)' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 22, color: '#3D2C1E' }}>Edit User</h2>
                <button onClick={() => setEditTarget(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9B8B7A', padding: 4 }}>
                  <X size={20} />
                </button>
              </div>

              {/* Read-only info */}
              <div style={{ background: '#FDFAF7', borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
                <p style={{ fontSize: 12, color: '#9B8B7A', marginBottom: 2 }}>Email (read-only)</p>
                <p style={{ fontSize: 14, color: '#3D2C1E', fontWeight: 500 }}>{editTarget.email}</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Full name" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Phone Number</label>
                  <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="10-digit phone" style={inputStyle} />
                </div>

                {formError && (
                  <div style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 10, fontSize: 13 }}>
                    {formError}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <Button variant="secondary" fullWidth onClick={() => setEditTarget(null)}>Cancel</Button>
                  <Button fullWidth onClick={handleSave} loading={saving}>Save Changes</Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete User"
        message={`Are you sure you want to permanently delete ${deleteTarget?.name}? All their appointments will remain but they won't be able to log in.`}
        icon="⚠️"
        confirmLabel="Delete User"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </PageTransition>
  );
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: '#9B8B7A', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 12, border: '1.5px solid #EDE0D4', background: '#FDFAF7', fontSize: 14, color: '#3D2C1E', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' };
