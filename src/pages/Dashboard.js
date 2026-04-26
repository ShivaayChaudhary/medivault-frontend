import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

const typeColors = {
  prescription: '#00d4ff', lab_report: '#7c3aed',
  xray: '#10b981', discharge_summary: '#f59e0b', vaccination: '#ec4899', other: '#64748b'
};

function getDaysLeft(date) {
  return Math.ceil((new Date(date) - new Date()) / 86400000);
}

function expiryBadge(date) {
  const d = getDaysLeft(date);
  if (d < 0)   return { label: 'Expired',     color: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
  if (d === 0) return { label: 'Expires today', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
  if (d <= 7)  return { label: `${d}d left`,  color: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
  if (d <= 30) return { label: `${d}d left`,  color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' };
  return       { label: `${d}d left`,         color: '#10b981', bg: 'rgba(16,185,129,0.12)' };
}

function apptBadge(date) {
  const d = getDaysLeft(date);
  if (d <= 0)  return { label: 'Today / past', color: '#ef4444' };
  if (d <= 3)  return { label: `in ${d}d`,     color: '#ef4444' };
  if (d <= 14) return { label: `in ${d} days`, color: '#f59e0b' };
  return       { label: `in ${d} days`,        color: '#00d4ff' };
}

export default function Dashboard() {
  const { user } = useAuth();
  const [records, setRecords]       = useState([]);
  const [family, setFamily]         = useState([]);
  const [expiringMeds, setExpiring] = useState([]);
  const [upcoming, setUpcoming]     = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/records'),
      API.get('/family'),
      API.get('/records/expiring?days=60'),
      API.get('/visits/upcoming')
    ])
      .then(([r, f, e, v]) => {
        setRecords(r.data);
        setFamily(f.data);
        setExpiring(e.data);
        setUpcoming(v.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const chartData = (() => {
    const months = {};
    records.forEach(r => {
      const m = new Date(r.recordDate).toLocaleString('default', { month: 'short', year: '2-digit' });
      months[m] = (months[m] || 0) + 1;
    });
    return Object.entries(months).slice(-6).map(([month, count]) => ({ month, count }));
  })();

  const typeCounts = records.reduce((acc, r) => { acc[r.type] = (acc[r.type] || 0) + 1; return acc; }, {});

  if (loading) return <div className="loader">Loading dashboard...</div>;

  return (
    <div className="page">
      <div className="dash-hero">
        <div>
          <h1 className="dash-greeting">Hello, {user?.name?.split(' ')[0]} 👋</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>Your health dashboard is up to date</p>
        </div>
        <Link to="/upload" className="btn btn-primary">+ Upload Record</Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Total Records', value: records.length, icon: '◈', color: 'var(--accent)' },
          { label: 'Family Members', value: family.length, icon: '◉', color: '#7c3aed' },
          { label: 'This Month', value: records.filter(r => new Date(r.recordDate).getMonth() === new Date().getMonth()).length, icon: '◎', color: '#10b981' },
          { label: 'Record Types', value: Object.keys(typeCounts).length, icon: '⬡', color: '#f59e0b' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Medicine Expiry + Upcoming Appointments widgets */}
      <div className="dash-grid" style={{ marginBottom: '1.5rem' }}>

        {/* Medicine expiry tracker */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 className="card-title" style={{ marginBottom: 0 }}>Medicine expiry tracker</h3>
            <Link to="/upload" style={{ color: 'var(--accent)', fontSize: '0.8rem', textDecoration: 'none' }}>+ Add</Link>
          </div>
          {expiringMeds.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', padding: '1rem 0', textAlign: 'center' }}>
              No medicines expiring in the next 60 days
            </div>
          ) : (
            <div className="med-list">
              {expiringMeds.map(m => {
                const badge = expiryBadge(m.expiryDate);
                return (
                  <div className="med-row" key={m._id}>
                    <div className="med-info">
                      <div className="med-name">{m.medicineName || m.title}</div>
                      <div className="med-date">
                        Expires {new Date(m.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    <span className="med-badge" style={{ color: badge.color, background: badge.bg }}>
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming appointments */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 className="card-title" style={{ marginBottom: 0 }}>Upcoming appointments</h3>
            <Link to="/visits" style={{ color: 'var(--accent)', fontSize: '0.8rem', textDecoration: 'none' }}>View all →</Link>
          </div>
          {upcoming.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', padding: '1rem 0', textAlign: 'center' }}>
              No upcoming appointments — <Link to="/visits" style={{ color: 'var(--accent)' }}>log a visit</Link>
            </div>
          ) : (
            <div className="appt-list">
              {upcoming.slice(0, 5).map(v => {
                const badge = apptBadge(v.nextAppointment);
                return (
                  <div className="appt-row" key={v._id}>
                    <div className="appt-dot" style={{ background: badge.color }} />
                    <div className="appt-info">
                      <div className="appt-doctor">{v.doctorName}</div>
                      <div className="appt-sub">
                        {[v.speciality, v.hospitalName].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                    <div className="appt-days" style={{ color: badge.color }}>{badge.label}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="dash-grid">
        {/* Chart */}
        <div className="card">
          <h3 className="card-title">Records Over Time</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1e2d45', borderRadius: '8px', color: '#e2e8f0' }} />
                <Area type="monotone" dataKey="count" stroke="#00d4ff" strokeWidth={2} fill="url(#grad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">Upload records to see your timeline</div>
          )}
        </div>

        {/* Record types breakdown */}
        <div className="card">
          <h3 className="card-title">Record Types</h3>
          <div className="type-list">
            {Object.keys(typeCounts).length > 0 ? Object.entries(typeCounts).map(([type, count]) => (
              <div className="type-row" key={type}>
                <div className="type-dot" style={{ background: typeColors[type] }} />
                <span className="type-name">{type.replace('_', ' ')}</span>
                <span className="type-count">{count}</span>
                <div className="type-bar-bg">
                  <div className="type-bar" style={{ width: `${(count / records.length) * 100}%`, background: typeColors[type] }} />
                </div>
              </div>
            )) : <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No records yet</p>}
          </div>
        </div>
      </div>

      {/* Recent records */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 className="card-title" style={{ marginBottom: 0 }}>Recent Records</h3>
          <Link to="/records" style={{ color: 'var(--accent)', fontSize: '0.85rem', textDecoration: 'none' }}>View all →</Link>
        </div>
        {records.slice(0, 5).length > 0 ? (
          <div className="recent-list">
            {records.slice(0, 5).map(r => (
              <div className="recent-item" key={r._id}>
                <div className="recent-dot" style={{ background: typeColors[r.type] }} />
                <div className="recent-info">
                  <div className="recent-title">{r.title}</div>
                  <div className="recent-meta">{r.type.replace('_', ' ')} • {r.doctorName || 'No doctor'}</div>
                </div>
                <div className="recent-date">{new Date(r.recordDate).toLocaleDateString('en-IN')}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>◈</div>
            <p>No records yet. <Link to="/upload" style={{ color: 'var(--accent)' }}>Upload your first record</Link></p>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="quick-actions">
        {[
          { to: '/upload', icon: '↑', label: 'Upload Record', desc: 'Add a new medical document' },
          { to: '/visits', icon: '◉', label: 'Visit Log', desc: 'Track doctor visits' },
          { to: '/ai-explainer', icon: '◎', label: 'AI Explainer', desc: 'Understand your reports' },
          { to: '/emergency-qr', icon: '⬢', label: 'Emergency QR', desc: 'View your QR card' },
        ].map(a => (
          <Link to={a.to} className="quick-card" key={a.to}>
            <div className="quick-icon">{a.icon}</div>
            <div className="quick-label">{a.label}</div>
            <div className="quick-desc">{a.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
