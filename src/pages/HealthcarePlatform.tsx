import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sendPrescriptionToWebhook } from '../lib/api';
import { getHistory, type HistoryItem } from '../utils/history';
import { getAuthState } from '../utils/auth';

export default function HealthcarePlatform() {
  const navigate = useNavigate();
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [uploadedFileName, setUploadedFileName] = useState('No file selected');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setRecentHistory(getHistory());
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const authState = getAuthState();
    if (!authState.authenticated) {
      navigate('/login', { state: { message: 'Please sign in or create an account to upload prescriptions.' } });
      return;
    }
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setUploadedFileName(file.name);
      setErrorMessage('');
    }
  };

  const handleGenerate = async () => {
    const authState = getAuthState();
    if (!authState.authenticated) {
      navigate('/login', { state: { message: 'Please sign in or create an account to generate audio guides.' } });
      return;
    }

    if (!uploadedFile) {
      setErrorMessage('Please select a file first.');
      return;
    }

    setIsUploading(true);
    setErrorMessage('');
    try {
      const result = await sendPrescriptionToWebhook({
        file: uploadedFile,
        language: selectedLanguage,
      });

      navigate('/output', {
        state: {
          data: result,
          fileName: uploadedFile.name,
          language: selectedLanguage,
        },
      });
    } catch (error) {
      console.error(error);
      setErrorMessage(error instanceof Error ? error.message : 'Unable to process prescription.');
    } finally {
      setIsUploading(false);
    }
  };

  const languages = [
    'English', 'Hindi', 'Tamil'];

  return (
    <div className="bg-background text-on-surface font-body-md overflow-x-hidden custom-scrollbar">
      {/* Top Navigation Bar */}
      <header className="w-full top-0 sticky z-50 bg-surface shadow-[0px_4px_12px_rgba(0,0,0,0.05)]">
        <nav className="flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4 w-full max-w-container-max mx-auto">
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                medical_services
              </span>
            </div>
            <span className="font-headline-md text-headline-md text-primary tracking-tight">MediGuide AI</span>
          </div>
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" to="/platform">
              Platform
            </Link>
            <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" href="#features">
              Features
            </a>
            <Link className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors" to="/login">
              Login
            </Link>
            <Link to="/login" className="bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-md">
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Upload-first experience */}
        <section className="py-24 px-margin-mobile md:px-margin-desktop bg-surface max-w-container-max mx-auto" id="features">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-headline-lg text-headline-lg text-on-background">Healthcare Reimagined</h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-[60ch] mx-auto">
              Our AI platform combines medical expertise with cutting-edge visual technology to bridge the gap between complex data and human understanding.
            </p>
          </div>



          <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6">
            <div className="rounded-[32px] border border-outline-variant bg-surface p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-primary text-3xl">cloud_upload</span>
                <h3 className="font-headline-md text-on-surface">Upload prescription or report</h3>
              </div>

              <div className="rounded-2xl border border-dashed border-primary/40 bg-primary-container/30 p-6 text-center">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-4xl text-primary">upload_file</span>
                  <span className="font-label-md text-on-surface">Upload PDF, image, or text report</span>
                  <span className="text-sm text-on-surface-variant">Supports prescription uploads and medical notes</span>
                  <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={handleFileUpload} />
                </label>
              </div>

              <div className="mt-6 rounded-2xl bg-surface-container-high p-4">
                <label className="mb-2 block text-sm font-semibold uppercase tracking-[0.2em] text-on-surface-variant">Choose language</label>
                <select
                  value={selectedLanguage}
                  onChange={(event) => setSelectedLanguage(event.target.value)}
                  className="w-full rounded-xl border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface outline-none"
                >
                  {languages.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-container-low p-4">
                <p className="text-sm text-on-surface-variant">
                  <span className="font-semibold text-on-surface">Selected file:</span> {uploadedFileName}
                </p>
                <button
                  onClick={handleGenerate}
                  disabled={isUploading || !uploadedFile}
                  className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                      Processing webhook...
                    </>
                  ) : (
                    `Generate voice & explanation in ${selectedLanguage}`
                  )}
                </button>
              </div>
              {errorMessage && (
                <p className="mt-3 text-xs text-error bg-error/10 p-3 rounded-xl">{errorMessage}</p>
              )}
            </div>

            <div className="rounded-[32px] border border-outline-variant bg-surface p-8 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-3xl">graphic_eq</span>
                  <div>
                    <h3 className="font-headline-md text-on-surface">Recent Audio & Explanations</h3>
                    <p className="text-xs text-on-surface-variant">LRU History (Max 3 items stored)</p>
                  </div>
                </div>
                <Link to="/history" className="text-sm font-label-md text-primary hover:underline">
                  View All
                </Link>
              </div>

              <div className="space-y-4">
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
                      className="rounded-2xl border border-outline-variant hover:border-primary bg-surface-container-low p-4 cursor-pointer transition-all flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-container text-on-primary-container rounded-xl flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-xl">volume_up</span>
                        </div>
                        <div>
                          <p className="font-label-md text-on-surface truncate">{item.fileName}</p>
                          <p className="text-xs text-on-surface-variant">{item.language} • {new Date(item.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-label-md text-on-secondary-container">
                        Listen
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-6 bg-surface-container-low rounded-2xl border border-dashed border-outline-variant text-center">
                    <p className="text-sm text-on-surface-variant">No audio output saved yet. Upload a prescription above to generate your first voice guide.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 bg-surface border-t border-outline-variant shadow-[0px_-4px_12px_rgba(0,0,0,0.05)] rounded-t-xl">
        <Link className="flex flex-col items-center justify-center rounded-full px-4 py-1 text-on-surface-variant active:scale-90 transition-transform duration-200" to="/">
          <span className="material-symbols-outlined">home</span>
          <span className="font-label-md text-caption">Home</span>
        </Link>
        <Link className="flex flex-col items-center justify-center rounded-full bg-primary-container px-4 py-1 text-on-primary-container active:scale-90 transition-transform duration-200" to="/platform">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            cloud_upload
          </span>
          <span className="font-label-md text-caption">Platform</span>
        </Link>
        <Link className="flex flex-col items-center justify-center rounded-full px-4 py-1 text-on-surface-variant active:scale-90 transition-transform duration-200" to="/history">
          <span className="material-symbols-outlined">history</span>
          <span className="font-label-md text-caption">History</span>
        </Link>
        <Link className="flex flex-col items-center justify-center rounded-full px-4 py-1 text-on-surface-variant active:scale-90 transition-transform duration-200" to="/complete-profile">
          <span className="material-symbols-outlined">person</span>
          <span className="font-label-md text-caption">Profile</span>
        </Link>
      </nav>

      {/* Footer */}
      <footer className="bg-surface-container-low pt-20 pb-margin-mobile md:pb-12 px-margin-mobile md:px-margin-desktop border-t border-outline-variant">
        <div className="max-w-container-max mx-auto text-center">
          <p className="font-caption text-on-surface-variant text-[11px] md:text-caption">
            © 2024 MediGuide AI. All medical information is generated by AI and should be reviewed with a qualified professional.
          </p>
        </div>
      </footer>
    </div>
  );
}
