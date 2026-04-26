import { useState, useEffect } from 'react';
import API from '../utils/api';
import './VisitLog.css';

const SPECIALITIES = [
  'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedic', 'Ophthalmologist', 'ENT', 'Gynaecologist', 'Paediatrician',
  'Psychiatrist', 'Dentist', 'Radiologist', 'Other'
];

const empty = {
  doctorName: '', speciality: '', hospitalName: '',
  visitDate: '', diagnosis: '', notes: '', nextAppointment: '', familyMemberId: ''
};

function daysUntil(date) {
  return Math.ceil((new Date(date) - new Date()) / 86400000);
}

function apptBadge(date) {
  const d = daysUntil(date);
  if (d < 0)  return { label: 'Past',        cls: 'badge-muted' };
  if (d === 0) return { label: 'Today!',      cls: 'badge-danger' };
  if (d <= 3)  return { label: `${d}d`,       cls: 'badge-danger' };
  if (d <= 14) return { label: `${d} days`,   cls: 'badge-warning' };
  return       { label: `${d} days`,          cls: 'badge-info' };
}

export default function VisitLog() {
  const [visits, setVisits]   = useState([]);
  const [family, setFamily]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [form, setForm]       = useState(empty);

  const load = () =>
    Promise.all([API.get('/visits'), API.get('/family')])
      .then(([v, f]) => { setVisits(v.data); setFamily(f.data); })
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.post('/visits', form);
      setForm(empty);
      setShowForm(false);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save visit');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this visit?')) return;
    await API.delete(`/visits/${id}`);
    setVisits(v => v.filter(x => x._id !== id));
  };

  if (loading) return <div className="loader">Loading visits...</div>;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Doctor Visit Log</h1>
          <p>Track every visit and never miss a follow-up</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Log Visit'}
        </button>
      </div>

      {/* Add visit form */}
      {showForm && (
        <form className="card visit-form" onSubmit={handleSubmit}>
          <h3 className="card-title">New visit</h3>
          <div className="grid-2">
            <div className="form-group">
              <label>Doctor Name *</label>
              <input className="input" placeholder="Dr. Sharma"
                value={form.doctorName} onChange={e => setForm({...form, doctorName: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Speciality</label>
              <select className="input" value={form.speciality} onChange={e => setForm({...form, speciality: e.target.value})}>
                <option value="">Select speciality</option>
                {SPECIALITIES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Hospital / Clinic</label>
              <input className="input" placeholder="Apollo Hospital"
                value={form.hospitalName} onChange={e => setForm({...form, hospitalName: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Visit Date *</label>
              <input className="input" type="date" value={form.visitDate}
                onChange={e => setForm({...form, visitDate: e.target.value})} required />
            </div>
          </div>

          <div className="form-group">
            <label>Diagnosis / Reason for visit</label>
            <input className="input" placeholder="e.g. Routine check-up, Fever, Back pain"
              value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Next Appointment Date</label>
              <input className="input" type="date" value={form.nextAppointment}
                onChange={e => setForm({...form, nextAppointment: e.target.value})} />
            </div>
            <div className="form-group">
              <label>For Family Member</label>
              <select className="input" value={form.familyMemberId} onChange={e => setForm({...form, familyMemberId: e.target.value})}>
                <option value="">Self</option>
                {family.map(f => <option key={f._id} value={f._id}>{f.name} ({f.relation})</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea className="input" rows={2} placeholder="Medicines prescribed, instructions, etc."
              value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
              style={{ resize: 'vertical' }} />
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}
            style={{ width: '100%', padding: '0.85rem' }}>
            {saving ? 'Saving...' : '✓ Save Visit'}
          </button>
        </form>
      )}

      {/* Visit timeline */}
      {visits.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">◉</div>
          <p>No visits logged yet.</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.3rem' }}>
            Click "Log Visit" to add your first doctor visit.
          </p>
        </div>
      ) : (
        <div className="visit-timeline">
          {visits.map((v, i) => {
            const appt = v.nextAppointment ? apptBadge(v.nextAppointment) : null;
            return (
              <div className="visit-item" key={v._id}>
                <div className="timeline-line">
                  <div className="timeline-dot" />
                  {i < visits.length - 1 && <div className="timeline-connector" />}
                </div>
                <div className="visit-card card">
                  <div className="visit-card-header">
                    <div>
                      <div className="visit-doctor">{v.doctorName}</div>
                      <div className="visit-meta">
                        {v.speciality && <span>{v.speciality}</span>}
                        {v.speciality && v.hospitalName && <span className="dot-sep">·</span>}
                        {v.hospitalName && <span>{v.hospitalName}</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="visit-date">{new Date(v.visitDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      <button className="delete-btn" onClick={() => handleDelete(v._id)}>✕</button>
                    </div>
                  </div>

                  {v.diagnosis && (
                    <div className="visit-diagnosis">
                      <span className="diagnosis-label">Diagnosis</span>
                      <span className="diagnosis-text">{v.diagnosis}</span>
                    </div>
                  )}

                  {v.notes && (
                    <div className="visit-notes">{v.notes}</div>
                  )}

                  {v.nextAppointment && (
                    <div className="visit-appt">
                      <span className="appt-label">Next appointment</span>
                      <span className="appt-date">{new Date(v.nextAppointment).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      <span className={`badge ${appt.cls}`}>{appt.label}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
