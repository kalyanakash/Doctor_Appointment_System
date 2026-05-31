import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid #EDE0D4', background: '#FDF6EE', padding: '48px 24px 32px', marginTop: 'auto' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-2">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                <path d="M14 4C14 4 7 8.5 7 15C7 18.866 10.134 22 14 22C17.866 22 21 18.866 21 15C21 8.5 14 4 14 4Z" fill="#E8A87C" />
                <path d="M10 16C10 16 11.5 14 14 14C16.5 14 18 16 18 16" stroke="#FDF6EE" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="14" cy="11" r="1.5" fill="#FDF6EE" />
              </svg>
              <span style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, color: '#3D2C1E' }}>MediCare</span>
            </div>
            <p style={{ color: '#9B8B7A', fontSize: 13, lineHeight: 1.7, maxWidth: 280 }}>
              Connecting patients with trusted healthcare professionals for a healthier tomorrow.
            </p>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#3D2C1E', fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 14 }}>Services</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {['Find Doctors', 'Browse Specialties', 'Book Appointment', 'My Appointments'].map((item) => (
                <Link key={item} to="/doctors" style={{ textDecoration: 'none', color: '#9B8B7A', fontSize: 13 }}>{item}</Link>
              ))}
            </div>
          </div>
          <div>
            <p style={{ fontWeight: 600, color: '#3D2C1E', fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 14 }}>Company</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {['About Us', 'Privacy Policy', 'Terms of Service', 'Contact'].map((item) => (
                <span key={item} style={{ color: '#9B8B7A', fontSize: 13, cursor: 'pointer' }}>{item}</span>
              ))}
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #EDE0D4', paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <p style={{ color: '#9B8B7A', fontSize: 12 }}>© 2024 MediCare. All rights reserved.</p>
          <p style={{ color: '#9B8B7A', fontSize: 12 }}>Made with care for your health</p>
        </div>
      </div>
    </footer>
  );
}
