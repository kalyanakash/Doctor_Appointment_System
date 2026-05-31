import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mail, KeyRound, Lock, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Input } from '../components/ui/Input';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';
import api, { getErrorMessage } from '../api/axios';

// ── Views ────────────────────────────────────────────────────────────────────
type View = 'login' | 'forgot-email' | 'forgot-otp' | 'forgot-reset' | 'forgot-done';

export default function Login() {
  const { signIn, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Forgot password state
  const [view, setView] = useState<View>('login');
  const [fpEmail, setFpEmail] = useState('');
  const [fpOtp, setFpOtp] = useState('');
  const [fpPassword, setFpPassword] = useState('');
  const [fpConfirm, setFpConfirm] = useState('');
  const [fpError, setFpError] = useState('');
  const [fpLoading, setFpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'DOCTOR') navigate('/doctor');
      else navigate('/appointments');
    }
  }, [user, authLoading, navigate]);

  // Countdown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  // ── Login submit ────────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    const { error, user } = await signIn(email, password);
    setLoginLoading(false);
    if (error) { setLoginError(error); return; }
    if (user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'DOCTOR') navigate('/doctor');
      else navigate('/appointments');
    }
  };

  // ── Step 1: Send OTP ────────────────────────────────────────────────────────
  const handleSendOtp = async () => {
    if (!fpEmail.trim()) { setFpError('Please enter your email address'); return; }
    setFpError('');
    setFpLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: fpEmail.trim() });
      setView('forgot-otp');
      setResendCooldown(60);
    } catch (err) {
      setFpError(getErrorMessage(err));
    } finally { setFpLoading(false); }
  };

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────────
  const handleVerifyOtp = async () => {
    if (fpOtp.trim().length !== 6) { setFpError('Please enter the 6-digit OTP'); return; }
    setFpError('');
    setView('forgot-reset');
  };

  // ── Step 3: Reset password ──────────────────────────────────────────────────
  const handleResetPassword = async () => {
    if (fpPassword.length < 6) { setFpError('Password must be at least 6 characters'); return; }
    if (fpPassword !== fpConfirm) { setFpError('Passwords do not match'); return; }
    setFpError('');
    setFpLoading(true);
    try {
      await api.post('/auth/reset-password', { email: fpEmail.trim(), otp: fpOtp.trim(), password: fpPassword });
      setView('forgot-done');
    } catch (err) {
      setFpError(getErrorMessage(err));
    } finally { setFpLoading(false); }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setFpError('');
    setFpLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: fpEmail.trim() });
      setResendCooldown(60);
      setFpOtp('');
    } catch (err) {
      setFpError(getErrorMessage(err));
    } finally { setFpLoading(false); }
  };

  const resetForgotFlow = () => {
    setView('login');
    setFpEmail(''); setFpOtp(''); setFpPassword(''); setFpConfirm(''); setFpError('');
  };

  // ── Left panel ──────────────────────────────────────────────────────────────
  const LeftPanel = () => (
    <div className="hidden md:flex md:flex-1"
      style={{ background: 'linear-gradient(135deg, #FDF6EE 0%, #F5E8DA 50%, #E8D5C0 100%)', position: 'relative', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🌿</div>
        <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#3D2C1E', marginBottom: 12 }}>Your health,<br />our priority</h2>
        <p style={{ color: '#9B8B7A', fontSize: 15, maxWidth: 280, margin: '0 auto', lineHeight: 1.7 }}>Connect with trusted doctors and book appointments in minutes.</p>
        <div style={{ marginTop: 36, display: 'flex', gap: 20, justifyContent: 'center' }}>
          {[['500+', 'Doctors'], ['50K+', 'Patients'], ['30+', 'Specialties']].map(([num, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 28, color: '#E8A87C' }}>{num}</div>
              <div style={{ color: '#9B8B7A', fontSize: 12 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PageTransition>
      <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex' }}>
        <LeftPanel />

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <AnimatePresence mode="wait">

              {/* ── LOGIN ─────────────────────────────────────────────────── */}
              {view === 'login' && (
                <motion.div key="login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                  <div style={{ marginBottom: 36 }}>
                    <h1 style={{ fontSize: 32, color: '#3D2C1E', marginBottom: 8 }}>Welcome back</h1>
                    <p style={{ color: '#9B8B7A', fontSize: 14 }}>Sign in to your MediCare account</p>
                  </div>

                  <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <Input label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />

                    {/* Forgot password link */}
                    <div style={{ textAlign: 'right', marginTop: -8 }}>
                      <button type="button" onClick={() => { setView('forgot-email'); setFpEmail(email); setFpError(''); }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#E8A87C', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', padding: 0 }}>
                        Forgot password?
                      </button>
                    </div>

                    {loginError && (
                      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                        style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 12, fontSize: 13 }}>
                        {loginError}
                      </motion.div>
                    )}

                    <Button type="submit" fullWidth loading={loginLoading} style={{ marginTop: 4 }}>Sign In</Button>
                  </form>

                  <p style={{ textAlign: 'center', marginTop: 24, color: '#9B8B7A', fontSize: 13 }}>
                    Don't have an account?{' '}
                    <Link to="/register" style={{ color: '#E8A87C', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
                  </p>
                </motion.div>
              )}

              {/* ── STEP 1: Enter email ───────────────────────────────────── */}
              {view === 'forgot-email' && (
                <motion.div key="forgot-email" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                  <button onClick={resetForgotFlow} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, fontWeight: 500, fontFamily: 'inherit', marginBottom: 28, padding: 0 }}>
                    <ArrowLeft size={14} /> Back to login
                  </button>

                  <div style={{ marginBottom: 32 }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(232,168,124,0.12)', border: '1.5px solid #E8A87C', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                      <Mail size={22} color="#E8A87C" />
                    </div>
                    <h1 style={{ fontSize: 28, color: '#3D2C1E', marginBottom: 8 }}>Forgot password?</h1>
                    <p style={{ color: '#9B8B7A', fontSize: 14, lineHeight: 1.6 }}>Enter your registered email and we'll send you a 6-digit OTP to reset your password.</p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <Input label="Email address" type="email" value={fpEmail} onChange={e => setFpEmail(e.target.value)} />

                    {fpError && (
                      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                        style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 12, fontSize: 13 }}>
                        {fpError}
                      </motion.div>
                    )}

                    <Button fullWidth onClick={handleSendOtp} loading={fpLoading}>Send OTP</Button>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 2: Enter OTP ─────────────────────────────────────── */}
              {view === 'forgot-otp' && (
                <motion.div key="forgot-otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                  <button onClick={() => { setView('forgot-email'); setFpError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, fontWeight: 500, fontFamily: 'inherit', marginBottom: 28, padding: 0 }}>
                    <ArrowLeft size={14} /> Change email
                  </button>

                  <div style={{ marginBottom: 32 }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(232,168,124,0.12)', border: '1.5px solid #E8A87C', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                      <KeyRound size={22} color="#E8A87C" />
                    </div>
                    <h1 style={{ fontSize: 28, color: '#3D2C1E', marginBottom: 8 }}>Check your email</h1>
                    <p style={{ color: '#9B8B7A', fontSize: 14, lineHeight: 1.6 }}>
                      We sent a 6-digit OTP to <strong style={{ color: '#3D2C1E' }}>{fpEmail}</strong>. It expires in 10 minutes.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* OTP input — large digits */}
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#9B8B7A', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Enter OTP</label>
                      <input
                        value={fpOtp}
                        onChange={e => setFpOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        maxLength={6}
                        style={{
                          width: '100%', padding: '16px 20px', borderRadius: 14,
                          border: `1.5px solid ${fpOtp.length === 6 ? '#82B99A' : '#EDE0D4'}`,
                          background: '#FDFAF7', fontSize: 28, fontWeight: 700, color: '#3D2C1E',
                          letterSpacing: 12, textAlign: 'center', fontFamily: 'monospace',
                          outline: 'none', boxSizing: 'border-box',
                          transition: 'border-color 0.2s',
                        }}
                      />
                    </div>

                    {fpError && (
                      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                        style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 12, fontSize: 13 }}>
                        {fpError}
                      </motion.div>
                    )}

                    <Button fullWidth onClick={handleVerifyOtp} disabled={fpOtp.length !== 6}>Verify OTP</Button>

                    {/* Resend */}
                    <p style={{ textAlign: 'center', color: '#9B8B7A', fontSize: 13 }}>
                      Didn't receive it?{' '}
                      {resendCooldown > 0 ? (
                        <span style={{ color: '#C4B8AE' }}>Resend in {resendCooldown}s</span>
                      ) : (
                        <button onClick={handleResend} disabled={fpLoading}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#E8A87C', fontWeight: 600, fontSize: 13, fontFamily: 'inherit', padding: 0 }}>
                          Resend OTP
                        </button>
                      )}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 3: New password ──────────────────────────────────── */}
              {view === 'forgot-reset' && (
                <motion.div key="forgot-reset" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                  <button onClick={() => { setView('forgot-otp'); setFpError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#9B8B7A', fontSize: 13, fontWeight: 500, fontFamily: 'inherit', marginBottom: 28, padding: 0 }}>
                    <ArrowLeft size={14} /> Back
                  </button>

                  <div style={{ marginBottom: 32 }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(232,168,124,0.12)', border: '1.5px solid #E8A87C', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                      <Lock size={22} color="#E8A87C" />
                    </div>
                    <h1 style={{ fontSize: 28, color: '#3D2C1E', marginBottom: 8 }}>Set new password</h1>
                    <p style={{ color: '#9B8B7A', fontSize: 14 }}>Choose a strong password for your account.</p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <Input label="New password" type="password" value={fpPassword} onChange={e => setFpPassword(e.target.value)}
                      helperText="At least 6 characters" />
                    <Input label="Confirm new password" type="password" value={fpConfirm} onChange={e => setFpConfirm(e.target.value)} />

                    {fpError && (
                      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                        style={{ background: 'rgba(224,144,144,0.12)', border: '1px solid #E09090', color: '#B05050', padding: '10px 14px', borderRadius: 12, fontSize: 13 }}>
                        {fpError}
                      </motion.div>
                    )}

                    <Button fullWidth onClick={handleResetPassword} loading={fpLoading}>Reset Password</Button>
                  </div>
                </motion.div>
              )}

              {/* ── DONE ─────────────────────────────────────────────────── */}
              {view === 'forgot-done' && (
                <motion.div key="forgot-done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}
                  style={{ textAlign: 'center' }}>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
                    style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(130,185,154,0.15)', border: '2px solid #82B99A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                    <CheckCircle size={40} color="#82B99A" strokeWidth={1.5} />
                  </motion.div>

                  <h1 style={{ fontSize: 28, color: '#3D2C1E', marginBottom: 10 }}>Password reset!</h1>
                  <p style={{ color: '#9B8B7A', fontSize: 14, lineHeight: 1.7, marginBottom: 32 }}>
                    Your password has been successfully updated.<br />You can now sign in with your new password.
                  </p>

                  <Button fullWidth onClick={() => { resetForgotFlow(); setEmail(fpEmail); }}>
                    Sign In Now
                  </Button>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
