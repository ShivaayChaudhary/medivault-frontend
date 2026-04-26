import { useState, useEffect } from 'react';
import API from '../utils/api';
import './Family.css';

const RELATIONS = ['father', 'mother', 'spouse', 'son', 'daughter', 'grandfather', 'grandmother', 'other'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const relationIcon = { father: '👨', mother: '👩', spouse: '💑', son: '👦', daughter: '👧', grandfather: '👴', grandmother: '👵', other: '👤' };

export default function Family() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', relation: 'father', dateOfBirth: '', bloodGroup: '', allergies: '', currentMedications: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    API.get('/family').then(r => setMembers(r.data)).finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        allergies: form.allergies.split(',').map(s => s.trim()).filter(Boolean),
        currentMedications: form.currentMedications.split(',').map(s => s.trim()).filter(Boolean)
      };
      const res = await API.post('/family', payload);
      setMembers([...members, res.data]);
      setShowForm(false);
      setForm({ name: '', relation: 'father', dateOfBirth: '', bloodGroup: '', allergies: '', currentMedications: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add member');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this family member?')) return;
    await API.delete(`/family/${id}`);
    setMembers(members.filter(m => m._id !== id));
  };

  if (loading) return <div className="loader">Loading family...</div>;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Family Health Profiles</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>Manage health records for your entire family</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Member'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card add-form">
          <h3 style={{ marginBottom: '1.25rem', fontSize: '1rem', color: 'var(--text-muted)' }}>NEW FAMILY MEMBER</h3>
          <form onSubmit={handleAdd}>
            <div className="grid-2">
              <div className="form-group">
                <label>Name *</label>
                <input className="input" placeholder="Member's name"
                  value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Relation *</label>
                <select className="input" value={form.relation} onChange={e => setForm({...form, relation: e.target.value})}>
                  {RELATIONS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Date of Birth</label>
                <input className="input" type="date" value={form.dateOfBirth}
                  onChange={e => setForm({...form, dateOfBirth: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <select className="input" value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})}>
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Allergies (comma separated)</label>
              <input className="input" placeholder="Penicillin, Dust, Pollen"
                value={form.allergies} onChange={e => setForm({...form, allergies: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Current Medications (comma separated)</label>
              <input className="input" placeholder="Metformin 500mg, Aspirin"
                value={form.currentMedications} onChange={e => setForm({...form, currentMedications: e.target.value})} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Add Member'}
            </button>
          </form>
        </div>
      )}

      {/* Members grid */}
      {members.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◉</div>
          <h3>No family members added</h3>
          <p>Add your family members to manage their health records</p>
        </div>
      ) : (
        <div className="family-grid">
          {members.map(m => (
            <div className="member-card" key={m._id}>
              <div className="member-avatar">{relationIcon[m.relation] || '👤'}</div>
              <div className="member-name">{m.name}</div>
              <div className="member-relation">{m.relation}</div>
              {m.bloodGroup && (
                <div className="blood-badge">🩸 {m.bloodGroup}</div>
              )}
              {m.allergies?.length > 0 && (
                <div className="member-section">
                  <div className="section-label">Allergies</div>
                  <div className="tag-list">
                    {m.allergies.map((a, i) => <span key={i} className="tag tag-red">{a}</span>)}
                  </div>
                </div>
              )}
              {m.currentMedications?.length > 0 && (
                <div className="member-section">
                  <div className="section-label">Medications</div>
                  <div className="tag-list">
                    {m.currentMedications.map((med, i) => <span key={i} className="tag tag-blue">{med}</span>)}
                  </div>
                </div>
              )}
              {m.dateOfBirth && (
                <div className="member-dob">🎂 {new Date(m.dateOfBirth).toLocaleDateString('en-IN')}</div>
              )}
              <button className="btn btn-danger" style={{ width: '100%', marginTop: '1rem', fontSize: '0.8rem', padding: '0.4rem' }}
                onClick={() => handleDelete(m._id)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
