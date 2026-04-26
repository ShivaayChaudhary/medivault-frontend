import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import './Records.css';

const TYPES = ['all', 'prescription', 'lab_report', 'xray', 'discharge_summary', 'vaccination', 'other'];
const typeColor = { prescription: '#00d4ff', lab_report: '#7c3aed', xray: '#10b981', discharge_summary: '#f59e0b', vaccination: '#ec4899', other: '#64748b' };
const typeIcon = { prescription: '💊', lab_report: '🧪', xray: '🩻', discharge_summary: '🏥', vaccination: '💉', other: '📄' };

export default function Records() {
  const [records, setRecords] = useState([]);
  const [family, setFamily] = useState([]);
  const [filter, setFilter] = useState('all');
  const [memberFilter, setMemberFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    Promise.all([API.get('/records'), API.get('/family')])
      .then(([r, f]) => { setRecords(r.data); setFamily(f.data); })
      .finally(() => setLoading(false));
  }, []);

  const filtered = records.filter(r => {
    if (filter !== 'all' && r.type !== filter) return false;
    if (memberFilter === 'self' && r.familyMemberId !== null) return false;
    if (memberFilter !== 'all' && memberFilter !== 'self' && r.familyMemberId !== memberFilter) return false;
    return true;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    setDeleting(id);
    try {
      await API.delete(`/records/${id}`);
      setRecords(records.filter(r => r._id !== id));
    } catch { alert('Delete failed'); }
    finally { setDeleting(null); }
  };

  if (loading) return <div className="loader">Loading records...</div>;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Medical Records</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>{records.length} total records stored securely</p>
        </div>
        <Link to="/upload" className="btn btn-primary">+ Upload</Link>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="filter-group">
          <span className="filter-label">Type:</span>
          <div className="filter-pills">
            {TYPES.map(t => (
              <button key={t} className={`pill ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>
                {t === 'all' ? 'All' : t.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-group">
          <span className="filter-label">Member:</span>
          <div className="filter-pills">
            <button className={`pill ${memberFilter === 'all' ? 'active' : ''}`} onClick={() => setMemberFilter('all')}>All</button>
            <button className={`pill ${memberFilter === 'self' ? 'active' : ''}`} onClick={() => setMemberFilter('self')}>Self</button>
            {family.map(f => (
              <button key={f._id} className={`pill ${memberFilter === f._id ? 'active' : ''}`} onClick={() => setMemberFilter(f._id)}>
                {f.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Records grid */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◈</div>
          <h3>No records found</h3>
          <p>Upload your first medical document to get started</p>
          <Link to="/upload" className="btn btn-primary" style={{ marginTop: '1rem' }}>Upload Record</Link>
        </div>
      ) : (
        <div className="records-grid">
          {filtered.map(r => (
            <div className="record-card" key={r._id} style={{ '--accent-color': typeColor[r.type] }}>
              <div className="record-type-bar" style={{ background: typeColor[r.type] }} />
              <div className="record-icon">{typeIcon[r.type]}</div>
              <div className="record-title">{r.title}</div>
              <div className="record-meta">
                <span className="badge" style={{ background: `${typeColor[r.type]}20`, color: typeColor[r.type] }}>
                  {r.type.replace('_', ' ')}
                </span>
                {r.familyMemberId && <span className="badge badge-purple">Family</span>}
              </div>
              {r.doctorName && <div className="record-detail">👨‍⚕️ {r.doctorName}</div>}
              {r.hospitalName && <div className="record-detail">🏥 {r.hospitalName}</div>}
              <div className="record-date">{new Date(r.recordDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
              <div className="record-actions">
                <a href={r.fileUrl} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.8rem' }}>
                  View File
                </a>
                <button className="btn btn-danger" style={{ fontSize: '0.8rem', padding: '0.35rem 0.8rem' }}
                  onClick={() => handleDelete(r._id)} disabled={deleting === r._id}>
                  {deleting === r._id ? '...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
