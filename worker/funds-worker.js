// Noves Transport – funds updater (Cloudflare Worker)
//
// BotGhost sends every NEW message from the funds channel here.
// This Worker pulls the credit balance out of the message, saves it,
// and the website reads it back.
//
//   POST /funds   (from BotGhost)  header  X-Secret: <FUNDS_SECRET>
//                                  body    the message text (plain text or JSON {"content": "..."})
//   GET  /funds   (from website)   ->      {"amount": 10564, "updated": "2026-12-08T21:00:00.000Z"}
//
// Needs in Cloudflare:
//   - a KV namespace bound as  FUNDS
//   - a secret called          FUNDS_SECRET  (any long password; the same one goes in BotGhost)

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Secret",
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });

// Finds the balance in a message such as:
//   "Balance: 10,564 credits"   "Funds now 10564"   "+500 deposited, total 11,064"
// Rules: a number next to the words total/balance/funds/credits wins; otherwise the LAST number.
export function readAmount(text) {
  if (!text) return null;
  const clean = String(text).replace(/<[@#&!]*\d+>/g, " "); // ignore Discord mentions like <@123456>
  const num = "(\\d{1,3}(?:[,\\s]\\d{3})+|\\d+)(?:\\.\\d+)?";
  const toInt = (s) => parseInt(s.replace(/[,\s]/g, ""), 10);

  const keyed = [
    new RegExp(`(?:total|balance|funds?|now)\\s*[:=\\-]?\\s*(?:is\\s*)?${num}`, "i"),
    new RegExp(`${num}\\s*(?:credits?|cr)\\b`, "i"),
  ];
  for (const re of keyed) {
    const m = clean.match(re);
    if (m) return toInt(m[1]);
  }
  const all = [...clean.matchAll(new RegExp(num, "g"))];
  return all.length ? toInt(all[all.length - 1][1]) : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (url.pathname !== "/funds") return json({ error: "Not found" }, 404);

    if (request.method === "GET") {
      const saved = await env.FUNDS.get("balance", "json");
      return json(saved || { amount: null, updated: null });
    }

    if (request.method === "POST") {
      if (!env.FUNDS_SECRET || request.headers.get("X-Secret") !== env.FUNDS_SECRET) {
        return json({ error: "Wrong secret" }, 401);
      }
      const raw = await request.text();
      let text = raw;
      try {
        const body = JSON.parse(raw);
        text = body.content ?? body.message ?? body.text ?? raw;
      } catch { /* plain text body */ }

      const amount = readAmount(text);
      if (amount === null) return json({ ok: false, reason: "No number in message – balance not changed" });

      const record = { amount, updated: new Date().toISOString() };
      await env.FUNDS.put("balance", JSON.stringify(record));
      return json({ ok: true, ...record });
    }

    return json({ error: "Method not allowed" }, 405);
  },
};
