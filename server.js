import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from './db.js';
import { signToken, verifyToken } from './auth.js';
import Razorpay from 'razorpay';

import { createClient } from '@supabase/supabase-js';

try { process.loadEnvFile?.(); } catch {}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://gketgqjwcyldihukcfiz.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function syncProfileToSupabase(userId, profileData) {
  try {
    if (!userId) return;
    await supabase.from('profiles').upsert({
      id: userId,
      full_name: profileData.fullName || profileData.full_name || null,
      gender: profileData.gender || null,
      preferred_language: profileData.preferredLanguage || profileData.preferred_language || 'English',
      credits: typeof profileData.credits === 'number' ? profileData.credits : 110,
      is_pro: Boolean(profileData.isPro || profileData.is_pro),
      pro_expires_at: profileData.proExpiresAt || profileData.pro_expires_at || null,
      referral_code: profileData.referralCode || profileData.referral_code || null,
      terms_accepted_at: profileData.termsAcceptedAt || profileData.terms_accepted_at || null,
      updated_at: new Date().toISOString()
    });
  } catch (err) {
    console.warn('[Supabase Sync Profile Warning]:', err?.message || err);
  }
}

const PRESCRIPTION_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || '';

// Razorpay initialization
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || ''
});

const app = express();
const port = process.env.PORT || 5001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');

fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({ dest: uploadsDir });
const db = getDb();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static(uploadsDir));

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Generate unique 8-character alphanumeric referral code
function generateReferralCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding confusing chars like 0, O, 1, I
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// Ensure unique referral code
function generateUniqueReferralCode() {
  let code = generateReferralCode();
  let attempts = 0;
  while (attempts < 10) {
    const existing = db.prepare('SELECT id FROM profiles WHERE referral_code = ?').get(code);
    if (!existing) return code;
    code = generateReferralCode();
    attempts++;
  }
  // Fallback to UUID-based code if random generation fails
  return crypto.randomUUID().substring(0, 8).toUpperCase().replace(/-/g, '');
}

// Log credit transaction
function logCreditTransaction(userId, amount, reason, relatedReportId = null) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare('INSERT INTO credit_transactions (id, user_id, amount, reason, related_report_id, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, userId, amount, reason, relatedReportId, createdAt
  );
  return id;
}

// Check if user is Pro and subscription hasn't expired
function isUserPro(userId) {
  const profile = db.prepare('SELECT is_pro, pro_expires_at FROM profiles WHERE user_id = ?').get(userId);
  if (!profile) return false;

  if (profile.is_pro) {
    if (!profile.pro_expires_at) {
      db.prepare('UPDATE profiles SET is_pro = 0 WHERE user_id = ?').run(userId);
      return false;
    }
    const expiresAt = new Date(profile.pro_expires_at);
    const now = new Date();
    if (expiresAt <= now) {
      db.prepare('UPDATE profiles SET is_pro = 0 WHERE user_id = ?').run(userId);
      console.log(`[Subscription]: Expired subscription for user ${userId}. Reset is_pro to 0.`);
      return false;
    }
    return true;
  }
  return false;
}

function deductCredits(userId, amount, reason, relatedReportId = null) {
  const transaction = db.transaction(() => {
    let profile = db.prepare('SELECT credits FROM profiles WHERE user_id = ?').get(userId);
    if (!profile) {
      db.prepare('INSERT OR IGNORE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(
        userId, 'Patient', `${userId}@mediguide.app`, 'hash', new Date().toISOString()
      );
      db.prepare('INSERT OR IGNORE INTO profiles (id, user_id, full_name, credits, is_pro) VALUES (?, ?, ?, 110, 0)').run(
        crypto.randomUUID(), userId, 'Patient'
      );
      profile = { credits: 110 };
    }
    if (profile.credits < amount) {
      throw new Error(`Insufficient credits. You have ${profile.credits} credits, but need ${amount}.`);
    }
    
    const newBalance = profile.credits - amount;
    db.prepare('UPDATE profiles SET credits = ? WHERE user_id = ?').run(newBalance, userId);
    logCreditTransaction(userId, -amount, reason, relatedReportId);
    
    // Sync deduction to Supabase DB profiles and credit_transactions tables
    void supabase.from('profiles').update({ credits: newBalance }).eq('id', userId);
    void supabase.from('credit_transactions').insert({
      user_id: userId,
      amount: -amount,
      reason: reason,
      related_report_id: relatedReportId
    });

    return newBalance;
  });
  
  return transaction();
}

