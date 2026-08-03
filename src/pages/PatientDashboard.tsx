import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { generateVideo, getVideos, logout } from '../lib/api';
import { clearAuthState, getAuthState } from '../utils/auth';
import { getProfileData } from '../utils/profile';

export default function PatientDashboard() {
  const navigate = useNavigate();
  const profileData = getProfileData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(profileData.preferredLanguage);
  const [uploadedFileName, setUploadedFileName] = useState('No file selected');
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [, setVideoHistory] = useState<any[]>([]);

  const formatDayMonth = (date: Date) => ({
    day: date.getDate().toString(),
    month: date.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
  });

  const [reminders, setReminders] = useState(() => {
    const today = formatDayMonth(new Date());
    return [
      {
        id: 1,
        day: today.day,
        month: today.month,
        title: 'Metformin - Morning Dose',
        desc: 'Take with breakfast at 8:00 AM',
        borderClass: 'border-secondary',
        bgClass: 'bg-secondary-fixed text-on-secondary-fixed',
        opacityClass: '',
      },
      {
        id: 2,
        day: today.day,
        month: today.month,
        title: 'Weekly Blood Sugar Check',
        desc: 'Fast for 8 hours before test',
        borderClass: 'border-outline',
        bgClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
        opacityClass: 'opacity-60',
      },
    ];
  });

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

  useEffect(() => {
    void (async () => {
      try {
        const response = await getVideos();
        setVideoHistory(response.videos || []);
      } catch {
        setVideoHistory([]);
      }
    })();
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

  const handleAddReminder = () => {
    const today = formatDayMonth(currentDateTime);
    const newRem = {
      id: Date.now(),
      day: today.day,
      month: today.month,
      title: 'Blood Pressure Monitor',
      desc: 'Measure at 6:00 PM',
      borderClass: 'border-primary',
      bgClass: 'bg-primary-fixed text-on-primary-fixed',
      opacityClass: '',
    };
    setReminders([...reminders, newRem]);
  };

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
      setUploadedFileName(file.name);
      setIsUploading(true);
      window.setTimeout(() => setIsUploading(false), 900);
    }
  };

  const handleGenerateVideo = async () => {
    if (!uploadedFileName || uploadedFileName === 'No file selected') {
      return;
    }

    setIsGenerating(true);
    try {
      const response = await generateVideo({
        language: selectedLanguage,
        fileName: uploadedFileName,
        title: `${profileData.fullName || 'Patient'} Guide`,
      });
      setVideoHistory((prev) => [response.video, ...prev]);
      const today = formatDayMonth(currentDateTime);
      setReminders((prev) => [
        {
          id: Date.now(),
          day: today.day,
          month: today.month,
          title: `${selectedLanguage} Video Ready`,
          desc: 'Your prescription guide is prepared for review',
          borderClass: 'border-primary',
          bgClass: 'bg-primary-fixed text-on-primary-fixed',
          opacityClass: '',
        },
        ...prev,
      ]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

const languages = [
  'English',
  'हिन्दी',
  'தமிழ்',
  'తెలుగు',
  'ಕನ್ನಡ',
  'മലയാളം',
  'বাংলা',
  'मराठी',
  'ગુજરાતી',
  'ਪੰਜਾਬੀ',
  'اردو',
  'العربية',
  'Français',
  'Deutsch',
  'Español',
  'Português',
  '日本語',
  '한국어',
  '中文',
  'Русский',
  'Italiano',
  'Nederlands',
  'Svenska',
  'Norsk',
  'Dansk',
  'Suomi',
  'Polski',
  'Čeština',
  'Türkçe',
  'Ελληνικά',
  'עברית',
  'فارسی',
  'नेपाली',
  'සිංහල',
  'भोजपुरी',
  'ଓଡ଼ିଆ',
  'অসমীয়া',
  'ភាសាខ្មែរ',
  'Tiếng Việt',
  'ไทย',
  'Bahasa Indonesia',
  'Filipino',
  'Bahasa Melayu',
  'Kiswahili',
  'አማርኛ',
  'Yorùbá',
  'Igbo',
  'Hausa',
  'Soomaali',
  'isiZulu',
  'Afrikaans',
  'Euskara',
  'Català',
  'Hrvatski',
  'Română',
  'Slovenčina',
  'Slovenščina',
  'Српски',
  'Български',
  'Українська',
  'Magyar',
  'Lietuvių',
  'Latviešu',
  'Eesti',
  'Монгол',
  'Қазақша',
  'Oʻzbekcha',
  'Тоҷикӣ',
  'မြန်မာ',
  'ລາວ',
  'پښتو',
  'کوردی',
  'Azərbaycanca',
  'Հայերեն',
  'ქართული',
  'Cymraeg',
  'Gaeilge',
  'Gàidhlig'
];

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen pb-32 md:pb-0">
      <header className="w-full top-0 sticky bg-surface shadow-[0px_4px_12px_rgba(0,0,0,0.05)] z-40">
        <div className="flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4 w-full max-w-container-max mx-auto">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMenuOpen(true)} className="p-2 hover:opacity-80 transition-opacity active:scale-95 transition-transform" id="menu-btn">
              <span className="material-symbols-outlined text-primary text-2xl">menu</span>
            </button>
            <Link to="/" className="font-headline-md text-headline-md-mobile md:text-headline-md text-primary dark:text-inverse-primary tracking-tight hover:opacity-80 transition-opacity">
              MediGuide AI
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleSignOut} className="flex items-center gap-2 rounded-full border border-outline-variant px-3 py-2 text-sm font-semibold text-error transition-colors hover:bg-error/10">
              <span className="material-symbols-outlined text-base">logout</span>
              Sign out
            </button>
            <button className="material-symbols-outlined text-primary p-2 hover:opacity-80 transition-opacity active:scale-95 transition-transform">
              notifications
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary-container">
              <img className="w-full h-full object-cover" alt="Patient Profile avatar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAmSpbwK8aPvwnY0bwoq0f_jVVdaZYptwD9cqqepTh56A4I_eZDIC1h6mbZkR6POlnPe3BLKdnbwf7r1m9ITyqLXjLSg7rQYlvtTz8saQwSNUJtM6rj3aRK3_wkt8LNwnSRLkJVTIzDAuv3W_lIHCfBqRYCgd3jmSlJwXD3y7le1eg-D7FTKkMrE0p00M0BX6IYvOLp3zBrOs7Dc3Jcl0bcgZnlZ-dBWftVAlNbHpFKqM--H_pH-ip6" />
            </div>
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
            <span className="material-symbols-outlined">medical_information</span> AI Platform
          </Link>
          <Link to="/platform" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md">
            <span className="material-symbols-outlined">video_library</span> Video Education
          </Link>
          <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md">
            <span className="material-symbols-outlined">calendar_today</span> Appointments
          </Link>
          <div className="pt-6 border-t border-outline-variant">
            <Link to="/complete-profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-on-surface-variant font-label-md">
              <span className="material-symbols-outlined">settings</span> Settings
            </Link>
            <button onClick={handleSignOut} className="w-full text-left flex items-center gap-4 p-3 rounded-xl hover:bg-surface-container-high transition-colors text-error font-label-md">
              <span className="material-symbols-outlined">logout</span> Sign Out
            </button>
          </div>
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
            <div className="flex gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-secondary-container text-on-secondary-container rounded-full font-label-md">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                Health Profile 85% Complete
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4">
          <div className="rounded-[24px] border border-outline-variant/40 bg-gradient-to-br from-primary-container via-surface to-surface-container-high p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-caption font-label-md uppercase tracking-[0.2em] text-primary">Patient profile</p>
                <h3 className="mt-2 font-headline-md text-on-surface">{profileData.fullName}</h3>
                <p className="mt-1 text-on-surface-variant">{profileData.age} years • {profileData.gender} • {profileData.preferredLanguage}</p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-on-primary">
                {profileData.fullName.charAt(0)}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {profileData.conditions.map((condition) => (
                <span key={condition} className="rounded-full bg-surface px-3 py-1 text-sm text-on-surface-variant">
                  {condition}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-outline-variant/40 bg-surface p-6 shadow-sm">
            <p className="text-caption font-label-md uppercase tracking-[0.2em] text-secondary">Care preferences</p>
            <h3 className="mt-2 font-headline-md text-on-surface">Video guidance in your language</h3>
            <p className="mt-2 text-sm text-on-surface-variant">
              Your prescription videos will be generated in {profileData.preferredLanguage} with reminders tailored to your profile.
            </p>
            <div className="mt-4 rounded-2xl bg-secondary-container p-4 text-sm text-on-secondary-container">
              <p className="font-semibold">Emergency contact</p>
              <p className="mt-1">{profileData.emergencyContactName} • {profileData.emergencyContactPhone}</p>
            </div>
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
                  disabled={isGenerating || isUploading || uploadedFileName === 'No file selected'}
                  className="rounded-full bg-surface px-6 py-3 font-label-md text-primary transition hover:bg-primary-fixed-dim disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined animate-spin">sync</span>
                      Generating video...
                    </span>
                  ) : isUploading ? (
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined">upload_file</span>
                      Processing upload...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined">smart_display</span>
                      Generate video in {selectedLanguage}
                    </span>
                  )}
                </button>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-transparent to-transparent opacity-50"></div>
          </div>

          <div className="col-span-12 md:col-span-5 lg:col-span-4 bg-surface-container-highest rounded-[20px] p-8 shadow-sm flex flex-col border border-outline-variant hover:shadow-lg transition-shadow group">
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 bg-surface rounded-2xl">
                <span className="material-symbols-outlined text-primary text-3xl">play_circle</span>
              </div>
              <span className="text-primary font-label-md group-hover:underline cursor-pointer">View All</span>
            </div>
            <h3 className="font-headline-md mb-2">My Generated Videos</h3>
            <p className="text-on-surface-variant font-body-md mb-4">You have 3 new health insights videos waiting.</p>
            <div className="space-y-3 mt-auto">
              <div className="flex items-center gap-4 bg-surface p-3 rounded-xl border border-outline-variant/30">
                <div className="w-16 h-10 bg-surface-dim rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-surface-variant">smart_display</span>
                </div>
                <div className="flex-1">
                  <p className="text-caption font-label-md text-on-surface truncate">Diabetes Meds Guide</p>
                  <p className="text-[10px] text-on-surface-variant">2:45 • Analysis Complete</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 bg-surface-container-low rounded-[20px] p-8 shadow-sm border border-outline-variant hover:shadow-md transition-all">
            <div className="flex items-center gap-3 mb-6">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                alarm
              </span>
              <h3 className="font-headline-md">Upcoming Reminders</h3>
            </div>
            <div className="space-y-4">
              {reminders.map((rem) => (
                <div key={rem.id} className={`flex items-center gap-4 bg-white p-4 rounded-2xl border-l-4 ${rem.borderClass} shadow-sm ${rem.opacityClass}`}>
                  <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl ${rem.bgClass}`}>
                    <span className="text-caption font-bold">{rem.day}</span>
                    <span className="text-[10px] uppercase font-bold">{rem.month}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-label-md text-on-surface">{rem.title}</h4>
                    <p className="text-caption text-on-surface-variant">{rem.desc}</p>
                  </div>
                  <button className="material-symbols-outlined text-outline">more_vert</button>
                </div>
              ))}
            </div>
            <button onClick={handleAddReminder} className="w-full mt-6 py-3 border-2 border-dashed border-outline-variant rounded-xl text-on-surface-variant font-label-md hover:bg-surface-variant transition-colors">
              + Add New Reminder
            </button>
          </div>

          <div className="col-span-12 md:col-span-6 bg-surface rounded-[20px] p-8 shadow-sm border border-outline-variant relative overflow-hidden">
            <h3 className="font-headline-md mb-6">Health History</h3>
            <div className="space-y-6">
              <div className="relative pl-8 border-l-2 border-primary-fixed pb-6 last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary ring-4 ring-primary-fixed"></div>
                <div>
                  <span className="text-caption text-primary font-bold">{currentDateTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <h4 className="font-label-md text-on-surface mt-1">Prescription Uploaded</h4>
                  <p className="text-caption text-on-surface-variant">New analysis for Dr. Smith's referral.</p>
                </div>
              </div>
              <div className="relative pl-8 border-l-2 border-primary-fixed pb-6 last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-outline-variant"></div>
                <div>
                  <span className="text-caption text-on-surface-variant font-bold">{new Date(currentDateTime.getTime() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <h4 className="font-label-md text-on-surface mt-1">Lab Results Analysis</h4>
                  <p className="text-caption text-on-surface-variant">Cholesterol report reviewed by AI Assistant.</p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button className="text-primary font-label-md flex items-center gap-1 hover:gap-2 transition-all">
                View Full History <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
            <div className="absolute -right-10 -bottom-10 opacity-5">
              <span className="material-symbols-outlined text-[180px]">history</span>
            </div>
          </div>
        </div>

        <section className="mt-8">
          <div className="bg-surface-bright rounded-[20px] p-6 border border-primary-fixed-dim shadow-sm flex flex-col md:flex-row items-center gap-8">
            <div className="w-full md:w-1/3 aspect-video rounded-xl overflow-hidden shadow-inner bg-surface-dim">
              <img className="w-full h-full object-cover" alt="Health metrics chart" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCfqQzokB-haAhh4JXwFatp5eMjZA1Fadg2XPQKzUTr68YEUlJLLA2JCf7Yr-4lfPWxmav8QOPOfAenlXhaouAr8qDa6P6Agq7u549xZlyyMpSSjh7CUM1OMOu1DMJuaH2BLdaYNH8KofKXtbvpzFGxuVRXfXr_sfuYiQuFpEeP6Z9s8sz0oY6kLeLVknLLNqjF4Sn_Yx6tyMRoEhQvjbEJRA01Z535APaFiwYxjNdMnVwWeK98b_Sg" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-secondary">trending_up</span>
                <span className="text-secondary font-label-md">Wellness Progress</span>
              </div>
              <h3 className="font-headline-md text-on-surface">Consistency is Key, Liyana!</h3>
              <p className="text-on-surface-variant font-body-md mt-2">
                Your adherence to the prescribed morning routine has improved by 12% this week. Keep up the great work to reach your target energy levels.
              </p>
              <div className="mt-4 w-full bg-surface-variant h-3 rounded-full overflow-hidden">
                <div className="bg-secondary h-full" style={{ width: '72%' }}></div>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-caption text-on-surface-variant">Current Goal: 75% Adherence</span>
                <span className="text-caption text-secondary font-bold">72% Progress</span>
              </div>
            </div>
          </div>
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

      <button className="fixed bottom-24 right-6 md:bottom-10 md:right-10 bg-primary text-on-primary w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center hover:shadow-2xl transition-all active:scale-90 z-40 group">
        <span className="material-symbols-outlined text-3xl">add</span>
        <span className="absolute right-full mr-4 bg-on-background text-surface px-3 py-1 rounded-lg text-caption font-label-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
          New Analysis
        </span>
      </button>
    </div>
  );
}
