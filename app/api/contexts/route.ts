import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { pool } from "@/lib/db";
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const result = await pool.query("SELECT id,context_type,name FROM crying_contexts WHERE user_id=$1 ORDER BY name", [user.id]);
  return NextResponse.json({ contexts: result.rows });
}