import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/* Read credits stored locally (set after login / upload deduction) */
function getLocalCredits(): number {
  try {
    const raw = localStorage.getItem('mediguide-credits');
    if (raw !== null) return parseInt(raw, 10) || 0;
    // fallback: parse from user object
    const user = JSON.parse(localStorage.getItem('mediguide-user') || localStorage.getItem('user') || '{}');
    if (typeof user.credits === 'number') return user.credits;
  } catch { /* ignore */ }
  return 110; // new-user default
}

function getLocalIsPro(): boolean {
  try {
    const userStr = localStorage.getItem('mediguide-user') || localStorage.getItem('user');
    if (!userStr) return false;
    const user = JSON.parse(userStr);
    return user.isPro === true || user.is_pro === true;
  } catch { return false; }
}

export default function CreditDisplay() {
  const navigate = useNavigate();
  const [credits, setCredits] = useState<number>(getLocalCredits());
  const [isPro, setIsPro]     = useState<boolean>(getLocalIsPro());
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchCredits = async () => {
      try {
        const token =
          localStorage.getItem('mediguide-token') ||
          localStorage.getItem('authToken');
        if (!token) {
          if (active) setIsPro(false);
          return;
        }

        const apiBase = import.meta.env.VITE_API_BASE_URL || '';
        const res = await fetch(`${apiBase}/api/user/credits`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (res.ok) {
          const data = await res.json();
          if (active) {
            const c = typeof data.credits === 'number' ? data.credits : getLocalCredits();
            const pro = Boolean(data.isPro);
            setCredits(c);
            setIsPro(pro);
            localStorage.setItem('mediguide-credits', String(c));
            try {
              const userStr = localStorage.getItem('mediguide-user') || localStorage.getItem('user');
              if (userStr) {
                const u = JSON.parse(userStr);
                u.isPro = pro;
                u.is_pro = pro;
                u.credits = c;
                localStorage.setItem('mediguide-user', JSON.stringify(u));
                localStorage.setItem('user', JSON.stringify(u));
              }
            } catch { /* ignore */ }
          }
        } else {
          if (active) setIsPro(false);
        }
      } catch {
        if (active) setIsPro(false);
      } finally {
        if (active) setFetched(true);
      }
    };

    fetchCredits();

    const onRefresh = () => {
      setCredits(getLocalCredits());
      setIsPro(getLocalIsPro());
      void fetchCredits();
    };

    window.addEventListener('refresh-credits', onRefresh);
    window.addEventListener('storage', onRefresh);
    return () => {
      active = false;
      window.removeEventListener('refresh-credits', onRefresh);
      window.removeEventListener('storage', onRefresh);
    };
  }, []);

  /* ── Pro badge ── */
  if (isPro) {
    return (
      <button
        onClick={() => navigate('/subscription')}
        title="Pro Plan — Unlimited Access"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '7px 16px', borderRadius: 9999, cursor: 'pointer',
          background: 'linear-gradient(135deg,#f59e0b,#d97706)',
          color: '#fff', fontWeight: 700, fontSize: 13,
          border: 'none',
          boxShadow: '0 2px 10px rgba(245,158,11,0.35)',
          transition: 'all 0.2s',
        }}
      >
        <span
          className="material-symbols-outlined"
          style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}
        >
          workspace_premium
        </span>
        Pro
      </button>
    );
  }

  const isLow = credits < 25;

  /* ── Credit pill — always visible ── */
  return (
    <button
      onClick={() => navigate('/subscription')}
      title={`${credits} credits remaining — click to upgrade`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        padding: '7px 16px', borderRadius: 9999, cursor: 'pointer',
        background: isLow ? 'rgba(186,26,26,0.09)' : 'rgba(0,88,188,0.09)',
        border: `1.5px solid ${isLow ? 'rgba(186,26,26,0.22)' : 'rgba(0,88,188,0.22)'}`,
        color: isLow ? '#ba1a1a' : '#0058bc',
        fontWeight: 700, fontSize: 13,
        transition: 'all 0.2s',
        /* pulse animation when credits are low */
        animation: isLow && fetched ? 'creditPulse 2s ease-in-out infinite' : 'none',
      }}
    >
      <style>{`
        @keyframes creditPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(186,26,26,0.25); }
          50%       { box-shadow: 0 0 0 5px rgba(186,26,26,0); }
        }
      `}</style>

      {/* Coin / warning icon */}
      <span
        className="material-symbols-outlined"
        style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}
      >
        {isLow ? 'warning' : 'toll'}
      </span>

      {/* Count */}
      <span style={{ fontVariant: 'tabular-nums', lineHeight: 1 }}>
        {credits} Credits
      </span>

      {/* Low-credit badge */}
      {isLow && (
        <span style={{
          fontSize: 10, fontWeight: 800, letterSpacing: '0.04em',
          background: '#ba1a1a', color: '#fff',
          padding: '2px 7px', borderRadius: 100, lineHeight: 1.4,
        }}>
          Upgrade
        </span>
      )}
    </button>
  );
}
