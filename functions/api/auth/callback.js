// GET /api/auth/callback – Discord sends the person back here after they log in.
// Reads their roles in the Noves server and decides if they're staff.
import { GUILD_ID, STAFF_ROLES, ALLOW_USERS, EDITOR_ROLES } from "../../../lib/config.js";
import { cookie, getCookie, redirect, sessionCookie, signToken, SESSION_DAYS } from "../../../lib/session.js";

const fail = (reason) => redirect(`/portal.html?error=${reason}`, [cookie("oauth_state", "", 0)]);

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (url.searchParams.get("error")) return fail("cancelled");
  if (!code || !state || state !== getCookie(request, "oauth_state")) return fail("state");
  if (!env.SESSION_SECRET || !env.DISCORD_CLIENT_SECRET) return fail("setup");

  try {
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: `${url.origin}/api/auth/callback`,
      }),
    });
    const token = await tokenRes.json();
    if (!token.access_token) return fail("token");
    const auth = { Authorization: `Bearer ${token.access_token}` };

    const user = await (await fetch("https://discord.com/api/users/@me", { headers: auth })).json();
    if (!user.id) return fail("user");

    let member = null;
    if (GUILD_ID) {
      const memberRes = await fetch(`https://discord.com/api/users/@me/guilds/${GUILD_ID}/member`, { headers: auth });
      if (memberRes.ok) member = await memberRes.json();
    }

    const roles = (member?.roles || []).filter((id) => STAFF_ROLES[id]).map((id) => STAFF_ROLES[id]);
    const staff = roles.length > 0 || ALLOW_USERS.includes(user.id);
    const editor = (member?.roles || []).some((id) => EDITOR_ROLES.includes(id));
    const profile = {
      id: user.id,
      name: member?.nick || user.global_name || user.username,
      username: user.username,
      avatar: user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128` : null,
      roles,
      staff,
      editor,
      inServer: !!member,
    };

    if (env.NOVES_KV) {
      const members = (await env.NOVES_KV.get("members", "json")) || {};
      members[user.id] = { ...profile, lastLogin: Date.now() };
      await env.NOVES_KV.put("members", JSON.stringify(members));
    }

    const session = await signToken({ ...profile, exp: Date.now() + SESSION_DAYS * 86400000 }, env.SESSION_SECRET);
    return redirect("/portal.html", [sessionCookie(session), cookie("oauth_state", "", 0)]);
  } catch {
    return fail("server");
  }
}
