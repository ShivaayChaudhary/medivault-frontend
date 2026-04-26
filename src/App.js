import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Records from './pages/Records';
import UploadRecord from './pages/UploadRecord';
import Family from './pages/Family';
import EmergencyQR from './pages/EmergencyQR';
import EmergencyPublic from './pages/EmergencyPublic';
import AIExplainer from './pages/AIExplainer';
import Profile from './pages/Profile';
import VisitLog from './pages/VisitLog';
import Navbar from './components/Navbar';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/emergency/:qrId" element={<EmergencyPublic />} />
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/records" element={<PrivateRoute><Records /></PrivateRoute>} />
        <Route path="/upload" element={<PrivateRoute><UploadRecord /></PrivateRoute>} />
        <Route path="/family" element={<PrivateRoute><Family /></PrivateRoute>} />
        <Route path="/emergency-qr" element={<PrivateRoute><EmergencyQR /></PrivateRoute>} />
        <Route path="/ai-explainer" element={<PrivateRoute><AIExplainer /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/visits" element={<PrivateRoute><VisitLog /></PrivateRoute>} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
