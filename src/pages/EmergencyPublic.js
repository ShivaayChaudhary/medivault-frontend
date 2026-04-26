import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './EmergencyPublic.css';

export default function EmergencyPublic() {
  const { qrId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:5000/api/emergency/${qrId}`)
      .then(r => setData(r.data))
      .catch(() => setError('Emergency profile not found'))
      .finally(() => setLoading(false));
  }, [qrId]);

  if (loading) return <div className="ep-loader">Loading emergency profile...</div>;
  if (error) return <div className="ep-error">{error}</div>;

  return (
    <div className="ep-page">
      <div className="ep-card">
        <div className="ep-header">
          <div className="ep-logo">✦ MediVault</div>
          <div className="ep-emergency">🆘 EMERGENCY MEDICAL ID</div>
        </div>

        <div className="ep-name">{data.name}</div>

        <div className="ep-grid">
          <div className="ep-item ep-blood">
            <div className="ep-label">Blood Group</div>
            <div className="ep-value">{data.bloodGroup || 'Unknown'}</div>
          </div>
          <div className="ep-item">
            <div className="ep-label">⚠️ Allergies</div>
            <div className="ep-value">{data.allergies?.join(', ') || 'None known'}</div>
          </div>
          <div className="ep-item">
            <div className="ep-label">💊 Current Medications</div>
            <div className="ep-value">{data.currentMedications?.join(', ') || 'None'}</div>
          </div>
          <div className="ep-item">
            <div className="ep-label">📞 Emergency Contact</div>
            <div className="ep-value">
              {data.emergencyContact?.name || 'Not provided'}
              {data.emergencyContact?.phone && (
                <a href={`tel:${data.emergencyContact.phone}`} className="ep-call">
                  Call {data.emergencyContact.phone}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="ep-footer">
          This information is provided for emergency medical use only.
        </div>
      </div>
    </div>
  );
}
