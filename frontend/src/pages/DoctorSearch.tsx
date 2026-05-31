import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X } from 'lucide-react';
import api from '../api/axios';
import { Doctor, Specialty } from '../lib/types';
import { getAvatarColor, getInitials } from '../lib/utils';
import { DoctorCardSkeleton } from '../components/ui/Skeleton';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

const MODES = ['All', 'Online', 'In-Person'];

export default function DoctorSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSpecialty, setActiveSpecialty] = useState(searchParams.get('specialization') || 'All');
  const [activeMode, setActiveMode] = useState('All');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [showFilters, setShowFilters] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Close filter when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load specialties from doctors list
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
            description: '',
            iconUrl: '',
          }));
        setSpecialties(specs);
      }
    });
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [activeSpecialty, activeMode]);

  const fetchDoctors = async () => {
    setLoading(true);
    const params: Record<string, string | number> = { page: 0, size: 20 };
    if (activeSpecialty !== 'All') params.specialization = activeSpecialty;
    if (activeMode === 'Online') params.mode = 'ONLINE';
    if (activeMode === 'In-Person') params.mode = 'OFFLINE';
    if (searchQuery) params.name = searchQuery;

    try {
      const { data } = await api.get('/doctors', { params });
      setDoctors(data.content || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      // Scroll to results after filter applied
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowFilters(false);
    setSearchParams({ q: searchQuery });
    fetchDoctors();
  };

  const handleSpecialtySelect = (spec: string) => {
    setActiveSpecialty(spec);
    setShowFilters(false); // close filter panel
  };

  const handleModeSelect = (mode: string) => {
    setActiveMode(mode);
    setShowFilters(false); // close filter panel
  };

  const hasActiveFilters = activeSpecialty !== 'All' || activeMode !== 'All';

  return (
    <PageTransition>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>

          {/* Header */}
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
            <h1 style={{ fontSize: 48, color: '#3D2C1E', letterSpacing: '-0.02em', marginBottom: 16 }}>Find your specialist</h1>
            <p style={{ color: '#9B8B7A', fontSize: 16, lineHeight: 1.6 }}>Browse our network of certified medical professionals and book your appointment in seconds.</p>
          </div>

          {/* Search Bar + Filter */}
          <div ref={filterRef} style={{ position: 'relative', maxWidth: 720, margin: '0 auto', width: '100%' }}>
            <form onSubmit={handleSearch}>
              <div style={{ background: '#fff', borderRadius: 24, padding: 8, border: `1.5px solid ${showFilters ? '#E8A87C' : '#EDE0D4'}`, boxShadow: '0 8px 32px rgba(180,120,80,0.08)', display: 'flex', alignItems: 'center', gap: 8, transition: 'border-color 0.2s' }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 16 }}>
                  <Search size={20} color="#E8A87C" />
                  <input
                    type="text"
                    placeholder="Search by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%', border: 'none', background: 'none', padding: '12px 0', fontSize: 16, color: '#3D2C1E', outline: 'none', fontFamily: 'inherit' }}
                  />
                </div>
                <div style={{ width: 1, height: 32, background: '#EDE0D4' }} />
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
                    background: hasActiveFilters ? 'rgba(232,168,124,0.12)' : 'none',
                    border: hasActiveFilters ? '1px solid #E8A87C' : 'none',
                    borderRadius: 12,
                    color: hasActiveFilters ? '#E8A87C' : '#3D2C1E',
                    fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit'
                  }}
                >
                  <Filter size={16} />
                  Filters
                  {hasActiveFilters && (
                    <span style={{ background: '#E8A87C', color: '#fff', borderRadius: 999, width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>
                      {(activeSpecialty !== 'All' ? 1 : 0) + (activeMode !== 'All' ? 1 : 0)}
                    </span>
                  )}
                </button>
                <Button type="submit" style={{ borderRadius: 18, padding: '12px 28px', flexShrink: 0 }}>Search</Button>
              </div>
            </form>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                {activeSpecialty !== 'All' && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(232,168,124,0.12)', border: '1px solid #E8A87C', color: '#C97B4B', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                    {activeSpecialty}
                    <button onClick={() => setActiveSpecialty('All')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: '#C97B4B' }}>
                      <X size={12} />
                    </button>
                  </span>
                )}
                {activeMode !== 'All' && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(232,168,124,0.12)', border: '1px solid #E8A87C', color: '#C97B4B', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                    {activeMode}
                    <button onClick={() => setActiveMode('All')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: '#C97B4B' }}>
                      <X size={12} />
                    </button>
                  </span>
                )}
                <button onClick={() => { setActiveSpecialty('All'); setActiveMode('All'); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9B8B7A', fontSize: 12, fontWeight: 600, padding: '4px 8px' }}>
                  Clear all
                </button>
              </div>
            )}

            {/* Filter Dropdown — fixed max height + scrollable */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    right: 0,
                    background: '#fff',
                    borderRadius: 20,
                    border: '1.5px solid #EDE0D4',
                    boxShadow: '0 16px 48px rgba(180,120,80,0.14)',
                    zIndex: 50,
                    overflow: 'hidden',
                  }}
                >
                  {/* Filter header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #EDE0D4' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#3D2C1E', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Filters</span>
                    <button onClick={() => setShowFilters(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9B8B7A', display: 'flex', padding: 4 }}>
                      <X size={16} />
                    </button>
                  </div>

                  {/* Scrollable content */}
                  <div style={{ maxHeight: 340, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

                    {/* Consultation Mode */}
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9B8B7A', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Consultation Mode</label>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {MODES.map(m => (
                          <button
                            key={m}
                            onClick={() => handleModeSelect(m)}
                            style={{
                              padding: '7px 16px', borderRadius: 999,
                              border: `1.5px solid ${activeMode === m ? '#E8A87C' : '#EDE0D4'}`,
                              background: activeMode === m ? '#E8A87C' : 'transparent',
                              color: activeMode === m ? '#fff' : '#9B8B7A',
                              fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                              transition: 'all 0.15s'
                            }}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Specialty */}
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9B8B7A', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Specialty</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <button
                          onClick={() => handleSpecialtySelect('All')}
                          style={{
                            padding: '6px 14px', borderRadius: 999,
                            border: `1.5px solid ${activeSpecialty === 'All' ? '#E8A87C' : '#EDE0D4'}`,
                            background: activeSpecialty === 'All' ? '#E8A87C' : 'transparent',
                            color: activeSpecialty === 'All' ? '#fff' : '#9B8B7A',
                            fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                            transition: 'all 0.15s'
                          }}
                        >
                          All
                        </button>
                        {specialties.map(s => (
                          <button
                            key={s.id}
                            onClick={() => handleSpecialtySelect(s.id)}
                            style={{
                              padding: '6px 14px', borderRadius: 999,
                              border: `1.5px solid ${activeSpecialty === s.id ? '#E8A87C' : '#EDE0D4'}`,
                              background: activeSpecialty === s.id ? '#E8A87C' : 'transparent',
                              color: activeSpecialty === s.id ? '#fff' : '#9B8B7A',
                              fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                              transition: 'all 0.15s'
                            }}
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Results */}
          <div ref={resultsRef} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ color: '#9B8B7A', fontSize: 15 }}>
                Found <strong style={{ color: '#3D2C1E' }}>{doctors.length}</strong> specialist{doctors.length !== 1 ? 's' : ''}
                {activeSpecialty !== 'All' && <span> in <strong style={{ color: '#E8A87C' }}>{activeSpecialty}</strong></span>}
                {activeMode !== 'All' && <span> · <strong style={{ color: '#E8A87C' }}>{activeMode}</strong></span>}
              </p>
            </div>

            <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
              {loading ? (
                [...Array(6)].map((_, i) => <DoctorCardSkeleton key={i} />)
              ) : doctors.length === 0 ? (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '80px 0' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
                  <p style={{ fontSize: 18, color: '#3D2C1E', fontFamily: 'DM Serif Display, serif', marginBottom: 8 }}>No doctors found</p>
                  <p style={{ fontSize: 14, color: '#9B8B7A' }}>Try adjusting your filters or search term.</p>
                  {hasActiveFilters && (
                    <button onClick={() => { setActiveSpecialty('All'); setActiveMode('All'); setSearchQuery(''); }}
                      style={{ marginTop: 16, background: '#E8A87C', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                doctors.map((d) => {
                  const avatarColor = getAvatarColor(d.name);
                  return (
                    <motion.div
                      key={d.id}
                      variants={item}
                      whileHover={{ y: -4, boxShadow: '0 12px 48px rgba(180,120,80,0.12)' }}
                      onClick={() => navigate(`/doctors/${d.id}`)}
                      style={{ background: '#fff', borderRadius: 24, padding: 24, border: '1px solid #EDE0D4', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)' }}
                    >
                      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 20 }}>
                        <div style={{ width: 64, height: 64, borderRadius: '50%', background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20, color: '#3D2C1E', flexShrink: 0 }}>
                          {getInitials(d.name)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 style={{ fontFamily: 'DM Serif Display, serif', fontSize: 18, color: '#3D2C1E', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</h3>
                          <p style={{ color: '#E8A87C', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{d.specialtyName}</p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 0', borderTop: '1.5px solid #FDF6EE' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 13, color: '#9B8B7A' }}>Rating</span>
                          <span style={{ fontWeight: 700, color: '#3D2C1E', fontSize: 13 }}>★ {d.rating || '5.0'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 13, color: '#9B8B7A' }}>Fee</span>
                          <span style={{ fontWeight: 700, color: '#3D2C1E', fontSize: 13 }}>₹{d.consultationFee}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 13, color: '#9B8B7A' }}>Mode</span>
                          <span style={{ fontWeight: 700, color: '#3D2C1E', fontSize: 13 }}>{d.mode === 'ONLINE' ? 'Online' : 'In-Person'}</span>
                        </div>
                      </div>

                      <Button style={{ width: '100%', marginTop: 16, borderRadius: 14 }}>Book Appointment</Button>
                    </motion.div>
                  );
                })
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
