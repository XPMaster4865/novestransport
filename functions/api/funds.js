// GET  /api/funds – public company balance.
// POST /api/funds – update it, either:
//   • from BotGhost: header X-Secret = FUNDS_SECRET, body = the Discord message text (or JSON {"content": "..."})
//   • from the staff portal: logged-in staff, JSON {"amount": 12345}
import { readAmount } from "../../lib/funds.js";
import { json, readJson, requireStaff } from "../../lib/session.js";

export async function onRequestGet({ env }) {
  const saved = env.NOVES_KV ? await env.NOVES_KV.get("funds", "json") : null;
  return json({ amount: saved?.amount ?? null, updated: saved?.updated ?? null });
}

export async function onRequestPost({ request, env }) {
  if (!env.NOVES_KV) return json({ error: "Storage not set up" }, 500);
  const secret = request.headers.get("X-Secret");
  let amount, by;

  if (secret !== null) {
    if (!env.FUNDS_SECRET || secret !== env.FUNDS_SECRET) return json({ error: "Wrong secret" }, 401);
    const raw = await request.text();
    let text = raw;
    try {
      const body = JSON.parse(raw);
      text = body.content ?? body.message ?? body.text ?? raw;
    } catch { /* plain text */ }
    amount = readAmount(text);
    if (amount === null) return json({ ok: false, reason: "No number in message – balance not changed" });
    by = "Discord";
  } else {
    const session = await requireStaff(request, env);
    if (session instanceof Response) return session;
    const body = await readJson(request);
    amount = Number(body?.amount);
    if (!Number.isInteger(amount) || amount < 0 || amount > 1e12) return json({ error: "Enter a whole number" }, 400);
    by = session.name;
  }

  const record = { amount, updated: new Date().toISOString(), by };
  await env.NOVES_KV.put("funds", JSON.stringify(record));
  return json({ ok: true, amount, updated: record.updated });
}
