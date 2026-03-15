# EmergencyContacts

A Cloudflare Workers app that serves a password-protected list of emergency contacts.

## Architecture

Single worker file (`src/index.js`) handles everything:
- `GET /` — serves the inline HTML/CSS/JS UI (no external assets)
- `POST /api/verify` — validates password, returns contacts JSON on success

No framework, no bundler, no runtime dependencies. Wrangler is the only devDependency.

## Secrets

Two environment secrets are required (never hardcoded):

| Secret | Description |
|---|---|
| `APP_PASSWORD` | Password the user must enter to see contacts |
| `EMERGENCY_CONTACTS` | JSON array of contact objects (see schema below) |

**Local dev:** copy `.dev.vars.example` → `.dev.vars` and fill in real values. Wrangler loads this automatically.

**Production:** set with `wrangler secret put APP_PASSWORD` and `wrangler secret put EMERGENCY_CONTACTS`.

### Contact object schema

```json
[
  { "name": "Police", "phone": "110", "note": "Emergency" },
  { "name": "Alice Smith", "phone": "+49-555-0100", "email": "alice@example.com" }
]
```

Fields per contact: `name` (required), `phone`, `email`, `note` (all optional strings).

## Commands

```bash
npm install       # install wrangler
npm run dev       # local dev at http://localhost:8787
npm run deploy    # deploy to Cloudflare Workers
```

## Security notes

- Contacts are never embedded in the HTML response — only returned after password verification.
- Password comparison is a strict equality check in the Worker; contacts are never sent on failure.
- `.dev.vars` is git-ignored to prevent accidental secret commits.
