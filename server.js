import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from './db.js';
import { signToken, verifyToken } from './auth.js';

const app = express();
const port = process.env.PORT || 5001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');

const upload = multer({ dest: uploadsDir });
const db = getDb();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function createDefaultProfile(userId) {
  return {
    userId,
    fullName: '',
    age: '',
    gender: 'Female',
    preferredLanguage: 'English',
    conditions: [],
    allergies: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    medicationAlerts: true,
    dailyHealthTips: true,
    dailyAIReport: true,
    profileComplete: false,
  };
}

function getUserFromToken(token) {
  if (!token) return null;
  try {
    const payload = verifyToken(token);
    return payload;
  } catch {
    return null;
  }
}

function buildUserPayload(user, profile) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    profileComplete: Boolean(profile?.profileComplete),
    profile,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'mediguide-api' });
});

app.post('/api/auth/signup', (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (existing) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    db.prepare('INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(
      id,
      name.trim(),
      email.trim().toLowerCase(),
      hashPassword(password),
      createdAt,
    );

    const profile = createDefaultProfile(id);
    db.prepare('INSERT INTO profiles (id, user_id, full_name, age, gender, preferred_language, conditions, allergies, emergency_contact_name, emergency_contact_phone, medication_alerts, daily_health_tips, daily_ai_report, profile_complete) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      crypto.randomUUID(),
      id,
      profile.fullName,
      profile.age,
      profile.gender,
      profile.preferredLanguage,
      JSON.stringify(profile.conditions),
      profile.allergies,
      profile.emergencyContactName,
      profile.emergencyContactPhone,
      profile.medicationAlerts ? 1 : 0,
      profile.dailyHealthTips ? 1 : 0,
      profile.dailyAIReport ? 1 : 0,
      profile.profileComplete ? 1 : 0,
    );

    const token = signToken({ sub: id, email: email.trim().toLowerCase() });
    return res.json({ token, user: buildUserPayload({ id, name: name.trim(), email: email.trim().toLowerCase() }, profile) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to create account.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (!user || user.password_hash !== hashPassword(password)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(user.id);
    const profile = profileRow ? {
      userId: profileRow.user_id,
      fullName: profileRow.full_name || '',
      age: profileRow.age || '',
      gender: profileRow.gender || 'Female',
      preferredLanguage: profileRow.preferred_language || 'English',
      conditions: profileRow.conditions ? JSON.parse(profileRow.conditions) : [],
      allergies: profileRow.allergies || '',
      emergencyContactName: profileRow.emergency_contact_name || '',
      emergencyContactPhone: profileRow.emergency_contact_phone || '',
      medicationAlerts: Boolean(profileRow.medication_alerts),
      dailyHealthTips: Boolean(profileRow.daily_health_tips),
      dailyAIReport: Boolean(profileRow.daily_ai_report),
      profileComplete: Boolean(profileRow.profile_complete),
    } : createDefaultProfile(user.id);

    const token = signToken({ sub: user.id, email: user.email });
    return res.json({ token, user: buildUserPayload(user, profile) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to sign in.' });
  }
});

app.get('/api/auth/me', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }

    const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(user.id);
    const profile = profileRow ? {
      userId: profileRow.user_id,
      fullName: profileRow.full_name || '',
      age: profileRow.age || '',
      gender: profileRow.gender || 'Female',
      preferredLanguage: profileRow.preferred_language || 'English',
      conditions: profileRow.conditions ? JSON.parse(profileRow.conditions) : [],
      allergies: profileRow.allergies || '',
      emergencyContactName: profileRow.emergency_contact_name || '',
      emergencyContactPhone: profileRow.emergency_contact_phone || '',
      medicationAlerts: Boolean(profileRow.medication_alerts),
      dailyHealthTips: Boolean(profileRow.daily_health_tips),
      dailyAIReport: Boolean(profileRow.daily_ai_report),
      profileComplete: Boolean(profileRow.profile_complete),
    } : createDefaultProfile(user.id);

    return res.json({ token, user: buildUserPayload(user, profile) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load account.' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/profile', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(payload.sub);
    if (!profileRow) {
      return res.json({ profile: createDefaultProfile(payload.sub) });
    }

    return res.json({ profile: {
      userId: profileRow.user_id,
      fullName: profileRow.full_name || '',
      age: profileRow.age || '',
      gender: profileRow.gender || 'Female',
      preferredLanguage: profileRow.preferred_language || 'English',
      conditions: profileRow.conditions ? JSON.parse(profileRow.conditions) : [],
      allergies: profileRow.allergies || '',
      emergencyContactName: profileRow.emergency_contact_name || '',
      emergencyContactPhone: profileRow.emergency_contact_phone || '',
      medicationAlerts: Boolean(profileRow.medication_alerts),
      dailyHealthTips: Boolean(profileRow.daily_health_tips),
      dailyAIReport: Boolean(profileRow.daily_ai_report),
      profileComplete: Boolean(profileRow.profile_complete),
    } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load profile.' });
  }
});

app.put('/api/profile', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const existing = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(payload.sub);
    const nextProfile = {
      ...(existing ? {
        userId: existing.user_id,
        fullName: existing.full_name || '',
        age: existing.age || '',
        gender: existing.gender || 'Female',
        preferredLanguage: existing.preferred_language || 'English',
        conditions: existing.conditions ? JSON.parse(existing.conditions) : [],
        allergies: existing.allergies || '',
        emergencyContactName: existing.emergency_contact_name || '',
        emergencyContactPhone: existing.emergency_contact_phone || '',
        medicationAlerts: Boolean(existing.medication_alerts),
        dailyHealthTips: Boolean(existing.daily_health_tips),
        dailyAIReport: Boolean(existing.daily_ai_report),
        profileComplete: Boolean(existing.profile_complete),
      } : createDefaultProfile(payload.sub)),
      ...req.body,
      userId: payload.sub,
      profileComplete: true,
      conditions: Array.isArray(req.body?.conditions) ? req.body.conditions : [],
    };

    const profileId = existing?.id || crypto.randomUUID();
    db.prepare('INSERT INTO profiles (id, user_id, full_name, age, gender, preferred_language, conditions, allergies, emergency_contact_name, emergency_contact_phone, medication_alerts, daily_health_tips, daily_ai_report, profile_complete) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET full_name = excluded.full_name, age = excluded.age, gender = excluded.gender, preferred_language = excluded.preferred_language, conditions = excluded.conditions, allergies = excluded.allergies, emergency_contact_name = excluded.emergency_contact_name, emergency_contact_phone = excluded.emergency_contact_phone, medication_alerts = excluded.medication_alerts, daily_health_tips = excluded.daily_health_tips, daily_ai_report = excluded.daily_ai_report, profile_complete = excluded.profile_complete').run(
      profileId,
      payload.sub,
      nextProfile.fullName,
      nextProfile.age,
      nextProfile.gender,
      nextProfile.preferredLanguage,
      JSON.stringify(nextProfile.conditions),
      nextProfile.allergies,
      nextProfile.emergencyContactName,
      nextProfile.emergencyContactPhone,
      nextProfile.medicationAlerts ? 1 : 0,
      nextProfile.dailyHealthTips ? 1 : 0,
      nextProfile.dailyAIReport ? 1 : 0,
      nextProfile.profileComplete ? 1 : 0,
    );

    return res.json({ profile: nextProfile });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to save profile.' });
  }
});

app.get('/api/videos', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const videos = db.prepare('SELECT * FROM videos WHERE user_id = ? ORDER BY created_at DESC').all(payload.sub);
    return res.json({ videos });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load videos.' });
  }
});

app.post('/api/videos/generate', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const { language = 'English', fileName = 'Uploaded document', title = 'Prescription Guide' } = req.body || {};
    const video = {
      id: crypto.randomUUID(),
      userId: payload.sub,
      title: title.trim() || 'Prescription Guide',
      language: language.trim() || 'English',
      duration: '2:10',
      status: 'Ready',
      fileName: fileName.trim() || 'Uploaded document',
      createdAt: new Date().toISOString(),
    };

    db.prepare('INSERT INTO videos (id, user_id, title, language, duration, status, file_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
      video.id,
      video.userId,
      video.title,
      video.language,
      video.duration,
      video.status,
      video.fileName,
      video.createdAt,
    );

    return res.json({ video });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to generate video.' });
  }
});

app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    return res.json({
      ok: true,
      fileName: req.file.originalname || req.file.filename,
      path: `/uploads/${req.file.filename}`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to upload file.' });
  }
});

app.listen(port, '127.0.0.1', () => {
  console.log(`MediGuide API running on http://127.0.0.1:${port}`);
});
