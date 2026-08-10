import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthState } from '../utils/auth';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function SubscriptionPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Razorpay checkout.js is already loaded in index.html
    // Verify it is available, otherwise load dynamically as fallback
    if (typeof (window as any).Razorpay === 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleUpgradeToPro = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('mediguide-token') || localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      // ── Step 1: Create order on backend ──
      const orderResponse = await fetch(`${API_BASE}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!orderResponse.ok) {
        const errBody = await orderResponse.json().catch(() => ({}));
        throw new Error(errBody.message || `Server error ${orderResponse.status}`);
      }

      const orderData = await orderResponse.json();

      // ── Step 2: Verify Razorpay SDK loaded ──
      if (typeof (window as any).Razorpay === 'undefined') {
        throw new Error('Payment gateway is loading — please try again in a moment.');
      }

      // ── Step 3: Open Razorpay Checkout ──
      const userRaw = localStorage.getItem('mediguide-user') || localStorage.getItem('user') || '{}';
      const user = JSON.parse(userRaw);

      const options = {
        key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || '',
        amount: orderData.amount,       // in paise (29900 = ₹299)
        currency: orderData.currency || 'INR',
        name: 'MedGuide AI',
        description: 'Pro Plan — 1 Month Unlimited Access',
        image: '/logo.png',
        order_id: orderData.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          // ── Step 4: Verify payment on backend ──
          try {
            const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id:  response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature:  response.razorpay_signature,
              }),
            });

            if (!verifyRes.ok) {
              const vErr = await verifyRes.json().catch(() => ({}));
              throw new Error(vErr.message || 'Payment verification failed');
            }

            // ── Step 5: Mark Pro locally so UI updates instantly ──
            const proExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
            const updatedUser = { ...user, isPro: true, is_pro: true, proExpiresAt: proExpiry };
            localStorage.setItem('mediguide-user', JSON.stringify(updatedUser));
            localStorage.setItem('user', JSON.stringify(updatedUser));
            // Refresh credit display
            window.dispatchEvent(new Event('refresh-credits'));

            // ── Step 6: Navigate to dashboard ──
            const authState = getAuthState();
            navigate(authState.profileComplete ? '/dashboard' : '/complete-profile', { replace: true });

          } catch (verifyErr) {
            console.error('Payment verification error:', verifyErr);
            setError(verifyErr instanceof Error ? verifyErr.message : 'Verification failed. Contact support with your payment ID: ' + response.razorpay_payment_id);
            setLoading(false);
          }
        },
        prefill: {
          name:  user.name  || '',
          email: user.email || '',
        },
        notes: { plan: 'pro_monthly', app: 'medguide' },
        theme: { color: '#1d4ed8' },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (response: any) => {
        setError(`Payment failed: ${response.error?.description || 'Unknown error'}. Code: ${response.error?.code || ''}`);
        setLoading(false);
      });
      rzp.open();
      setLoading(false);

    } catch (err) {
      console.error('Payment error:', err);
      setError(err instanceof Error ? err.message : 'Failed to initiate payment. Please try again.');
      setLoading(false);
    }
  };

  const handleContinueWithBasic = () => {
    try {
      const userRaw = localStorage.getItem('mediguide-user') || localStorage.getItem('user') || '{}';
      const user = JSON.parse(userRaw);
      const updatedUser = { ...user, isPro: false, is_pro: false };
      localStorage.setItem('mediguide-user', JSON.stringify(updatedUser));
      localStorage.setItem('user', JSON.stringify(updatedUser));
      window.dispatchEvent(new Event('refresh-credits'));
    } catch { /* ignore */ }
    const authState = getAuthState();
    navigate(authState.profileComplete ? '/dashboard' : '/complete-profile', { replace: true });
  };

  const S: React.CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif" };

  return (
    <>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" />
      
      <div style={{ minHeight: '100vh', background: 'linear-gradient(150deg,#dbeafe 0%,#e0e7ff 50%,#ede9fe 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', ...S }}>
        <div style={{ maxWidth: 900, width: '100%' }}>
          
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', marginBottom: 20 }}>
              <img src="/logo.png" alt="MedGuide Logo" style={{ height: '40px', width: 'auto', objectFit: 'contain' }} />
            </div>
            
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#0f172a', marginBottom: 12, letterSpacing: '-0.8px', fontFamily: "'Playfair Display', serif" }}>
              Choose Your Plan
            </h1>
            <p style={{ fontSize: 16, color: '#64748b', maxWidth: 500, margin: '0 auto' }}>
              Start with 110 free credits or upgrade to Pro for unlimited access
            </p>
          </div>

          {/* Plan Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            
            {/* Basic Plan */}
            <div style={{ background: '#fff', borderRadius: 20, padding: '32px 28px', border: '2px solid #e2e8f0', position: 'relative', overflow: 'hidden' }}>
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Basic</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 12 }}>
                  <span style={{ fontSize: 40, fontWeight: 900, color: '#3b82f6' }}>Free</span>
                </div>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>Perfect for occasional use with credit-based access</p>
              </div>

              <div style={{ marginBottom: 28 }}>
                <div style={{ background: 'linear-gradient(135deg,#eff6ff,#f0fdf4)', borderRadius: 12, padding: '16px', border: '1.5px solid #bfdbfe', marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Your starting balance</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: '#3b82f6', lineHeight: 1 }}>110 Credits</div>
                  <div style={{ fontSize: 11, color: '#10b981', fontWeight: 600, marginTop: 4 }}>✓ Already added to your account</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { icon: 'check_circle', text: '110 credits to start', color: '#10b981' },
                    { icon: 'description', text: '20 credits per report', color: '#64748b' },
                    { icon: 'record_voice_over', text: 'AI voice explanations', color: '#64748b' },
                    { icon: 'translate', text: 'Multi-language support', color: '#64748b' },
                  ].map((feat, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 18, color: feat.color, fontVariationSettings: "'FILL' 1" }}>{feat.icon}</span>
                      <span style={{ fontSize: 13, color: '#475569' }}>{feat.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleContinueWithBasic}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 12,
                  border: '2px solid #3b82f6',
                  background: '#fff',
                  color: '#3b82f6',
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: 'pointer',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  transition: 'all 0.2s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = '#eff6ff';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = '#fff';
                }}
              >
                Continue with Basic
              </button>
            </div>

            {/* Pro Plan */}
            <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#1d4ed8)', borderRadius: 20, padding: '32px 28px', border: '2px solid #1d4ed8', position: 'relative', overflow: 'hidden', boxShadow: '0 20px 60px rgba(29,78,216,0.35)' }}>
              {/* Popular badge */}
              <div style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(251,191,36,1)', color: '#78350f', fontSize: 11, fontWeight: 800, padding: '4px 12px', borderRadius: 100, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Popular
              </div>

              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 8 }}>Pro</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 40, fontWeight: 900, color: '#fff' }}>₹299</span>
                  <span style={{ fontSize: 16, color: '#93c5fd' }}>/month</span>
                </div>
                <p style={{ fontSize: 13, color: '#bfdbfe', lineHeight: 1.6 }}>Unlimited access for power users</p>
              </div>

              <div style={{ marginBottom: 28 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { icon: 'all_inclusive', text: 'Unlimited report uploads', highlight: true },
                    { icon: 'workspace_premium', text: 'Premium badge & priority', highlight: true },
                    { icon: 'chat', text: 'WhatsApp delivery enabled', highlight: true },
                    { icon: 'smart_display', text: 'AI video generation', highlight: false },
                    { icon: 'priority_high', text: 'Priority support', highlight: false },
                  ].map((feat, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 18, color: feat.highlight ? '#fbbf24' : '#93c5fd', fontVariationSettings: "'FILL' 1" }}>{feat.icon}</span>
                      <span style={{ fontSize: 13, color: '#e0e7ff', fontWeight: feat.highlight ? 600 : 400 }}>{feat.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <div style={{ marginBottom: 16, padding: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, color: '#fecaca', fontSize: 13 }}>
                  {error}
                </div>
              )}

              <button
                onClick={handleUpgradeToPro}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 12,
                  border: 'none',
                  background: loading ? 'rgba(255,255,255,0.3)' : 'linear-gradient(135deg,#fbbf24,#f59e0b)',
                  color: loading ? '#93c5fd' : '#78350f',
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(251,191,36,0.4)',
                  transition: 'all 0.2s',
                }}
              >
                {loading ? (
                  'Processing...'
                ) : (
                  <>
                    <span>Upgrade to Pro</span>
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
                  </>
                )}
              </button>
              
              <p style={{ fontSize: 11, color: '#93c5fd', textAlign: 'center', marginTop: 12 }}>
                🔒 Secure payment via Razorpay
              </p>
            </div>
          </div>

          {/* Skip for now */}
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <button
              onClick={handleContinueWithBasic}
              style={{
                background: 'none',
                border: 'none',
                color: '#64748b',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                textDecoration: 'underline',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              I'll decide later
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
