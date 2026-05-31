import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { Specialty } from '../lib/types';
import { Skeleton } from '../components/ui/Skeleton';
import PageTransition from '../components/layout/PageTransition';
import * as Icons from 'lucide-react';
import { ArrowRight } from 'lucide-react';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function Specialties() {
  const navigate = useNavigate();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/doctors', { params: { page: 0, size: 100 } }).then(({ data }) => {
      if (data?.content) {
        const seen = new Set<string>();
        const specs = data.content
          .filter((d: { specialtyName: string }) => {
            if (seen.has(d.specialtyName)) return false;
            seen.add(d.specialtyName);
            return true;
          })
          .map((d: { specialtyName: string }) => ({
            id: d.specialtyName,
            name: d.specialtyName,
            description: `Expert care in ${d.specialtyName}`,
            iconUrl: 'Activity',
          }));
        setSpecialties(specs);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '56px 24px' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 52, textAlign: 'center' }}
        >
          <p style={{ color: '#E8A87C', fontWeight: 600, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>Medical Specialties</p>
          <h1 style={{ fontSize: 40, color: '#3D2C1E', letterSpacing: '-0.01em', marginBottom: 14 }}>Find your specialty</h1>
          <p style={{ color: '#9B8B7A', fontSize: 16, maxWidth: 480, margin: '0 auto', lineHeight: 1.7 }}>
            From cardiology to psychiatry — explore our comprehensive range of medical specialties and find the right expert for your needs.
          </p>
        </motion.div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: 20, padding: 28, border: '1px solid #EDE0D4' }}>
                <Skeleton style={{ width: 64, height: 64, borderRadius: '50%', marginBottom: 16, margin: '0 auto 16px' }} />
                <Skeleton style={{ height: 22, width: '60%', margin: '0 auto 10px' }} />
                <Skeleton style={{ height: 14, width: '90%', margin: '0 auto 6px' }} />
                <Skeleton style={{ height: 14, width: '70%', margin: '0 auto' }} />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}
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
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 12,
                }}
              >
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#FDF6EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {(() => {
                    const IconComponent = (Icons as any)[s.iconUrl] || Icons.Activity;
                    return <IconComponent size={32} color="#E8A87C" strokeWidth={1.5} />;
                  })()}
                </div>
                <div>
                  <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 20, color: '#3D2C1E', marginBottom: 6 }}>{s.name}</h3>
                  <p style={{ color: '#9B8B7A', fontSize: 13, lineHeight: 1.7 }}>{s.description}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#E8A87C', fontSize: 13, fontWeight: 600, marginTop: 4 }}>
                  View Doctors <ArrowRight size={13} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}
