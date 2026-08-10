import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dummyLogin, getAuthState, setAuthState } from '../utils/auth';
import { signInWithSupabase, signUpWithSupabase } from '../lib/supabase';
import { getProfileData, setProfileData } from '../utils/profile';

/* ── Confetti ─────────────────────────────────────────────────────────────── */
const COLORS = ['#3b82f6','#06b6d4','#10b981','#f59e0b','#8b5cf6','#ec4899'];
interface Particle { id: number; x: number; y: number; color: string; size: number; rotation: number; }

function useConfetti() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const fire = useCallback(() => {
    const ps: Particle[] = Array.from({ length: 90 }, (_, i) => ({
      id: i, x: 45 + Math.random() * 10, y: 40,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 9 + 4,
      rotation: Math.random() * 360,
    }));
    setParticles(ps);
    setTimeout(() => setParticles([]), 3200);
  }, []);
  return { particles, fire };
}

/* ── Credit celebration ───────────────────────────────────────────────────── */
function CreditCelebration({ onDone }: { onDone: () => void }) {
  const { particles, fire } = useConfetti();
  useEffect(() => { fire(); }, [fire]);
  return (
    <div style={{ position:'fixed', inset:0, zIndex:9999, background:'rgba(15,23,42,0.6)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <style>{`
        @keyframes confettiFall { 0%{transform:translateY(0) rotate(0deg);opacity:1;} 100%{transform:translateY(60vh) rotate(720deg);opacity:0;} }
        @keyframes popIn { 0%{transform:scale(.5);opacity:0;} 65%{transform:scale(1.08);} 100%{transform:scale(1);opacity:1;} }
        @keyframes coinBounce { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-14px);} }
      `}</style>
      <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }}>
        {particles.map(p => (
          <div key={p.id} style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, width:p.size, height:p.size, background:p.color, borderRadius: p.id % 2 === 0 ? '50%' : '2px', transform:`rotate(${p.rotation}deg)`, animation:`confettiFall 2.8s ease-out ${Math.random()*.4}s forwards` }} />
        ))}
      </div>
      <div style={{ background:'#fff', borderRadius:20, padding:'40px 44px', textAlign:'center', maxWidth:340, width:'90%', boxShadow:'0 24px 80px rgba(59,130,246,0.25)', animation:'popIn .45s cubic-bezier(.34,1.56,.64,1) both', position:'relative', zIndex:1 }}>
        <div style={{ fontSize:60, marginBottom:12, animation:'coinBounce 1.4s ease-in-out infinite' }}>🪙</div>
        <h2 style={{ fontSize:26, fontWeight:800, color:'#1e293b', marginBottom:8, fontFamily:"'Playfair Display', serif" }}>+110 Credits Added!</h2>
        <p style={{ fontSize:14, color:'#64748b', marginBottom:20, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>Welcome to <strong style={{ color:'#3b82f6' }}>MediGuide AI</strong></p>
        <div style={{ background:'linear-gradient(135deg,#eff6ff,#f0fdf4)', borderRadius:14, padding:'16px', marginBottom:20, border:'1.5px solid #bfdbfe' }}>
          <div style={{ fontSize:12, color:'#64748b', marginBottom:4, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>Your starting balance</div>
          <div style={{ fontSize:44, fontWeight:900, color:'#3b82f6', lineHeight:1, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>110</div>
          <div style={{ fontSize:12, color:'#10b981', fontWeight:700, marginTop:4, fontFamily:"'Plus Jakarta Sans', sans-serif" }}>✓ Credits available</div>
        </div>
        <button onClick={onDone} style={{ width:'100%', padding:'13px', borderRadius:10, border:'none', background:'linear-gradient(135deg,#1d4ed8,#3b82f6)', color:'#fff', fontWeight:700, fontSize:15, cursor:'pointer', fontFamily:"'Plus Jakarta Sans', sans-serif", boxShadow:'0 4px 16px rgba(59,130,246,0.35)' }}>
          Start Your Health Journey →
        </button>
      </div>
    </div>
  );
}

/* ── Left panel stats ─────────────────────────────────────────────────────── */
const LSTATS = [
  { val: '10+', lbl: 'Languages' },
  { val: 'AI',  lbl: 'Auto Fix'  },
  { val: 'Free',lbl: '110 Credits'},
];
const LFEATS = [
  { icon: 'record_voice_over', t: 'AI Voice Explanations',  d: 'Audio in your language' },
  { icon: 'translate',         t: 'Multi-Language Support', d: '10+ languages' },
  { icon: 'smart_display',     t: 'AI Video Guides',        d: 'Watch & understand' },
  { icon: 'lock',              t: 'Secure & Private',       d: 'End-to-end encrypted' },
];

/* ── Input component ─────────────────────────────────────────────────────── */
function Input({ icon, type, value, onChange, placeholder, required }: {
  icon: string; type: string; value: string;
  onChange: (v: string) => void; placeholder: string; required?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordType = type === 'password';
  const effectiveType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

  return (
    <div style={{ position: 'relative' }}>
      <span className="material-symbols-outlined" style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:18, color: focused ? '#3b82f6' : '#94a3b8', pointerEvents:'none', transition:'color .15s' }}>{icon}</span>
      <input
        type={effectiveType} required={required} value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width:'100%', height:50, paddingLeft:42, paddingRight: isPasswordType ? 44 : 16,
          border: `1.5px solid ${focused ? '#3b82f6' : '#e2e8f0'}`,
          borderRadius:10, fontSize:14, color:'#0f172a', background:'#fff',
          outline:'none', fontFamily:"'Plus Jakarta Sans', sans-serif", boxSizing:'border-box',
          transition:'border-color .15s',
        }}
      />
      {isPasswordType && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          title={showPassword ? "Hide password" : "Show password"}
          style={{
            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer', color: showPassword ? '#3b82f6' : '#94a3b8',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, borderRadius: 6,
            transition: 'color .15s'
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
            {showPassword ? 'visibility_off' : 'visibility'}
          </span>
        </button>
      )}
    </div>
  );
}

/* ── Main ────────────────────────────────────────────────────────────────── */
export default function LoginSignUp() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    const a = getAuthState();
    if (!a.authenticated) return;
    navigate(a.profileComplete ? '/dashboard' : '/complete-profile', { replace: true });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSubmitting(true);

    if (!isLogin && !acceptedTerms) {
      setError('You must agree to the Terms of Service and Privacy Policy to create an account.');
      setSubmitting(false);
      return;
    }

    try {
      if (isLogin) {
        const { user } = await signInWithSupabase(email, password);
        if (user) {
          // Real token already saved by signInWithSupabase — only set auth state
          const userDisplayName = (user as any).name || user.user_metadata?.full_name || getProfileData().fullName || email.split('@')[0];
          setAuthState({ authenticated: true, profileComplete: true });
          // Update user object without overwriting the real token
          const stored = JSON.parse(localStorage.getItem('mediguide-user') || localStorage.getItem('user') || '{}');
          const merged = { ...stored, name: userDisplayName, email: user.email || email, isPro: Boolean((user as any).isPro), is_pro: Boolean((user as any).is_pro) };
          localStorage.setItem('mediguide-user', JSON.stringify(merged));
          localStorage.setItem('user', JSON.stringify(merged));
          navigate('/dashboard', { replace: true }); return;
        }
      } else {
        const termsTimestamp = new Date().toISOString();
        const { user } = await signUpWithSupabase(email, password, name, referralCode, termsTimestamp);
        if (user) {
          // Real token already saved by signUpWithSupabase — only set auth state
          const newName = name.trim() || 'New Patient';
          setProfileData({ ...getProfileData(), fullName: newName });
          setAuthState({ authenticated: true, profileComplete: false });
          // Update user object without overwriting the real token
          const stored = JSON.parse(localStorage.getItem('mediguide-user') || localStorage.getItem('user') || '{}');
          const merged = { ...stored, name: newName, email: user.email || email, isPro: false, is_pro: false, credits: 110 };
          localStorage.setItem('mediguide-user', JSON.stringify(merged));
          localStorage.setItem('user', JSON.stringify(merged));
          localStorage.setItem('mediguide-credits', '110');
          setShowCelebration(true); return;
        }
      }
      // Fallback: server returned ok but no user object
      const newName = (name || '').trim() || getProfileData().fullName || 'Patient';
      setProfileData({ ...getProfileData(), fullName: newName });
      dummyLogin({ name: newName, email: email || 'demo@mediguide.app', profileComplete: false });
      if (!isLogin) { setShowCelebration(true); return; }
      navigate('/complete-profile', { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg) { setError(msg); }
      else {
        dummyLogin({ name: isLogin ? email.split('@')[0] || 'Demo User' : name, email: email || 'demo@mediguide.app', profileComplete: false });
        if (!isLogin) { setShowCelebration(true); return; }
        navigate('/complete-profile', { replace: true });
      }
    } finally { setSubmitting(false); }
  };

  const S: React.CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif" };

  return (
    <>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,700;0,800;1,400;1,700&display=swap" />
      <style>{`
        * { box-sizing: border-box; }
        @media (max-width: 1023px) { .ls-left { display: none !important; } }
      `}</style>

      {showCelebration && (
        <CreditCelebration onDone={() => { setShowCelebration(false); navigate('/subscription', { replace: true }); }} />
      )}

      <div style={{ minHeight:'100vh', display:'flex', ...S }}>

        {/* ── LEFT PANEL ── */}
        <div className="ls-left" style={{
          flex: 1, minHeight: '100vh',
          background: 'linear-gradient(150deg,#dbeafe 0%,#e0e7ff 50%,#ede9fe 100%)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '56px 56px', textAlign: 'center', position: 'relative', overflow: 'hidden',
        }}>
          {/* orb */}
          <div style={{ position:'absolute', top:'8%', left:'50%', transform:'translateX(-50%)', width:420, height:420, borderRadius:'50%', background:'radial-gradient(circle,rgba(59,130,246,0.15) 0%,transparent 65%)', pointerEvents:'none' }} />

          {/* logo */}
          <div style={{ display:'inline-flex', alignItems:'center', padding:'4px', marginBottom:32 }}>
            <img src="/logo.png" alt="MedGuide Logo" style={{ height: '72px', width: 'auto', objectFit: 'contain' }} />
          </div>

          {/* headline */}
          <h2 style={{ fontSize:36, fontWeight:800, color:'#0f172a', letterSpacing:'-0.8px', lineHeight:1.2, marginBottom:14, fontFamily: "'Playfair Display', serif" }}>
            Understand Your{' '}
            <span style={{ background:'linear-gradient(135deg,#1d4ed8,#06b6d4)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
              Health
            </span>
          </h2>
          <p style={{ fontSize:16, color:'#64748b', lineHeight:1.7, maxWidth:400, marginBottom:36 }}>
            Get AI-powered insights, clear audio explanations, and auto-generated video guides for your prescriptions.
          </p>

          {/* stat boxes */}
          <div style={{ display:'flex', gap:12, width:'100%', maxWidth:420, marginBottom:36 }}>
            {LSTATS.map(s => (
              <div key={s.lbl} style={{ flex:1, background:'rgba(255,255,255,0.88)', border:'1px solid rgba(255,255,255,0.95)', borderRadius:16, padding:'18px 10px', textAlign:'center', boxShadow:'0 4px 16px rgba(59,130,246,0.1)' }}>
                <p style={{ fontSize:26, fontWeight:800, color:'#3b82f6', letterSpacing:'-0.5px' }}>{s.val}</p>
                <p style={{ fontSize:13, color:'#94a3b8', marginTop:4, fontWeight:500 }}>{s.lbl}</p>
              </div>
            ))}
          </div>

          {/* feature rows */}
          <div style={{ display:'flex', flexDirection:'column', gap:10, width:'100%', maxWidth:420 }}>
            {LFEATS.map(f => (
              <div key={f.icon} style={{ display:'flex', alignItems:'center', gap:14, background:'rgba(255,255,255,0.78)', border:'1px solid rgba(255,255,255,0.92)', borderRadius:14, padding:'13px 18px' }}>
                <span className="material-symbols-outlined" style={{ fontSize:22, color:'#3b82f6', fontVariationSettings:"'FILL' 1", flexShrink:0 }}>{f.icon}</span>
                <div style={{ textAlign:'left' }}>
                  <p style={{ fontSize:15, fontWeight:600, color:'#0f172a' }}>{f.t}</p>
                  <p style={{ fontSize:13, color:'#94a3b8' }}>{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#f8faff', minHeight:'100vh', padding:'56px 40px', position:'relative' }}>

          {/* Back to Home */}
          <div style={{ position:'absolute', top:28, left:32 }}>
            <Link to="/" style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:14, color:'#64748b', textDecoration:'none', fontWeight:500 }}>
              <span className="material-symbols-outlined" style={{ fontSize:17 }}>arrow_back</span>
              Back to Home
            </Link>
          </div>

          <div style={{ width:'100%', maxWidth:480 }}>

            {isLogin ? (
              <>
                <h2 style={{ fontSize:36, fontWeight:800, color:'#0f172a', marginBottom:8, letterSpacing:'-0.7px', fontFamily: "'Playfair Display', serif" }}>Sign In</h2>
                <p style={{ fontSize:16, color:'#94a3b8', marginBottom:32 }}>Sign in with your email address</p>

                <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
                  <div>
                    <label style={{ fontSize:13, fontWeight:600, color:'#64748b', display:'block', marginBottom:7 }}>Email</label>
                    <Input icon="mail" type="email" value={email} onChange={setEmail} placeholder="yourname@gmail.com" required />
                  </div>
                  <div>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:7 }}>
                      <label style={{ fontSize:13, fontWeight:600, color:'#64748b' }}>Password</label>
                      <a href="#" style={{ fontSize:13, color:'#3b82f6', textDecoration:'none', fontWeight:500 }}>Forgot password?</a>
                    </div>
                    <Input icon="lock" type="password" value={password} onChange={setPassword} placeholder="••••••••••" required />
                  </div>
                  {error && <p style={{ fontSize:14, color:'#dc2626', background:'#fee2e2', padding:'12px 16px', borderRadius:10 }}>{error}</p>}
                  <button type="submit" disabled={submitting} style={{ width:'100%', height:54, background:'linear-gradient(135deg,#1d4ed8,#3b82f6)', color:'#fff', fontWeight:700, fontSize:16, border:'none', borderRadius:12, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, boxShadow:'0 4px 18px rgba(59,130,246,0.35)', opacity: submitting ? .7 : 1, transition:'opacity .15s' }}>
                    {submitting ? 'Signing in…' : <><span>Sign In</span><span className="material-symbols-outlined" style={{ fontSize:20 }}>arrow_forward</span></>}
                  </button>
                </form>

                <p style={{ textAlign:'center', fontSize:15, color:'#94a3b8', marginTop:28 }}>
                  Don't have an account?{' '}
                  <button onClick={() => { setIsLogin(false); setError(''); setAcceptedTerms(false); }} style={{ color:'#3b82f6', fontWeight:600, background:'none', border:'none', cursor:'pointer', fontSize:15 }}>Sign up</button>
                </p>
                <p style={{ textAlign:'center', fontSize:14, color:'#3b82f6', marginTop:12 }}>
                  🪙 New accounts get <strong>110 free credits</strong> instantly!
                </p>
              </>
            ) : (
              <>
                <h2 style={{ fontSize:36, fontWeight:800, color:'#0f172a', marginBottom:8, letterSpacing:'-0.7px', fontFamily: "'Playfair Display', serif" }}>Create Account</h2>
                <p style={{ fontSize:16, color:'#94a3b8', marginBottom:32 }}>Sign up and get 110 free credits</p>

                <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
                  <div>
                    <label style={{ fontSize:13, fontWeight:600, color:'#64748b', display:'block', marginBottom:7 }}>Full Name</label>
                    <Input icon="person" type="text" value={name} onChange={setName} placeholder="John Doe" required />
                  </div>
                  <div>
                    <label style={{ fontSize:13, fontWeight:600, color:'#64748b', display:'block', marginBottom:7 }}>Email</label>
                    <Input icon="mail" type="email" value={email} onChange={setEmail} placeholder="yourname@gmail.com" required />
                  </div>
                  <div>
                    <label style={{ fontSize:13, fontWeight:600, color:'#64748b', display:'block', marginBottom:7 }}>Password</label>
                    <Input icon="lock" type="password" value={password} onChange={setPassword} placeholder="Min. 8 characters" required />
                  </div>
                  <div>
                    <label style={{ fontSize:13, fontWeight:600, color:'#64748b', display:'block', marginBottom:7 }}>Referral Code <span style={{ color:'#94a3b8', fontWeight:400 }}>(optional)</span></label>
                    <Input icon="card_giftcard" type="text" value={referralCode} onChange={setReferralCode} placeholder="Enter referral code" />
                  </div>

                  {/* Terms & Privacy Consent Checkbox */}
                  <div style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '12px 14px', background: '#f8fafc',
                    border: '1.5px solid #e2e8f0', borderRadius: 10,
                    marginTop: 2, marginBottom: 2
                  }}>
                    <input
                      id="terms-checkbox"
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={e => { setAcceptedTerms(e.target.checked); setError(''); }}
                      style={{
                        marginTop: 2, width: 18, height: 18,
                        accentColor: '#3b82f6', cursor: 'pointer', flexShrink: 0
                      }}
                    />
                    <label htmlFor="terms-checkbox" style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, cursor: 'pointer', userSelect: 'none' }}>
                      I agree to the{' '}
                      <Link to="/terms" target="_blank" style={{ color: '#3b82f6', fontWeight: 600, textDecoration: 'underline' }}>
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy" target="_blank" style={{ color: '#3b82f6', fontWeight: 600, textDecoration: 'underline' }}>
                        Privacy Policy
                      </Link>
                      , including how my medical report data is processed and reviewed.
                    </label>
                  </div>

                  {error && <p style={{ fontSize:14, color:'#dc2626', background:'#fee2e2', padding:'12px 16px', borderRadius:10 }}>{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting || (!isLogin && !acceptedTerms)}
                    style={{
                      width:'100%', height:54,
                      background: (!isLogin && !acceptedTerms) ? '#cbd5e1' : 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
                      color:'#fff', fontWeight:700, fontSize:16, border:'none', borderRadius:12,
                      cursor: (!isLogin && !acceptedTerms) ? 'not-allowed' : 'pointer',
                      display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                      boxShadow: (!isLogin && !acceptedTerms) ? 'none' : '0 4px 18px rgba(59,130,246,0.35)',
                      opacity: submitting ? .7 : 1, transition:'all .15s'
                    }}
                  >
                    {submitting ? 'Creating account…' : <><span>Create Account</span><span className="material-symbols-outlined" style={{ fontSize:20 }}>arrow_forward</span></>}
                  </button>
                </form>

                <p style={{ textAlign:'center', fontSize:15, color:'#94a3b8', marginTop:26 }}>
                  Already have an account?{' '}
                  <button onClick={() => { setIsLogin(true); setError(''); setAcceptedTerms(false); }} style={{ color:'#3b82f6', fontWeight:600, background:'none', border:'none', cursor:'pointer', fontSize:15 }}>Sign in</button>
                </p>
                <p style={{ textAlign:'center', fontSize:14, color:'#3b82f6', marginTop:12 }}>
                  🪙 New accounts get <strong>110 free credits</strong> instantly!
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
