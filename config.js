// Paste your two PUBLIC values here (never the secret key)
const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
const SUPABASE_KEY = "YOUR-PUBLISHABLE-KEY";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const toEmail = m => m.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") + "@students.example.com";
