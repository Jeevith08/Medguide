import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { getPrescriptionOutputById, normalizeWebhookOutput, shareWhatsApp, generateVideo } from '../lib/api';
import type { NormalizedPrescriptionOutput } from '../lib/api';
import { saveToHistory } from '../utils/history';
import CreditDisplay from '../components/CreditDisplay';

export default function OutputPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  const [outputData, setOutputData] = useState<NormalizedPrescriptionOutput | null>(null);
  const [loading, setLoading] = useState(true);

  // Audio player state (only used when n8n returns audio)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<'explanation' | 'medications' | 'warnings'>('explanation');
  const [copySuccess, setCopySuccess] = useState(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoResult, setVideoResult] = useState<{ url?: string; message?: string } | null>(null);
  const [videoError, setVideoError] = useState('');
  
  const [isPro, setIsPro] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [sendingWhatsApp, setSendingWhatsApp] = useState(false);
  const [whatsappStatus, setWhatsappStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleGenerateVideo = async () => {
    if (!outputData?.explanation) return;
    setIsGeneratingVideo(true);
    setVideoError('');
    setVideoResult(null);
    try {
      const data = await generateVideo({
        explanation: outputData.explanation,
        language: outputData.language,
        fileName: outputData.fileName,
      });
      setVideoResult(data);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Failed to generate video. Please try again.');
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleWhatsAppSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!outputData) return;
    setSendingWhatsApp(true);
    setWhatsappStatus(null);
    try {
      const res = await shareWhatsApp(outputData.outputId || id || 'latest', whatsappNumber);
      setWhatsappStatus({ type: 'success', message: res.message || 'Sent successfully!' });
    } catch (err) {
      setWhatsappStatus({ type: 'error', message: err instanceof Error ? err.message : 'Failed to send WhatsApp message.' });
    } finally {
      setSendingWhatsApp(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function checkProStatus() {
      try {
        const token = localStorage.getItem('mediguide-token') || localStorage.getItem('authToken');
        if (!token) return;
        const apiBase = import.meta.env.VITE_API_BASE_URL || '';
        const response = await fetch(`${apiBase}/api/user/credits`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const data = await response.json();
          if (isMounted) {
            setIsPro(data.isPro);
          }
        }
      } catch (err) {
        console.error('Error fetching pro status:', err);
      }
    }

    async function loadData() {
      setLoading(true);
      await checkProStatus();

      // 1. Location state passed from navigation (PatientDashboard / HealthcarePlatform)
      if (location.state) {
        const raw = location.state.data || location.state.responseData || location.state;
        const normalized = normalizeWebhookOutput(
          raw,
          location.state.fileName || 'Prescription_Analysis.pdf',
          location.state.language || 'English',
          location.state.patientName || 'Patient'
        );
        if (isMounted) {
          setOutputData(normalized);
          setLoading(false);
          saveToHistory(normalized);
          try {
            sessionStorage.setItem('mediguide-last-output', JSON.stringify(normalized));
          } catch { /* ignore */ }
        }
        return;
      }

      // 2. Fetch by URL ID
      if (id) {
        try {
          const res = await getPrescriptionOutputById(id);
          const normalized = normalizeWebhookOutput(res.data || res, res.fileName, res.language);
          if (isMounted) {
            setOutputData(normalized);
            setLoading(false);
          }
          return;
        } catch { /* fallback */ }
      }

      // 3. Cached session storage fallback
      try {
        const cached = sessionStorage.getItem('mediguide-last-output') || localStorage.getItem('mediguide-last-output');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (isMounted) {
            setOutputData(parsed);
            setLoading(false);
            return;
          }
        }
      } catch { /* ignore */ }

      if (isMounted) setLoading(false);
    }

    void loadData();
    return () => { isMounted = false; };
  }, [id, location.state]);

  // Audio event listeners - only attach when audioUrl exists
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateDuration = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      updateDuration();
    };
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('canplaythrough', updateDuration);
    audio.addEventListener('loadeddata', updateDuration);
    audio.addEventListener('ended', handleEnded);
    updateDuration();

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('durationchange', updateDuration);
      audio.removeEventListener('canplaythrough', updateDuration);
      audio.removeEventListener('loadeddata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [outputData?.audioUrl]);

  const togglePlay = () => {
    if (outputData?.audioUrl && outputData.audioUrl.trim()) {
      const audio = audioRef.current;
      if (!audio) return;
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        void audio.play();
        setIsPlaying(true);
      }
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
      } else {
        window.speechSynthesis.cancel();
        const textToSpeak = outputData?.explanation || 'Prescription analysis report completed.';
        const utterance = new SpeechSynthesisUtterance(textToSpeak);

        const langMap: Record<string, string> = {
          'English': 'en-US',
          'Tamil': 'ta-IN',
          'Hindi': 'hi-IN',
          'Telugu': 'te-IN',
          'Kannada': 'kn-IN',
          'Malayalam': 'ml-IN',
          'Arabic': 'ar-SA',
          'French': 'fr-FR',
          'Spanish': 'es-ES',
          'German': 'de-DE',
        };

        utterance.lang = langMap[outputData?.language || 'English'] || 'en-US';
        utterance.rate = playbackSpeed;
        utterance.volume = isMuted ? 0 : volume;

        const words = textToSpeak.split(/\s+/).length;
        const estimatedSecs = Math.max(10, Math.ceil((words / 2.5) / playbackSpeed));
        setDuration(estimatedSecs);
        setCurrentTime(0);

        const timerId = window.setInterval(() => {
          setCurrentTime(prev => {
            if (prev >= estimatedSecs) {
              window.clearInterval(timerId);
              return estimatedSecs;
            }
            return prev + 1;
          });
        }, 1000);

        utterance.onend = () => {
          window.clearInterval(timerId);
          setIsPlaying(false);
          setCurrentTime(0);
        };
        utterance.onerror = () => {
          window.clearInterval(timerId);
          setIsPlaying(false);
        };

        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) audioRef.current.currentTime = time;
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) audioRef.current.playbackRate = speed;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
      audioRef.current.muted = val === 0;
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      if (audioRef.current) { audioRef.current.muted = false; audioRef.current.volume = volume || 1; }
    } else {
      setIsMuted(true);
      if (audioRef.current) { audioRef.current.muted = true; }
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleCopy = () => {
    const textToCopy = `Prescription Report (${outputData?.fileName || ''})\n\nExplanation:\n${outputData?.explanation || ''}\n\nMedications:\n${(outputData?.medications || []).map(m => `- ${m.name}: ${m.dosage} ${m.frequency} (${m.timing})`).join('\n')}\n\nPrecautions:\n${(outputData?.warnings || []).map(w => `- ${w}`).join('\n')}`;
    void navigator.clipboard.writeText(textToCopy);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4 bg-surface p-8 rounded-3xl shadow-lg border border-outline-variant">
          <span className="material-symbols-outlined text-primary text-5xl animate-spin">progress_activity</span>
          <p className="font-headline-md text-primary">Loading n8n output...</p>
          <p className="text-sm text-on-surface-variant">Receiving webhook response</p>
        </div>
      </div>
    );
  }

  // ── No output ─────────────────────────────────────────────────────────────
  if (!outputData) {
    return (
      <div className="min-h-screen bg-background text-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface p-8 rounded-3xl shadow-lg border border-outline-variant text-center space-y-6">
          <div className="w-16 h-16 bg-primary-container text-primary rounded-full flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-3xl">description</span>
          </div>
          <h2 className="font-headline-md text-on-surface">No Output Received</h2>
          <p className="text-body-md text-on-surface-variant">
            No output from n8n was found. Please upload a prescription to generate a voice guide.
          </p>
          <Link to="/dashboard" className="block w-full bg-primary text-on-primary font-label-md py-3 rounded-full hover:opacity-90 transition-all text-center shadow-md">
            Upload Prescription
          </Link>
          <Link to="/dashboard" className="block w-full bg-surface-container-high text-on-surface font-label-md py-3 rounded-full hover:bg-surface-variant transition-all text-center">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const hasAudio = Boolean(outputData.audioUrl && outputData.audioUrl.trim().length > 0);

  // ── Main Page ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background text-on-surface font-body-md pb-24 md:pb-12 print:bg-white">

      {/* Header */}
      <header className="w-full sticky top-0 z-40 bg-surface/90 backdrop-blur-md shadow-sm border-b border-outline-variant print:hidden">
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
            <Link to="/dashboard" className="bg-primary text-on-primary text-sm font-label-md px-5 py-2.5 rounded-full hover:opacity-90 transition-all shadow-sm">
              + New Upload
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 space-y-6">

        {/* Banner */}
        <div className="bg-gradient-to-r from-primary-container via-surface to-surface-container-high rounded-[32px] p-6 md:p-8 border border-outline-variant/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-primary text-on-primary px-3 py-1 rounded-full font-label-md text-xs uppercase tracking-wider">{outputData.language}</span>
              {hasAudio
                ? <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-xs font-label-md">🎵 Audio Received from n8n</span>
                : <span className="bg-primary-container text-on-primary-container px-3 py-1 rounded-full text-xs font-label-md">🔊 AI Voice Generator Active</span>
              }
              <span className="text-xs text-on-surface-variant">
                {new Date(outputData.createdAt || Date.now()).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <h1 className="font-headline-lg text-on-surface">n8n Prescription Output</h1>
            <p className="text-body-md text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">description</span>
              <span className="font-semibold text-on-surface">File:</span> {outputData.fileName}
            </p>
          </div>
          <div className="flex items-center gap-3 print:hidden">
            <button onClick={handleCopy} className="flex items-center gap-2 bg-surface hover:bg-surface-container-high text-on-surface border border-outline-variant px-4 py-2.5 rounded-2xl text-sm font-label-md transition-colors">
              <span className="material-symbols-outlined text-base">{copySuccess ? 'check' : 'content_copy'}</span>
              {copySuccess ? 'Copied!' : 'Copy Text'}
            </button>
          </div>
        </div>

        {/* ── AUDIO PLAYER — ALWAYS VISIBLE (Uses n8n audioUrl or Web Speech Synthesis) ── */}
        <section className="bg-surface rounded-[32px] p-6 md:p-8 border border-outline-variant shadow-md space-y-6 print:hidden">
          {hasAudio && <audio ref={audioRef} src={outputData.audioUrl} preload="auto" />}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isPlaying ? 'bg-primary text-on-primary scale-105 shadow-lg' : 'bg-primary-container text-on-primary-container'}`}>
                <span className="material-symbols-outlined text-3xl">{isPlaying ? 'volume_up' : 'graphic_eq'}</span>
              </div>
              <div>
                <h3 className="font-headline-md text-on-surface">Voice Audio Explanation</h3>
                <p className="text-xs text-on-surface-variant">
                  {hasAudio ? `Audio Stream · ${outputData.language}` : `AI Voice Speech · ${outputData.language}`}
                </p>
              </div>
            </div>

            {/* Speed pills */}
            <div className="flex items-center gap-1 bg-surface-container-low p-1.5 rounded-full border border-outline-variant/60">
              <span className="text-xs font-semibold px-2 text-on-surface-variant">Speed:</span>
              {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                <button key={speed} onClick={() => handleSpeedChange(speed)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${playbackSpeed === speed ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'}`}>
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Waveform visualizer */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-semibold text-primary w-10 text-right">{formatTime(currentTime)}</span>
              <div className="flex-1 flex items-end justify-center gap-0.5 h-10 px-2 bg-surface-container-low rounded-xl overflow-hidden">
                {Array.from({ length: 40 }, (_, i) => {
                  const heights = [30, 60, 45, 80, 55, 70, 35, 90, 50, 75, 40, 85, 60, 45, 95, 30, 70, 55, 80, 40, 65, 50, 85, 35, 75, 60, 90, 45, 70, 55, 80, 40, 65, 30, 90, 50, 75, 45, 60, 35];
                  const h = heights[i] || 30;
                  return (
                    <div key={i}
                      className={`w-1 rounded-full transition-all duration-150 ${isPlaying ? 'bg-primary' : 'bg-outline-variant'}`}
                      style={{
                        height: isPlaying ? `${Math.max(10, (h * (0.5 + Math.random() * 0.8)) % 100)}%` : '15%',
                        animationDelay: `${i * 0.04}s`
                      }}
                    />
                  );
                })}
              </div>
              <span className="text-xs font-mono font-semibold text-on-surface-variant w-10">{formatTime(duration)}</span>
            </div>

            {/* Seek slider */}
            <input type="range" min={0} max={duration || 100} step={0.1} value={currentTime} onChange={handleSeek}
              className="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary" />
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-4">
            {/* Volume */}
            <div className="flex items-center gap-2">
              <button onClick={toggleMute} className="p-2 text-on-surface-variant hover:text-on-surface rounded-full transition-colors">
                <span className="material-symbols-outlined">
                  {isMuted || volume === 0 ? 'volume_off' : volume < 0.5 ? 'volume_down' : 'volume_up'}
                </span>
              </button>
              <input type="range" min={0} max={1} step={0.05} value={isMuted ? 0 : volume} onChange={handleVolumeChange}
                className="w-20 md:w-28 h-1.5 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary" />
            </div>

            {/* Play/Pause */}
            <button onClick={togglePlay}
              className="flex items-center justify-center gap-2 bg-primary text-on-primary font-label-md px-8 py-3.5 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-lg text-base">
              <span className="material-symbols-outlined text-2xl">{isPlaying ? 'pause' : 'play_arrow'}</span>
              <span>{isPlaying ? 'Pause' : 'Play Audio'}</span>
            </button>

            {/* Download */}
            {hasAudio ? (
              <a href={outputData.audioUrl} download="prescription_audio.mp3" target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 p-2.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded-2xl transition-colors text-xs font-semibold" title="Download Audio">
                <span className="material-symbols-outlined text-xl">download</span>
                <span className="hidden sm:inline">Download</span>
              </a>
            ) : (
              <button onClick={togglePlay} className="flex items-center gap-1.5 p-2.5 text-primary hover:bg-primary-container rounded-2xl transition-colors text-xs font-semibold" title="Listen Aloud">
                <span className="material-symbols-outlined text-xl">volume_up</span>
                <span className="hidden sm:inline">Listen Aloud</span>
              </button>
            )}
          </div>
        </section>

        {/* ── EXPLANATION TABS ── */}
        <section className="bg-surface rounded-[32px] border border-outline-variant shadow-sm overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-outline-variant bg-surface-container-low px-4 pt-3 gap-1 overflow-x-auto print:hidden">
            {(['explanation', 'medications', 'warnings'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-label-md text-sm transition-all border-b-2 whitespace-nowrap ${activeTab === tab ? 'bg-surface text-primary border-primary font-bold shadow-sm' : 'text-on-surface-variant border-transparent hover:text-on-surface'}`}>
                <span className="material-symbols-outlined text-lg">
                  {tab === 'explanation' ? 'speaker_notes' : tab === 'medications' ? 'medication' : 'warning'}
                </span>
                {tab === 'explanation' ? 'Explanation' : tab === 'medications' ? `Medications (${outputData.medications.length})` : `Precautions (${outputData.warnings.length})`}
              </button>
            ))}
            <div className="ml-auto hidden md:flex items-center gap-2 pb-2">
              <span className="text-xs text-on-surface-variant">Size:</span>
              <button onClick={() => setFontSize('normal')} className={`px-2.5 py-1 rounded-md text-xs ${fontSize === 'normal' ? 'bg-primary text-on-primary font-bold' : 'bg-surface-container-high text-on-surface'}`}>A</button>
              <button onClick={() => setFontSize('large')} className={`px-2.5 py-1 rounded-md text-sm ${fontSize === 'large' ? 'bg-primary text-on-primary font-bold' : 'bg-surface-container-high text-on-surface'}`}>A+</button>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-5">

            {/* Tab: Explanation */}
            {activeTab === 'explanation' && (
              <div className="space-y-5">
                <h3 className="font-headline-md text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-2xl">chat</span>
                  n8n Output — Explanation & Transcript
                </h3>
                <div className={`p-6 rounded-2xl bg-surface-container-low border border-outline-variant/50 whitespace-pre-wrap leading-relaxed font-sans ${fontSize === 'large' ? 'text-lg' : 'text-body-md'} text-on-surface`}>
                  {outputData.explanation}
                </div>

                {/* Generate AI Video button */}
                <div className="pt-2">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-2xl bg-gradient-to-r from-primary-container/60 to-surface-container-high border border-primary/20">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>smart_display</span>
                      </div>
                      <div>
                        <p className="font-semibold text-on-surface text-sm">Generate AI Video</p>
                        <p className="text-xs text-on-surface-variant">Turn this explanation into an AI-generated video guide</p>
                      </div>
                    </div>
                    <button
                      onClick={handleGenerateVideo}
                      disabled={isGeneratingVideo}
                      className="flex items-center gap-2 bg-primary text-on-primary font-semibold text-sm px-6 py-2.5 rounded-full hover:opacity-90 active:scale-95 transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isGeneratingVideo ? (
                        <>
                          <span className="material-symbols-outlined text-base animate-spin">progress_activity</span>
                          Generating…
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>smart_display</span>
                          Generate AI Video
                        </>
                      )}
                    </button>
                  </div>

                  {/* Video error */}
                  {videoError && (
                    <div className="mt-3 flex items-center gap-2 p-4 rounded-xl bg-error/10 border border-error/20 text-sm text-error">
                      <span className="material-symbols-outlined text-base flex-shrink-0">error_outline</span>
                      {videoError}
                    </div>
                  )}

                  {/* Video result */}
                  {videoResult && (
                    <div className="mt-3 p-4 rounded-xl bg-secondary-container border border-secondary/20 text-sm text-on-secondary-container">
                      <div className="flex items-center gap-2 font-semibold mb-2">
                        <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        Video generated successfully!
                      </div>
                      {videoResult.url ? (
                        <a href={videoResult.url} target="_blank" rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline">
                          <span className="material-symbols-outlined text-base">play_circle</span>
                          Watch Video
                        </a>
                      ) : (
                        <p className="text-on-secondary-container/80">{videoResult.message || 'Request sent to video generation pipeline.'}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab: Medications */}
            {activeTab === 'medications' && (
              <div className="space-y-5">
                <h3 className="font-headline-md text-on-surface">Prescribed Medications</h3>
                {outputData.medications.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {outputData.medications.map((med, idx) => (
                      <div key={idx} className="p-5 rounded-2xl border border-outline-variant/60 bg-surface-container-low hover:border-primary transition-all space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-headline-md text-primary flex items-center gap-2">
                            <span className="material-symbols-outlined text-2xl">pill</span>{med.name}
                          </span>
                          {med.dosage && <span className="bg-primary-container text-on-primary-container px-3 py-1 rounded-full text-xs font-semibold">{med.dosage}</span>}
                        </div>
                        {med.frequency && <div className="text-sm text-on-surface"><span className="font-semibold">Frequency:</span> {med.frequency}</div>}
                        {med.timing && <div className="text-sm text-on-surface-variant"><span className="font-semibold">Timing:</span> {med.timing}</div>}
                        {med.instructions && <div className="p-3 rounded-xl bg-surface text-xs text-on-surface-variant border border-outline-variant/40"><strong>Instructions:</strong> {med.instructions}</div>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-surface-container-low border border-dashed border-outline-variant text-center space-y-2">
                    <span className="material-symbols-outlined text-4xl text-on-surface-variant">info</span>
                    <p className="text-sm text-on-surface-variant">No structured medication data returned by n8n. Check the Explanation tab for medication details.</p>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Warnings */}
            {activeTab === 'warnings' && (
              <div className="space-y-4">
                <h3 className="font-headline-md text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-2xl">warning</span>
                  Precautions & Safety Guidelines
                </h3>
                {outputData.warnings.length > 0 ? (
                  <div className="space-y-3">
                    {outputData.warnings.map((w, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-error/10 border border-error/20 text-on-surface flex items-start gap-3">
                        <span className="material-symbols-outlined text-error text-xl mt-0.5">error_outline</span>
                        <p className="text-body-md font-medium">{w}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant text-on-surface-variant space-y-2">
                    <p className="font-semibold text-on-surface">General Safety Reminders:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Take medications exactly as prescribed by your healthcare provider.</li>
                      <li>Contact your doctor if you experience unexpected side effects.</li>
                      <li>Store medicines in a cool, dry place away from sunlight.</li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>



        {/* WhatsApp Delivery */}
        <section className="bg-surface rounded-[32px] p-6 md:p-8 border border-outline-variant shadow-md space-y-4 print:hidden">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
            </div>
            <div>
              <h3 className="font-headline-md text-on-surface flex items-center gap-2">
                WhatsApp Delivery
                {!isPro && <span className="bg-amber-500/10 text-amber-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">PRO</span>}
              </h3>
              <p className="text-xs text-on-surface-variant">Get this explanation and audio directly on your phone via WhatsApp</p>
            </div>
          </div>

          {isPro ? (
            <form onSubmit={handleWhatsAppSend} className="flex flex-col sm:flex-row gap-3 items-stretch mt-4">
              <input
                type="tel"
                placeholder="Enter WhatsApp number (e.g. +919876543210)"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm"
              />
              <button
                type="submit"
                disabled={sendingWhatsApp}
                className="bg-emerald-600 text-white font-label-md px-6 py-3 rounded-xl hover:bg-emerald-700 disabled:bg-emerald-600/50 transition-all text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {sendingWhatsApp ? (
                  'Sending...'
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">send</span>
                    <span>Send Explanation</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3">
              <p className="text-sm text-on-surface-variant">
                🔒 WhatsApp delivery is a <strong>Pro feature</strong>. Upgrade to Pro to receive explanations and audio summaries directly on WhatsApp.
              </p>
              <button
                onClick={() => navigate('/subscription')}
                className="bg-amber-500 text-amber-950 font-bold px-5 py-2.5 rounded-xl hover:bg-amber-600 transition-all text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">workspace_premium</span>
                Upgrade to Pro
              </button>
            </div>
          )}
          {whatsappStatus && (
            <p className={`text-xs font-semibold ${whatsappStatus.type === 'success' ? 'text-emerald-600' : 'text-error'}`}>
              {whatsappStatus.message}
            </p>
          )}
        </section>

        {/* Footer Actions */}
        <section className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-surface-container-high rounded-3xl border border-outline-variant print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary text-on-secondary rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">check_circle</span>
            </div>
            <div>
              <p className="font-headline-md text-sm text-on-surface">n8n output loaded successfully</p>
              <p className="text-xs text-on-surface-variant">Access your reports anytime from the dashboard</p>
            </div>
          </div>
          <Link to="/dashboard" className="bg-primary text-on-primary font-label-md px-6 py-3 rounded-full hover:opacity-90 transition-all text-sm shadow-md">
            Go to Dashboard
          </Link>
        </section>
      </main>
    </div>
  );
}
