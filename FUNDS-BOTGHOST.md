# Updating the website funds from Discord (BotGhost)

When a new message is posted in the funds channel, BotGhost sends it to the website, and the funds number on the site updates by itself. This takes about 5 minutes.

## What you need
- Access to the Noves bot on **BotGhost**
- Access to the **Cloudflare** dashboard (to copy the funds password)

## Step 1 – Get the funds password from Cloudflare
1. Log in at https://dash.cloudflare.com
2. Go to **Workers & Pages** → **novestransport** → **Settings** → **Variables and Secrets**.
3. Find **FUNDS_SECRET**. You can't view a secret after saving it, so if nobody has it written down:
   - Click the pencil icon on it and type a new long password (letters and numbers, 30+ characters). Save.
   - Go to **Deployments** → latest one → **⋯** → **Retry deployment**.
   - Keep the password handy for Step 2. **Don't post it in Discord.**

## Step 2 – Set up BotGhost
1. Open the bot on https://botghost.com → **Events** → **New Event** → choose **Message Sent** (sometimes called "When a message is sent").
2. Add a condition: **Channel** is the **funds channel**.
3. Add the action **Send an API Request** and fill in:

| Field | Value |
|---|---|
| Method | `POST` |
| URL | `https://novestransport.pages.dev/api/funds` |
| Header 1 | Name `X-Secret`, Value = the password from Step 1 |
| Header 2 | Name `Content-Type`, Value `text/plain` |
| Body | BotGhost's **message content** variable (pick it from the variables list – usually `{event_content}`) |

4. Save the event.

## Step 3 – Test it
1. Post a message in the funds channel, e.g. `Balance: 14873 credits`
2. Open https://novestransport.pages.dev/api/funds – it should show `"amount":14873`.
3. The funds on the website will show the new number.

## Good to know
- The site takes the number next to **total**, **balance**, **funds** or **now**, or the number before **credits**. If none of those words are in the message, it uses the last number. Messages with no number are ignored.
- Only use the funds channel. Any number posted there will change the website.
- Staff can also change the funds by hand: website → **Staff login** → funds box.

## If it doesn't work
- **Number doesn't change:** check the URL and that the header is spelled `X-Secret` exactly.
- **"Wrong secret":** the password in BotGhost doesn't match Cloudflare. Set it again in both places, then do the **Retry deployment** step.
