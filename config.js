// Paste your two PUBLIC values here (never the secret key).
const SUPABASE_URL = "https://jvhuubrtwzuuvcsegtrs.supabase.co";
const SUPABASE_KEY = "sb_publishable_DfTOaQSeRAzRNEvmQLI4kQ_t-2nYRnP";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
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
