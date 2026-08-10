import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getAuthState } from '../utils/auth';
import ChatWidget from '../components/ChatWidget';
import CreditDisplay from '../components/CreditDisplay';

export default function ChatbotPage() {
  const navigate = useNavigate();
  const authState = getAuthState();

  useEffect(() => {
    if (!authState.authenticated) navigate('/login', { replace: true });
  }, [authState.authenticated, navigate]);

  return (
    <div style={{ minHeight: '100vh', background: '#f4f7ff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Simple page header */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 56, background: '#fff', borderBottom: '1px solid #e6eeff', display: 'flex', alignItems: 'center', paddingInline: 24, zIndex: 100, boxShadow: '0 1px 6px rgba(0,88,188,0.06)' }}>
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <img src="/logo.png" alt="MedGuide Logo" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
        </Link>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          <CreditDisplay />
          <Link to="/dashboard" style={{ fontSize: 13, color: '#0058bc', textDecoration: 'none', fontWeight: 500 }}>
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Hint text visible behind the widget */}
      <div style={{ textAlign: 'center', paddingTop: 56 }}>
        <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg,#e8f0fe,#dbeafe)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 32, color: '#0058bc', fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0058bc', margin: '0 0 8px' }}>MedGuide AI Chat</h2>
        <p style={{ fontSize: 14, color: '#717786', maxWidth: 320, margin: '0 auto' }}>
          Ask about medications, lab results, medical terms, or health conditions — in simple language.
        </p>
      </div>

      {/* Widget opens in 'widget' state by default on this page */}
      <ChatWidget defaultState="widget" />
    </div>
  );
}
