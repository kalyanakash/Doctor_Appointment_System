import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Calendar, Star, Shield, Clock, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { Specialty } from '../lib/types';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

const FEATURES = [
  { icon: <Search size={22} />, title: 'Find the right doctor', desc: 'Browse by specialty, experience, and availability.' },
  { icon: <Calendar size={22} />, title: 'Book instantly', desc: 'Choose a time slot that works for your schedule.' },
  { icon: <Star size={22} />, title: 'Verified specialists', desc: 'Every doctor is verified and highly rated by patients.' },
  { icon: <Shield size={22} />, title: 'Secure & private', desc: 'Your health data is protected and confidential.' },
];

export default function Home() {
  const navigate = useNavigate();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ totalDoctors: 0, totalPatients: 0, totalSpecialties: 0, averageRating: 4.9 });

  useEffect(() => {
    // Load specialties from doctors list (backend has no /specialties endpoint)
    api.get('/doctors', { params: { page: 0, size: 100 } }).then(({ data }) => {
      if (data?.content) {
        // Extract unique specializations as specialty objects
        const seen = new Set<string>();
        const specs = data.content
          .filter((d: { specialtyName: string }) => {
            if (seen.has(d.specialtyName)) return false;
            seen.add(d.specialtyName);
            return true;
          })
          .slice(0, 8)
          .map((d: { specialtyName: string }, i: number) => ({
            id: d.specialtyName,
            name: d.specialtyName,
            description: `Expert care in ${d.specialtyName}`,
            iconUrl: '🏥',
          }));
        setSpecialties(specs);
        setStats(prev => ({ ...prev, totalDoctors: data.totalElements || data.content.length, totalSpecialties: specs.length }));
      }
    }).catch(err => console.error('Error fetching doctors:', err));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/doctors?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <PageTransition>
      <section
        style={{
          background: 'linear-gradient(160deg, #FDF6EE 0%, #F5E8DA 60%, #EDD8C4 100%)',
          padding: '80px 24px 100px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[
            { cx: '10%', cy: '20%', r: 120, color: '#F2C4CE' },
            { cx: '90%', cy: '15%', r: 90, color: '#B8D4E8' },
            { cx: '80%', cy: '75%', r: 150, color: '#A8C5A0' },
            { cx: '5%', cy: '80%', r: 80, color: '#F7D9B0' },
          ].map((c, i) => (
            <motion.div
              key={i}
              style={{
                position: 'absolute',
                left: c.cx,
                top: c.cy,
                width: c.r * 2,
                height: c.r * 2,
                borderRadius: '50%',
                background: c.color,
                opacity: 0.25,
                transform: 'translate(-50%, -50%)',
              }}
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 6 + i * 1.5, repeat: Infinity, delay: i * 0.8 }}
            />
          ))}
        </div>

        <div style={{ position: 'relative', maxWidth: 720, margin: '0 auto' }}>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            style={{ color: '#E8A87C', fontWeight: 600, fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}
          >
            Healing Garden
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            style={{ fontSize: 'clamp(36px, 6vw, 60px)', color: '#3D2C1E', lineHeight: 1.15, marginBottom: 20, letterSpacing: '-0.01em' }}
          >
            Your health deserves<br />the best care
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            style={{ color: '#9B8B7A', fontSize: 18, lineHeight: 1.7, maxWidth: 520, margin: '0 auto 40px' }}
          >
            Book appointments with trusted specialists across {stats.totalSpecialties || 'multiple'} medical specialties — online or in person.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            onSubmit={handleSearch}
            style={{ display: 'flex', gap: 10, maxWidth: 520, margin: '0 auto', flexWrap: 'wrap' }}
          >
            <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9B8B7A' }} />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search doctors, specialties..."
                style={{
                  width: '100%',
                  padding: '13px 14px 13px 38px',
                  borderRadius: 14,
                  border: '1.5px solid #EDE0D4',
                  background: '#fff',
                  fontSize: 14,
                  color: '#3D2C1E',
                  fontFamily: 'inherit',
                  boxShadow: '0 2px 12px rgba(180,120,80,0.08)',
                }}
              />
            </div>
            <Button type="submit" style={{ whiteSpace: 'nowrap' }}>Find Doctors</Button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' }}
          >
            {[
              [`${stats.totalDoctors}+`, 'Verified Doctors'], 
              [`${stats.totalPatients}+`, 'Happy Patients'], 
              [`${stats.totalSpecialties}`, 'Specialties'], 
              [`${stats.averageRating}★`, 'Avg. Rating']
            ].map(([num, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 24, color: '#E8A87C' }}>{num}</div>
                <div style={{ color: '#9B8B7A', fontSize: 12, fontWeight: 500 }}>{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <h2 style={{ fontSize: 36, color: '#3D2C1E', marginBottom: 12, letterSpacing: '-0.01em' }}>Browse by Specialty</h2>
          <p style={{ color: '#9B8B7A', fontSize: 15 }}>Find the specialist that matches your needs</p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}
        >
          {specialties.map((s) => (
            <motion.div
              key={s.id}
              variants={item}
              whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(180,120,80,0.15)' }}
              transition={{ duration: 0.2 }}
              onClick={() => navigate(`/doctors?specialization=${s.id}`)}
              style={{
                background: '#fff',
                border: '1px solid #EDE0D4',
                borderRadius: 20,
                padding: 28,
                cursor: 'pointer',
                boxShadow: '0 4px 24px rgba(180,120,80,0.08)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#FDF6EE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
                  {s.iconUrl}
                </div>
              </div>
              <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, color: '#3D2C1E', marginBottom: 6 }}>{s.name}</h3>
              <p style={{ color: '#9B8B7A', fontSize: 12, lineHeight: 1.6 }}>{s.description.substring(0, 70)}…</p>
            </motion.div>
          ))}
        </motion.div>

        <div style={{ textAlign: 'center', marginTop: 36 }}>
          <Button variant="secondary" onClick={() => navigate('/specialties')}>
            View All Specialties <ArrowRight size={14} />
          </Button>
        </div>
      </section>

      <section style={{ background: '#fff', padding: '80px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            style={{ textAlign: 'center', marginBottom: 48 }}
          >
            <h2 style={{ fontSize: 36, color: '#3D2C1E', marginBottom: 12 }}>Why choose MediCare?</h2>
            <p style={{ color: '#9B8B7A', fontSize: 15 }}>A seamless, trusted experience from booking to recovery</p>
          </motion.div>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24 }}
          >
            {FEATURES.map((f) => (
              <motion.div key={f.title} variants={item}>
                <div style={{ background: '#FDF6EE', borderRadius: 20, padding: 28 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(232,168,124,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E8A87C', marginBottom: 16 }}>
                    {f.icon}
                  </div>
                  <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, color: '#3D2C1E', marginBottom: 8 }}>{f.title}</h3>
                  <p style={{ color: '#9B8B7A', fontSize: 13, lineHeight: 1.7 }}>{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section
        style={{
          padding: '80px 24px',
          background: 'linear-gradient(135deg, #E8A87C 0%, #C97B4B 100%)',
          textAlign: 'center',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
        >
          <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 40, color: '#fff', marginBottom: 16 }}>Ready to get started?</h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 16, marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
            Book your first appointment in under 2 minutes.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              onClick={() => navigate('/register')}
              style={{ background: '#fff', color: '#C97B4B', border: 'none' }}
            >
              Create Free Account
            </Button>
            <Button
              onClick={() => navigate('/doctors')}
              style={{ background: 'transparent', color: '#fff', border: '1.5px solid rgba(255,255,255,0.6)' }}
            >
              Browse Doctors
            </Button>
          </div>
        </motion.div>
      </section>

      <section style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 36, color: '#3D2C1E', marginBottom: 12 }}>How it works</h2>
          <p style={{ color: '#9B8B7A', fontSize: 15 }}>Three simple steps to better health</p>
        </motion.div>
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 32 }}
        >
          {[
            { step: '01', icon: <Search size={28} />, title: 'Find a doctor', desc: 'Search by specialty or symptoms and browse verified doctor profiles.' },
            { step: '02', icon: <Clock size={28} />, title: 'Choose a time', desc: 'Pick a convenient time slot from the doctor\'s available schedule.' },
            { step: '03', icon: <Calendar size={28} />, title: 'Book & attend', desc: 'Confirm your appointment and attend in-person or online.' },
          ].map((s) => (
            <motion.div key={s.step} variants={item} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 48, color: '#EDE0D4', marginBottom: 8, lineHeight: 1 }}>{s.step}</div>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(232,168,124,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E8A87C', marginBottom: 16 }}>
                {s.icon}
              </div>
              <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, color: '#3D2C1E', marginBottom: 8 }}>{s.title}</h3>
              <p style={{ color: '#9B8B7A', fontSize: 13, lineHeight: 1.7 }}>{s.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </PageTransition>
  );
}
