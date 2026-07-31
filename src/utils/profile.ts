export type PatientProfile = {
  fullName: string;
  age: string;
  gender: string;
  preferredLanguage: string;
  conditions: string[];
  allergies: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicationAlerts: boolean;
  dailyHealthTips: boolean;
  dailyAIReport: boolean;
};

const PROFILE_STORAGE_KEY = 'mediguide-profile-data';

const defaultProfile: PatientProfile = {
  fullName: 'Aisha Rahman',
  age: '28',
  gender: 'Female',
  preferredLanguage: 'English',
  conditions: ['Type 2 Diabetes', 'Hypertension'],
  allergies: 'Penicillin, peanuts',
  emergencyContactName: 'Arun Perera',
  emergencyContactPhone: '+94 71 234 5678',
  medicationAlerts: true,
  dailyHealthTips: true,
  dailyAIReport: true,
};

export function getProfileData(): PatientProfile {
  if (typeof window === 'undefined') {
    return defaultProfile;
  }

  try {
    const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!savedProfile) {
      return defaultProfile;
    }

    const parsed = JSON.parse(savedProfile) as Partial<PatientProfile>;
    return {
      ...defaultProfile,
      ...parsed,
      conditions: Array.isArray(parsed.conditions) ? parsed.conditions : defaultProfile.conditions,
    };
  } catch {
    return defaultProfile;
  }
}

export function setProfileData(profile: PatientProfile) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
}

export function clearProfileData() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(PROFILE_STORAGE_KEY);
}
