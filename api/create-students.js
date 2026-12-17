import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false } });

  // Only a logged-in admin may create accounts
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return res.status(401).send("Please log in");
  const { data: admin } = await db.from("admins").select("id").eq("id", user.id).maybeSingle();
  if (!admin) return res.status(403).send("Admins only");

  let created = 0;
  const failed = [];
  for (const s of req.body.students || []) {
    const matric = String(s.matric_no || "").trim().toUpperCase();
    const email = matric.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "@students.example.com";
    const { data, error } = await db.auth.admin.createUser(
      { email, password: s.password, email_confirm: true });
    if (error) { failed.push(`${matric}: ${error.message}`); continue; }
    const { error: e2 } = await db.from("students")
      .insert({ id: data.user.id, matric_no: matric, full_name: s.full_name });
    if (e2) { await db.auth.admin.deleteUser(data.user.id); failed.push(`${matric}: ${e2.message}`); }
    else created++;
  }
  res.json({ created, failed });
}
