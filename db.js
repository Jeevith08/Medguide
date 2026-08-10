import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, 'data');

fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'mediguide.db'));

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    full_name TEXT,
    age TEXT,
    gender TEXT,
    preferred_language TEXT,
    conditions TEXT,
    allergies TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    medication_alerts INTEGER DEFAULT 1,
    daily_health_tips INTEGER DEFAULT 1,
    daily_ai_report INTEGER DEFAULT 1,
    profile_complete INTEGER DEFAULT 0,
    credits INTEGER NOT NULL DEFAULT 110,
    is_pro INTEGER NOT NULL DEFAULT 0,
    pro_expires_at TEXT,
    referral_code TEXT UNIQUE,
    referred_by_code TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS credit_transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount INTEGER NOT NULL,
    reason TEXT NOT NULL,
    related_report_id TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    razorpay_order_id TEXT NOT NULL,
    razorpay_payment_id TEXT,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'created',
    plan TEXT NOT NULL DEFAULT 'pro_daily',
    starts_at TEXT,
    expires_at TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    language TEXT NOT NULL,
    duration TEXT,
    status TEXT,
    file_name TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS prescription_outputs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    file_name TEXT,
    language TEXT,
    audio_url TEXT,
    explanation TEXT,
    raw_response TEXT,
    created_at TEXT NOT NULL
  );
`);

// Migration: Add columns to profiles table if they don't exist (self-healing migration)
const columnsToMigrate = [
  { name: 'credits', def: 'INTEGER NOT NULL DEFAULT 110' },
  { name: 'is_pro', def: 'INTEGER NOT NULL DEFAULT 0' },
  { name: 'pro_expires_at', def: 'TEXT' },
  { name: 'referral_code', def: 'TEXT' },
  { name: 'referred_by_code', def: 'TEXT' },
  { name: 'terms_accepted_at', def: 'TEXT' }
];

for (const col of columnsToMigrate) {
  try {
    db.exec(`ALTER TABLE profiles ADD COLUMN ${col.name} ${col.def}`);
    console.log(`[Database Migration]: Added column ${col.name} to profiles table.`);
  } catch (err) {
    if (err instanceof Error && !err.message.includes('duplicate column name')) {
      console.error(`Migration error on column ${col.name}:`, err.message);
    }
  }
}

try {
  db.exec(`ALTER TABLE users ADD COLUMN terms_accepted_at TEXT`);
  console.log(`[Database Migration]: Added column terms_accepted_at to users table.`);
} catch (err) {
  if (err instanceof Error && !err.message.includes('duplicate column name')) {
    console.error(`Migration error on users terms_accepted_at:`, err.message);
  }
}

try {
  db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_referral_code ON profiles(referral_code)`);
} catch (err) {
  if (err instanceof Error) {
    console.error('Migration error on referral_code index:', err.message);
  }
}

export function getDb() {
  return db;
}
