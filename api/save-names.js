import { createClient } from "@supabase/supabase-js";

// Fills in missing student names using names found in uploaded score files.
// A name that is already saved is never replaced.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false } });

  // Only a logged-in admin may save names
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return res.status(401).send("Please log in");
  const { data: admin } = await db.from("admins").select("id").eq("id", user.id).maybeSingle();
  if (!admin) return res.status(403).send("Admins only");

  const names = req.body?.names || {};
  const matrics = Object.keys(names);
  let saved = 0;
  for (let i = 0; i < matrics.length; i += 100) {
    const { data, error } = await db.from("students")
      .select("id,matric_no,full_name").in("matric_no", matrics.slice(i, i + 100));
    if (error) return res.status(500).send(error.message);
    for (const s of data) {
      const old = String(s.full_name || "").trim();
      if (old && old.toUpperCase() !== s.matric_no) continue;
      const { error: e } = await db.from("students")
        .update({ full_name: names[s.matric_no] }).eq("id", s.id);
      if (e) return res.status(500).send(e.message);
      saved++;
    }
  }
  res.json({ saved });
}
