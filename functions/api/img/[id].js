// GET /api/img/<id> – a photo uploaded in the staff portal.
export async function onRequestGet({ params, env }) {
  const id = String(params.id || "");
  if (!/^[a-z0-9-]+$/.test(id) || !env.NOVES_KV) return new Response("Not found", { status: 404 });
  const { value, metadata } = await env.NOVES_KV.getWithMetadata(`img:${id}`, "arrayBuffer");
  if (!value) return new Response("Not found", { status: 404 });
  return new Response(value, {
    headers: {
      "Content-Type": metadata?.type || "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
