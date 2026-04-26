import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import './UploadRecord.css';

const TYPES = ['prescription', 'lab_report', 'xray', 'discharge_summary', 'vaccination', 'other'];

export default function UploadRecord() {
  const navigate = useNavigate();
  const [family, setFamily] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [form, setForm] = useState({
    title: '', type: 'prescription', notes: '',
    doctorName: '', hospitalName: '', recordDate: '',
    familyMemberId: '', medicineName: '', expiryDate: ''
  });

  useEffect(() => { API.get('/family').then(r => setFamily(r.data)); }, []);

  const handleFile = (f) => {
    if (f && ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(f.type)) {
      setFile(f);
    } else {
      alert('Only PDF, JPG, PNG files are allowed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please select a file');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      fd.append('file', file);
      await API.post('/records/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/records');
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Upload Medical Record</h1>
        <p>Add a new document to your health vault</p>
      </div>

      <div className="upload-layout">
        {/* File Drop Zone */}
        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => document.getElementById('file-input').click()}
        >
          <input id="file-input" type="file" accept=".pdf,.jpg,.jpeg,.png"
            style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
          {file ? (
            <>
              <div className="file-icon">✓</div>
              <div className="file-name">{file.name}</div>
              <div className="file-size">{(file.size / 1024).toFixed(1)} KB</div>
              <button className="btn btn-secondary" style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}
                onClick={e => { e.stopPropagation(); setFile(null); }}>
                Change file
              </button>
            </>
          ) : (
            <>
              <div className="drop-icon">↑</div>
              <div className="drop-text">Drop your file here</div>
              <div className="drop-sub">or click to browse</div>
              <div className="drop-formats">PDF, JPG, PNG supported</div>
            </>
          )}
        </div>

        {/* Form */}
        <form className="upload-form card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Document Title *</label>
            <input className="input" placeholder="e.g. Blood Test Report - Jan 2025"
              value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Record Type *</label>
              <select className="input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                {TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Record Date</label>
              <input className="input" type="date" value={form.recordDate}
                onChange={e => setForm({...form, recordDate: e.target.value})} />
            </div>
          </div>

          {/* Prescription-only fields */}
          {form.type === 'prescription' && (
            <div className="prescription-fields">
              <div className="prescription-label">Prescription details</div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Medicine Name</label>
                  <input className="input" placeholder="e.g. Metformin 500mg"
                    value={form.medicineName} onChange={e => setForm({...form, medicineName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Medicine Expiry Date</label>
                  <input className="input" type="date" value={form.expiryDate}
                    onChange={e => setForm({...form, expiryDate: e.target.value})} />
                </div>
              </div>
            </div>
          )}

          <div className="grid-2">
            <div className="form-group">
              <label>Doctor Name</label>
              <input className="input" placeholder="Dr. Sharma"
                value={form.doctorName} onChange={e => setForm({...form, doctorName: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Hospital / Lab</label>
              <input className="input" placeholder="Apollo Hospital"
                value={form.hospitalName} onChange={e => setForm({...form, hospitalName: e.target.value})} />
            </div>
          </div>

          <div className="form-group">
            <label>For Family Member (optional)</label>
            <select className="input" value={form.familyMemberId} onChange={e => setForm({...form, familyMemberId: e.target.value})}>
              <option value="">Self</option>
              {family.map(f => <option key={f._id} value={f._id}>{f.name} ({f.relation})</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea className="input" rows={3} placeholder="Any additional notes..."
              value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
              style={{ resize: 'vertical' }} />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading || !file}
            style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}>
            {loading ? 'Uploading...' : '↑ Upload Record'}
          </button>
        </form>
      </div>
    </div>
  );
}
