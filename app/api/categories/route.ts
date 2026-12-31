import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { pool } from "@/lib/db";
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const result = await pool.query("SELECT * FROM custom_categories WHERE user_id=$1 ORDER BY name", [user.id]);
  return NextResponse.json({ categories: result.rows });
}
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const { name } = await req.json();
  const clean = String(name || "").trim().slice(0,60);
  if (!clean) return NextResponse.json({ error: "Escribe un nombre." }, { status: 400 });
  try {
    const result = await pool.query("INSERT INTO custom_categories(user_id,name) VALUES($1,$2) RETURNING *", [user.id,clean]);
    return NextResponse.json({ category: result.rows[0] }, { status: 201 });
  } catch (e: any) {
    if (e.code === "23505") return NextResponse.json({ error: "Esa categoría ya existe." }, { status: 409 });
    return NextResponse.json({ error: "No se pudo guardar." }, { status: 500 });
  }
}