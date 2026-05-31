import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import api, { getErrorMessage } from '../api/axios';
import { Input } from '../components/ui/Input';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';

export default function Account() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
      });
      setLoading(false);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.put('/users/me', {
        name: form.name,
        phone: form.phone,
      });
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      // We might want a refreshUser method in AuthContext, but for now 
      // the user might need to reload or we just update local state if we had it.
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <PageTransition>
      <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 20px' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, color: '#3D2C1E', marginBottom: 8 }}>My Account</h1>
          <p style={{ color: '#9B8B7A' }}>Manage your personal information and preferences.</p>
        </div>

        <div style={{ 
          background: 'white', 
          borderRadius: 24, 
          padding: 32, 
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
          border: '1px solid #F5E8DA'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ fontSize: 20, color: '#3D2C1E' }}>Personal Information</h2>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <Input
                label="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={!isEditing}
                required
              />
              <Input
                label="Email Address"
                value={form.email}
                disabled
                helperText="Email cannot be changed."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <Input
                label="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={!isEditing}
                placeholder="Not provided"
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#3D2C1E' }}>Role</label>
                <div style={{ 
                  padding: '11px 14px', 
                  borderRadius: 12, 
                  background: '#FDFAF7', 
                  color: '#9B8B7A',
                  fontSize: 14,
                  border: '1.5px solid #EDE0D4'
                }}>
                  {user?.role}
                </div>
              </div>
            </div>

            {error && (
              <div style={{ color: '#B05050', fontSize: 13, padding: '10px 14px', background: 'rgba(224,144,144,0.1)', borderRadius: 12 }}>
                {error}
              </div>
            )}

            {success && (
              <div style={{ color: '#4A7A4A', fontSize: 13, padding: '10px 14px', background: 'rgba(168,197,160,0.1)', borderRadius: 12 }}>
                {success}
              </div>
            )}

            {isEditing && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                <Button type="submit" loading={saving}>
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        </div>

        <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div style={{ 
            background: 'white', 
            borderRadius: 24, 
            padding: 24, 
            border: '1px solid #F5E8DA',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}>
            <div style={{ fontSize: 32 }}>📅</div>
            <div>
              <div style={{ fontSize: 13, color: '#9B8B7A' }}>Member Since</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#3D2C1E' }}>
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
          <div style={{ 
            background: 'white', 
            borderRadius: 24, 
            padding: 24, 
            border: '1px solid #F5E8DA',
            display: 'flex',
            alignItems: 'center',
            gap: 16
          }}>
            <div style={{ fontSize: 32 }}>🏥</div>
            <div>
              <div style={{ fontSize: 13, color: '#9B8B7A' }}>Profile Status</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#4A7A4A' }}>Active</div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
