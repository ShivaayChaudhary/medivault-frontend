import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import './Profile.css';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    bloodGroup: user?.bloodGroup || '',
    allergies: user?.allergies?.join(', ') || '',
    currentMedications: user?.currentMedications?.join(', ') || '',
    emergencyContactName: user?.emergencyContact?.name || '',
    emergencyContactPhone: user?.emergencyContact?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/auth/profile', {
        bloodGroup: form.bloodGroup,
        allergies: form.allergies.split(',').map(s => s.trim()).filter(Boolean),
        currentMedications: form.currentMedications.split(',').map(s => s.trim()).filter(Boolean),
        emergencyContact: { name: form.emergencyContactName, phone: form.emergencyContactPhone }
      });
      updateUser(res.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { alert('Save failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Profile</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>
          Keep this updated — your Emergency QR card uses this information
        </p>
      </div>

      <div className="profile-layout">
        {/* Avatar card */}
        <div className="card profile-avatar-card">
          <div className="profile-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-email">{user?.email}</div>
          <div className="profile-qr-note">
            🆘 Your Emergency QR ID is active
          </div>
        </div>

        {/* Edit form */}
        <form className="card profile-form" onSubmit={handleSave}>
          <h3 className="card-title">Medical Information</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem', marginTop: '-0.5rem' }}>
            This info appears on your Emergency QR card
          </p>

          <div className="form-group">
            <label>Blood Group</label>
            <select className="input" value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})}>
              <option value="">Select blood group</option>
              {BLOOD_GROUPS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Allergies (comma separated)</label>
            <input className="input" placeholder="Penicillin, Shellfish, Pollen"
              value={form.allergies} onChange={e => setForm({...form, allergies: e.target.value})} />
          </div>

          <div className="form-group">
            <label>Current Medications (comma separated)</label>
            <input className="input" placeholder="Metformin 500mg, Lisinopril 10mg"
              value={form.currentMedications} onChange={e => setForm({...form, currentMedications: e.target.value})} />
          </div>

          <h3 className="card-title" style={{ marginTop: '0.5rem' }}>Emergency Contact</h3>

          <div className="grid-2">
            <div className="form-group">
              <label>Contact Name</label>
              <input className="input" placeholder="Rahul Sharma"
                value={form.emergencyContactName} onChange={e => setForm({...form, emergencyContactName: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input className="input" placeholder="+91 98765 43210"
                value={form.emergencyContactPhone} onChange={e => setForm({...form, emergencyContactPhone: e.target.value})} />
            </div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}
            style={{ padding: '0.85rem', fontSize: '1rem', marginTop: '0.5rem' }}>
            {saved ? '✓ Saved!' : saving ? 'Saving...' : 'Save Profile'}
          </button>

          {saved && (
            <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '10px', padding: '0.75rem', marginTop: '0.75rem', color: 'var(--success)', fontSize: '0.875rem', textAlign: 'center' }}>
              ✓ Profile saved! Your Emergency QR is now up to date.
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
