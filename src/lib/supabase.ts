import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://gketgqjwcyldihukcfiz.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ==========================================
// SUPABASE DATABASE TYPES
// ==========================================

export interface SupabaseProfile {
  id: string; // UUID from auth.users
  updated_at?: string;
  full_name: string | null;
  phone_number: string | null;
  is_staff: boolean;
  language: string;
  voice_style: string;
  notifications_enabled: boolean;
  avatar_url: string | null;
  gender: string | null;
  recovery_percent: number;
}

export interface SupabaseDocument {
  id?: string;
  user_id: string;
  uploaded_by?: string | null;
  file_name: string;
  file_path: string;
  file_size?: number | null;
  mime_type?: string | null;
  ocr_text?: string | null;
  status: 'pending' | 'extracted' | 'failed';
  created_at?: string;
}

export interface SupabaseExplanation {
  id?: string;
  user_id: string;
  document_id?: string | null;
  title: string;
  transcript: string;
  audio_path?: string | null;
  duration?: string;
  category?: string;
  category_color?: string;
  language?: string;
  age_profile?: string;
  created_at?: string;
}

export interface SupabaseMedication {
  id?: string;
  user_id: string;
  explanation_id?: string | null;
  name: string;
  dosage: string;
  frequency: string;
  instructions?: string | null;
  prescribed_by?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  created_at?: string;
}

export interface SupabaseAppointment {
  id?: string;
  user_id: string;
  doctor_name: string;
  specialty: string;
  appointment_date: string;
  appointment_time: string;
  location?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  created_at?: string;
}

export interface SupabaseChatMessage {
  id?: string;
  user_id: string;
  message_text: string;
  is_user: boolean;
  created_at?: string;
}

// ==========================================
// AUTHENTICATION HELPERS
// ==========================================

export async function signUpWithSupabase(email: string, password: string, fullName?: string, referralCode?: string, termsAcceptedAt?: string, phone?: string, _isStaff = false) {
  try {
    // 1. Live Supabase Auth Registration
    try {
      const { data: supaAuth } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName || 'New Patient' }
        }
      });
      if (supaAuth?.user) {
        await supabase.from('profiles').upsert({
          id: supaAuth.user.id,
          full_name: fullName || 'New Patient',
          phone_number: phone || null,
          credits: 110,
          is_pro: false,
          terms_accepted_at: termsAcceptedAt || new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    } catch (supaErr) {
      console.warn('Supabase direct auth sync warning:', supaErr);
    }

    // 2. Server API Auth Registration & Session Sync
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    const response = await fetch(`${apiBase}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name: fullName || 'New Patient', referralCode, termsAcceptedAt }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Sign up failed');
    }

    const data = await response.json();
    if (data.token) {
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('mediguide-token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('mediguide-user', JSON.stringify(data.user));
      localStorage.setItem('mediguide-credits', String(data.user?.credits || 110));
    }
    return { user: data.user, error: null };
  } catch (error: unknown) {
    throw error instanceof Error ? error : new Error('Unknown error');
  }
}

export async function signInWithSupabase(email: string, password: string) {
  try {
    // 1. Try Supabase Auth Sign In
    try {
      await supabase.auth.signInWithPassword({ email, password });
    } catch { /* fallback to server auth */ }

    // 2. Server API Sign In
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    const response = await fetch(`${apiBase}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Sign in failed');
    }

    const data = await response.json();
    if (data.token) {
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('mediguide-token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('mediguide-user', JSON.stringify(data.user));
      localStorage.setItem('mediguide-credits', String(data.user?.credits || 110));
    }
    return { user: data.user, error: null };
  } catch (error: unknown) {
    throw error instanceof Error ? error : new Error('Unknown error');
  }
}

export async function signInWithGoogleSupabase() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined,
    },
  });
  if (error) throw error;
  return data;
}

export async function signOutSupabase() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentSupabaseUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) return null;
  return user;
}

// ==========================================
// PROFILE HELPERS
// ==========================================

export async function fetchSupabaseProfile(userId: string): Promise<SupabaseProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching profile:', error);
  }
  return data;
}

export async function updateSupabaseProfile(userId: string, updates: Partial<SupabaseProfile>): Promise<SupabaseProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==========================================
// DOCUMENTS & STORAGE HELPERS
// Bucket: 'reports'
// ==========================================

export async function uploadReportFile(userId: string, file: File) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from('reports')
    .upload(filePath, file, { upsert: true });

  if (error) throw error;

  // Insert metadata into documents table
  const { data: doc, error: docError } = await supabase
    .from('documents')
    .insert({
      user_id: userId,
      uploaded_by: userId,
      file_name: file.name,
      file_path: data.path,
      file_size: file.size,
      mime_type: file.type,
      status: 'pending',
    })
    .select()
    .single();

  if (docError) throw docError;
  return doc as SupabaseDocument;
}

export async function fetchUserDocuments(userId: string): Promise<SupabaseDocument[]> {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

// ==========================================
// EXPLANATIONS HELPERS
// Bucket: 'audio_explanations'
// ==========================================

export async function uploadAudioExplanationFile(file: File | Blob, fileName: string) {
  const { data, error } = await supabase.storage
    .from('audio_explanations')
    .upload(`${Date.now()}_${fileName}`, file, { upsert: true });

  if (error) throw error;
  const { data: publicUrlData } = supabase.storage
    .from('audio_explanations')
    .getPublicUrl(data.path);

  return { path: data.path, publicUrl: publicUrlData.publicUrl };
}

export async function createSupabaseExplanation(explanation: SupabaseExplanation): Promise<SupabaseExplanation> {
  const { data, error } = await supabase
    .from('explanations')
    .insert(explanation)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchUserExplanations(userId: string): Promise<SupabaseExplanation[]> {
  const { data, error } = await supabase
    .from('explanations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

// ==========================================
// MEDICATIONS HELPERS
// ==========================================

export async function fetchUserMedications(userId: string): Promise<SupabaseMedication[]> {
  const { data, error } = await supabase
    .from('medications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function addSupabaseMedication(medication: SupabaseMedication): Promise<SupabaseMedication> {
  const { data, error } = await supabase
    .from('medications')
    .insert(medication)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==========================================
// APPOINTMENTS HELPERS
// ==========================================

export async function fetchUserAppointments(userId: string): Promise<SupabaseAppointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('user_id', userId)
    .order('appointment_date', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function addSupabaseAppointment(appointment: SupabaseAppointment): Promise<SupabaseAppointment> {
  const { data, error } = await supabase
    .from('appointments')
    .insert(appointment)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==========================================
// CHAT MESSAGES HELPERS
// ==========================================

export async function fetchUserChatHistory(userId: string): Promise<SupabaseChatMessage[]> {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function sendSupabaseChatMessage(userId: string, text: string, isUser: boolean): Promise<SupabaseChatMessage> {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      user_id: userId,
      message_text: text,
      is_user: isUser,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
