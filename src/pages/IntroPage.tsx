import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function HeartbeatLine() {
  return (
    <div style={{
      position: 'fixed', top: '50%', left: 0, right: 0,
      transform: 'translateY(-50%)', zIndex: 1,
      pointerEvents: 'none', opacity: 0.15, height: 80, overflow: 'hidden',
    }}>
      <svg style={{ width: '200%', height: 80, animation: 'ecgScroll 3.5s linear infinite' }}
        viewBox="0 0 1200 80" fill="none" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ecgLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0058bc" stopOpacity="0" />
            <stop offset="40%" stopColor="#0058bc" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#0070eb" stopOpacity="1" />
            <stop offset="60%" stopColor="#0058bc" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#0058bc" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,40 L180,40 L200,40 L215,38 L228,42 L248,6 L268,74 L286,16 L306,42 L330,40 L580,40 L600,40 L615,38 L628,42 L648,6 L668,74 L686,16 L706,42 L730,40 L980,40 L1000,40 L1015,38 L1028,42 L1048,6 L1068,74 L1086,16 L1106,42 L1130,40 L1200,40"
          stroke="url(#ecgLine)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"
        />
      </svg>
    </div>
  );
}

function PulsingHeart() {
  return (
    <div style={{ position: 'relative', width: 88, height: 88, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 28 }}>
      {[0, 0.9, 1.8].map((delay, i) => (
        <div key={i} style={{
          position: 'absolute', width: 88, height: 88, borderRadius: '50%',
          border: '1.5px solid rgba(0,88,188,0.3)',
          animation: `ringExpand 2.6s ease-out ${delay}s infinite`,
        }} />
      ))}
      <div style={{
        position: 'relative', zIndex: 2,
        width: 80, height: 80, borderRadius: '50%',
        background: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 24px rgba(0,88,188,0.25)',
        border: '1px solid rgba(0,88,188,0.12)',
        animation: 'heartPop 0.8s cubic-bezier(0.34,1.56,0.64,1) both',
        overflow: 'hidden', padding: 8
      }}>
        <img src="/logo.png" alt="MedGuide Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
    </div>
  );
}

