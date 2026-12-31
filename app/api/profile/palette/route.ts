import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { pool } from "@/lib/db";
const palettes = ["vintage-memories","cherry-diary","denim-days","olive-memories","purple-haze"];
export async function PATCH(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const { palette } = await req.json();
  if (!palettes.includes(palette)) return NextResponse.json({ error: "Paleta no válida." }, { status: 400 });
  await pool.query("UPDATE app_users SET palette=$1 WHERE id=$2", [palette,user.id]);
  return NextResponse.json({ ok: true, palette });
}