# Noves Transport – staff login setup

This puts the website on **Cloudflare Pages** (free) so the **Discord staff login**, the **staff portal** and the **live funds** work.
It takes about 20 minutes. You need:
- access to the GitHub repo `XPMaster4865/novestransport`
- a free Cloudflare account
- a Discord account (no server admin needed, no bot)
- (optional) access to the BotGhost dashboard, for funds from the Discord channel

When it's done, staff go to the website → **Staff login** (bottom of the page) → **Login with Discord**.

---

## Part 1 – Discord application (5 min)

This is *not* a bot – it never joins the server. It only lets the website ask Discord "who is this and what roles do they have?".

1. Go to https://discord.com/developers/applications → **New Application** → name it `Noves Website` → **Create**.
2. Left menu → **OAuth2**.
3. Copy the **Client ID** – you'll need it in Part 2.
4. Click **Reset Secret** → copy the **Client Secret**. **Keep it private – don't paste it in Discord or on the website.**
5. Leave this page open – you add the Redirect in Part 2, step 7.

---

## Part 2 – Cloudflare Pages (10 min)

**a) Storage**
1. Log in at https://dash.cloudflare.com
2. **Storage & Databases → KV → Create**, name it `noves-data`.

**b) The site**
1. **Compute (Workers) → Workers & Pages → Create → Pages → Connect to Git**.
2. Connect GitHub and pick `XPMaster4865/novestransport`.
3. Build settings: Framework preset **None**, Build command **(leave empty)**, Build output directory **`/`**.
4. Click **Save and Deploy**. When it finishes you get an address like `https://novestransport.pages.dev` – copy it.

**c) Settings** – open the project → **Settings**:
1. **Bindings → Add → KV namespace**: Variable name `NOVES_KV`, namespace `noves-data`.
2. **Variables and Secrets → Add** these (choose **Secret** for the last three):

| Name | Value |
|---|---|
| `DISCORD_CLIENT_ID` | the Client ID from Part 1 |
| `DISCORD_CLIENT_SECRET` | the Client Secret from Part 1 (**Secret**) |
| `SESSION_SECRET` | make up a long random password, 30+ characters (**Secret**) |
| `FUNDS_SECRET` | make up another long password – only needed for BotGhost (**Secret**) |

3. Go to **Deployments** → on the latest one click **⋯ → Retry deployment** so the settings take effect.

**d) Tell Discord the address**
- Back in the Discord developer page → **OAuth2 → Redirects → Add Redirect**:
  `https://novestransport.pages.dev/api/auth/callback` (use your own address from step b4) → **Save Changes**.

---

## Part 3 – Send these IDs to whoever edits the site (2 min)

IDs aren't secret. In Discord: **Settings → Advanced → Developer Mode ON**.
- **Server ID**: right-click the Noves server icon → **Copy Server ID**
- **Each staff role**: Server Settings → Roles → right-click a role → **Copy Role ID** (e.g. NT | Owner, NT | Co owner, NT | Admin, NT | Mod, Staff key, NT | livery designer, NT | media, NT | Route maker, NT | Sever helper)
- **Anyone who should always get in** without a staff role: right-click their name → **Copy User ID**

They go into `lib/config.js`. Until they're filled in, people can log in but nobody counts as staff.

**Never send:** the Client Secret, `SESSION_SECRET` or `FUNDS_SECRET`.

---

## Part 4 – (optional) Funds from the Discord channel via BotGhost

1. In BotGhost → **Events** → add **Message Sent**, with a condition: **Channel** is the funds channel.
2. Add action **Send an API Request**:
   - Method `POST`
   - URL `https://novestransport.pages.dev/api/funds`
   - Header `X-Secret` = your `FUNDS_SECRET`
   - Header `Content-Type` = `application/json`
   - Body `{"content": "MESSAGE"}` – replace MESSAGE with BotGhost's message content variable
3. Test: post `Balance: 14635 credits` in the funds channel, then open `https://novestransport.pages.dev/api/funds`.

Staff can also just type the balance in the staff portal.

---

## What staff can do in the portal

- Update the company funds balance
- Set (or clear) Driver of the Week – shows on the main site
- See everyone who has logged in and their roles

The GitHub Pages address (`xpmaster4865.github.io/novestransport`) keeps working, but the login only works on the Cloudflare address.
