// GET /api/me – who is logged in.
import { getSession, json } from "../../lib/session.js";

export async function onRequestGet({ request, env }) {
  const s = await getSession(request, env);
  if (!s) return json({ loggedIn: false });
  const { exp, ...profile } = s;
  return json({ loggedIn: true, ...profile });
}
