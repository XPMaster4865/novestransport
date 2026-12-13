// POST /api/upload – Owner / Co-Owner / Website Builder upload a photo (the image file as the body).
// Returns {"src": "api/img/<id>"} to use in the fleet or photos list.
import { json, requireEditor } from "../../lib/session.js";

const TYPES = ["image/webp", "image/jpeg", "image/png"];
const MAX_BYTES = 4 * 1024 * 1024;

export async function onRequestPost({ request, env }) {
  if (!env.NOVES_KV) return json({ error: "Storage not set up" }, 500);
  const session = await requireEditor(request, env);
  if (session instanceof Response) return session;

  const type = (request.headers.get("Content-Type") || "").split(";")[0].trim();
  if (!TYPES.includes(type)) return json({ error: "Photos must be WebP, JPG or PNG" }, 400);

  const bytes = await request.arrayBuffer();
  if (!bytes.byteLength) return json({ error: "Empty file" }, 400);
  if (bytes.byteLength > MAX_BYTES) return json({ error: "Photo is too big (max 4 MB)" }, 400);

  const id = crypto.randomUUID();
  await env.NOVES_KV.put(`img:${id}`, bytes, { metadata: { type, by: session.name } });
  return json({ ok: true, src: `api/img/${id}` });
}
