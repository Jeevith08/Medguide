import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getHistory, removeFromHistory, touchHistoryItem, type HistoryItem } from '../utils/history';
import { fetchUserExplanations } from '../lib/supabase';
import CreditDisplay from '../components/CreditDisplay';

export default function HistoryPage() {
  const navigate = useNavigate();
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const loadHistory = async () => {
      const localItems = getHistory();
      setHistoryItems(localItems);

      try {
        const userStr = localStorage.getItem('mediguide-user') || localStorage.getItem('user');
        if (userStr) {
          const u = JSON.parse(userStr);
          if (u.id) {
            const supaExps = await fetchUserExplanations(u.id);
            if (Array.isArray(supaExps) && supaExps.length > 0) {
              const formattedSupaItems: HistoryItem[] = supaExps.map((exp) => ({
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
              setHistoryItems(formattedSupaItems);
            }
          }
        }
      } catch { /* fallback to local history */ }
    };

    loadHistory();
  }, []);

  const handleOpenItem = (item: HistoryItem) => {
    touchHistoryItem(item.id);
    navigate('/output', {
      state: {
        data: item.output.rawPayload || item.output,
        fileName: item.fileName,
        language: item.language,
        patientName: item.patientName,
      },
    });
  };

  const handleDeleteItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = removeFromHistory(id);
    setHistoryItems(updated);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-body-md pb-24 md:pb-12">
      {/* Header */}
      <header className="w-full sticky top-0 z-40 bg-surface/90 backdrop-blur-md shadow-sm border-b border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors" title="Go back">
              <span className="material-symbols-outlined text-on-surface">arrow_back</span>
            </button>
            <Link to="/" className="flex items-center">
              <img src="/logo.png" alt="MedGuide Logo" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <CreditDisplay />
            <Link to="/dashboard" className="text-sm font-label-md px-4 py-2 rounded-full border border-outline-variant hover:bg-surface-container-high transition-colors">
              Dashboard
            </Link>
            <Link to="/platform" className="bg-primary text-on-primary text-sm font-label-md px-5 py-2.5 rounded-full hover:opacity-90 transition-all shadow-sm">
              + New Upload
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 space-y-8">
        {/* Title Section */}
        <div className="bg-gradient-to-r from-primary-container via-surface to-surface-container-high rounded-[32px] p-6 md:p-8 border border-outline-variant/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-primary text-on-primary px-3 py-1 rounded-full text-xs font-label-md uppercase tracking-wider">
                Saved Reports (Max 3)
              </span>
            </div>
            <h1 className="font-headline-lg text-on-surface flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-3xl">history</span>
              Recent Audio Guides & Explanations
            </h1>
            <p className="text-body-md text-on-surface-variant mt-1">
              Your 3 most recently accessed audio guides generated in your native language.
            </p>
          </div>
        </div>

        {/* History List */}
        {historyItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {historyItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleOpenItem(item)}
                className="group bg-surface hover:bg-surface-container-low p-6 rounded-[28px] border border-outline-variant shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-container text-on-primary-container rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-2xl">graphic_eq</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-headline-md text-on-surface group-hover:text-primary transition-colors">
                        {item.fileName}
                      </h3>
                      <span className="bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded-full text-xs font-label-md">
                        {item.language}
                      </span>
                    </div>
                    <p className="text-body-md text-on-surface-variant line-clamp-2">
                      {item.output.summary || item.output.explanation || 'Audio & Explanation output available.'}
                    </p>
                    <p className="text-xs text-on-surface-variant/70 pt-1">
                      Generated: {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <button
                    onClick={(e) => handleDeleteItem(e, item.id)}
                    className="p-2.5 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-full transition-colors"
                    title="Remove from history"
                  >
                    <span className="material-symbols-outlined text-xl">delete</span>
                  </button>
                  <span className="bg-primary text-on-primary font-label-md px-5 py-2.5 rounded-full text-xs flex items-center gap-1 shadow-sm">
                    <span className="material-symbols-outlined text-base">play_arrow</span>
                    Listen Audio
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-surface rounded-[32px] p-12 text-center border border-dashed border-outline-variant space-y-4">
            <div className="w-16 h-16 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl">history_toggle_off</span>
            </div>
            <h3 className="font-headline-md text-on-surface">No Recent History Found</h3>
            <p className="text-body-md text-on-surface-variant max-w-md mx-auto">
              Upload a prescription or clinical report to generate a voice guide in your native language.
            </p>
            <Link
              to="/platform"
              className="inline-flex items-center gap-2 bg-primary text-on-primary font-label-md px-6 py-3 rounded-full hover:opacity-90 transition-all text-sm shadow-md"
            >
              <span className="material-symbols-outlined text-xl">cloud_upload</span>
              Upload Prescription Now
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
