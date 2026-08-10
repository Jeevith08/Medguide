import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout, sendPrescriptionToWebhook, checkCredits, normalizeWebhookOutput } from '../lib/api';
import { clearAuthState, getAuthState } from '../utils/auth';
import { fetchUserExplanations } from '../lib/supabase';
import { getProfileData } from '../utils/profile';
import { getHistory, type HistoryItem } from '../utils/history';
import ChatWidget from '../components/ChatWidget';
import CreditDisplay from '../components/CreditDisplay';

function calculateAge(dateOfBirth: string): number | null {
  if (!dateOfBirth) return null;
  const today = new Date();
  const dob = new Date(dateOfBirth);
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--;
  return age >= 0 ? age : null;
}

export default function PatientDashboard() {
  const navigate = useNavigate();
  const profileData = getProfileData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(profileData.preferredLanguage);
  const [uploadedFileName, setUploadedFileName] = useState('No file selected');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [generateError, setGenerateError] = useState('');
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);
  const [showUpgradePopup, setShowUpgradePopup] = useState(false);
  const [isPro, setIsPro] = useState<boolean>(false);

  useEffect(() => {
    const syncPro = async () => {
      try {
        const token = localStorage.getItem('mediguide-token') || localStorage.getItem('authToken') || '';
        if (!token) {
          setIsPro(false);
          return;
        }

        const apiBase = import.meta.env.VITE_API_BASE_URL || '';
        const res = await fetch(`${apiBase}/api/user/credits`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const serverPro = Boolean(data.isPro);
          setIsPro(serverPro);

          // Keep localStorage in sync
          const user = JSON.parse(localStorage.getItem('mediguide-user') || localStorage.getItem('user') || '{}');
          const updatedUser = { ...user, isPro: serverPro, is_pro: serverPro };
          localStorage.setItem('mediguide-user', JSON.stringify(updatedUser));
          localStorage.setItem('user', JSON.stringify(updatedUser));
        } else {
          setIsPro(false);
        }
      } catch {
        setIsPro(false);
      }
    };

    syncPro();
    const onRefresh = () => syncPro();
    window.addEventListener('refresh-credits', onRefresh);
    return () => window.removeEventListener('refresh-credits', onRefresh);
  }, []);

  useEffect(() => {
    const loadDashboardHistory = async () => {
      const localItems = getHistory();
      setRecentHistory(localItems);

      try {
        const userStr = localStorage.getItem('mediguide-user') || localStorage.getItem('user');
        if (userStr) {
          const u = JSON.parse(userStr);
          if (u.id) {
            const supaExps = await fetchUserExplanations(u.id);
            if (Array.isArray(supaExps) && supaExps.length > 0) {
              const formattedSupaItems: HistoryItem[] = supaExps.slice(0, 3).map((exp) => ({
                id: exp.id || crypto.randomUUID(),
                fileName: exp.title ? exp.title.replace('Prescription Analysis - ', '') : 'Prescription_Report.pdf',
                language: exp.language || 'English',
                patientName: u.name || 'Patient',
                createdAt: exp.created_at || new Date().toISOString(),
                lastAccessedAt: new Date(exp.created_at || Date.now()).getTime(),
                output: {
                  outputId: exp.id,
                  fileName: exp.title ? exp.title.replace('Prescription Analysis - ', '') : 'Prescription_Report.pdf',
                  language: exp.language || 'English',
                  createdAt: exp.created_at || new Date().toISOString(),
                  patientName: u.name || 'Patient',
                  audioUrl: exp.audio_path || '',
                  explanation: exp.transcript || '',
                  summary: exp.transcript ? exp.transcript.slice(0, 200) : '',
                  medications: [],
                  warnings: [],
                  rawPayload: exp,
                }
              }));
              setRecentHistory(formattedSupaItems);
            }
          }
        }
      } catch { /* fallback to local history */ }
    };

    loadDashboardHistory();
  }, []);



  useEffect(() => {
    const authState = getAuthState();
    if (!authState.authenticated) {
      navigate('/login', { replace: true });
      return;
    }

    if (!authState.profileComplete) {
      navigate('/complete-profile', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentDateTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);



  const formattedDateLabel = currentDateTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTimeLabel = currentDateTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      // Ignore and continue to sign out locally.
    }
    clearAuthState();
    navigate('/login', { replace: true });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setUploadedFileName(file.name);
      setGenerateError('');
      setIsUploading(true);
      window.setTimeout(() => setIsUploading(false), 900);
    }
  };

  const handleGenerateVideo = async () => {
    if (!uploadedFile || uploadedFileName === 'No file selected') {
      return;
    }

    setIsGenerating(true);
    setGenerateError('');
    try {
      // Check credits before uploading
      const checkRes = await checkCredits();
      if (!isPro && !checkRes.sufficient) {
        setIsGenerating(false);
        setShowUpgradePopup(true);
        return;
      }

      const result = await sendPrescriptionToWebhook({
        file: uploadedFile,
        language: selectedLanguage,
        patientName: profileData.fullName,
      });

      if (result && typeof result.credits === 'number') {
        localStorage.setItem('mediguide-credits', String(result.credits));
      }

      // Cache normalized output for immediate load & reload resilience
      try {
        const normalized = normalizeWebhookOutput(
          result,
          uploadedFile.name,
          selectedLanguage,
          profileData.fullName
        );
        sessionStorage.setItem('mediguide-last-output', JSON.stringify(normalized));
        localStorage.setItem('mediguide-last-output', JSON.stringify(normalized));
      } catch { /* ignore */ }

      // Dispatch event to refresh credits display on success
      window.dispatchEvent(new Event('refresh-credits'));

      // Navigate directly to the audio & explanation output page
      navigate('/output', {
        state: {
          data: result,
          fileName: uploadedFile.name,
          language: selectedLanguage,
          patientName: profileData.fullName,
        },
      });
    } catch (error) {
      console.error(error);
      setGenerateError(error instanceof Error ? error.message : 'Unable to generate voice and explanation.');
      // Refresh credits in case error was due to credit check on server
      window.dispatchEvent(new Event('refresh-credits'));
    } finally {
      setIsGenerating(false);
    }
  };

