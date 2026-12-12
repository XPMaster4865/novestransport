// GET /api/members – staff only: everyone who has logged in, newest first.
import { json, requireStaff } from "../../lib/session.js";

export async function onRequestGet({ request, env }) {
  const session = await requireStaff(request, env);
  if (session instanceof Response) return session;
  const members = env.NOVES_KV ? (await env.NOVES_KV.get("members", "json")) || {} : {};
  const list = Object.values(members).sort((a, b) => b.lastLogin - a.lastLogin);
  return json({ members: list });
}
