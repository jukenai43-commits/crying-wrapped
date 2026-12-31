import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { createSession } from "@/lib/auth";
export const runtime = "nodejs";
export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const result = await pool.query("SELECT id,email,password_hash,display_name,palette FROM app_users WHERE email=$1", [String(email || "").trim().toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(String(password || ""), user.password_hash)))
      return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
    await createSession(user.id);
    const { password_hash, ...safeUser } = user;
    return NextResponse.json({ user: safeUser, needsPalette: !user.palette });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "No se pudo iniciar sesión." }, { status: 500 });
  }
}