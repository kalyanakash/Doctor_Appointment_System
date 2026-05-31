import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../ui/Button';

const NavLink = ({ to, label }: { to: string; label: string }) => {
  const { pathname } = useLocation();
  const active = pathname === to || pathname.startsWith(to + '/');
  return (
    <Link to={to} style={{ position: 'relative', textDecoration: 'none' }}>
      <motion.span
        style={{ fontSize: 14, fontWeight: 500, color: active ? '#E8A87C' : '#3D2C1E', display: 'block', padding: '4px 0', transition: 'color 0.2s' }}
        whileHover={{ color: '#E8A87C' }}
      >
        {label}
      </motion.span>
      <motion.div
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: '#E8A87C', borderRadius: 999, transformOrigin: 'center', scaleX: active ? 1 : 0 }}
        whileHover={{ scaleX: 1 }}
        transition={{ duration: 0.2 }}
      />
    </Link>
  );
};

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    navigate('/login');
    setSigningOut(false);
  };

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 100, height: 64, backdropFilter: 'blur(12px)', background: 'rgba(253,246,238,0.85)', borderBottom: '1px solid #EDE0D4', display: 'flex', alignItems: 'center' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 4C14 4 7 8.5 7 15C7 18.866 10.134 22 14 22C17.866 22 21 18.866 21 15C21 8.5 14 4 14 4Z" fill="#E8A87C" />
            <path d="M10 16C10 16 11.5 14 14 14C16.5 14 18 16 18 16" stroke="#FDF6EE" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="14" cy="11" r="1.5" fill="#FDF6EE" />
          </svg>
          <span style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, color: '#3D2C1E' }}>MediCare</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <NavLink to="/specialties" label="Specialties" />
          <NavLink to="/doctors" label="Find Doctors" />
          {user?.role === 'PATIENT' && (
            <>
              <NavLink to="/appointments" label="My Appointments" />
              <NavLink to="/account" label="My Account" />
            </>
          )}
          {user?.role === 'DOCTOR' && (
            <>
              <NavLink to="/doctor" label="Dashboard" />
              <NavLink to="/doctor/slots" label="Manage Slots" />
              <NavLink to="/doctor/profile" label="Profile Settings" />
            </>
          )}
          {user?.role === 'ADMIN' && (
            <>
              <NavLink to="/admin" label="Dashboard" />
              <NavLink to="/admin/doctors" label="Doctors" />
              <NavLink to="/admin/users" label="Users" />
              <NavLink to="/admin/appointments" label="Appointments" />
            </>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span style={{ fontSize: 13, color: '#9B8B7A', fontWeight: 500 }}>{user?.name || 'Welcome'}</span>
              <Button variant="secondary" onClick={handleSignOut} loading={signingOut}>Sign Out</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate('/login')}>Sign In</Button>
              <Button variant="primary" onClick={() => navigate('/register')}>Get Started</Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8 }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d={mobileOpen ? 'M4 4L18 18' : 'M3 6H19'} stroke="#3D2C1E" strokeWidth="2" strokeLinecap="round" />
            {!mobileOpen && <path d="M3 11H19" stroke="#3D2C1E" strokeWidth="2" strokeLinecap="round" />}
            <path d={mobileOpen ? 'M4 18L18 4' : 'M3 16H19'} stroke="#3D2C1E" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{ position: 'absolute', top: 64, left: 0, right: 0, background: 'rgba(253,246,238,0.97)', borderBottom: '1px solid #EDE0D4', padding: 24, display: 'flex', flexDirection: 'column', gap: 20, backdropFilter: 'blur(12px)' }}
          >
            <Link to="/specialties" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Specialties</Link>
            <Link to="/doctors" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Find Doctors</Link>
            {user?.role === 'PATIENT' && (
              <>
                <Link to="/appointments" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>My Appointments</Link>
                <Link to="/account" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>My Account</Link>
              </>
            )}
            {user?.role === 'DOCTOR' && (
              <>
                <Link to="/doctor" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Dashboard</Link>
                <Link to="/doctor/slots" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Manage Slots</Link>
                <Link to="/doctor/profile" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Profile Settings</Link>
              </>
            )}
            {user?.role === 'ADMIN' && (
              <>
                <Link to="/admin" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Dashboard</Link>
                <Link to="/admin/doctors" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Doctors</Link>
                <Link to="/admin/users" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Users</Link>
                <Link to="/admin/appointments" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: '#3D2C1E' }}>Appointments</Link>
              </>
            )}
            <div style={{ borderTop: '1px solid #EDE0D4', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {user ? (
                <Button variant="secondary" fullWidth onClick={handleSignOut} loading={signingOut}>Sign Out</Button>
              ) : (
                <>
                  <Button variant="secondary" fullWidth onClick={() => { navigate('/login'); setMobileOpen(false); }}>Sign In</Button>
                  <Button variant="primary" fullWidth onClick={() => { navigate('/register'); setMobileOpen(false); }}>Get Started</Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
