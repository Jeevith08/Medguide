import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuthState } from '../utils/auth';
import { getProfileData, setProfileData } from '../utils/profile';
import { clearHistory } from '../utils/history';
import CreditDisplay from '../components/CreditDisplay';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [profile, setProfileState] = useState(getProfileData());
  const [savedMsg, setSavedMsg] = useState('');

  const handleToggle = (key: keyof typeof profile) => {
    const updated = { ...profile, [key]: !profile[key] };
    setProfileState(updated);
    setProfileData(updated);
    setSavedMsg('Settings saved!');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your local audio history?')) {
      clearHistory();
      setSavedMsg('Audio history cleared.');
      setTimeout(() => setSavedMsg(''), 2000);
    }
  };

  const handleSignOut = () => {
    clearAuthState();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .settings-root {
          min-height: 100vh;
          background: #f8f9ff;
          font-family: 'Inter', sans-serif;
          color: #0d1c2e;
        }
      `}</style>

      <div className="settings-root">
        {/* Header */}
        <header className="w-full sticky top-0 bg-surface border-b border-outline-variant z-40 shadow-sm">
          <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-surface-container rounded-full text-on-surface-variant transition-colors">
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <h1 className="font-headline-md text-primary text-xl font-bold">Settings</h1>
            </div>
            <div className="flex items-center gap-4">
              <CreditDisplay />
              <Link to="/dashboard" className="text-sm font-semibold text-primary hover:underline">
                Back to Dashboard
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-margin-mobile md:px-margin-desktop py-8 pb-24 space-y-6">
          {savedMsg && (
            <div className="p-4 rounded-xl bg-secondary-container text-on-secondary-container text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-base">check_circle</span>
              {savedMsg}
            </div>
          )}

          {/* Account & Profile */}
          <section className="bg-surface rounded-2xl border border-outline-variant p-6 shadow-sm">
            <h2 className="text-lg font-bold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">person</span>
              Account & Profile
            </h2>
            <div className="flex items-center justify-between p-4 bg-surface-container rounded-xl">
              <div>
                <p className="font-semibold text-on-surface">{profile.fullName || 'User Profile'}</p>
                <p className="text-xs text-on-surface-variant">Language: {profile.preferredLanguage} • Voice Style: {profile.voiceStyle} • Level: {profile.explanationLevel}</p>
              </div>
              <Link to="/profile" className="px-4 py-2 bg-primary text-on-primary rounded-full text-xs font-semibold hover:opacity-90 transition-opacity">
                Edit Profile
              </Link>
            </div>
          </section>

          {/* Preferences */}
          <section className="bg-surface rounded-2xl border border-outline-variant p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-on-surface mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">notifications</span>
              Preferences & Alerts
            </h2>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-semibold text-on-surface">Enable Voice Notifications</p>
                <p className="text-xs text-on-surface-variant">Receive voice reminders and synthesis reports automatically</p>
              </div>
              <input
                type="checkbox"
                checked={profile.notificationsEnabled}
                onChange={() => handleToggle('notificationsEnabled')}
                className="w-5 h-5 accent-primary cursor-pointer"
              />
            </div>
          </section>

          {/* Privacy & Storage */}
          <section className="bg-surface rounded-2xl border border-outline-variant p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-on-surface mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">storage</span>
              Privacy & History
            </h2>

            <div className="flex items-center justify-between p-4 bg-surface-container rounded-xl">
              <div>
                <p className="text-sm font-semibold text-on-surface">LRU History Cache (Max 3 Items)</p>
                <p className="text-xs text-on-surface-variant">Oldest audio files automatically purge when exceeding 3 items</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full">
                Active
              </span>
            </div>

            <button
              onClick={handleClearHistory}
              className="w-full py-3 rounded-xl border border-error/30 text-error font-semibold text-sm hover:bg-error/10 transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">delete</span>
              Clear Audio & Explanation History
            </button>
          </section>

          {/* Sign Out */}
          <section className="bg-surface rounded-2xl border border-outline-variant p-6 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-on-surface">Session Account</p>
              <p className="text-xs text-on-surface-variant">Sign out of MedGuide on this browser</p>
            </div>
            <button
              onClick={handleSignOut}
              className="px-5 py-2.5 bg-error text-on-error rounded-full text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Sign Out
            </button>
          </section>
        </main>
      </div>
    </>
  );
}
