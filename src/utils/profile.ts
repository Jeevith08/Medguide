export type PatientProfile = {
  fullName: string;
  phoneNumber: string;
  gender: string;
  dateOfBirth: string;
  bloodType: string;
  conditions: string[];
  allergies: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  preferredLanguage: string;
  voiceStyle: string;
  explanationLevel: string;
  notificationsEnabled: boolean;
  age?: string;
  medicationAlerts?: boolean;
  dailyHealthTips?: boolean;
  dailyAIReport?: boolean;
};

const PROFILE_STORAGE_KEY = 'mediguide-profile-data';

const defaultProfile: PatientProfile = {
  fullName: '',
  phoneNumber: '',
  gender: '',
  dateOfBirth: '',
  bloodType: '',
  conditions: [],
  allergies: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  preferredLanguage: 'English',
  voiceStyle: 'Male · Calm',
  explanationLevel: 'Standard',
  notificationsEnabled: true,
  age: '',
  medicationAlerts: true,
  dailyHealthTips: true,
  dailyAIReport: true,
};

function formatDisplayName(raw: string): string {
  if (!raw) return '';
  if (raw.includes('@')) {
    raw = raw.split('@')[0];
  }
  const clean = raw.replace(/[0-9]+$/g, '').trim() || raw;
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function getProfileData(): PatientProfile {
  if (typeof window === 'undefined') {
    return defaultProfile;
  }

  let loggedInName = '';
  try {
    const rawUser = window.localStorage.getItem('mediguide-user') || window.localStorage.getItem('user');
    if (rawUser) {
      const u = JSON.parse(rawUser);
      loggedInName = u.profile?.fullName || u.profile?.full_name || u.full_name || u.name || '';
    }
  } catch { /* ignore */ }

  try {
    const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!savedProfile) {
      return {
        ...defaultProfile,
        fullName: loggedInName ? formatDisplayName(loggedInName) : 'Patient',
      };
    }

    const parsed = JSON.parse(savedProfile) as Partial<PatientProfile>;
    const finalName = (parsed.fullName && parsed.fullName.trim()) 
      ? parsed.fullName.trim() 
      : (loggedInName ? formatDisplayName(loggedInName) : 'Patient');

    return {
      ...defaultProfile,
      ...parsed,
      fullName: finalName,
      conditions: Array.isArray(parsed.conditions) ? parsed.conditions : [],
    };
  } catch {
    return {
      ...defaultProfile,
      fullName: loggedInName ? formatDisplayName(loggedInName) : 'Patient',
    };
  }
}

export function setProfileData(profile: PatientProfile) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));

  try {
    const rawUser = window.localStorage.getItem('mediguide-user') || window.localStorage.getItem('user');
    if (rawUser) {
      const u = JSON.parse(rawUser);
      u.name = profile.fullName;
      u.full_name = profile.fullName;
      if (u.profile) {
        u.profile.fullName = profile.fullName;
        u.profile.full_name = profile.fullName;
      }
      window.localStorage.setItem('mediguide-user', JSON.stringify(u));
      window.localStorage.setItem('user', JSON.stringify(u));
    }
  } catch { /* ignore */ }
}

export function clearProfileData() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(PROFILE_STORAGE_KEY);
}
