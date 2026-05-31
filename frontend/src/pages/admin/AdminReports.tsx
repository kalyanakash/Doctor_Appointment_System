import { useEffect, useState } from 'react';
import { Filter } from 'lucide-react';
import PageTransition from '../../components/layout/PageTransition';
import api from '../../api/axios';
import { DailySummary } from '../../lib/types';

export default function AdminReports() {
  const [summaries, setSummaries] = useState<DailySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ mode: '', date: '' });

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.mode) params.append('mode', filters.mode);
      if (filters.date) params.append('date', filters.date);
      const { data } = await api.get(`/admin/reports?${params.toString()}`);
      setSummaries(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReports(); }, [filters]);

  return (
    <PageTransition>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <p style={{ color: '#E8A87C', fontWeight: 600, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Analytics</p>
            <h1 style={{ fontSize: 36, color: '#3D2C1E', letterSpacing: '-0.01em', marginBottom: 8 }}>Daily Summaries</h1>
            <p style={{ color: '#9B8B7A', fontSize: 15 }}>Historical breakdown of revenue and appointment performance.</p>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <input type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              style={{ padding: '10px 16px', borderRadius: 12, border: '1px solid #EDE0D4', fontSize: 13, color: '#3D2C1E', outline: 'none', background: '#fff' }} />
            <select value={filters.mode} onChange={(e) => setFilters({ ...filters, mode: e.target.value })}
              style={{ padding: '10px 16px', borderRadius: 12, border: '1px solid #EDE0D4', fontSize: 13, color: '#3D2C1E', outline: 'none', background: '#fff' }}>
              <option value="">All Modes</option>
              <option value="ONLINE">Online</option>
              <option value="OFFLINE">Offline</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: '#9B8B7A' }}>Loading reports...</div>
        ) : summaries.length > 0 ? (
          <div style={{ background: '#fff', borderRadius: 24, border: '1px solid #EDE0D4', overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#FAF6F2', borderBottom: '1px solid #EDE0D4' }}>
                  {['Date', 'Specialty', 'Mode', 'Completed', 'Cancelled', 'Revenue'].map((h) => (
                    <th key={h} style={{ padding: '20px 24px', fontSize: 13, fontWeight: 700, color: '#9B8B7A', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {summaries.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid #EDE0D4' }}>
                    <td style={{ padding: '18px 24px', fontSize: 14, color: '#3D2C1E', fontWeight: 500 }}>{s.summaryDate}</td>
                    <td style={{ padding: '18px 24px', fontSize: 14, color: '#3D2C1E' }}>{s.specialtyName}</td>
                    <td style={{ padding: '18px 24px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, background: s.mode === 'ONLINE' ? 'rgba(126,184,201,0.1)' : 'rgba(232,168,124,0.1)', color: s.mode === 'ONLINE' ? '#7EB8C9' : '#E8A87C' }}>{s.mode}</span>
                    </td>
                    <td style={{ padding: '18px 24px', fontSize: 14, color: '#3D2C1E' }}>{s.completedCount}</td>
                    <td style={{ padding: '18px 24px', fontSize: 14, color: '#E09090' }}>{s.cancelledCount}</td>
                    <td style={{ padding: '18px 24px', fontSize: 14, color: '#3D2C1E', fontWeight: 600 }}>₹{s.totalRevenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '80px 0', textAlign: 'center', background: '#fff', borderRadius: 24, border: '1px dotted #EDE0D4' }}>
            <Filter size={40} style={{ color: '#EDE0D4', marginBottom: 16 }} />
            <h3 style={{ color: '#3D2C1E', marginBottom: 8 }}>No reports found</h3>
            <p style={{ color: '#9B8B7A' }}>Try adjusting your filters or wait for the daily summary to run.</p>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
