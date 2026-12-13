// GET  /api/content – public: About us, routes, fleet and photos.
// POST /api/content – Owner / Co-Owner / Website Builder save one section: JSON {"section": "routes", "data": [...]}
import { cleanSection, loadContent, uploadedIds, SECTIONS } from "../../lib/content.js";
import { json, readJson, requireEditor } from "../../lib/session.js";

export async function onRequestGet({ env }) {
  return json(await loadContent(env));
}

export async function onRequestPost({ request, env }) {
  if (!env.NOVES_KV) return json({ error: "Storage not set up" }, 500);
  const session = await requireEditor(request, env);
  if (session instanceof Response) return session;

  const body = await readJson(request);
  if (!body || !SECTIONS.includes(body.section)) return json({ error: "Bad request" }, 400);

  let clean;
  try {
    clean = cleanSection(body.section, body.data);
  } catch (e) {
    return json({ error: e.message }, 400);
  }

  const before = await loadContent(env);
  const after = { ...before, [body.section]: clean };
  await env.NOVES_KV.put("content", JSON.stringify(after));

  // Delete uploaded photos that are no longer used anywhere.
  const still = uploadedIds(after);
  for (const id of uploadedIds(before)) if (!still.has(id)) await env.NOVES_KV.delete(`img:${id}`);

  await env.NOVES_KV.put("content-log", JSON.stringify({ section: body.section, by: session.name, at: new Date().toISOString() }));
  return json({ ok: true, section: body.section, data: clean });
}
