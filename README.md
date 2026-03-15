# Emergency Contacts

A minimal, password-protected web app for sharing emergency contact lists. Designed to run on **Cloudflare Workers** — no server, no database, no build step.

The idea is simple: you have a list of people and numbers that a group needs access to (a team, a household, a community), but you don't want to expose them publicly. Anyone who knows the password can open the page and immediately call or email any contact.

![screenshot placeholder](https://via.placeholder.com/480x300?text=Emergency+Contacts+UI)

## How it works

1. The worker serves a single HTML page with a password field.
2. The user enters the password and submits it to `POST /api/verify`.
3. If the password matches, the worker returns the contacts as JSON and the page renders them — with tap-to-call buttons on mobile.
4. Contacts are **never sent to the browser** unless the password is correct.

Everything — HTML, CSS, JavaScript, and request handling — lives in one file: [src/index.js](src/index.js).

## Prerequisites

- A [Cloudflare account](https://dash.cloudflare.com/sign-up) (free tier is sufficient)
- [Node.js](https://nodejs.org/) installed locally
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (installed automatically via `npm install`)

## Quickstart

```bash
# 1. Clone the repo
git clone https://github.com/your-username/EmergencyContacts.git
cd EmergencyContacts

# 2. Install Wrangler
npm install

# 3. Set up local secrets
cp .dev.vars.example .dev.vars
# Edit .dev.vars with your password and contacts (see format below)

# 4. Run locally
npm run dev
# Open http://localhost:8787
```

## Contact format

Contacts are stored as a JSON array in the `EMERGENCY_CONTACTS` secret. Each contact supports:

| Field  | Required | Description              |
|--------|----------|--------------------------|
| `name` | Yes      | Display name             |
| `phone`| No       | Phone number (tap-to-call link) |
| `email`| No       | Email address (mailto link)    |
| `note` | No       | Short descriptive note   |

Example:

```json
[
  { "name": "Police",      "phone": "110",          "note": "Emergency" },
  { "name": "Alice Smith", "phone": "+49-555-0100", "email": "alice@example.com" },
  { "name": "Bob Jones",   "phone": "+49-555-0101", "note": "After-hours only" }
]
```

## Deploying to Cloudflare Workers

```bash
# Authenticate with Cloudflare (one-time)
npx wrangler login

# Set production secrets
npx wrangler secret put APP_PASSWORD
npx wrangler secret put EMERGENCY_CONTACTS

# Deploy
npm run deploy
```

After deploying, Wrangler prints your Worker URL (e.g. `https://emergency-contacts.your-subdomain.workers.dev`). Share that URL and the password with whoever needs access.

To use a custom domain, assign a route in the Cloudflare dashboard under **Workers & Pages → your worker → Settings → Triggers**.

## Updating contacts

Contacts live entirely in the `EMERGENCY_CONTACTS` secret — there is no database to manage. To update:

```bash
npx wrangler secret put EMERGENCY_CONTACTS
# Paste the new JSON array when prompted
```

The change takes effect immediately; no redeployment needed.

## Security notes

- Contacts are never included in the HTML response — they are only returned after a correct password is submitted.
- The password check is a strict equality comparison in the Worker; there is no rate-limiting by default. For high-security use cases, consider adding Cloudflare Access in front of the Worker.
- Keep `.dev.vars` out of version control (it is already listed in `.gitignore`).

## Project structure

```
src/index.js          # entire Worker — HTML, routing, password check
wrangler.toml         # Cloudflare Workers config
.dev.vars.example     # template for local secrets
package.json          # single devDependency: wrangler
```

## License

MIT
