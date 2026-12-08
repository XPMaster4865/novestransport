# Noves Transport website – setup steps

There are 3 parts. Takes about 15 minutes. You need:
- access to the **GitHub** repo `XPMaster4865/novestransport`
- a free **Cloudflare** account
- access to the **BotGhost** dashboard for the Noves bot

---

## Part 1 – Put the website online (GitHub Pages)

1. Open https://github.com/XPMaster4865/novestransport/settings/pages
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to **main** and the folder to **/ (root)**. Click **Save**.
4. Wait 1–2 minutes. The site is at **https://xpmaster4865.github.io/novestransport/**

---

## Part 2 – Cloudflare (stores the funds number)

**a) Make the storage**
1. Sign up / log in at https://dash.cloudflare.com
2. In the left menu go to **Storage & Databases → KV**.
3. Click **Create**, name it `noves-funds`, click **Add**.

**b) Make the Worker**
1. In the left menu go to **Compute (Workers) → Workers & Pages**.
2. Click **Create** → **Create Worker** (Start with Hello World).
3. Name it `noves-funds`, click **Deploy**.
4. Click **Edit code**. Delete everything in the editor.
5. Open https://github.com/XPMaster4865/novestransport/blob/main/worker/funds-worker.js , click the **Copy raw file** button, and paste it into the editor.
6. Click **Deploy**.

**c) Connect the storage**
1. Go back to the Worker → **Settings** → **Bindings** → **Add** → **KV namespace**.
2. Variable name: `FUNDS` (capitals). KV namespace: `noves-funds`. Click **Add/Deploy**.

**d) Add the password**
1. Worker → **Settings** → **Variables and Secrets** → **Add**.
2. Type: **Secret**. Name: `FUNDS_SECRET`. Value: make up a long password (e.g. 20+ random letters and numbers).
3. Click **Deploy**. **Don't share this password with anyone** – it's only for BotGhost.

**e) Copy the address**
- On the Worker's page, copy its address. It looks like `https://noves-funds.SOMETHING.workers.dev`
- Test it: open that address with `/funds` on the end in your browser. You should see `{"amount":null,"updated":null}` – that means it's working.

---

## Part 3 – BotGhost (sends new funds messages to Cloudflare)

1. Open the bot in https://dashboard.botghost.com → **Events**.
2. Add a new event: **Message Sent** (the one that fires when a new message is posted).
3. Add a **condition**: **Channel** equals the **funds channel**. (Important – otherwise every message in the server gets sent.)
4. Add the action **Send an API Request** and fill it in:

| Setting | Value |
|---|---|
| Method | `POST` |
| URL | `https://noves-funds.SOMETHING.workers.dev/funds` (your address from Part 2e + `/funds`) |
| Header 1 | Name `X-Secret` – Value: the password from Part 2d |
| Header 2 | Name `Content-Type` – Value: `application/json` |
| Body | `{"content": "MESSAGE"}` – replace MESSAGE with BotGhost's **message content** variable (pick it from the variables list) |

5. Save the event.

**Test it:** post a message in the funds channel like `Balance: 10564 credits`, then open `https://noves-funds.SOMETHING.workers.dev/funds` – it should now show `"amount":10564`.

---

## Last step

Send the Worker address (`https://noves-funds.SOMETHING.workers.dev`) to whoever manages the website code, so it can be connected to the Funds section. **Don't send the password.**

### How the number is read from a message
- A number next to **total / balance / funds / now**, or followed by **credits**, is used.
  `+500 deposited, total 11,064` → **11064**
- Otherwise the **last number** in the message is used.
- Messages with no number (e.g. "thanks!") don't change anything.
