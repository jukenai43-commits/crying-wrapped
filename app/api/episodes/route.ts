import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { pool } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const result = await pool.query("SELECT * FROM crying_episodes WHERE user_id=$1 ORDER BY created_at DESC", [user.id]);
  return NextResponse.json({ episodes: result.rows });
}
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const b = await req.json();
  const precision = ["exact","approximate","unknown"].includes(b.datePrecision) ? b.datePrecision : "exact";
  const intensity = ["suave","moderada","intensa","devastadora"].includes(b.intensity) ? b.intensity : null;
  const category = String(b.category || "").trim().slice(0,80);
  const photo = String(b.photoUrl || "").trim();
  if (photo && (!/^data:image\\/(jpeg|png|webp|gif);base64,/i.test(photo) || photo.length > 4300000))
    return NextResponse.json({ error: "La fotografía debe ser JPG, PNG, WEBP o GIF y pesar máximo 3 MB." }, { status: 400 });
  if (!category || !intensity || (precision !== "unknown" && !b.eventDate))
    return NextResponse.json({ error: "Completa la fecha y la categoría del episodio." }, { status: 400 });
  const date = precision === "unknown" ? null : b.eventDate;
  if (b.contextType && b.contextName && String(b.contextName).trim()) {
    await pool.query("INSERT INTO crying_contexts(user_id,context_type,name) VALUES($1,$2,$3) ON CONFLICT(user_id,context_type,name) DO NOTHING", [user.id,String(b.contextType).slice(0,40),String(b.contextName).trim().slice(0,120)]);
  }
  const result = await pool.query(
    `INSERT INTO crying_episodes(user_id,event_date,date_precision,event_time,intensity,category,context_type,context_name,note,photo_url)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [user.id,date,precision,b.eventTime || null,intensity,category,b.contextType || null,String(b.contextName || "").trim().slice(0,120) || null,String(b.note || "").trim().slice(0,2000) || null,photo || null]
  );
  return NextResponse.json({ episode: result.rows[0] }, { status: 201 });
}
export async function DELETE(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const { id } = await req.json();
  await pool.query("DELETE FROM crying_episodes WHERE id=$1 AND user_id=$2", [id,user.id]);
  return NextResponse.json({ ok: true });
}