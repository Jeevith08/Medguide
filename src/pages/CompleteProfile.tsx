import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout, saveProfile } from '../lib/api';
import { clearAuthState, getAuthState, setAuthState } from '../utils/auth';
import { getProfileData, setProfileData, type PatientProfile } from '../utils/profile';

export default function CompleteProfile() {
  const navigate = useNavigate();
  const [profileData, setProfileDataState] = useState<PatientProfile>(getProfileData());
  const [newCondition, setNewCondition] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const authState = getAuthState();
    if (!authState.authenticated) {
      navigate('/login', { replace: true });
      return;
    }

    if (authState.profileComplete) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleAddCondition = (e: React.MouseEvent) => {
    e.preventDefault();
    const trimmed = newCondition.trim();
    if (trimmed && !profileData.conditions.includes(trimmed)) {
      setProfileDataState({ ...profileData, conditions: [...profileData.conditions, trimmed] });
      setNewCondition('');
    }
  };

  const handleRemoveCondition = (indexToRemove: number) => {
    setProfileDataState({
      ...profileData,
      conditions: profileData.conditions.filter((_, index) => index !== indexToRemove),
    });
  };

  const completeOnboarding = async () => {
    setProfileData(profileData);
    setAuthState({ authenticated: true, profileComplete: true });
    navigate('/dashboard');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const savedProfile = await saveProfile(profileData);
      setProfileData(savedProfile.profile);
      setAuthState({ authenticated: true, profileComplete: true });
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      setAuthState({ authenticated: true, profileComplete: true });
      navigate('/dashboard');
    } finally {
      setIsSaving(false);
    }
  };

  const updateProfileField = <K extends keyof PatientProfile>(field: K, value: PatientProfile[K]) => {
    setProfileDataState({ ...profileData, [field]: value });
  };

  const handleSkipForNow = () => {
    completeOnboarding();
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

  const languages = ['English', 'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Malayalam', 'Arabic', 'French', 'Spanish', 'German'];

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen pb-32">
      <header className="w-full top-0 sticky bg-surface shadow-[0px_4px_12px_rgba(0,0,0,0.05)] z-50">
        <div className="flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4 w-full max-w-container-max mx-auto">
          <Link to="/" className="font-headline-md text-headline-md text-primary tracking-tight hover:opacity-80 transition-opacity">
            MediGuide AI
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-on-surface-variant font-label-md text-caption hidden md:block">Need help?</span>
            <button className="material-symbols-outlined text-primary hover:opacity-80 transition-opacity p-2 rounded-full hover:bg-surface-container-low">
              help_outline
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-8">
        <div className="mb-10 max-w-2xl mx-auto text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-2">
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Complete Your Profile
            </h2>
            <span className="font-label-md text-primary text-body-md bg-primary/10 px-3 py-1 rounded-full">
              Step 3 of 3
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden">
            <div className="bg-secondary h-full w-2/3 rounded-full transition-all duration-700 ease-out"></div>
          </div>
          <p className="mt-4 text-on-surface-variant font-body-md">
            Personalizing your health journey helps our AI provide more accurate guidance.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-12 gap-gutter max-w-5xl mx-auto">
          <section className="md:col-span-7 space-y-gutter">
            <div className="glass-card rounded-xl p-8 shadow-[0px_4px_12px_rgba(0,0,0,0.05)] border border-outline-variant/30 hover:translate-y-[-4px] hover:shadow-[0px_8px_20px_rgba(0,122,255,0.12)] transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-primary text-[32px]">person_outline</span>
                <h3 className="font-headline-md text-headline-md">Personal Details</h3>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block font-label-md text-on-surface mb-2" htmlFor="full_name">
                    Full Name
                  </label>
                  <input required className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-surface-bright" id="full_name" placeholder="Enter your full name" type="text" value={profileData.fullName} onChange={(event) => updateProfileField('fullName', event.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-label-md text-on-surface mb-2" htmlFor="age">
                      Age
                    </label>
                    <input required className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-surface-bright" id="age" placeholder="e.g. 28" type="number" value={profileData.age} onChange={(event) => updateProfileField('age', event.target.value)} />
                  </div>
                  <div>
                    <label className="block font-label-md text-on-surface mb-2" htmlFor="gender">
                      Gender
                    </label>
                    <select required className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-surface-bright appearance-none" id="gender" value={profileData.gender} onChange={(event) => updateProfileField('gender', event.target.value)}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-label-md text-on-surface mb-3">Preferred Language</label>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((lang) => (
                      <button key={lang} type="button" onClick={() => updateProfileField('preferredLanguage', lang)} className={`px-4 py-2 rounded-full border font-label-md text-caption transition-all ${profileData.preferredLanguage === lang ? 'border-primary bg-primary-container text-on-primary-container' : 'border-outline-variant bg-surface hover:border-primary'}`}>
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-xl p-8 shadow-[0px_4px_12px_rgba(0,0,0,0.05)] border border-outline-variant/30 hover:translate-y-[-4px] hover:shadow-[0px_8px_20px_rgba(0,122,255,0.12)] transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-secondary text-[32px]">health_and_safety</span>
                <h3 className="font-headline-md text-headline-md">Medical History</h3>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block font-label-md text-on-surface mb-2">Existing Medical Conditions</label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {profileData.conditions.map((cond, index) => (
                      <span key={index} className="inline-flex items-center gap-1 bg-surface-container-high px-3 py-1.5 rounded-full text-secondary font-label-md text-caption">
                        {cond}
                        <button type="button" onClick={() => handleRemoveCondition(index)} className="material-symbols-outlined text-sm hover:text-error">
                          close
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="relative">
                    <input className="w-full h-12 pl-4 pr-12 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-surface-bright" placeholder="Add condition (e.g. Asthma, Thyroid)" type="text" value={newCondition} onChange={(e) => setNewCondition(e.target.value)} onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCondition(e as any);
                      }
                    }} />
                    <button type="button" onClick={handleAddCondition} className="absolute right-3 top-1/2 -translate-y-1/2 text-primary font-bold hover:opacity-85">
                      Add
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block font-label-md text-on-surface mb-2" htmlFor="allergies">
                    Known Allergies
                  </label>
                  <textarea className="w-full p-4 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-surface-bright resize-none" id="allergies" placeholder="List any drug or food allergies (e.g. Penicillin, Peanuts)" rows={3} value={profileData.allergies} onChange={(event) => updateProfileField('allergies', event.target.value)}></textarea>
                </div>
              </div>
            </div>
          </section>

          <aside className="md:col-span-5 space-y-gutter">
            <div className="glass-card rounded-xl p-8 shadow-[0px_4px_12px_rgba(0,0,0,0.05)] border border-outline-variant/30 hover:translate-y-[-4px] hover:shadow-[0px_8px_20px_rgba(0,122,255,0.12)] transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-error text-[32px]">emergency_share</span>
                <h3 className="font-headline-md text-headline-md">Emergency Contact</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block font-label-md text-on-surface mb-2">Contact Person Name</label>
                  <input className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-surface-bright" placeholder="Name" type="text" value={profileData.emergencyContactName} onChange={(event) => updateProfileField('emergencyContactName', event.target.value)} />
                </div>
                <div>
                  <label className="block font-label-md text-on-surface mb-2">Phone Number</label>
                  <input className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-surface-bright" placeholder="+91 XXXXX XXXXX" type="tel" value={profileData.emergencyContactPhone} onChange={(event) => updateProfileField('emergencyContactPhone', event.target.value)} />
                </div>
              </div>
            </div>

            <div className="glass-card rounded-xl p-8 shadow-[0px_4px_12px_rgba(0,0,0,0.05)] border border-outline-variant/30 hover:translate-y-[-4px] hover:shadow-[0px_8px_20px_rgba(0,122,255,0.12)] transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-tertiary text-[32px]">notifications_active</span>
                <h3 className="font-headline-md text-headline-md">Health Reminders</h3>
              </div>
              <p className="text-caption font-label-md text-on-surface-variant mb-6">
                Stay on top of your health with automated AI nudges.
              </p>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-on-surface">Medication Alerts</p>
                    <p className="text-caption text-on-surface-variant">Reminders for daily pills</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input checked={profileData.medicationAlerts} onChange={(event) => updateProfileField('medicationAlerts', event.target.checked)} className="sr-only peer" type="checkbox" />
                    <div className="w-11 h-6 bg-outline-variant rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-on-surface">Daily Health Tips</p>
                    <p className="text-caption text-on-surface-variant">AI-curated wellness advice</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input checked={profileData.dailyHealthTips} onChange={(event) => updateProfileField('dailyHealthTips', event.target.checked)} className="sr-only peer" type="checkbox" />
                    <div className="w-11 h-6 bg-outline-variant rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-on-surface">Daily AI Report</p>
                    <p className="text-caption text-on-surface-variant">Analysis of your daily health stats</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input checked={profileData.dailyAIReport} onChange={(event) => updateProfileField('dailyAIReport', event.target.checked)} className="sr-only peer" type="checkbox" />
                    <div className="w-11 h-6 bg-outline-variant rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                  </label>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl h-48 bg-primary-fixed flex items-center justify-center group shadow-sm border border-outline-variant/20">
              <div className="relative z-10 text-center px-6">
                <span className="material-symbols-outlined text-primary-container text-[48px] mb-2 animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>
                  security
                </span>
                <p className="font-label-md text-on-primary-fixed text-caption">
                  Your data is encrypted and HIPAA compliant.
                </p>
              </div>
            </div>
          </aside>

          <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-md border-t border-outline-variant z-40 py-6">
            <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-caption font-label-md text-on-surface-variant md:max-w-md text-center md:text-left">
                By clicking "Save Profile", you agree to our Health Data Privacy Policy and AI Terms of Service.
              </p>
              <div className="flex items-center gap-4 w-full md:w-auto">
                <button type="button" onClick={handleSignOut} className="flex-1 md:flex-none px-8 py-3.5 rounded-full border border-error text-error font-label-md hover:bg-error/10 transition-all">
                  Sign Out
                </button>
                <button type="button" onClick={handleSkipForNow} className="flex-1 md:flex-none px-8 py-3.5 rounded-full border border-outline font-label-md text-on-surface hover:bg-surface-container-low transition-all">
                  Skip for now
                </button>
                <button type="submit" disabled={isSaving} className="flex-1 md:flex-none px-12 py-3.5 rounded-full bg-primary text-white font-label-md text-headline-md active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-70">
                  {isSaving ? (
                    <>
                      <span className="material-symbols-outlined animate-spin">sync</span>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <span>Save Profile</span>
                      <span className="material-symbols-outlined">arrow_forward</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
