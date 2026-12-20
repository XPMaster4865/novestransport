// GET  /api/goal – public: the next bus we're saving for and what it costs.
// POST /api/goal – staff set it: JSON {"bus": "E400 MMC", "target": 75000}; empty bus clears it.
// How far away we are is worked out on the page from the live funds balance.
import { json, readJson, requireStaff } from "../../lib/session.js";

export async function onRequestGet({ env }) {
  const saved = env.NOVES_KV ? await env.NOVES_KV.get("goal", "json") : null;
  return json(saved ? { bus: saved.bus, target: saved.target, updated: saved.updated } : { bus: null });
}

export async function onRequestPost({ request, env }) {
  if (!env.NOVES_KV) return json({ error: "Storage not set up" }, 500);
  const session = await requireStaff(request, env);
  if (session instanceof Response) return session;

  const body = await readJson(request);
  if (!body) return json({ error: "Bad request" }, 400);
  const bus = String(body?.bus ?? "").replace(/\s+/g, " ").trim().slice(0, 60);

  if (!bus) {
    await env.NOVES_KV.delete("goal");
    return json({ ok: true, cleared: true });
  }
  const target = Number(body?.target);
  if (!Number.isInteger(target) || target < 1 || target > 100000000) {
    return json({ error: "Enter the bus price in credits (a whole number)" }, 400);
  }
  const record = { bus, target, updated: new Date().toISOString(), by: session.name };
  await env.NOVES_KV.put("goal", JSON.stringify(record));
  return json({ ok: true, bus, target });
}
