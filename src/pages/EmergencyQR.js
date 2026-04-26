import { useAuth } from '../context/AuthContext';
import QRCode from 'react-qr-code';
import './EmergencyQR.css';

export default function EmergencyQR() {
  const { user } = useAuth();
  const qrUrl = `${window.location.origin}/emergency/${user?.emergencyQRId}`;

  const handlePrint = () => window.print();

  return (
    <div className="page">
      <div className="page-header">
        <h1>Emergency QR Card</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>
          Share this QR code with doctors for instant access to your critical health info
        </p>
      </div>

      <div className="qr-layout">
        {/* QR Card */}
        <div className="qr-card" id="printable">
          <div className="qr-card-header">
            <div className="qr-logo">✦ MediVault</div>
            <div className="qr-emergency-label">🆘 EMERGENCY MEDICAL ID</div>
          </div>

          <div className="qr-code-box">
            <QRCode value={qrUrl} size={180} bgColor="transparent" fgColor="#00d4ff" />
          </div>

          <div className="qr-name">{user?.name}</div>

          <div className="qr-info-grid">
            <div className="qr-info-item">
              <div className="qr-info-label">Blood Group</div>
              <div className="qr-info-value blood">{user?.bloodGroup || 'Not set'}</div>
            </div>
            <div className="qr-info-item">
              <div className="qr-info-label">Allergies</div>
              <div className="qr-info-value">{user?.allergies?.join(', ') || 'None'}</div>
            </div>
            <div className="qr-info-item">
              <div className="qr-info-label">Medications</div>
              <div className="qr-info-value">{user?.currentMedications?.join(', ') || 'None'}</div>
            </div>
            <div className="qr-info-item">
              <div className="qr-info-label">Emergency Contact</div>
              <div className="qr-info-value">{user?.emergencyContact?.name || 'Not set'} {user?.emergencyContact?.phone && `· ${user.emergencyContact.phone}`}</div>
            </div>
          </div>

          <div className="qr-footer">Scan QR for full emergency profile</div>
        </div>

        {/* Instructions */}
        <div className="qr-instructions">
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              How it works
            </h3>
            <div className="how-step">
              <div className="step-num">1</div>
              <div>Save or print this QR card</div>
            </div>
            <div className="how-step">
              <div className="step-num">2</div>
              <div>Keep it on your phone wallpaper or in your wallet</div>
            </div>
            <div className="how-step">
              <div className="step-num">3</div>
              <div>In an emergency, any doctor scans it with their phone</div>
            </div>
            <div className="how-step">
              <div className="step-num">4</div>
              <div>They instantly see your blood group, allergies & medications</div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              QR Link
            </h3>
            <div className="qr-link">{qrUrl}</div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handlePrint}>
              🖨️ Print Card
            </button>
            <a href={`/profile`} className="btn btn-secondary" style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }}>
              ✏️ Update Info
            </a>
          </div>

          <div className="card" style={{ marginTop: '1rem', borderColor: 'rgba(245,158,11,0.3)' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--warning)' }}>
              ⚠️ Make sure your blood group, allergies, and emergency contact are updated in your profile for this card to be accurate.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
