import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { saveProfile } from '../lib/api';
import { setAuthState } from '../utils/auth';
import { getProfileData, setProfileData, type PatientProfile } from '../utils/profile';
import CreditDisplay from '../components/CreditDisplay';

function getStoredUser(): { name: string; email: string } {
  try {
    const raw = window.localStorage.getItem('mediguide-user');
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { name: '', email: '' };
}

export default function EditProfilePage() {
  const navigate = useNavigate();
  const storedUser = getStoredUser();
  const [profileData, setProfileDataState] = useState<PatientProfile>(() => {
    const saved = getProfileData();
    return {
      ...saved,
      fullName: saved.fullName || storedUser.name,
    };
  });
  const [newCondition, setNewCondition] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleAddCondition = (e: React.MouseEvent | React.KeyboardEvent) => {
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
      conditions: profileData.conditions.filter((_, i) => i !== indexToRemove),
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg('');
    try {
      const savedProfile = await saveProfile(profileData);
      setProfileData(savedProfile.profile || profileData);
      setAuthState({ authenticated: true, profileComplete: true });
      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch {
      setProfileData(profileData);
      setAuthState({ authenticated: true, profileComplete: true });
      setSuccessMsg('Profile saved!');
      setTimeout(() => navigate('/dashboard'), 1000);
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all';
  const readonlyClass =
    'w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container text-on-surface-variant outline-none cursor-not-allowed';
  const labelClass = 'block text-sm font-semibold text-on-surface mb-2';

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-sans text-[#0d1c2e]">
      {/* Header */}
      <header className="w-full sticky top-0 bg-surface border-b border-outline-variant z-40 shadow-sm">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-surface-container rounded-full text-on-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="font-headline-md text-primary text-xl font-bold">Edit Profile</h1>
          </div>
            <div className="flex items-center gap-4">
              <CreditDisplay />
              <Link to="/dashboard" className="text-sm font-semibold text-primary hover:underline">
                Back to Dashboard
              </Link>
            </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 pb-20">
        <div className="bg-surface rounded-2xl border border-outline-variant p-6 md:p-8 shadow-sm">

          {/* Avatar + name */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-outline-variant">
            <div className="w-16 h-16 rounded-full bg-primary text-on-primary text-2xl font-bold flex items-center justify-center shadow-md">
              {profileData.fullName ? profileData.fullName.charAt(0).toUpperCase() : 'P'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-on-surface">{profileData.fullName || 'Patient Profile'}</h2>
              <p className="text-sm text-on-surface-variant">{storedUser.email || 'No email on record'}</p>
            </div>
          </div>

          {successMsg && (
            <div className="mb-6 p-4 rounded-xl bg-secondary-container text-on-secondary-container text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-base">check_circle</span>
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-6">

            {/* ── Personal Information ── */}
            <div>
              <h3 className="text-base font-bold text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">person</span>
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* Full Name */}
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileData.fullName}
                    onChange={(e) => setProfileDataState({ ...profileData, fullName: e.target.value })}
                    placeholder="e.g. John Doe"
                    className={inputClass}
                  />
                </div>

                {/* Email — read-only from signup */}
                <div>
                  <label className={labelClass}>
                    Email Address
                    <span className="ml-2 text-xs font-normal text-on-surface-variant">(from sign-up)</span>
                  </label>
                  <input
                    type="email"
                    value={storedUser.email}
                    readOnly
                    className={readonlyClass}
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    value={profileData.phoneNumber}
                    onChange={(e) => setProfileDataState({ ...profileData, phoneNumber: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className={labelClass}>Gender</label>
                  <select
                    value={profileData.gender}
                    onChange={(e) => setProfileDataState({ ...profileData, gender: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className={labelClass}>Date of Birth</label>
                  <input
                    type="date"
                    value={profileData.dateOfBirth}
                    onChange={(e) => setProfileDataState({ ...profileData, dateOfBirth: e.target.value })}
                    className={inputClass}
                  />
                </div>

                {/* Blood Type */}
                <div>
                  <label className={labelClass}>Blood Type</label>
                  <select
                    value={profileData.bloodType}
                    onChange={(e) => setProfileDataState({ ...profileData, bloodType: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Select blood type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A−</option>
                    <option value="B+">B+</option>
                    <option value="B-">B−</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB−</option>
                    <option value="O+">O+</option>
                    <option value="O-">O−</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ── Medical History ── */}
            <div className="pt-4 border-t border-outline-variant">
              <h3 className="text-base font-bold text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">medical_information</span>
                Medical History
              </h3>

              {/* Known Health Conditions */}
              <div className="mb-4">
                <label className={labelClass}>Known Health Conditions</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCondition(e)}
                    placeholder="Add condition (e.g. Type 2 Diabetes)"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleAddCondition}
                    className="px-5 py-3 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Add
                  </button>
                </div>
                {profileData.conditions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {profileData.conditions.map((cond, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container text-sm font-medium"
                      >
                        {cond}
                        <button
                          type="button"
                          onClick={() => handleRemoveCondition(i)}
                          className="hover:text-error transition-colors"
                          aria-label={`Remove ${cond}`}
                        >
                          <span className="material-symbols-outlined text-base leading-none">close</span>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Allergies */}
              <div>
                <label className={labelClass}>Allergies <span className="font-normal text-on-surface-variant">(Optional)</span></label>
                <input
                  type="text"
                  value={profileData.allergies}
                  onChange={(e) => setProfileDataState({ ...profileData, allergies: e.target.value })}
                  placeholder="e.g. Penicillin, Peanuts"
                  className={inputClass}
                />
              </div>
            </div>

            {/* ── Emergency Contact ── */}
            <div className="pt-4 border-t border-outline-variant">
              <h3 className="text-base font-bold text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">emergency_share</span>
                Emergency Contact
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Contact Name</label>
                  <input
                    type="text"
                    value={profileData.emergencyContactName}
                    onChange={(e) => setProfileDataState({ ...profileData, emergencyContactName: e.target.value })}
                    placeholder="e.g. Arun Perera"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    value={profileData.emergencyContactPhone}
                    onChange={(e) => setProfileDataState({ ...profileData, emergencyContactPhone: e.target.value })}
                    placeholder="+94 71 234 5678"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* ── Actions ── */}
            <div className="pt-6 border-t border-outline-variant flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 rounded-full border border-outline-variant text-on-surface font-semibold text-sm hover:bg-surface-container transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-8 py-3 rounded-full bg-primary text-on-primary font-semibold text-sm shadow-md hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-70"
              >
                {isSaving ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                    Saving...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">save</span>
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
