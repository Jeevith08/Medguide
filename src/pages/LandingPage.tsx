import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Features',     href: '#features'      },
  { label: 'How It Works', href: '#how-it-works'  },
  { label: 'Pricing',      href: '#pricing'        },
];

const STATS = [
  { val: '110+', sub: 'Free Credits'        },
  { val: '24/7', sub: 'Instant Analysis'    },
  { val: '10+',  sub: 'Languages Supported' },
];

const FEATURES = [
  { icon: 'upload_file',        title: 'Smart Upload',      desc: 'Upload PDFs or images of prescriptions and lab reports instantly.' },
  { icon: 'record_voice_over',  title: 'Native Audio',      desc: 'Hear your medical explanation in your own regional language.' },
  { icon: 'translate',          title: '10+ Languages',     desc: 'Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali and more.' },
  { icon: 'smart_display',      title: 'AI Video Guide',    desc: 'Generate a personalized AI video from your prescription.' },
  { icon: 'smart_toy',          title: 'Medical AI Chat',   desc: 'Ask our AI about any medical term or drug instantly.' },
  { icon: 'lock',               title: 'Secure & Private',  desc: 'End-to-end encryption keeps your health data private.' },
];

const HOW = [
  { n: '01', icon: 'cloud_upload',      t: 'Upload Prescription',     d: 'Drop a PDF, photo, or scan of your prescription or lab report.' },
  { n: '02', icon: 'auto_awesome',      t: 'AI Analyses & Explains',  d: 'AI reads every detail and generates a clear structured explanation.' },
  { n: '03', icon: 'record_voice_over', t: 'Listen in Your Language', d: 'Receive an audio guide in your native language — no jargon.' },
];

const PLANS = [
  {
    name: 'Basic', price: 'Free', period: '',
    desc: 'Perfect for occasional use with credit-based access',
    features: ['110 credits to start', '20 credits per report upload', 'AI voice explanations', 'Multi-language support'],
    btnText: 'Start Free', popular: false,
  },
  {
    name: 'Pro', price: '₹299', period: '/month',
    desc: 'Unlimited access for power users and families',
    features: ['Unlimited report uploads', 'Premium badge & priority', 'WhatsApp delivery enabled', 'AI video generation', 'Priority support'],
    btnText: 'Upgrade to Pro', popular: true,
  },
];