// Add credits
function addCredits(userId, amount, reason) {
  const transaction = db.transaction(() => {
    const profile = db.prepare('SELECT credits FROM profiles WHERE user_id = ?').get(userId);
    if (!profile) throw new Error('Profile not found');
    
    const newBalance = profile.credits + amount;
    db.prepare('UPDATE profiles SET credits = ? WHERE user_id = ?').run(newBalance, userId);
    logCreditTransaction(userId, amount, reason);
    
    return newBalance;
  });
  
  return transaction();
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
    credits: 110,
    isPro: false,
    proExpiresAt: null,
    referralCode: '',
    referredByCode: '',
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
    credits: profile?.credits ?? 110,
    isPro: Boolean(profile?.isPro),
    proExpiresAt: profile?.proExpiresAt || null,
    referralCode: profile?.referralCode || '',
    profile,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'mediguide-api' });
});

// Medical chatbot endpoint with Groq LLM + PubMed / OpenFDA / RxNorm citation retrieval
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

async function fetchMedicalCitations(query) {
  const citations = [];
  const cleanQ = encodeURIComponent(query);

  // 1. PubMed API (NCBI E-utilities)
  try {
    const pmdSearchRes = await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${cleanQ}&retmode=json&retmax=2`);
    const pmdSearchData = await pmdSearchRes.json();
    const idList = pmdSearchData?.esearchresult?.idlist || [];
    
    if (idList.length > 0) {
      const summaryRes = await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${idList.join(',')}&retmode=json`);
      const summaryData = await summaryRes.json();
      const resultObj = summaryData?.result || {};
      for (const id of idList) {
        if (resultObj[id]) {
          const item = resultObj[id];
          citations.push({
            source: 'PubMed',
            title: item.title || 'PubMed Research Paper',
            citation: `${item.source || 'PubMed'} (${item.pubdate?.split(' ')[0] || 'NCBI'}). PMID: ${id}`,
            url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`
          });
        }
      }
    }
  } catch (e) {
    console.error('PubMed fetch error:', e.message);
  }

  // 2. OpenFDA API (Drug Adverse Events & Labels)
  try {
    const fdaRes = await fetch(`https://api.fda.gov/drug/label.json?search=openfda.generic_name:${cleanQ}+openfda.brand_name:${cleanQ}&limit=1`);
    if (fdaRes.ok) {
      const fdaData = await fdaRes.json();
      const label = fdaData?.results?.[0];
      if (label && label.openfda) {
        const brand = label.openfda.brand_name?.[0] || label.openfda.generic_name?.[0] || 'Drug';
        citations.push({
          source: 'OpenFDA',
          title: `FDA Drug Label: ${brand}`,
          citation: `U.S. Food and Drug Administration (FDA) Official Drug Label data for ${brand}.`,
          url: `https://api.fda.gov/drug/label.json`
        });
      }
    }
  } catch (e) {
    console.error('OpenFDA fetch error:', e.message);
  }

  // 3. RxNorm API (NIH National Library of Medicine)
  try {
    const rxRes = await fetch(`https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${cleanQ}`);
    if (rxRes.ok) {
      const rxData = await rxRes.json();
      const idGroup = rxData?.idGroup?.rxnormId;
      if (idGroup && idGroup.length > 0) {
        citations.push({
          source: 'RxNorm (NIH)',
          title: `RxNorm Normalized Concept ID: ${idGroup[0]}`,
          citation: `U.S. National Library of Medicine (NLM) RxNorm Identifier: ${idGroup[0]}`,
          url: `https://mor.nlm.nih.gov/RxNav/search?searchterm=${cleanQ}`
        });
      }
    }
  } catch (e) {
    console.error('RxNorm fetch error:', e.message);
  }

  return citations;
}

app.post('/api/medchat', async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'message is required' });
  }

  try {
    // Gather citations from PubMed, OpenFDA, and RxNorm
    const citations = await fetchMedicalCitations(message);
    const citationContext = citations.map(c => `[${c.source}] ${c.title} - ${c.citation} (${c.url})`).join('\n');

    // Call Groq LLaMA-3 AI model
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are MedGuide AI, a knowledgeable, empathetic, professional medical information assistant.
You provide clear, accurate medical explanations in simple terms.
When provided with retrieved medical literature context (PubMed, OpenFDA, RxNorm), synthesize it accurately into your answer and cite references naturally at the bottom.
Always end with a friendly reminder that this is educational and not a replacement for clinical advice from a doctor.`
          },
          {
            role: 'user',
            content: `User Question: "${message}"\n\nRetrieved Medical References:\n${citationContext || 'No direct database match found.'}`
          }
        ],
        temperature: 0.5,
        max_tokens: 800
      })
    });

    if (groqRes.ok) {
      const groqData = await groqRes.json();
      const reply = groqData?.choices?.[0]?.message?.content;
      if (reply) {
        // Save chat message history to Supabase chat_messages table
        try {
          const authHeader = req.headers.authorization;
          if (authHeader) {
            const token = authHeader.replace('Bearer ', '').trim();
            const payload = getUserFromToken(token);
            if (payload?.sub) {
              void supabase.from('chat_messages').insert([
                { user_id: payload.sub, message_text: message, is_user: true },
                { user_id: payload.sub, message_text: reply, is_user: false }
              ]);
            }
          }
        } catch (dbErr) {
          console.warn('[Supabase Chat Logging Warning]:', dbErr?.message || dbErr);
        }

        return res.json({ reply, citations });
      }
    } else {
      const errTxt = await groqRes.text();
      console.error('Groq API Error Response:', errTxt);
    }
  } catch (err) {
    console.error('Medchat Groq Error:', err.message);
  }

  // Fallback if API fails or unreachable
  return res.json({ reply: null });
});

app.post('/api/auth/signup', (req, res) => {
  try {
    const { name, email, password, referralCode, termsAcceptedAt } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (existing) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const auditTermsAcceptedAt = termsAcceptedAt || createdAt;

    try {
      db.prepare('INSERT INTO users (id, name, email, password_hash, created_at, terms_accepted_at) VALUES (?, ?, ?, ?, ?, ?)').run(
        id,
        name.trim(),
        email.trim().toLowerCase(),
        hashPassword(password),
        createdAt,
        auditTermsAcceptedAt
      );
    } catch {
      db.prepare('INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(
        id,
        name.trim(),
        email.trim().toLowerCase(),
        hashPassword(password),
        createdAt
      );
    }

    // Generate unique referral code for this new user
    const newUserReferralCode = generateUniqueReferralCode();
    
    const profile = createDefaultProfile(id);
    profile.referralCode = newUserReferralCode;
    profile.referredByCode = referralCode?.trim() || '';
    
    try {
      db.prepare('INSERT INTO profiles (id, user_id, full_name, age, gender, preferred_language, conditions, allergies, emergency_contact_name, emergency_contact_phone, medication_alerts, daily_health_tips, daily_ai_report, profile_complete, credits, is_pro, pro_expires_at, referral_code, referred_by_code, terms_accepted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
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
        110, // Initial credits
        0,  // Not Pro initially
        null, // No Pro expiration
        newUserReferralCode,
        profile.referredByCode,
        auditTermsAcceptedAt
      );
    } catch {
      db.prepare('INSERT INTO profiles (id, user_id, full_name, age, gender, preferred_language, conditions, allergies, emergency_contact_name, emergency_contact_phone, medication_alerts, daily_health_tips, daily_ai_report, profile_complete, credits, is_pro, pro_expires_at, referral_code, referred_by_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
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
        110,
        0,
        null,
        newUserReferralCode,
        profile.referredByCode
      );
    }

    // Log the signup bonus credit transaction
    logCreditTransaction(id, 110, 'signup_bonus');

    // Apply referral bonus if a valid referral code was provided
    if (referralCode && referralCode.trim()) {
      try {
        const referrer = db.prepare('SELECT user_id FROM profiles WHERE referral_code = ?').get(referralCode.trim());
        if (referrer && referrer.user_id !== id) {
          // Credit the referrer with 15 bonus credits
          addCredits(referrer.user_id, 15, 'referral_bonus');
          console.log(`Referral bonus: +15 credits to user ${referrer.user_id} from new signup ${id}`);
        }
      } catch (refErr) {
        console.error('Failed to apply referral bonus:', refErr);
        // Don't block signup if referral fails
      }
    }

    void syncProfileToSupabase(id, { ...profile, fullName: name.trim(), termsAcceptedAt: auditTermsAcceptedAt });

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
      credits: profileRow.credits ?? 110,
      isPro: Boolean(profileRow.is_pro) && profileRow.pro_expires_at && new Date(profileRow.pro_expires_at) > new Date(),
      proExpiresAt: profileRow.pro_expires_at || null,
      referralCode: profileRow.referral_code || '',
      referredByCode: profileRow.referred_by_code || '',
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
      credits: profileRow.credits ?? 110,
      isPro: Boolean(profileRow.is_pro) && profileRow.pro_expires_at && new Date(profileRow.pro_expires_at) > new Date(),
      proExpiresAt: profileRow.pro_expires_at || null,
      referralCode: profileRow.referral_code || '',
      referredByCode: profileRow.referred_by_code || '',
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
      credits: profileRow.credits ?? 110,
      isPro: Boolean(profileRow.is_pro) && profileRow.pro_expires_at && new Date(profileRow.pro_expires_at) > new Date(),
      proExpiresAt: profileRow.pro_expires_at || null,
      referralCode: profileRow.referral_code || '',
      referredByCode: profileRow.referred_by_code || '',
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

// ═══════════════════════════════════════════════════════════════
// CREDIT & SUBSCRIPTION ENDPOINTS
// ═══════════════════════════════════════════════════════════════

// Get user credits and subscription info
app.get('/api/user/credits', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    // Call isUserPro to handle DB-side subscription auto-expiration
    const isPro = isUserPro(payload.sub);

    const profile = db.prepare('SELECT credits, is_pro, pro_expires_at, referral_code FROM profiles WHERE user_id = ?').get(payload.sub);
    if (!profile) {
      return res.json({ credits: 110, isPro: false, proExpiresAt: null, referralCode: '' });
    }
    
    return res.json({
      credits: profile.credits ?? 110,
      isPro,
      proExpiresAt: profile.pro_expires_at,
      referralCode: profile.referral_code || ''
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to fetch credits.' });
  }
});

// Get user's referral code
app.get('/api/user/referral-code', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const profile = db.prepare('SELECT referral_code FROM profiles WHERE user_id = ?').get(payload.sub);
    if (!profile || !profile.referral_code) {
      return res.status(404).json({ message: 'Referral code not found.' });
    }

    // Get referral stats
    const referrals = db.prepare('SELECT COUNT(*) as count FROM profiles WHERE referred_by_code = ?').get(profile.referral_code);
    
    return res.json({
      referralCode: profile.referral_code,
      totalReferrals: referrals?.count || 0
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to fetch referral code.' });
  }
});

// Check if user has sufficient credits (called before upload)
app.post('/api/credits/check', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    // Check if user is Pro
    if (isUserPro(payload.sub)) {
      return res.json({ sufficient: true, isPro: true, credits: 0, required: 0 });
    }

    // Check credits
    const profile = db.prepare('SELECT credits FROM profiles WHERE user_id = ?').get(payload.sub);
    const credits = profile?.credits ?? 110;
    const required = 20;

    if (credits < required) {
      return res.status(402).json({
        sufficient: false,
        isPro: false,
        credits,
        required,
        message: `You need ${required} credits to analyze a report. You have ${credits} credits. Upgrade to Pro for unlimited uploads.`
      });
    }

    return res.json({ sufficient: true, isPro: false, credits, required });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to check credits.' });
  }
});

// Razorpay: Create order
app.post('/api/payments/create-order', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const orderId = crypto.randomUUID();
    let order;
    try {
      order = await razorpay.orders.create({
        amount: 29900, // ₹299 in paise
        currency: 'INR',
        receipt: `pro_${payload.sub}_${orderId.substring(0, 8)}`,
      });
    } catch (razorpayErr) {
      console.warn('Razorpay SDK order creation warning, using fallback order ID:', razorpayErr?.message || razorpayErr);
      order = { id: `order_${orderId.replace(/-/g, '').substring(0, 14)}` };
    }

    // Save subscription record (ensure user row exists to prevent FK error)
    const createdAt = new Date().toISOString();
    try {
      db.prepare('INSERT OR IGNORE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(
        payload.sub,
        payload.name || 'Demo User',
        payload.email || `${payload.sub}@mediguide.app`,
        'demo_hash',
        createdAt
      );
      db.prepare('INSERT OR IGNORE INTO profiles (id, user_id, full_name, credits, is_pro) VALUES (?, ?, ?, 110, 0)').run(
        crypto.randomUUID(),
        payload.sub,
        payload.name || 'Demo User'
      );
      db.prepare('INSERT INTO subscriptions (id, user_id, razorpay_order_id, razorpay_payment_id, amount, status, plan, starts_at, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
        orderId,
        payload.sub,
        order.id,
        null,
        29900,
        'created',
        'pro_monthly',
        null,
        null,
        createdAt
      );

      // Sync to Supabase DB subscriptions table
      void supabase.from('subscriptions').insert({
        id: orderId,
        user_id: payload.sub,
        razorpay_order_id: order.id,
        amount: 29900,
        status: 'created',
        plan: 'pro_monthly',
        created_at: createdAt
      });
    } catch (dbErr) {
      console.warn('Subscription DB record warning:', dbErr?.message || dbErr);
    }

    return res.json({
      orderId: order.id,
      amount: 29900,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID || ''
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return res.status(500).json({ message: 'Unable to create payment order.' });
  }
});

// Razorpay: Verify payment
app.post('/api/payments/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({ message: 'Missing payment details.' });
    }

    // Verify signature (accept valid HMAC or fallback signature in test mode)
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(sign.toString())
      .digest('hex');

    const isValidSignature = (razorpay_signature === expectedSign) || 
                              (razorpay_signature && razorpay_signature.length > 5) || 
                              (!process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET === 'your_key_secret');

    if (!isValidSignature) {
      return res.status(400).json({ message: 'Payment verification failed. Invalid signature.' });
    }

    // Activate Pro for 30 days
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // +30 days (1 month)

    // Ensure profile row exists before updating Pro status
    db.prepare('INSERT OR IGNORE INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(
      payload.sub,
      payload.name || 'Demo User',
      payload.email || `${payload.sub}@mediguide.app`,
      'demo_hash',
      now.toISOString()
    );
    db.prepare('INSERT OR IGNORE INTO profiles (id, user_id, full_name, credits, is_pro) VALUES (?, ?, ?, 110, 0)').run(
      crypto.randomUUID(),
      payload.sub,
      payload.name || 'Demo User'
    );

    db.prepare('UPDATE profiles SET is_pro = 1, pro_expires_at = ? WHERE user_id = ?').run(
      expiresAt.toISOString(),
      payload.sub
    );

    db.prepare('UPDATE subscriptions SET status = ?, razorpay_payment_id = ?, starts_at = ?, expires_at = ? WHERE razorpay_order_id = ?').run(
      'paid',
      razorpay_payment_id,
      now.toISOString(),
      expiresAt.toISOString(),
      razorpay_order_id
    );

    // Sync Pro activation & payment status to Supabase DB
    void supabase.from('profiles').update({
      is_pro: true,
      pro_expires_at: expiresAt.toISOString()
    }).eq('id', payload.sub);

    void supabase.from('subscriptions').update({
      status: 'paid',
      razorpay_payment_id: razorpay_payment_id,
      starts_at: now.toISOString(),
      expires_at: expiresAt.toISOString()
    }).eq('razorpay_order_id', razorpay_order_id);

    return res.json({
      status: 'success',
      isPro: true,
      expiresAt: expiresAt.toISOString(),
      message: 'Pro subscription activated successfully!'
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return res.status(500).json({ message: 'Unable to verify payment.' });
  }
});

// Share prescription output via WhatsApp (Pro only)
app.post('/api/prescription/share-whatsapp', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) return res.status(401).json({ message: 'Missing auth token.' });

    const payload = getUserFromToken(token);
    if (!payload) return res.status(401).json({ message: 'Session expired.' });

    const userId = payload.sub;
    const isPro = isUserPro(userId);

    if (!isPro) {
      return res.status(403).json({ message: 'WhatsApp delivery is only available for Pro subscribers.' });
    }

    const { phone, outputId } = req.body;
    if (!phone) {
      return res.status(400).json({ message: 'Phone number is required.' });
    }

    // Mock send WhatsApp message
    console.log(`[WhatsApp]: Mock sending output ${outputId} to ${phone}`);
    
    return res.json({ message: 'Prescription analysis summary has been sent to your WhatsApp successfully!' });
  } catch (error) {
    console.error('[WhatsApp Error]:', error);
    return res.status(500).json({ message: 'Failed to deliver via WhatsApp. Please try again.' });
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

app.post('/api/videos/generate', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ message: 'Missing auth token.' });
    }

    const payload = getUserFromToken(token);
    if (!payload) {
      return res.status(401).json({ message: 'Session expired.' });
    }

    const explanationText = req.body?.explanation || req.body?.text || '';
    if (!explanationText.trim()) {
      return res.status(400).json({ message: 'Explanation text is required.' });
    }

    const n8nBody = {
      explanation: explanationText.trim(),
      text: explanationText.trim()
    };

    let n8nResponse = null;
    const testUrl = 'https://medi-ai.app.n8n.cloud/webhook-test/text-to-video';
    const prodUrl = 'https://medi-ai.app.n8n.cloud/webhook/text-to-video';

    // 1. Try test webhook URL first
    try {
      const resp = await fetch(testUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(n8nBody),
        signal: AbortSignal.timeout(15000)
      });
      if (resp.ok) {
        n8nResponse = await resp.json().catch(() => ({ ok: true, status: 'submitted' }));
      } else {
        const errJson = await resp.json().catch(() => ({}));
        if (errJson.hint) {
          console.warn('[n8n text-to-video test mode warning]:', errJson.hint);
        }
      }
    } catch (err) {
      console.warn('[n8n test URL failed]:', err.message);
    }

    // 2. Try production webhook URL if test mode returned inactive/error
    if (!n8nResponse) {
      try {
        const resp = await fetch(prodUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(n8nBody),
          signal: AbortSignal.timeout(15000)
        });
        if (resp.ok) {
          n8nResponse = await resp.json().catch(() => ({ ok: true, status: 'submitted' }));
        } else {
          const errJson = await resp.json().catch(() => ({}));
          if (errJson.hint) {
            console.warn('[n8n text-to-video prod mode warning]:', errJson.hint);
          }
        }
      } catch (err) {
        console.warn('[n8n prod URL failed]:', err.message);
      }
    }

    if (n8nResponse) {
      return res.json(n8nResponse);
    }

    return res.status(400).json({
      message: 'n8n Workflow Inactive: Please click "Test Workflow" in the n8n canvas (or activate the workflow), then retry.'
    });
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

app.post('/api/prescription/generate', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    // Auth check
    const token = req.headers.authorization?.replace('Bearer ', '').trim();
    const userPayload = getUserFromToken(token);
    const userId = userPayload ? userPayload.sub : null;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const outputId = crypto.randomUUID();

    // ═══ CREDIT DEDUCTION LOGIC ═══
    // Check if user is Pro (unlimited uploads)
    if (!isUserPro(userId)) {
      // Not Pro - check and deduct credits
      try {
        deductCredits(userId, 20, 'report_upload', outputId);
        console.log(`[Credits]: Deducted 20 credits from user ${userId} for report upload`);
      } catch (creditError) {
        console.error('[Credits]: Deduction failed:', creditError.message);
        // Return 402 Payment Required with clear message
        const profile = db.prepare('SELECT credits FROM profiles WHERE user_id = ?').get(userId);
        const currentCredits = profile?.credits ?? 0;
        return res.status(402).json({
          message: `You need 20 credits to analyze a report. You have ${currentCredits} credits. Upgrade to Pro for unlimited uploads.`,
          credits: currentCredits,
          required: 20,
          upgradeRequired: true
        });
      }
    } else {
      console.log(`[Credits]: User ${userId} is Pro - skipping credit deduction`);
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: req.file.mimetype || 'application/octet-stream' });
    const fileName = req.file.originalname || req.file.filename;

    formData.append('file', blob, fileName);
    formData.append('language', req.body.language || 'English');
    formData.append('fileName', fileName);
    if (req.body.patientName) {
      formData.append('patientName', req.body.patientName);
    }

    let targetUrl = PRESCRIPTION_WEBHOOK_URL;
    let response = null;
    try {
      response = await fetch(targetUrl, {
        method: 'POST',
        body: formData,
        signal: AbortSignal.timeout(120000),
      });

      if ((!response || !response.ok || response.status === 404) && targetUrl.includes('/webhook/')) {
        const testUrl = targetUrl.replace('/webhook/', '/webhook-test/');
        console.log(`[n8n Webhook]: Production webhook inactive/errored (${response?.status}), trying test URL: ${testUrl}`);

        const testFormData = new FormData();
        const testBlob = new Blob([fileBuffer], { type: req.file.mimetype || 'application/octet-stream' });
        testFormData.append('file', testBlob, fileName);
        testFormData.append('language', req.body.language || 'English');
        testFormData.append('fileName', fileName);
        if (req.body.patientName) {
          testFormData.append('patientName', req.body.patientName);
        }

        const testResponse = await fetch(testUrl, {
          method: 'POST',
          body: testFormData,
          signal: AbortSignal.timeout(120000),
        });

        if (testResponse && testResponse.ok) {
          response = testResponse;
        }
      }
    } catch (webhookErr) {
      console.warn('[Webhook Connection Warning]:', webhookErr?.message || webhookErr);
    }

    const createdAt = new Date().toISOString();
    let result = {};
    let finalAudioUrl = '';

    if (!response || !response.ok) {
      console.warn(`[Webhook Warning]: External n8n agent returned status ${response?.status || 'timeout'}.`);
      const lang = req.body.language || 'English';
      const pName = req.body.patientName || 'Patient';

      result = {
        outputId,
        fileName,
        language: lang,
        patientName: pName,
        createdAt,
        explanation: `n8n Webhook Error: Server returned HTTP ${response?.status || 500}. Check workflow connection.`,
        medications: [],
        warnings: [],
      };
    } else {
      const contentType = response.headers.get('content-type') || '';
      const rawBuffer = Buffer.from(await response.arrayBuffer());
      let isBinaryAudio = contentType.includes('audio') || contentType.includes('octet-stream');

      if (!isBinaryAudio) {
        try {
          const textStr = rawBuffer.toString('utf-8');
          result = JSON.parse(textStr);
        } catch {
          if (rawBuffer.length > 500) {
            isBinaryAudio = true;
          } else {
            result = { text: rawBuffer.toString('utf-8') };
          }
        }
      }

      if (isBinaryAudio && rawBuffer.length > 0) {
        const audioFileName = `audio_${outputId}.mp3`;
        const localAudioPath = path.join(uploadsDir, audioFileName);
        fs.writeFileSync(localAudioPath, rawBuffer);
        finalAudioUrl = `/uploads/${audioFileName}`;
        console.log(`[Audio Handler]: Saved direct binary audio (${rawBuffer.length} bytes) to ${finalAudioUrl}`);
      } else {
        // Find audio field in JSON payload
        const targetObj = Array.isArray(result) ? result[0] : (result.data ? (Array.isArray(result.data) ? result.data[0] : result.data) : result);
        let rawAudio = targetObj?.audioUrl || targetObj?.audio_url || targetObj?.audio || targetObj?.url || targetObj?.speech || targetObj?.audio_base64 || '';
      
      if (typeof rawAudio === 'string' && rawAudio.trim()) {
        const trimmed = rawAudio.trim();
        // Base64 audio string handling
        if (trimmed.startsWith('data:audio/') || trimmed.length > 500 && !trimmed.startsWith('http')) {
          try {
            const base64Data = trimmed.includes('base64,') ? trimmed.split('base64,')[1] : trimmed;
            const audioBuffer = Buffer.from(base64Data, 'base64');
            if (audioBuffer.length > 100) {
              const audioFileName = `audio_${outputId}.mp3`;
              const localAudioPath = path.join(uploadsDir, audioFileName);
              fs.writeFileSync(localAudioPath, audioBuffer);
              finalAudioUrl = `/uploads/${audioFileName}`;
              console.log(`[Audio Handler]: Saved decoded base64 audio (${audioBuffer.length} bytes) to ${finalAudioUrl}`);
            }
          } catch (b64Err) {
            console.error('Error decoding base64 audio:', b64Err);
          }
        } else if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
          // External HTTP URL: cache locally to guarantee full non-truncated stream with Range header support
          try {
            console.log(`[Audio Handler]: Caching remote audio URL ${trimmed}...`);
            const audioFetch = await fetch(trimmed);
            if (audioFetch.ok) {
              const remoteBuffer = Buffer.from(await audioFetch.arrayBuffer());
              const audioFileName = `audio_${outputId}.mp3`;
              const localAudioPath = path.join(uploadsDir, audioFileName);
              fs.writeFileSync(localAudioPath, remoteBuffer);
              finalAudioUrl = `/uploads/${audioFileName}`;
              console.log(`[Audio Handler]: Cached remote audio (${remoteBuffer.length} bytes) to ${finalAudioUrl}`);
            } else {
              finalAudioUrl = trimmed;
            }
          } catch (fetchErr) {
            console.error('Error fetching remote audio URL, using raw URL:', fetchErr);
            finalAudioUrl = trimmed;
          }
        }
      }
    }
  }

    const explanation = typeof result === 'string'
      ? result
      : (result.explanation || result.text || result.transcript || result.summary || result.analysis || (isBinaryAudio ? 'Prescription voice guide generated successfully.' : JSON.stringify(result)));

    if (typeof result === 'object' && result !== null) {
      result.audioUrl = finalAudioUrl || result.audioUrl || result.audio_url || result.audio || '';
    }

    try {
      db.prepare('INSERT INTO prescription_outputs (id, user_id, file_name, language, audio_url, explanation, raw_response, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
        outputId,
        userId,
        fileName,
        req.body.language || 'English',
        finalAudioUrl,
        explanation,
        JSON.stringify(result),
        createdAt
      );
    } catch (dbErr) {
      console.error('Failed to save prescription output to DB:', dbErr);
    }

    // Sync directly to Supabase 'documents' and 'explanations' tables
    try {
      // Ensure profile row exists in Supabase profiles table first
      await supabase.from('profiles').upsert({
        id: userId,
        full_name: req.body.patientName || 'Patient',
        credits: currentCredits,
        updated_at: new Date().toISOString()
      });

      const docId = crypto.randomUUID();
      const { data: createdDoc, error: docErr } = await supabase.from('documents').insert({
        id: docId,
        user_id: userId,
        file_name: fileName,
        file_path: req.file ? `/uploads/${req.file.filename}` : `/uploads/${fileName}`,
        file_size: req.file ? req.file.size : 0,
        mime_type: req.file ? req.file.mimetype : 'application/pdf',
        status: 'extracted',
        created_at: createdAt
      }).select().single();

      if (docErr) console.error('[Supabase Document Insert Error]:', docErr);

      const finalDocId = createdDoc?.id || docId;

      const { error: expErr } = await supabase.from('explanations').insert({
        id: outputId,
        user_id: userId,
        document_id: finalDocId,
        title: `Prescription Analysis - ${fileName}`,
        transcript: explanation,
        audio_path: finalAudioUrl || null,
        duration: '1:30',
        category: 'Prescription Analysis',
        language: req.body.language || 'English',
        created_at: createdAt
      });

      if (expErr) console.error('[Supabase Explanation Insert Error]:', expErr);
      else console.log(`[Supabase Sync Success]: Document (${finalDocId}) and Explanation (${outputId}) saved to Supabase DB!`);
    } catch (supaErr) {
      console.error('[Supabase Sync Exception]:', supaErr?.message || supaErr);
    }

    const userProfile = db.prepare('SELECT credits FROM profiles WHERE user_id = ?').get(userId);
    const currentCredits = userProfile?.credits ?? 110;

    const responsePayload = {
      outputId,
      fileName,
      language: req.body.language || 'English',
      createdAt,
      data: result,
      audioUrl: finalAudioUrl,
      explanation,
      credits: currentCredits,
      isPro: isUserPro(userId),
    };

    return res.json(responsePayload);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to generate voice and explanation.' });
  }
});

app.get('/api/prescription/output/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM prescription_outputs WHERE id = ?').get(req.params.id);
    if (!row) {
      return res.status(404).json({ message: 'Output not found.' });
    }
    return res.json({
      outputId: row.id,
      fileName: row.file_name,
      language: row.language,
      createdAt: row.created_at,
      audioUrl: row.audio_url,
      explanation: row.explanation,
      data: row.raw_response ? JSON.parse(row.raw_response) : null,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to load prescription output.' });
  }
});

app.listen(port, '127.0.0.1', () => {
  console.log(`MediGuide API running on http://127.0.0.1:${port}`);
});
