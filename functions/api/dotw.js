// GET  /api/dotw – public Driver of the Week.
// POST /api/dotw – staff set it: JSON {"name": "...", "note": "..."}; empty name clears it.
import { json, readJson, requireStaff } from "../../lib/session.js";

export async function onRequestGet({ env }) {
  const saved = env.NOVES_KV ? await env.NOVES_KV.get("dotw", "json") : null;
  return json(saved ? { name: saved.name, note: saved.note, updated: saved.updated } : { name: null });
}

export async function onRequestPost({ request, env }) {
  if (!env.NOVES_KV) return json({ error: "Storage not set up" }, 500);
  const session = await requireStaff(request, env);
  if (session instanceof Response) return session;

  const body = await readJson(request);
  if (!body) return json({ error: "Bad request" }, 400);
  const name = String(body?.name ?? "").trim().slice(0, 60);
  const note = String(body?.note ?? "").trim().slice(0, 300);

  if (!name) {
    await env.NOVES_KV.delete("dotw");
    return json({ ok: true, cleared: true });
  }
  const record = { name, note, updated: new Date().toISOString(), by: session.name };
  await env.NOVES_KV.put("dotw", JSON.stringify(record));
  return json({ ok: true, name, note });
}
