import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { createSession } from "@/lib/auth";
export const runtime = "nodejs";
export async function POST(req: Request) {
  try {
    const { email, password, displayName } = await req.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail) || String(password || "").length < 8)
      return NextResponse.json({ error: "Escribe un correo válido y una contraseña de al menos 8 caracteres." }, { status: 400 });
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      "INSERT INTO app_users(email,password_hash,display_name) VALUES($1,$2,$3) RETURNING id,email,display_name,palette",
      [cleanEmail, hash, String(displayName || "").trim().slice(0,60)]
    );
    await createSession(result.rows[0].id);
    return NextResponse.json({ user: result.rows[0], needsPalette: true });
  } catch (e: any) {
    if (e.code === "23505") return NextResponse.json({ error: "Ya existe una cuenta con ese correo. Inicia sesión." }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "No se pudo crear la cuenta. Inténtalo de nuevo." }, { status: 500 });
  }
}