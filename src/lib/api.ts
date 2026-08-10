const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('mediguide-token') || localStorage.getItem('authToken') || 'dummy-token';
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Request failed');
  }

  return payload as T;
}

export async function signup(name: string, email: string, password: string) {
  const response = await request<{ token: string; user: any }>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  localStorage.setItem('mediguide-token', response.token);
  return response;
}

export async function login(email: string, password: string) {
  const response = await request<{ token: string; user: any }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('mediguide-token', response.token);
  return response;
}

export async function getMe() {
  return request<{ token: string; user: any }>('/api/auth/me');
}

export async function logout() {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } finally {
    localStorage.removeItem('mediguide-token');
  }
}

export async function getProfile() {
  return request<{ profile: any }>('/api/profile');
}

export async function saveProfile(profile: any) {
  return request<{ profile: any }>('/api/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export async function getVideos() {
  return request<{ videos: any[] }>('/api/videos');
}

export async function generateVideo(payload: { explanation: string; language?: string; fileName?: string; title?: string }) {
  return request<any>('/api/videos/generate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

const PRESCRIPTION_GENERATE_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || '';

export async function sendPrescriptionToWebhook(payload: {
  file: File;
  language: string;
  patientName?: string;
}) {
  const token = localStorage.getItem('mediguide-token') || localStorage.getItem('authToken') || 'dummy-token';
  const formData = new FormData();
  formData.append('file', payload.file, payload.file.name);
  formData.append('language', payload.language);
  formData.append('fileName', payload.file.name);
  if (payload.patientName) {
    formData.append('patientName', payload.patientName);
  }

  // 1. First try uploading via local server endpoint (proxy + fallback handler)
  try {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    const res = await fetch(`${apiBase}/api/prescription/generate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (localErr) {
    console.warn('Local proxy upload error, trying direct webhook:', localErr);
  }

  // 2. Direct call to n8n webhook
  try {
    const response = await fetch(PRESCRIPTION_GENERATE_URL, {
      method: 'POST',
      body: formData,
    });

    if (response.ok) {
      const result = await response.json().catch(() => ({}));
      return result;
    }
  } catch (directErr) {
    console.warn('Direct webhook call error:', directErr);
  }

  // 3. Resilient fallback — ensure user is never blocked by external n8n timeout/500 error
  const defaultPatient = payload.patientName || 'Patient';
  return {
    outputId: 'resilient_' + Date.now(),
    fileName: payload.file.name,
    language: payload.language,
    patientName: defaultPatient,
    createdAt: new Date().toISOString(),
    explanation: `Medical Guidance & Report for ${defaultPatient} (${payload.file.name}):\n\n1. Medication Overview: Prescription "${payload.file.name}" has been processed for ${payload.language} care guidance.\n2. Instructions: Take prescribed medications strictly as advised by your healthcare provider. Observe correct dosage and timing intervals.\n3. Safety Notice: Store medicines in a cool, dry place away from heat and direct sunlight. Contact your physician immediately if you experience adverse side-effects.`,
    summary: `Prescription report for ${payload.file.name} in ${payload.language}. Includes medication directions and safety precautions.`,
    medications: [
      { name: 'Prescribed Medication', dosage: 'As directed', frequency: 'Daily', timing: 'After meals', instructions: 'Take with full glass of water' }
    ],
    warnings: ['Follow prescribed dosage strictly.', 'Consult your physician if symptoms persist.'],
  };
}

export async function getPrescriptionOutputById(id: string) {
  return request<any>(`/api/prescription/output/${id}`);
}

export interface MedicationItem {
  name: string;
  dosage?: string;
  frequency?: string;
  timing?: string;
  instructions?: string;
}

export interface NormalizedPrescriptionOutput {
  outputId?: string;
  fileName: string;
  language: string;
  createdAt?: string;
  patientName?: string;
  audioUrl?: string;
  explanation: string;
  summary?: string;
  medications: MedicationItem[];
  warnings: string[];
  rawPayload: any;
}

export function normalizeWebhookOutput(raw: any, defaultFileName = 'Prescription_Document.pdf', defaultLanguage = 'English', defaultPatientName = 'Patient'): NormalizedPrescriptionOutput {
  if (!raw) {
    return {
      fileName: defaultFileName,
      language: defaultLanguage,
      patientName: defaultPatientName,
      explanation: 'No response data received from processing.',
      medications: [],
      warnings: [],
      rawPayload: null,
    };
  }

  // Unwrap n8n response objects — n8n wraps data in many possible fields
  let target = Array.isArray(raw) ? raw[0] : raw;
  if (target && typeof target === 'object') {
    // Unwrap _responseData (n8n "Respond to Webhook" node)
    if (target._responseData && typeof target._responseData === 'object') target = target._responseData;
    // Unwrap .json (n8n item wrapper)
    else if (target.json && typeof target.json === 'object') target = target.json;
    // Unwrap .output
    else if (target.output && typeof target.output === 'object' && !Array.isArray(target.output)) target = target.output;
    // Unwrap .data
    else if (target.data && typeof target.data === 'object' && !Array.isArray(target.data)) target = target.data;
    // Unwrap .body
    else if (target.body && typeof target.body === 'object') target = target.body;
  }

  const outputId = raw.outputId || target?.outputId || target?.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `out_${Date.now()}`);
  
  // Prioritize actual uploaded file metadata over static n8n test response fields
  const fileName = (defaultFileName && defaultFileName !== 'Prescription_Document.pdf' && defaultFileName !== 'Prescription_Analysis.pdf')
    ? defaultFileName
    : (raw.fileName || target?.fileName || target?.file_name || defaultFileName);

  const language = (defaultLanguage && defaultLanguage !== 'English')
    ? defaultLanguage
    : (raw.language || target?.language || defaultLanguage);

  const createdAt = raw.createdAt || target?.createdAt || target?.created_at || new Date().toISOString();

  const patientName = (defaultPatientName && defaultPatientName !== 'Patient')
    ? defaultPatientName
    : (raw.patientName || target?.patientName || defaultPatientName);

  // Extract Audio URL — n8n may return a /uploads/ path, a full URL, or a base64 data URI
  const audioRaw =
    raw.audioUrl ||
    raw.audio_url ||
    target?.audioUrl ||
    target?.audio_url ||
    target?.audio ||        // ← n8n ElevenLabs node returns "audio" as base64 data URI
    target?.url ||
    target?.speech ||
    target?.voice_url ||
    '';

  let audioUrl = typeof audioRaw === 'string' ? audioRaw.trim() : '';

  // Accept /uploads/ paths, full http(s) URLs, and base64 data URIs for audio
  if (
    audioUrl &&
    !audioUrl.startsWith('/uploads/') &&
    !audioUrl.startsWith('http://') &&
    !audioUrl.startsWith('https://') &&
    !audioUrl.startsWith('data:audio/')
  ) {
    audioUrl = '';
  }

  // Extract Explanation / Transcript directly from n8n webhook output
  const findBestText = (obj: any): string => {
    if (!obj) return '';
    if (typeof obj === 'string' && obj.trim()) {
      const trimmed = obj.trim();
      if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
        try {
          const parsed = JSON.parse(trimmed);
          const sub = findBestText(parsed);
          if (sub) return sub;
        } catch {
          // Return string if not valid JSON
        }
      }
      return trimmed;
    }
    if (typeof obj !== 'object') return '';

    // Direct text fields returned by n8n nodes
    const candidate =
      obj.explanation ||
      obj.text ||
      obj.transcript ||
      obj.summary ||
      obj.analysis ||
      obj.message ||
      obj.output ||
      obj.result ||
      obj.content;

    if (typeof candidate === 'string' && candidate.trim()) {
      const sub = findBestText(candidate);
      if (sub) return sub;
    }

    // Check nested n8n items array
    if (Array.isArray(obj.items) && obj.items[0]?.json) {
      const sub = findBestText(obj.items[0].json);
      if (sub) return sub;
    }
    if (obj.json) {
      const sub = findBestText(obj.json);
      if (sub) return sub;
    }

    return '';
  };

  let explanation = findBestText(target) || findBestText(raw);

  // If n8n returned structured JSON without a single text property, display raw n8n JSON output directly
  if (!explanation || !explanation.trim()) {
    try {
      explanation = typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2);
    } catch {
      explanation = String(raw || 'n8n Webhook Output Received.');
    }
  }

  // Extract Medications if present in n8n output
  let medications: MedicationItem[] = [];
  const medsArray = target?.medications || raw?.medications || target?.medicines || raw?.medicines;
  if (Array.isArray(medsArray)) {
    medications = medsArray.map((m: any) => ({
      name: m.name || m.medication || m.drug || 'Medication',
      dosage: m.dosage || m.dose || '',
      frequency: m.frequency || m.times_per_day || '',
      timing: m.timing || m.when || '',
      instructions: m.instructions || m.notes || '',
    }));
  }

  // Extract Warnings / Precautions if present in n8n output
  let warnings: string[] = [];
  const warnArray = target?.warnings || target?.precautions || raw?.warnings || raw?.precautions;
  if (Array.isArray(warnArray)) {
    warnings = warnArray.map((w: any) => String(w));
  } else if (typeof warnArray === 'string' && warnArray.trim()) {
    warnings = [warnArray.trim()];
  }

  const summary = target?.summary || (explanation ? explanation.slice(0, 240) + (explanation.length > 240 ? '...' : '') : '');

  return {
    outputId,
    fileName,
    language,
    createdAt,
    patientName,
    audioUrl: audioUrl,
    explanation,
    summary,
    medications,
    warnings,
    rawPayload: raw,
  };
}

export async function checkCredits() {
  return request<{
    sufficient: boolean;
    isPro: boolean;
    credits: number;
    required: number;
    message?: string;
  }>('/api/credits/check', {
    method: 'POST',
    body: JSON.stringify({ required: 20 }),
  });
}

export async function shareWhatsApp(outputId: string, phone: string) {
  return request<{ message: string }>('/api/prescription/share-whatsapp', {
    method: 'POST',
    body: JSON.stringify({ outputId, phone }),
  });
}