/* Word-by-word animation — safe, no overflow */
function AnimatedHeadline() {
  const lines = [
    { words: ['Understand', 'Your', 'Prescription'], isGradient: false },
    { words: ['&', 'Medical', 'Reports'], isGradient: false },
    { words: ['—', 'Instantly'], isGradient: true },
  ];

  let totalLetterOffset = 0;

  return (
    <h1
      style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 'clamp(32px, 5.5vw, 64px)',
        fontWeight: 700,
        lineHeight: 1.18,
        letterSpacing: '-1px',
        color: '#0f172a',
        margin: '0 0 24px',
        textAlign: 'center',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        @keyframes letterPopIn {
          0% { opacity: 0; transform: translateY(16px) scale(0.92); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} style={{ display: 'block' }}>
          {line.words.map((word, wordIdx) => (
            <span
              key={wordIdx}
              style={{
                display: 'inline-block',
                whiteSpace: 'nowrap',
                marginRight: '0.28em',
                ...(line.isGradient
                  ? {
                      fontStyle: 'italic',
                      background: 'linear-gradient(135deg, #0058bc, #3b82f6)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }
                  : {}),
              }}
            >
              {word.split('').map((char, charIdx) => {
                const delay = (totalLetterOffset++) * 0.022;
                return (
                  <span
                    key={charIdx}
                    style={{
                      display: 'inline-block',
                      animation: `letterPopIn 0.45s cubic-bezier(0.2, 0.6, 0.35, 1) ${delay}s both`,
                    }}
                  >
                    {char}
                  </span>
                );
              })}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

export default function LandingPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,700;0,800;1,400;1,700&display=swap');

        html, body {
          overflow-x: hidden;
          width: 100%;
          max-width: 100%;
        }

        .lp-wrap {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: linear-gradient(160deg, #f4f8ff 0%, #ffffff 40%, #f8faff 100%);
          color: #1e293b;
          overflow-x: hidden;
          width: 100%;
        }

        /* Dot grid */
        .lp-wrap::before {
          content: '';
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image: radial-gradient(rgba(59,130,246,0.05) 1px, transparent 0);
          background-size: 28px 28px;
        }

        /* NAV */
        .lp-nav {
          position: sticky; top: 0; z-index: 50; width: 100%;
          background: rgba(255,255,255,0.9);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(0,0,0,0.06);
        }
        .lp-nav-inner {
          max-width: 1120px; margin: 0 auto;
          padding: 0 20px; height: 68px;
          display: flex; align-items: center; justify-content: space-between;
          box-sizing: border-box;
        }
        .lp-nav-right { display: flex; align-items: center; gap: 28px; }
        .lp-nav-a { font-size: 14px; font-weight: 500; color: #475569; text-decoration: none; white-space: nowrap; transition: color .15s; }
        .lp-nav-a:hover { color: #0f172a; }
        .lp-nav-btn {
          display: inline-flex; align-items: center; gap: 6px;
          background: linear-gradient(135deg,#0070eb,#0058bc);
          color: #fff; font-size: 14px; font-weight: 600;
          padding: 9px 20px; border-radius: 9999px;
          text-decoration: none; white-space: nowrap;
          box-shadow: 0 4px 14px rgba(0,112,235,0.25);
          transition: all .2s;
        }
        .lp-nav-btn:hover { opacity: .92; transform: translateY(-1px); }
        @media (max-width: 640px) {
          .lp-nav-links { display: none; }
        }

        /* HERO */
        .lp-hero {
          position: relative; z-index: 10;
          max-width: 800px; margin: 0 auto;
          padding: 96px 20px 64px;
          display: flex; flex-direction: column; align-items: center; text-align: center;
          box-sizing: border-box; width: 100%;
        }
        .lp-badge {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.18);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 28px;
          font-size: 12px; font-weight: 600; color: #2563eb; letter-spacing: .06em;
          text-transform: uppercase;
        }
        .lp-hero-p {
          font-size: clamp(14px, 2vw, 17px);
          color: #475569; line-height: 1.7; max-width: 560px; margin: 0 auto 40px;
        }
        .lp-btns { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin-bottom: 72px; }
        .lp-btn-p {
          display: inline-flex; align-items: center; gap: 8px;
          background: linear-gradient(135deg,#0070eb,#0058bc);
          color: #fff; font-size: 15px; font-weight: 600;
          padding: 13px 30px; border-radius: 9999px; text-decoration: none;
          box-shadow: 0 4px 18px rgba(0,112,235,0.3); transition: all .2s;
        }
        .lp-btn-p:hover { transform: translateY(-2px); box-shadow: 0 8px 26px rgba(0,112,235,0.42); }
        .lp-btn-g {
          display: inline-flex; align-items: center; gap: 6px;
          background: #fff; color: #475569; border: 1px solid #cbd5e1;
          font-size: 15px; font-weight: 600;
          padding: 13px 26px; border-radius: 9999px; text-decoration: none; transition: all .2s;
        }
        .lp-btn-g:hover { border-color: #94a3b8; background: #f8fafc; }

        /* STATS */
        .lp-stats {
          display: flex; flex-wrap: wrap; justify-content: center;
          border: 1px solid #e2e8f0; border-radius: 18px;
          background: rgba(255,255,255,0.85);
          box-shadow: 0 6px 24px rgba(0,88,188,0.06);
          overflow: hidden;
        }
        .lp-stat { padding: 20px 40px; text-align: center; border-right: 1px solid #e2e8f0; flex: 1 1 100px; }
        .lp-stat:last-child { border-right: none; }
        .lp-stat-val { font-size: 26px; font-weight: 800; color: #0058bc; }
        .lp-stat-lbl { font-size: 11px; color: #64748b; margin-top: 3px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.4px; }

        /* SECTIONS */
        .lp-section { max-width: 1120px; margin: 0 auto; padding: 88px 20px; position: relative; z-index: 10; box-sizing: border-box; width: 100%; }
        .lp-section-tag { display: inline-block; font-size: 12px; font-weight: 700; color: #0058bc; letter-spacing: .18em; text-transform: uppercase; margin-bottom: 10px; }
        .lp-section-h2 { font-family: 'Playfair Display', serif; font-size: clamp(26px, 4vw, 40px); font-weight: 700; color: #0f172a; letter-spacing: -0.6px; margin: 0 0 14px; }
        .lp-section-sub { font-size: 15.5px; color: #475569; line-height: 1.7; max-width: 500px; margin: 0 auto 52px; }

        /* STEPS */
        .lp-steps { display: flex; flex-direction: column; gap: 14px; max-width: 680px; margin: 0 auto; }
        .lp-step {
          display: flex; align-items: center; gap: 18px;
          background: rgba(255,255,255,0.85); border: 1px solid #e2e8f0; border-radius: 18px;
          padding: 22px 24px; box-shadow: 0 2px 12px rgba(0,88,188,0.03); transition: all 0.3s;
        }
        .lp-step:hover { border-color: #93c5fd; transform: translateX(4px); box-shadow: 0 6px 24px rgba(0,88,188,0.07); }
        .lp-step-num { font-size: 12px; font-weight: 800; color: #93c5fd; min-width: 22px; letter-spacing: .05em; }
        .lp-step-ico { width: 46px; height: 46px; border-radius: 13px; background: #eff6ff; border: 1px solid #bfdbfe; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .lp-step-t { font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 3px; }
        .lp-step-d { font-size: 13px; color: #475569; line-height: 1.6; }

        /* FEATURE GRID */
        .lp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
        .lp-card {
          background: rgba(255,255,255,0.85); border: 1px solid #e2e8f0; border-radius: 18px;
          padding: 26px 22px; display: flex; flex-direction: column; gap: 12px;
          box-shadow: 0 2px 12px rgba(0,88,188,0.03); transition: all 0.3s;
        }
        .lp-card:hover { border-color: #93c5fd; transform: translateY(-3px); box-shadow: 0 8px 28px rgba(0,88,188,0.08); }
        .lp-card-ico { width: 46px; height: 46px; border-radius: 13px; display: flex; align-items: center; justify-content: center; background: #eff6ff; border: 1px solid #bfdbfe; flex-shrink: 0; }
        .lp-card-t { font-size: 15px; font-weight: 700; color: #0f172a; }
        .lp-card-d { font-size: 13px; color: #475569; line-height: 1.65; }

        /* PRICING */
        .lp-pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; max-width: 800px; margin: 0 auto; }
        .lp-plan {
          border-radius: 22px; padding: 36px 28px;
          display: flex; flex-direction: column; transition: all 0.3s;
          backdrop-filter: blur(10px);
        }
        .lp-plan:hover { transform: translateY(-4px); }
        .lp-plan-btn { display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; padding: 14px; border-radius: 12px; border: none; font-weight: 700; font-size: 15px; text-decoration: none; cursor: pointer; transition: all 0.2s; }

        /* CTA BANNER */
        .lp-cta-wrap { max-width: 1120px; margin: 0 auto; padding: 0 20px 88px; position: relative; z-index: 10; box-sizing: border-box; }
        .lp-cta {
          background: linear-gradient(135deg, #0b223c, #1e293b);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 26px; padding: 72px 32px; text-align: center; position: relative; overflow: hidden;
          box-shadow: 0 20px 50px rgba(0,88,188,0.1);
        }
        .lp-cta::before { content:''; position:absolute; inset:0; background: radial-gradient(ellipse at 50% 50%,rgba(0,112,235,0.15) 0%,transparent 60%); pointer-events: none; }
        .lp-cta h2 { font-family: 'Playfair Display', serif; font-size: clamp(28px, 4vw, 42px); font-weight: 700; color: #fff; margin: 0 0 14px; position: relative; }
        .lp-cta p { font-size: 16px; color: #cbd5e1; max-width: 500px; margin: 0 auto 36px; line-height: 1.7; position: relative; }
        .lp-cta-row { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; position: relative; }
        .lp-cta-main { display: inline-flex; align-items: center; gap: 8px; background: linear-gradient(135deg,#0070eb,#0058bc); color: #fff; font-size: 15px; font-weight: 600; padding: 13px 34px; border-radius: 9999px; text-decoration: none; transition: all .2s; box-shadow: 0 4px 14px rgba(0,112,235,0.4); }
        .lp-cta-main:hover { transform: scale(1.03); }
        .lp-cta-sec { display: inline-flex; align-items: center; background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.16); color: #fff; font-size: 15px; font-weight: 600; padding: 13px 28px; border-radius: 9999px; text-decoration: none; transition: all .2s; }
        .lp-cta-sec:hover { background: rgba(255,255,255,.14); }

        /* FOOTER */
        .lp-footer { background: #fff; border-top: 1px solid #e2e8f0; width: 100%; position: relative; z-index: 10; }
        .lp-footer-inner { max-width: 1120px; margin: 0 auto; padding: 56px 20px 28px; box-sizing: border-box; }
        .lp-footer-top { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 28px; margin-bottom: 40px; }
        .lp-footer-brand p { font-size: 13px; color: #475569; max-width: 220px; line-height: 1.7; margin-top: 12px; }
        .lp-footer-col h4 { font-size: 11px; font-weight: 700; color: #1e293b; letter-spacing: .1em; text-transform: uppercase; margin: 0 0 14px; }
        .lp-footer-col ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 9px; }
        .lp-footer-col a { font-size: 13.5px; color: #475569; text-decoration: none; transition: color .15s; }
        .lp-footer-col a:hover { color: #0058bc; }
        .lp-footer-bot { padding-top: 20px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 12px; color: #94a3b8; }
      `}</style>

      <div className="lp-wrap">

        {/* ── NAV ── */}
        <header className="lp-nav">
          <div className="lp-nav-inner">
            <Link to="/" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <img src="/logo.png" alt="MedGuide Logo" style={{ height: '38px', width: 'auto', objectFit: 'contain' }} />
            </Link>
            <div className="lp-nav-right">
              <nav className="lp-nav-links" style={{ display: 'flex', gap: 28 }}>
                {NAV_LINKS.map(l => <a key={l.label} href={l.href} className="lp-nav-a">{l.label}</a>)}
              </nav>
              <Link to="/login" className="lp-nav-btn">
                Get Started
                <span className="material-symbols-outlined" style={{ fontSize: 15 }}>arrow_forward</span>
              </Link>
            </div>
          </div>
        </header>

        {/* ── HERO ── */}
        <div style={{ position: 'relative', overflow: 'hidden', width: '100%' }}>
          {/* Soft background orbs — using filter blur, NOT layout-affecting position */}
          <div style={{ position: 'absolute', width: 480, height: 480, top: -160, right: -120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,112,235,0.06) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', width: 380, height: 380, bottom: -100, left: -80, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

          <div className="lp-hero">
            <div className="lp-badge">
              ⚕ AI-Powered Medical Guidance
            </div>

            <AnimatedHeadline />

            <p className="lp-hero-p">
              Upload your prescription, get an instant AI-powered audio explanation, detailed medication reports,
              and auto-generated video guides — in your native regional language.
            </p>

            <div className="lp-btns">
              <Link to="/login" className="lp-btn-p">
                <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>rocket_launch</span>
                Start Free
              </Link>
              <a href="#how-it-works" className="lp-btn-g">
                Learn More
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>expand_more</span>
              </a>
            </div>

            <div className="lp-stats">
              {STATS.map(s => (
                <div key={s.val} className="lp-stat">
                  <div className="lp-stat-val">{s.val}</div>
                  <div className="lp-stat-lbl">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── HOW IT WORKS ── */}
        <section className="lp-section" id="how-it-works">
          <div style={{ textAlign: 'center' }}>
            <span className="lp-section-tag">Simple Process</span>
            <h2 className="lp-section-h2">How MedGuide Works</h2>
            <p className="lp-section-sub">
              Three steps to turn a confusing prescription into a clear audio explanation in your language.
            </p>
          </div>
          <div className="lp-steps">
            {HOW.map(s => (
              <div key={s.n} className="lp-step">
                <span className="lp-step-num">{s.n}</span>
                <div className="lp-step-ico">
                  <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#0058bc', fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                </div>
                <div>
                  <p className="lp-step-t">{s.t}</p>
                  <p className="lp-step-d">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section className="lp-section" id="features">
          <div style={{ textAlign: 'center' }}>
            <span className="lp-section-tag">What We Offer</span>
            <h2 className="lp-section-h2">Everything You Need</h2>
            <p className="lp-section-sub">
              Powerful AI tools designed to make healthcare accessible for every patient, in every language.
            </p>
          </div>
          <div className="lp-grid">
            {FEATURES.map(f => (
              <div key={f.title} className="lp-card">
                <div className="lp-card-ico">
                  <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#0058bc', fontVariationSettings: "'FILL' 1" }}>{f.icon}</span>
                </div>
                <p className="lp-card-t">{f.title}</p>
                <p className="lp-card-d">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── PRICING ── */}
        <section className="lp-section" id="pricing">
          <div style={{ textAlign: 'center' }}>
            <span className="lp-section-tag">Pricing Plans</span>
            <h2 className="lp-section-h2">Choose Your Plan</h2>
            <p className="lp-section-sub">
              Get started with free credits or upgrade to Pro for monthly unlimited access.
            </p>
          </div>
          <div className="lp-pricing-grid">
            {PLANS.map(plan => (
              <div key={plan.name} className="lp-plan" style={{
                background: plan.popular ? 'linear-gradient(145deg, #1d4ed8, #0c2340)' : 'rgba(255,255,255,0.9)',
                border: plan.popular ? '2px solid #0070eb' : '1px solid #e2e8f0',
                boxShadow: plan.popular ? '0 20px 40px rgba(0,88,188,0.12)' : '0 4px 16px rgba(0,0,0,0.04)',
                color: plan.popular ? '#fff' : '#0f172a',
                position: 'relative',
              }}>
                {plan.popular && (
                  <div style={{ position: 'absolute', top: 14, right: 14, background: '#fbbf24', color: '#78350f', fontSize: '11px', fontWeight: 800, padding: '3px 11px', borderRadius: '100px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    Popular
                  </div>
                )}
                <div style={{ marginBottom: 22 }}>
                  <h3 style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>{plan.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 10 }}>
                    <span style={{ fontSize: 38, fontWeight: 900, color: plan.popular ? '#60a5fa' : '#0058bc' }}>{plan.price}</span>
                    <span style={{ fontSize: 14, color: plan.popular ? '#cbd5e1' : '#64748b' }}>{plan.period}</span>
                  </div>
                  <p style={{ fontSize: 13, color: plan.popular ? '#cbd5e1' : '#64748b', lineHeight: 1.6, margin: 0 }}>{plan.desc}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28, flex: 1 }}>
                  {plan.features.map((feat, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 17, color: plan.popular ? '#60a5fa' : '#10b981', fontVariationSettings: "'FILL' 1", flexShrink: 0 }}>check_circle</span>
                      <span style={{ fontSize: 13, color: plan.popular ? '#e2e8f0' : '#475569' }}>{feat}</span>
                    </div>
                  ))}
                </div>
                <Link to="/login" className="lp-plan-btn" style={{
                  background: plan.popular ? 'linear-gradient(135deg, #0070eb, #0058bc)' : 'rgba(0,0,0,0.05)',
                  border: plan.popular ? 'none' : '1px solid #cbd5e1',
                  color: plan.popular ? '#fff' : '#475569',
                  boxShadow: plan.popular ? '0 4px 14px rgba(0,112,235,0.25)' : 'none',
                }}>
                  {plan.btnText}
                  <span className="material-symbols-outlined" style={{ fontSize: 15 }}>arrow_forward</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <div className="lp-cta-wrap">
          <div className="lp-cta">
            <h2>Start Your Health Journey Today</h2>
            <p>Join patients who understand their prescriptions with AI-powered audio &amp; video guides in their own language.</p>
            <div className="lp-cta-row">
              <Link to="/login" className="lp-cta-main">
                <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>rocket_launch</span>
                Create Free Account
              </Link>
              <Link to="/login" className="lp-cta-sec">Sign In</Link>
            </div>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <footer className="lp-footer">
          <div className="lp-footer-inner">
            <div className="lp-footer-top">
              <div className="lp-footer-brand">
                <Link to="/" style={{ display: 'flex', alignItems: 'center' }}>
                  <img src="/logo.png" alt="MedGuide Logo" style={{ height: '30px', width: 'auto', objectFit: 'contain' }} />
                </Link>
                <p>AI-driven audio &amp; video health education in regional languages.</p>
              </div>
              <div className="lp-footer-col">
                <h4>Product</h4>
                <ul>
                  <li><a href="#features">Features</a></li>
                  <li><a href="#how-it-works">How It Works</a></li>
                  <li><Link to="/login">Platform</Link></li>
                </ul>
              </div>
              <div className="lp-footer-col">
                <h4>Account</h4>
                <ul>
                  <li><Link to="/login">Sign In</Link></li>
                  <li><Link to="/login">Create Account</Link></li>
                </ul>
              </div>
              <div className="lp-footer-col">
                <h4>Legal</h4>
                <ul>
                  <li><a href="#">Privacy Policy</a></li>
                  <li><a href="#">Terms of Service</a></li>
                </ul>
              </div>
            </div>
            <div className="lp-footer-bot">
              <span>© 2025 MedGuide. AI information should be reviewed with a qualified professional.</span>
              <span>Made with ❤️ for better health literacy</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
