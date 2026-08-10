import { Link } from 'react-router-dom';

/* 
 * LEGAL NOTICE: First draft for demonstration/MVP. 
 * Must be reviewed by qualified legal counsel prior to commercial launch or processing live patient health data.
 * Covers health data collection, encryption, retention, user rights, and AI processing details.
 */

export default function PrivacyPage() {
  const S: React.CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif" };

  return (
    <div style={{ minHeight: '100vh', background: '#f8faff', color: '#0f172a', ...S }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '16px 24px', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <img src="/logo.png" alt="MedGuide Logo" style={{ height: 36, width: 'auto', objectFit: 'contain' }} />
          </Link>
          <Link to="/login" style={{ fontSize: 14, color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>
            Back to Login →
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: 840, margin: '40px auto', padding: '0 24px 60px' }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: '40px', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '4px 12px', borderRadius: 9999, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Privacy Document
          </span>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', marginTop: 16, marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>
            Privacy Policy
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 32 }}>
            Last Updated: August 10, 2026 • Version 1.0 (Draft)
          </p>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 24, fontSize: 14, color: '#334155', lineHeight: 1.7 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>1. Information We Collect</h2>
              <p>We collect information you provide directly to us when creating an account or using MediGuide AI:</p>
              <ul style={{ paddingLeft: 20, marginTop: 8 }}>
                <li><strong>Account Information:</strong> Name, email address, password hash, and referral code.</li>
                <li><strong>Health & Medical Reports:</strong> Uploaded prescription documents, lab notes, medical scans (PDF, PNG, JPG, TXT format).</li>
                <li><strong>Profile & Preferences:</strong> Preferred language, age/gender, conditions, emergency contact details.</li>
                <li><strong>Consent Records:</strong> Audit timestamp proving when terms and privacy policy consent was given.</li>
              </ul>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>2. How We Process Your Uploaded Medical Data</h2>
              <p>Uploaded documents are processed using secure automated systems to extract text, summarize medical directions, translate into your native language, and generate audio explanations. We do NOT sell or monetize your personal medical reports.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>3. Data Storage, Retention & Security</h2>
              <p>Your documents and processed outputs are stored securely with encryption in transit (HTTPS/TLS) and encryption at rest. Accounts keep up to 3 recent audio history items for replay in your native language.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>4. Your Privacy Rights</h2>
              <p>You have the right to access, correct, or request full deletion of your profile data, uploaded files, and generated audio histories at any time through your Profile & Settings page or by contacting support.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>5. Contact Privacy Team</h2>
              <p>For questions or privacy requests, email our data protection contact at <a href="mailto:privacy@mediguide.app" style={{ color: '#3b82f6', textDecoration: 'none' }}>privacy@mediguide.app</a>.</p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
