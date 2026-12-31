import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { createHash } from "node:crypto";
import { pool } from "@/lib/db";
const COOKIE = "cw_session";
const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET || "development-only-change-this-secret");
export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(secret());
  const hash = createHash("sha256").update(token).digest("hex");
  await pool.query("INSERT INTO app_sessions(user_id, token_hash, expires_at) VALUES($1,$2, now() + interval '30 days')", [userId, hash]);
  cookies().set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}
export async function getUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    const hash = createHash("sha256").update(token).digest("hex");
    const result = await pool.query(
      "SELECT u.id, u.email, u.display_name, u.palette FROM app_users u JOIN app_sessions s ON s.user_id=u.id WHERE u.id=$1 AND s.token_hash=$2 AND s.expires_at > now()",
      [payload.sub, hash]
    );
    return result.rows[0] || null;
  } catch { return null; }
}
export async function endSession() {
  const token = cookies().get(COOKIE)?.value;
  if (token) {
    const hash = createHash("sha256").update(token).digest("hex");
    await pool.query("DELETE FROM app_sessions WHERE token_hash=$1", [hash]);
  }
  cookies().delete(COOKIE);
}