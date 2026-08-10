import { Link } from 'react-router-dom';

/* 
 * LEGAL NOTICE: First draft for demonstration/MVP. 
 * Must be reviewed by qualified legal counsel prior to commercial launch or processing live patient health data.
 * Includes medical AI disclaimer and health data processing notice.
 */

export default function TermsPage() {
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
            Legal Document
          </span>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', marginTop: 16, marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>
            Terms of Service
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 32 }}>
            Last Updated: August 10, 2026 • Version 1.0 (Draft)
          </p>

          <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 12, padding: 16, marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#991b1b', fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>warning</span>
              IMPORTANT MEDICAL DISCLAIMER
            </div>
            <p style={{ fontSize: 13, color: '#7f1d1d', lineHeight: 1.6, margin: 0 }}>
              MediGuide AI is an educational and informational tool designed to explain prescriptions and medical reports in plain language and native audio formats. <strong>MediGuide AI does NOT provide medical advice, diagnosis, or treatment.</strong> Always seek the advice of your physician or qualified health provider regarding any medical condition. Never disregard professional medical advice or delay seeking it because of something read or heard on MediGuide.
            </p>
          </div>

          <section style={{ display: 'flex', flexDirection: 'column', gap: 24, fontSize: 14, color: '#334155', lineHeight: 1.7 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>1. Acceptance of Terms</h2>
              <p>By creating an account or using MediGuide AI, you agree to these Terms of Service and consent to the processing of your data as outlined herein. If you do not agree, you must not access or use our services.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>2. Service Description & AI Processing</h2>
              <p>MediGuide AI converts uploaded prescription documents, lab notes, and medical reports into audio guidance and simplified summaries. Uploaded documents are processed using artificial intelligence and automated language translation systems.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>3. User Accounts, Credits & Subscriptions</h2>
              <p>Accounts are allocated starting credits upon registration (e.g., 110 free credits). Prescription analyses consume credits according to published rates. Pro subscriptions provide unlimited report processing subject to fair use limits.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>4. Health Data & Privacy Consent</h2>
              <p>You explicitly consent to uploading medical reports and prescriptions for automated text extraction, AI explanation, and voice synthesis. You affirm that you have the right to submit any documents provided.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>5. Limitation of Liability</h2>
              <p>To the maximum extent permitted by applicable law, MediGuide AI shall not be liable for any indirect, incidental, or consequential damages resulting from errors in AI text extraction, translation inaccuracies, or medical decisions made based on AI-generated outputs.</p>
            </div>

            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>6. Contact Information</h2>
              <p>For questions or legal inquiries regarding these terms, please contact us at <a href="mailto:support@mediguide.app" style={{ color: '#3b82f6', textDecoration: 'none' }}>support@mediguide.app</a>.</p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