export default function IntroPage() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const STEPS = 130;
    const MS_PER_STEP = 20; // 130 × 20ms = 2600ms
    let step = 0;
    const timer = setInterval(() => {
      step++;
      setProgress(step);
      if (step >= STEPS) {
        clearInterval(timer);
        navigate('/home');
      }
    }, MS_PER_STEP);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

        .intro-root {
          min-height: 100vh;
          background: linear-gradient(160deg, #f0f5ff 0%, #e8effd 40%, #f8f9ff 100%);
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          position: relative; overflow: hidden;
          font-family: 'Inter', sans-serif;
        }

        /* Subtle dot grid */
        .intro-root::before {
          content: '';
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image: radial-gradient(circle, rgba(0,88,188,0.12) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        /* Soft glow orbs */
        .i-orb {
          position: fixed; border-radius: 50%;
          pointer-events: none; filter: blur(100px); z-index: 0;
        }
        .i-orb-1 {
          width: 500px; height: 500px; opacity: 0.18;
          background: radial-gradient(circle, #adc6ff 0%, transparent 70%);
          top: -150px; left: -150px;
          animation: orbDrift 10s ease-in-out infinite;
        }
        .i-orb-2 {
          width: 400px; height: 400px; opacity: 0.14;
          background: radial-gradient(circle, #6df5e1 0%, transparent 70%);
          bottom: -80px; right: -80px;
          animation: orbDrift 12s ease-in-out 3s infinite;
        }
        @keyframes orbDrift {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }

        /* Hero */
        .intro-hero {
          position: relative; z-index: 10;
          display: flex; flex-direction: column;
          align-items: center; text-align: center;
          padding: 0 24px;
          animation: fadeUp 0.7s ease both;
        }

        /* Status pill */
        .intro-pill {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(0,88,188,0.08);
          border: 1px solid rgba(0,88,188,0.18);
          border-radius: 100px; padding: 7px 16px; margin-bottom: 32px;
          animation: fadeDown 0.5s 0.1s ease both;
        }
        .intro-pill-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #0058bc;
          animation: pillPulse 2s infinite;
        }
        @keyframes pillPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
        .intro-pill-text {
          font-size: 12px; font-weight: 500;
          color: #0058bc; letter-spacing: 0.04em;
        }

        /* Brand name */
        .intro-brand {
          font-size: clamp(52px, 10vw, 88px);
          font-weight: 700; line-height: 1; letter-spacing: -2px;
          color: #0d1c2e; margin-bottom: 10px;
          animation: fadeUp 0.7s 0.25s ease both;
        }
        .intro-brand span {
          color: #0058bc;
        }
        .intro-tagline {
          font-size: clamp(11px, 1.8vw, 13px); font-weight: 500;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: #717786; margin-bottom: 18px;
          animation: fadeUp 0.7s 0.4s ease both;
        }
        .intro-desc {
          font-size: clamp(14px, 1.8vw, 16px); font-weight: 400;
          color: #414755; max-width: 480px; line-height: 1.7;
          animation: fadeUp 0.7s 0.55s ease both;
        }

        /* ECG divider */
        .intro-divider {
          position: relative; z-index: 10;
          width: 100%; max-width: 640px; margin: 32px auto 0;
          padding: 0 24px; height: 44px; overflow: hidden;
        }
        .intro-divider svg { width: 100%; height: 44px; }
        .i-ecg-path {
          stroke-dasharray: 1200; stroke-dashoffset: 1200;
          animation: drawEcg 2s 0.6s ease forwards;
        }
        @keyframes drawEcg { to { stroke-dashoffset: 0; } }

        /* Get Started — top right */
        .intro-top-btn {
          position: fixed; top: 18px; right: 22px; z-index: 50;
          display: inline-flex; align-items: center; gap: 6px;
          background: #0058bc;
          color: #fff; font-size: 13px; font-weight: 600;
          padding: 9px 20px; border-radius: 100px;
          text-decoration: none; font-family: 'Inter', sans-serif;
          letter-spacing: 0.01em;
          box-shadow: 0 2px 16px rgba(0,88,188,0.28);
          transition: all 0.2s ease;
          animation: fadeDown 0.5s ease both;
        }
        .intro-top-btn:hover {
          background: #0050aa;
          box-shadow: 0 4px 24px rgba(0,88,188,0.4);
          transform: translateY(-1px);
        }

        /* Skip */
        .intro-skip {
          position: fixed; bottom: 18px; right: 22px; z-index: 50;
          font-size: 12px; font-weight: 500; color: #717786;
          background: none; border: none; cursor: pointer;
          font-family: 'Inter', sans-serif;
          transition: color 0.2s;
          animation: fadeDown 0.5s 1s ease both;
        }
        .intro-skip:hover { color: #0058bc; }

        /* Progress bar */
        .intro-progress {
          position: fixed; bottom: 0; left: 0; right: 0; z-index: 20;
          height: 3px; background: #e6eeff;
        }
        .intro-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #0058bc, #0070eb, #4ecdc4);
          transition: width 0.02s linear;
          box-shadow: 0 0 8px rgba(0,88,188,0.4);
        }

        /* Animations */
        @keyframes ringExpand {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(2.6); opacity: 0; }
        }
        @keyframes heartPop {
          0% { transform: scale(0); opacity: 0; }
          65% { transform: scale(1.12); }
          82% { transform: scale(0.95); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes ecgScroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>

      <div className="intro-root">
        <div className="i-orb i-orb-1" />
        <div className="i-orb i-orb-2" />
        <HeartbeatLine />

        {/* Get Started — top right */}
        <Link to="/login" className="intro-top-btn">
          Get Started
          <span className="material-symbols-outlined" style={{ fontSize: 15 }}>arrow_forward</span>
        </Link>

        {/* Hero content */}
        <div className="intro-hero">
          {/* Status pill */}
          <div className="intro-pill">
            <span className="intro-pill-dot" />
            <span className="intro-pill-text">AI-Powered · Regional Language Support</span>
          </div>

          {/* Pulsing heart */}
          <PulsingHeart />

          {/* Brand */}
          <h1 className="intro-brand">Med<span>Guide</span></h1>
          <p className="intro-tagline">Your Health, Explained Simply</p>
          <p className="intro-desc">
            Upload any prescription or medical report — our AI explains it in your native language with clear, easy-to-understand audio.
          </p>
        </div>

        {/* ECG drawn divider */}
        <div className="intro-divider">
          <svg viewBox="0 0 640 44" fill="none">
            <defs>
              <linearGradient id="iDivG" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0058bc" stopOpacity="0" />
                <stop offset="25%" stopColor="#0058bc" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#0070eb" stopOpacity="1" />
                <stop offset="75%" stopColor="#0058bc" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#0058bc" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,22 L120,22 L138,22 L150,20 L162,24 L180,3 L200,41 L215,12 L230,24 L250,22 L320,22 L338,22 L350,20 L362,24 L380,3 L400,41 L415,12 L430,24 L450,22 L520,22 L535,20 L547,24 L565,3 L585,41 L600,12 L615,24 L630,22 L640,22"
              stroke="url(#iDivG)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"
              className="i-ecg-path"
            />
          </svg>
        </div>

        {/* Skip button */}
        <button className="intro-skip" onClick={() => navigate('/home')}>
          Skip intro ›
        </button>

        {/* Progress bar */}
        <div className="intro-progress">
          <div className="intro-progress-fill" style={{ width: `${(progress / 130) * 100}%` }} />
        </div>
      </div>
    </>
  );
}
