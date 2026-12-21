import { createClient } from "@supabase/supabase-js";

// Shows a student's result from the matric number alone,
// unless that student has changed their password (then the password is needed).
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Cache-Control", "no-store");
  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false } });

  const matric = String(req.body?.matric || "").trim().toUpperCase();
  if (!matric) return res.status(400).json({ error: "Enter your matric number." });

  const { data: me } = await db.from("students")
    .select("id,matric_no,full_name").eq("matric_no", matric).maybeSingle();
  if (!me) return res.status(404).json({ error: "No result available for this matric number." });

  const { data: u } = await db.auth.admin.getUserById(me.id);
  if (u?.user?.user_metadata?.pw_changed) return res.json({ needPassword: true });

  const { data, error } = await db.from("scores")
    .select("score,courses(code,unit),exams(name,created_at)").eq("student_id", me.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ me: { matric_no: me.matric_no, full_name: me.full_name }, data });
}
