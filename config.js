// Paste your two PUBLIC values here (never the secret key).
const SUPABASE_URL = "https://jvhuubrtwzuuvcsegtrs.supabase.co";
const SUPABASE_KEY = "sb_publishable_DfTOaQSeRAzRNEvmQLI4kQ_t-2nYRnP";
// Only the admin page stays logged in. Students log in every time they open the site.
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY,
  { auth: { persistSession: location.pathname.includes("admin") } });
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const toEmail = m => m.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") + "@students.example.com";

// Button loading counter: counts 1 to 100 with suspense (fast, then slower, then crawls and holds at 99 until the work finishes)
async function withProgress(btn, work){
  const label = btn.textContent;
  btn.disabled = true;
  let n = 0, finished = false, result, failure;
  const job = Promise.resolve().then(work).then(r => result = r, e => failure = e).then(() => finished = true);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  while (n < 99) {
    n++;
    btn.textContent = `Loading... ${n}%`;
    await wait(n < 60 ? 18 : n < 85 ? 40 : n < 95 ? 90 : 160);
  }
  while (!finished) await wait(50);
  btn.textContent = "Loading... 100%";
  await wait(350);
  btn.textContent = label;
  btn.disabled = false;
  if (failure) throw failure;
  return result;
}

// The 4th to 6th digits of a 9-digit matric number give the department
const DEPARTMENTS = {
  811:"Accounting", 812:"Banking and Finance", 813:"Insurance",
  821:"Business Administration", 822:"Management Technology", 823:"Marketing",
  831:"Industrial Relations and Human Resource Management", 832:"Public Administration",
  841:"Taxation"
};
const department = m => DEPARTMENTS[String(m).trim().match(/^\d{3}(\d{3})\d{3}$/)?.[1]] || "";
