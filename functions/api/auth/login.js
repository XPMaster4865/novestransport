// GET /api/auth/login – sends the person to Discord to log in.
import { cookie } from "../../../lib/session.js";

export async function onRequestGet({ request, env }) {
  const origin = new URL(request.url).origin;
  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    response_type: "code",
    redirect_uri: `${origin}/api/auth/callback`,
    scope: "identify guilds.members.read",
    state,
    prompt: "none",
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://discord.com/oauth2/authorize?${params}`,
      "Set-Cookie": cookie("oauth_state", state, 600),
    },
  });
}