const languages = [
  'English', 'Tamil', 'Hindi']

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen pb-32 md:pb-0">
      <header className="w-full top-0 sticky bg-surface shadow-[0px_4px_12px_rgba(0,0,0,0.05)] z-40">
        <div className="flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4 w-full max-w-container-max mx-auto">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMenuOpen(true)} className="p-2 hover:opacity-80 transition-opacity active:scale-95 transition-transform" id="menu-btn">
              <span className="material-symbols-outlined text-primary text-2xl">menu</span>
            </button>
            <Link to="/" className="hover:opacity-80 transition-opacity flex items-center">
              <img src="/logo.png" alt="MedGuide Logo" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} />
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <CreditDisplay />
            <button onClick={handleSignOut} className="p-2 rounded-full border border-outline-variant text-error hover:bg-error/10 transition-colors" title="Sign out">
              <span className="material-symbols-outlined text-base">logout</span>
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="w-10 h-10 rounded-full bg-primary text-on-primary border-2 border-primary-container flex items-center justify-center font-label-md font-bold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
              title="View Profile"
            >
              {profileData.fullName ? profileData.fullName.charAt(0).toUpperCase() : 'P'}
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && <div onClick={() => setIsMenuOpen(false)} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity duration-300 opacity-100" id="side-nav-overlay"></div>}
      <aside className={`fixed top-0 left-0 h-full w-72 bg-surface z-[60] transition-transform duration-300 ease-in-out shadow-2xl p-6 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`} id="side-nav">
        <div className="flex items-center justify-between mb-8">
          <span className="font-headline-md text-primary">Menu</span>
          <button onClick={() => setIsMenuOpen(false)} className="material-symbols-outlined text-on-surface-variant">close</button>
        </div>
        <nav className="space-y-4">
          <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl bg-primary-container text-on-primary-container font-label-md">
            <span className="material-symbols-outlined">dashboard</span> Dashboard
          </Link>
          <Link to="/platform" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md">
            <span className="material-symbols-outlined">smart_toy</span> AI Platform
          </Link>
          <Link to="/history" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md">
            <span className="material-symbols-outlined">history</span> Audio & History
          </Link>
          <div className="pt-6 border-t border-outline-variant">
            <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md">
              <span className="material-symbols-outlined">person</span> Profile
            </Link>
            <Link to="/settings" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md">
              <span className="material-symbols-outlined">settings</span> Settings
            </Link>
            <button onClick={handleSignOut} className="w-full text-left flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-error font-label-md">
              <span className="material-symbols-outlined">logout</span> Sign Out
            </button>
          </div>
          {/* Upgrade CTA / Pro Status in nav */}
          {isPro ? (
            <div className="mt-6 rounded-2xl p-4" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                Pro Member Active
              </div>
              <p className="text-amber-100 text-xs mt-1">Unlimited uploads & all features unlocked</p>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl p-4" style={{ background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)' }}>
              <p className="text-white font-bold text-sm">🚀 Upgrade to Pro</p>
              <p className="text-blue-100 text-xs mt-1 mb-3">Unlimited uploads, WhatsApp delivery & more</p>
              <Link
                to="/subscription"
                onClick={() => setIsMenuOpen(false)}
                className="block text-center py-2 px-4 rounded-xl font-bold text-sm"
                style={{ background: '#fff', color: '#1d4ed8' }}
              >
                ₹299/month →
              </Link>
            </div>
          )}
        </nav>
      </aside>

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8">
        <section className="mb-10 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="font-headline-xl text-headline-lg-mobile md:text-headline-xl text-on-background">
                Hello, {profileData.fullName.split(' ')[0]} 👋
              </h2>
              <p className="text-on-surface-variant font-body-lg mt-2">
                {formattedDateLabel} • {formattedTimeLabel}
              </p>
            </div>
            {profileData.fullName && (
              <div className="flex gap-3">
                <div className="flex items-center gap-2 px-4 py-2 bg-secondary-container text-on-secondary-container rounded-full font-label-md">
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                    check_circle
                  </span>
                  Profile Complete
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="mb-8 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4">
          <div className="rounded-[24px] border border-outline-variant/40 bg-gradient-to-br from-primary-container via-surface to-surface-container-high p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-caption font-label-md uppercase tracking-[0.2em] text-primary">Patient profile</p>
                {profileData.fullName ? (
                  <h3 className="mt-2 font-headline-md text-on-surface">{profileData.fullName}</h3>
                ) : (
                  <h3 className="mt-2 font-headline-md text-on-surface-variant italic">No name set</h3>
                )}
                <p className="mt-1 text-on-surface-variant">
                  {[
                    (() => { const a = calculateAge(profileData.dateOfBirth); return a !== null ? `${a} yrs` : null; })(),
                    profileData.gender,
                    profileData.preferredLanguage,
                  ]
                    .filter(Boolean).join(' • ')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/complete-profile')}
                  className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                  Edit Profile
                </button>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-semibold text-on-primary">
                  {profileData.fullName ? profileData.fullName.charAt(0).toUpperCase() : '?'}
                </div>
              </div>
            </div>
            {profileData.conditions.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {profileData.conditions.map((condition) => (
                  <span key={condition} className="rounded-full bg-surface px-3 py-1 text-sm text-on-surface-variant">
                    {condition}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[24px] border border-outline-variant/40 bg-surface p-6 shadow-sm">
            <p className="text-caption font-label-md uppercase tracking-[0.2em] text-secondary">Care preferences</p>
            <h3 className="mt-2 font-headline-md text-on-surface">Audio guidance in your language</h3>
            <p className="mt-2 text-sm text-on-surface-variant">
              Your prescription explanations will be generated in <strong>{profileData.preferredLanguage}</strong> with audio tailored to your profile.
            </p>
            {profileData.emergencyContactName && (
              <div className="mt-4 rounded-2xl bg-secondary-container p-4 text-sm text-on-secondary-container">
                <p className="font-semibold">Emergency contact</p>
                <p className="mt-1">
                  {profileData.emergencyContactName}
                  {profileData.emergencyContactPhone && ` • ${profileData.emergencyContactPhone}`}
                </p>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          <div className="col-span-12 md:col-span-7 lg:col-span-8 bg-primary-container text-on-primary-container rounded-[20px] p-8 shadow-md relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="bg-on-primary-container/20 text-on-primary-container px-3 py-1 rounded-full text-caption mb-4 inline-block font-label-md">
                    MULTI-LANGUAGE PRESCRIPTION WORKFLOW
                  </span>
                  <h3 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg mb-2">
                    Upload prescription and generate a video guide
                  </h3>
                  <p className="text-on-primary-container/80 max-w-xl font-body-md">
                    Upload your medication or lab note and create a personalized AI explanation in {selectedLanguage}, the language you selected for your care plan.
                  </p>
                </div>
                <span className="material-symbols-outlined text-8xl opacity-10 absolute -right-4 -bottom-4 rotate-12 transition-transform group-hover:rotate-0 duration-500">
                  description
                </span>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                <label className="mb-2 block text-sm font-semibold uppercase tracking-[0.2em] text-on-primary-container/80">
                  Choose language
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(event) => setSelectedLanguage(event.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-surface px-4 py-3 text-sm text-on-surface outline-none"
                >
                  {languages.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/40 bg-white/10 p-6 text-center transition hover:bg-white/20">
                <span className="material-symbols-outlined text-4xl">cloud_upload</span>
                <span className="mt-2 font-label-md">Upload prescription, scan, or report</span>
                <span className="mt-1 text-sm text-on-primary-container/80">PDF, image, or text note</span>
                <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={handleFileUpload} />
              </label>

              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="rounded-full bg-surface px-4 py-2 text-sm text-primary">
                  <span className="font-semibold">Selected file:</span> {uploadedFileName}
                </div>
                <button
                  onClick={handleGenerateVideo}
                  disabled={isGenerating || isUploading || !uploadedFile}
                  className="rounded-full bg-surface px-6 py-3 font-label-md text-primary transition hover:bg-primary-fixed-dim disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined animate-spin">sync</span>
                      Generating voice and explanation...
                    </span>
                  ) : isUploading ? (
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined">upload_file</span>
                      Processing upload...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined">record_voice_over</span>
                      Generate the voice and explanation
                    </span>
                  )}
                </button>
              </div>
              {generateError ? (
                <p className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{generateError}</p>
              ) : null}
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-transparent to-transparent opacity-50"></div>
          </div>

          <div className="col-span-12 md:col-span-5 lg:col-span-4 bg-surface-container-highest rounded-[20px] p-8 shadow-sm flex flex-col border border-outline-variant hover:shadow-lg transition-shadow group">
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 bg-surface rounded-2xl">
                <span className="material-symbols-outlined text-primary text-3xl">graphic_eq</span>
              </div>
              <Link to="/history" className="text-primary font-label-md group-hover:underline flex items-center gap-1">
                View History ({recentHistory.length}/3)
              </Link>
            </div>
            <h3 className="font-headline-md mb-4">Recent Audio & Explanations</h3>
            
            <div className="space-y-3 mt-auto">
              {recentHistory.length > 0 ? (
                recentHistory.map((item) => (
                  <div
                    key={item.id}
                    onClick={() =>
                      navigate('/output', {
                        state: {
                          data: item.output.rawPayload || item.output,
                          fileName: item.fileName,
                          language: item.language,
                          patientName: item.patientName,
                        },
                      })
                    }
                    className="flex items-center gap-3 bg-surface p-3 rounded-xl border border-outline-variant/30 hover:border-primary cursor-pointer transition-all"
                  >
                    <div className="w-10 h-10 bg-primary-container text-on-primary-container rounded-lg flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl">volume_up</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-caption font-label-md text-on-surface truncate">{item.fileName}</p>
                      <p className="text-[10px] text-on-surface-variant">{item.language} • {new Date(item.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 bg-surface rounded-xl border border-dashed border-outline-variant text-center">
                  <p className="text-xs text-on-surface-variant">No audio output saved yet. Upload a prescription to start.</p>
                </div>
              )}
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 bg-surface rounded-[20px] p-8 shadow-sm border border-outline-variant relative overflow-hidden">
            <h3 className="font-headline-md mb-6">Upload History</h3>
            {recentHistory.length > 0 ? (
              <div className="space-y-4">
                {recentHistory.map((item, idx) => (
                  <div
                    key={item.id}
                    className="relative pl-8 border-l-2 border-primary-fixed pb-4 last:pb-0 cursor-pointer"
                    onClick={() => navigate('/output', {
                      state: {
                        data: item.output.rawPayload || item.output,
                        fileName: item.fileName,
                        language: item.language,
                        patientName: item.patientName,
                      },
                    })}
                  >
                    <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full ring-4 ring-primary-fixed ${idx === 0 ? 'bg-primary' : 'bg-outline-variant'}`} />
                    <span className={`text-caption font-bold ${idx === 0 ? 'text-primary' : 'text-on-surface-variant'}`}>
                      {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <h4 className="font-label-md text-on-surface mt-1 truncate">{item.fileName}</h4>
                    <p className="text-caption text-on-surface-variant">{item.language} • Tap to replay</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
                <span className="material-symbols-outlined text-5xl text-outline-variant">history</span>
                <p className="text-on-surface-variant text-sm">No uploads yet. Upload a prescription to see your history here.</p>
              </div>
            )}
            <div className="mt-4 flex justify-end">
              <Link to="/history" className="text-primary font-label-md flex items-center gap-1 hover:gap-2 transition-all">
                View Full History <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
            <div className="absolute -right-10 -bottom-10 opacity-5">
              <span className="material-symbols-outlined text-[180px]">history</span>
            </div>
          </div>
        </div>

        {/* ── Pro Member Status or Upgrade Banner ── */}
        <section className="mt-8">
          {isPro ? (
            <div
              className="rounded-[24px] p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
                boxShadow: '0 8px 32px rgba(245,158,11,0.2)',
                border: '1px solid rgba(245,158,11,0.3)',
              }}
            >
              <div style={{ position:'absolute', right:-40, top:-40, width:200, height:200, borderRadius:'50%', background:'rgba(245,158,11,0.12)', pointerEvents:'none' }} />

              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-amber-400" style={{ fontVariationSettings: "'FILL' 1", fontSize: 22 }}>workspace_premium</span>
                  <span style={{ background:'linear-gradient(90deg,#fbbf24,#f59e0b)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text', fontWeight:700, fontSize:13, letterSpacing:'0.08em' }}>PRO SUBSCRIPTION ACTIVE</span>
                </div>
                <h3 style={{ color:'#fff', fontSize:'clamp(18px,2vw,24px)', fontWeight:800, lineHeight:1.2, marginBottom:8, fontFamily:"'Playfair Display',serif" }}>
                  You Have Unlimited Pro Access
                </h3>
                <p style={{ color:'rgba(255,255,255,0.7)', fontSize:14, lineHeight:1.6, maxWidth:480 }}>
                  Your Pro account is fully active. Enjoy unlimited prescription uploads, WhatsApp delivery, instant AI video guides, and priority processing.
                </p>
                <div className="flex flex-wrap gap-3 mt-4">
                  {['✓ Unlimited uploads','✓ WhatsApp delivery active','✓ Priority AI pipeline','✓ 30 days active'].map(f => (
                    <span key={f} style={{ background:'rgba(245,158,11,0.15)', border:'1px solid rgba(245,158,11,0.3)', color:'#fef08a', fontSize:12, fontWeight:600, padding:'4px 12px', borderRadius:9999 }}>{f}</span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-3 shrink-0">
                <div style={{ textAlign:'center', color:'#fbbf24' }}>
                  <span style={{ fontSize:14, fontWeight:700, letterSpacing:'0.05em' }}>PRO MEMBER</span>
                </div>
                <Link
                  to="/subscription"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all hover:bg-amber-400/20"
                  style={{ background:'rgba(255,255,255,0.1)', color:'#fff', border:'1px solid rgba(255,255,255,0.2)' }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize:16 }}>settings</span>
                  Subscription Details
                </Link>
              </div>
            </div>
          ) : (
            <div
              className="rounded-[24px] p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1d4ed8 100%)',
                boxShadow: '0 8px 32px rgba(29,78,216,0.3)',
              }}
            >
              {/* Orb background */}
              <div style={{ position:'absolute', right:-60, top:-60, width:220, height:220, borderRadius:'50%', background:'rgba(59,130,246,0.15)', pointerEvents:'none' }} />
              <div style={{ position:'absolute', right:80, bottom:-80, width:180, height:180, borderRadius:'50%', background:'rgba(99,102,241,0.12)', pointerEvents:'none' }} />

              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-yellow-400" style={{ fontVariationSettings: "'FILL' 1", fontSize:22 }}>workspace_premium</span>
                  <span style={{ background:'linear-gradient(90deg,#fbbf24,#f59e0b)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text', fontWeight:700, fontSize:13, letterSpacing:'0.08em' }}>PRO PLAN</span>
                </div>
                <h3 style={{ color:'#fff', fontSize:'clamp(18px,2vw,24px)', fontWeight:800, lineHeight:1.2, marginBottom:8, fontFamily:"'Playfair Display',serif" }}>
                  Unlock Unlimited Access
                </h3>
                <p style={{ color:'rgba(255,255,255,0.7)', fontSize:14, lineHeight:1.6, maxWidth:460 }}>
                  Upload unlimited prescriptions, get WhatsApp delivery, premium AI video guides, priority support — all for just <strong style={{ color:'#fff' }}>₹299/month</strong>.
                </p>
                <div className="flex flex-wrap gap-3 mt-4">
                  {['∞ Unlimited uploads','📲 WhatsApp delivery','🎥 AI video guides','⚡ Priority support'].map(f => (
                    <span key={f} style={{ background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.15)', color:'#e0f2fe', fontSize:12, fontWeight:600, padding:'4px 12px', borderRadius:9999 }}>{f}</span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-3 shrink-0">
                <div style={{ textAlign:'center', color:'#fff', marginBottom:4 }}>
                  <span style={{ fontSize:40, fontWeight:900, lineHeight:1 }}>₹299</span>
                  <span style={{ fontSize:14, color:'rgba(255,255,255,0.6)', marginLeft:4 }}>/month</span>
                </div>
                <Link
                  to="/subscription"
                  className="flex items-center gap-2 px-8 py-3 rounded-full font-bold text-base transition-all hover:scale-105 active:scale-95"
                  style={{ background:'linear-gradient(135deg,#fbbf24,#f59e0b)', color:'#1e3a8a', boxShadow:'0 4px 20px rgba(251,191,36,0.45)' }}
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings:"'FILL' 1", fontSize:18 }}>workspace_premium</span>
                  Upgrade to Pro
                </Link>
                <p style={{ color:'rgba(255,255,255,0.45)', fontSize:11 }}>🔒 Secure payment via Razorpay</p>
              </div>
            </div>
          )}
        </section>

      </main>

      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 bg-surface border-t border-outline-variant shadow-[0px_-4px_12px_rgba(0,0,0,0.05)] rounded-t-xl">
        <Link className="flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-full px-4 py-1 active:scale-90 transition-transform duration-200" to="/dashboard">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            home
          </span>
          <span className="font-label-md text-caption">Home</span>
        </Link>
        <Link className="flex flex-col items-center justify-center text-on-surface-variant py-1 hover:bg-surface-container-high transition-colors active:scale-90 transition-transform duration-200" to="/platform">
          <span className="material-symbols-outlined">cloud_upload</span>
          <span className="font-label-md text-caption">Platform</span>
        </Link>
        <Link className="flex flex-col items-center justify-center text-on-surface-variant py-1 hover:bg-surface-container-high transition-colors active:scale-90 transition-transform duration-200" to="/videos">
          <span className="material-symbols-outlined">play_circle</span>
          <span className="font-label-md text-caption">Videos</span>
        </Link>
        <Link className="flex flex-col items-center justify-center text-on-surface-variant py-1 hover:bg-surface-container-high transition-colors active:scale-90 transition-transform duration-200" to="/complete-profile">
          <span className="material-symbols-outlined">person</span>
          <span className="font-label-md text-caption">Profile</span>
        </Link>
      </nav>

      <ChatWidget />

      {/* ── Zero-Credit Upgrade Popup ── */}
      {showUpgradePopup && (
        <div
          style={{
            position:'fixed', inset:0, zIndex:9999,
            background:'rgba(0,0,0,0.55)', backdropFilter:'blur(6px)',
            display:'flex', alignItems:'center', justifyContent:'center', padding:16,
          }}
          onClick={() => setShowUpgradePopup(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width:'100%', maxWidth:460,
              background:'linear-gradient(145deg,#0f172a,#1e3a8a)',
              borderRadius:24, padding:32, boxShadow:'0 24px 80px rgba(0,0,0,0.5)',
              border:'1px solid rgba(255,255,255,0.1)',
              position:'relative', overflow:'hidden',
            }}
          >
            {/* close */}
            <button
              onClick={() => setShowUpgradePopup(false)}
              style={{ position:'absolute', top:16, right:16, background:'rgba(255,255,255,0.1)', border:'none', borderRadius:'50%', width:32, height:32, cursor:'pointer', color:'#fff', fontSize:18, display:'flex', alignItems:'center', justifyContent:'center' }}
            >✕</button>

            {/* Orb */}
            <div style={{ position:'absolute', top:-40, right:-40, width:160, height:160, borderRadius:'50%', background:'rgba(59,130,246,0.2)', pointerEvents:'none' }} />

            {/* Icon */}
            <div style={{ width:64, height:64, borderRadius:20, background:'linear-gradient(135deg,#fbbf24,#f59e0b)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:20 }}>
              <span className="material-symbols-outlined" style={{ fontSize:32, color:'#1e3a8a', fontVariationSettings:"'FILL' 1" }}>workspace_premium</span>
            </div>

            <h2 style={{ color:'#fff', fontSize:24, fontWeight:800, marginBottom:8, fontFamily:"'Playfair Display',serif" }}>
              Credits Exhausted!
            </h2>
            <p style={{ color:'rgba(255,255,255,0.7)', fontSize:14, lineHeight:1.65, marginBottom:20 }}>
              You've used all your free credits. Upgrade to <strong style={{ color:'#fbbf24' }}>Pro</strong> to get unlimited prescription uploads, WhatsApp delivery, AI video guides, and priority support.
            </p>

            {/* Features */}
            <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:24 }}>
              {['∞ Unlimited uploads','📲 WhatsApp','🎥 AI Videos','⚡ Priority'].map(f => (
                <span key={f} style={{ background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.15)', color:'#bfdbfe', fontSize:12, fontWeight:600, padding:'5px 12px', borderRadius:9999 }}>{f}</span>
              ))}
            </div>

            {/* Price + CTA */}
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <Link
                to="/subscription"
                onClick={() => setShowUpgradePopup(false)}
                style={{
                  flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                  padding:'14px 0', borderRadius:14, fontWeight:800, fontSize:16,
                  background:'linear-gradient(135deg,#fbbf24,#f59e0b)',
                  color:'#1e3a8a', border:'none', cursor:'pointer', textDecoration:'none',
                  boxShadow:'0 4px 20px rgba(251,191,36,0.4)',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings:"'FILL' 1", fontSize:20 }}>workspace_premium</span>
                Upgrade to Pro — ₹299/month
              </Link>
            </div>
            <p style={{ textAlign:'center', color:'rgba(255,255,255,0.35)', fontSize:11, marginTop:12 }}>🔒 Secure payment via Razorpay • Cancel anytime</p>
          </div>
        </div>
      )}
    </div>
  );
}
