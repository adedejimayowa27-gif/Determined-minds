// Paste your two PUBLIC values here (never the secret key).
const SUPABASE_URL = "https://jvhuubrtwzuuvcsegtrs.supabase.co";
const SUPABASE_KEY = "sb_publishable_DfTOaQSeRAzRNEvmQLI4kQ_t-2nYRnP";
// Only the admin page stays logged in. Students log in every time they open the site.
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY,
  { auth: { persistSession: location.pathname.includes("admin") } });
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const toEmail = m => m.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") + "@students.example.com";
// The 4th to 6th digits of a 9-digit matric number give the department
const DEPARTMENTS = {
  811:"Accounting", 812:"Banking and Finance", 813:"Insurance",
  821:"Business Administration", 822:"Management Technology", 823:"Marketing",
  831:"Industrial Relations and Human Resource Management", 832:"Public Administration",
  841:"Taxation"
};
const department = m => DEPARTMENTS[String(m).trim().match(/^\d{3}(\d{3})\d{3}$/)?.[1]] || "";
