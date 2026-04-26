import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const links = [
  { to: '/', label: 'Dashboard', icon: '⬡' },
  { to: '/records', label: 'Records', icon: '◈' },
  { to: '/visits', label: 'Visits', icon: '◉' },
  { to: '/family', label: 'Family', icon: '◎' },
  { to: '/ai-explainer', label: 'AI Explain', icon: '◈' },
  { to: '/emergency-qr', label: 'Emergency QR', icon: '⬢' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <span className="brand-icon">✦</span>
        <span className="brand-text">MediVault</span>
      </Link>
      <div className="nav-links">
        {links.map(l => (
          <Link key={l.to} to={l.to} className={`nav-link ${location.pathname === l.to ? 'active' : ''}`}>
            <span className="nav-icon">{l.icon}</span>
            <span>{l.label}</span>
          </Link>
        ))}
      </div>
      <div className="nav-right">
        <Link to="/profile" className="nav-avatar">{user?.name?.[0]?.toUpperCase()}</Link>
        <button className="btn btn-secondary" style={{fontSize:'0.8rem', padding:'0.4rem 0.9rem'}} onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
