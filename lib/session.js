// Signed login cookies and small response helpers for the Cloudflare Pages Functions.

const enc = new TextEncoder();
const dec = new TextDecoder();
const SESSION_COOKIE = "noves_session";
export const SESSION_DAYS = 7;

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

const hmacKey = (secret) =>
  crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export async function signToken(data, secret) {
  const payload = b64url(enc.encode(JSON.stringify(data)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
}

export async function verifyToken(token, secret) {
  if (!token || !secret) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64url(sig), enc.encode(payload));
    if (!ok) return null;
    const data = JSON.parse(dec.decode(fromB64url(payload)));
    return data.exp && data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export function getCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

export const cookie = (name, value, maxAgeSeconds) =>
  `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSeconds}`;

export const sessionCookie = (token) => cookie(SESSION_COOKIE, token, SESSION_DAYS * 86400);
export const clearSessionCookie = () => cookie(SESSION_COOKIE, "", 0);

export const getSession = (request, env) => verifyToken(getCookie(request, SESSION_COOKIE), env.SESSION_SECRET);

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });

export const redirect = (location, setCookies = []) => {
  const headers = new Headers({ Location: location });
  for (const c of setCookies) headers.append("Set-Cookie", c);
  return new Response(null, { status: 302, headers });
};

// Returns the session for a logged-in staff member, or a Response to send back instead.
export async function requireStaff(request, env) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "Not logged in" }, 401);
  if (!session.staff) return json({ error: "Staff only" }, 403);
  return session;
}

// Same, but only for Owner, Co-Owner and Website Builder (who can edit the website).
export async function requireEditor(request, env) {
  const session = await requireStaff(request, env);
  if (session instanceof Response) return session;
  if (!session.editor) return json({ error: "Only Owner, Co-Owner and Website Builder can edit the website" }, 403);
  return session;
}

// Only accept JSON bodies for staff changes (blocks cross-site form posts).
export async function readJson(request) {
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return null;
  try {
    return await request.json();
  } catch {
    return null;
  }
}
