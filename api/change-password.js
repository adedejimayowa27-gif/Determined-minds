import { createClient } from "@supabase/supabase-js";

// Lets a logged-in student set their own password and marks it as changed,
// so from then on the result is only shown with that password.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false } });

  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return res.status(401).send("Please log in again");
  const { data: me } = await db.from("students").select("id").eq("id", user.id).maybeSingle();
  if (!me) return res.status(403).send("Students only");

  const password = String(req.body?.password || "");
  if (password.length < 8) return res.status(400).send("Password must be at least 8 characters.");

  const { error } = await db.auth.admin.updateUserById(user.id,
    { password, user_metadata: { ...user.user_metadata, pw_changed: true } });
  if (error) return res.status(400).send(error.message);
  res.json({ ok: true });
}
