import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function HealthcarePlatform() {
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [uploadedFileName, setUploadedFileName] = useState('No file selected');
  const [isUploading, setIsUploading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      setIsUploading(true);
      window.setTimeout(() => {
        setIsUploading(false);
        setVideoReady(true);
      }, 1200);
    }
  };

  const languages = [
    'English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Arabic', 'French', 'Spanish', 'German'
  ];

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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[600px]">
            <div className="md:col-span-7 bg-primary-container p-8 md:p-12 rounded-[32px] text-on-primary-container relative overflow-hidden flex flex-col justify-end group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="relative z-10 space-y-4">
                <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  smart_display
                </span>
                <h3 className="font-headline-md text-headline-md">Personalized Video Synthesis</h3>
                <p className="font-body-md opacity-90 max-w-[40ch]">Transform dry lab results into engaging, easy-to-digest video explainers featuring specialized AI health coaches.</p>
              </div>
            </div>
            <div className="md:col-span-5 bg-secondary-container p-8 rounded-[32px] flex flex-col justify-between group hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-secondary mb-6">
                <span className="material-symbols-outlined text-3xl">upload_file</span>
              </div>
              <div className="space-y-2">
                <h3 className="font-headline-md text-headline-md text-on-secondary-container">Instant Scanning</h3>
                <p className="font-body-md text-on-secondary-container opacity-80">Simply upload your PDF reports or photos of medical documents for immediate AI processing.</p>
              </div>
            </div>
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
                <button className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary">
                  {isUploading ? 'Processing...' : `Generate video in ${selectedLanguage}`}
                </button>
              </div>
            </div>

            <div className="rounded-[32px] border border-outline-variant bg-surface p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-secondary text-3xl">smart_display</span>
                <h3 className="font-headline-md text-on-surface">Generated videos</h3>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-label-md text-on-surface">Medication Guide</p>
                      <p className="text-sm text-on-surface-variant">English • 2:45</p>
                    </div>
                    <span className="rounded-full bg-secondary-container px-3 py-1 text-sm text-on-secondary-container">Ready</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-label-md text-on-surface">Prescription Review</p>
                      <p className="text-sm text-on-surface-variant">Tamil • 1:58</p>
                    </div>
                    <span className="rounded-full bg-primary-container px-3 py-1 text-sm text-on-primary-container">New</span>
                  </div>
                </div>

                {videoReady && (
                  <div className="rounded-2xl border border-primary/40 bg-primary-container/20 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-label-md text-on-surface">Latest Upload Video</p>
                        <p className="text-sm text-on-surface-variant">{selectedLanguage} • 2:10</p>
                      </div>
                      <span className="rounded-full bg-primary px-3 py-1 text-sm text-on-primary">Generated</span>
                    </div>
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
        <Link className="flex flex-col items-center justify-center rounded-full px-4 py-1 text-on-surface-variant active:scale-90 transition-transform duration-200" to="/videos">
          <span className="material-symbols-outlined">smart_display</span>
          <span className="font-label-md text-caption">Videos</span>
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
