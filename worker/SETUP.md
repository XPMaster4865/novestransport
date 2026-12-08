# Live funds from Discord – setup

New message in the funds channel → BotGhost → Cloudflare Worker (saves the number) → website shows it.

Only **new** messages count. If a message has no number in it, the balance is left alone.

## How the number is found

- A number next to **total / balance / funds / now** or followed by **credits** is used, e.g.
  `Balance: 10,564 credits` → 10564, `+500 deposited, total 11,064` → 11064
- Otherwise the **last** number in the message is used.
- Mentions like `@someone` are ignored.

## 1. Cloudflare (free)

1. Sign up at https://dash.cloudflare.com.
2. **Storage & Databases → KV → Create** a namespace called `noves-funds`.
3. **Workers & Pages → Create → Create Worker**, name it `noves-funds`, click **Deploy**.
4. Click **Edit code**, delete everything, paste in all of `funds-worker.js`, click **Deploy**.
5. In the Worker's **Settings → Bindings → Add → KV namespace**: variable name `FUNDS`, namespace `noves-funds`.
6. In **Settings → Variables and Secrets → Add**: type **Secret**, name `FUNDS_SECRET`, value = a long random password you make up. Keep it private.
7. Copy the Worker's address (looks like `https://noves-funds.<you>.workers.dev`).

## 2. BotGhost

1. In your bot's dashboard open **Events** and add a **Message Sent / Message Create** event.
2. Add a **condition**: channel **is** your funds channel (otherwise every message in the server is sent).
3. Add the action **Send an API Request**:
   - Method: **POST**
   - URL: `https://noves-funds.<you>.workers.dev/funds`
   - Header: `X-Secret` = the same password as `FUNDS_SECRET`
   - Header: `Content-Type` = `application/json`
   - Body: `{"content": "<message content variable>"}` – pick BotGhost's variable for the message text from its variable list.
4. Save, then post a test message in the funds channel.

Check it worked by opening `https://noves-funds.<you>.workers.dev/funds` in a browser – it shows the saved number.

## 3. Website

In `index.html`, find `const FUNDS_URL = "";` and put the address in:

```js
const FUNDS_URL = "https://noves-funds.<you>.workers.dev/funds";
```

Until then the site shows the fixed number written in the Funds section.
