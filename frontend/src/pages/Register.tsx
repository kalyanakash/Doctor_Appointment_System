import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Input } from '../components/ui/Input';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';
import { Role } from '../lib/types';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '', role: 'PATIENT' as Role });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    if (!form.email.includes('@')) errs.email = 'Enter a valid email';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    const { error } = await signUp(form.email, form.password, form.fullName, form.phone, form.role);
    setLoading(false);
    if (error) {
      setServerError(error);
    } else {
      if (form.role === 'DOCTOR') navigate('/doctor');
      else navigate('/appointments');
    }
  };

  return (
    <PageTransition>
      <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex' }}>
        <div className="hidden md:flex md:flex-1" style={{ background: 'linear-gradient(135deg, #E8F4E8 0%, #D0E8D0 50%, #B8D4B8 100%)', position: 'relative', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🌸</div>
            <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#3D2C1E', marginBottom: 12 }}>Start your<br />care journey</h2>
            <p style={{ color: '#9B8B7A', fontSize: 15, maxWidth: 280, margin: '0 auto', lineHeight: 1.7 }}>Join thousands of patients who trust MediCare for their healthcare needs.</p>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' }}>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <div style={{ marginBottom: 36 }}>
              <h1 style={{ fontSize: 32, color: '#3D2C1E', marginBottom: 8 }}>Create account</h1>
              <p style={{ color: '#9B8B7A', fontSize: 14 }}>Join MediCare — it's free</p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Full name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} required />
              <Input label="Email address" type="email" value={form.email} onChange={set('email')} error={errors.email} required />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#3D2C1E' }}>Register as</label>
                <select value={form.role} onChange={set('role')} style={{ padding: '11px 14px', borderRadius: 12, border: '1.5px solid #EDE0D4', background: '#FDFAF7', fontSize: 14, color: '#3D2C1E', fontFamily: 'inherit', outline: 'none' }}>
                  <option value="PATIENT">Patient</option>
                  <option value="DOCTOR">Doctor</option>
                </select>
              </div>

              <Input label="Phone number (optional)" type="tel" value={form.phone} onChange={set('phone')} />
              <Input label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password} required />
              <Input label="Confirm password" type="password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} required />

              {serverError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 12, fontSize: 13 }}
                >
                  {serverError}
                </motion.div>
              )}

              <Button type="submit" fullWidth loading={loading} style={{ marginTop: 8 }}>Create Account</Button>
            </form>

            <p style={{ textAlign: 'center', marginTop: 24, color: '#9B8B7A', fontSize: 13 }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#E8A87C', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
