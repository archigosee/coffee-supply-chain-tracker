# Coffee Origins Tracker

[![ci](https://github.com/archigosee/coffee-supply-chain-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/archigosee/coffee-supply-chain-tracker/actions/workflows/ci.yml)

Farm-to-cup traceability for Ethiopian coffee. A farmer registers a harvest batch, ownership moves
down the chain (cooperative, washing station, exporter, importer, roaster, retailer), a certifier
attaches certificates, and anyone holding the bag can scan its QR code and see where it came from.

**Live demo:** [coffee-origins-demo.vercel.app](https://coffee-origins-demo.vercel.app) (log in with
any account below, password `demo`)

![Farmer dashboard](docs/screenshots/dashboard.png)

| Batches | Public verification |
| --- | --- |
| ![Batch list](docs/screenshots/batches.png) | ![Verify page](docs/screenshots/verify.png) |

## Demo accounts

| Email | Role |
| --- | --- |
| farmer@demo.com | Farmer |
| coop@demo.com | Cooperative admin |
| exporter@demo.com | Exporter |
| gov@demo.com | Government certifier |
| admin@demo.com | Platform admin |

A good path through it: log in as the farmer, register a batch and transfer it to Mulu Girma
(Yirgacheffe Coffee Cooperative). Log in as `coop@demo.com` and confirm the transfer. Then open
`/verify` and look the batch up by code, or generate its QR code from the batch list and scan it
with a phone. **Reset demo data** on the Batches page puts everything back.

## How it works

- **Two data modes, one set of components.** With no env vars the app runs on a seeded store in
  the browser (`localStorage`), which is how the public demo works with no database. Set
  `DATA_MODE=postgres` and the same screens read and write PostgreSQL through route handlers in
  `app/api`. Components only import from `lib/data-source.ts`, which picks the store or the API, so
  neither mode leaks into the UI code.
- **Plain SQL, no ORM.** `lib/repo.ts` uses `pg` with the same verbs as the demo store (register,
  transfer, confirm, certify, find by code). Schema and seed live in `scripts/001` and `scripts/002`
  and are loaded by Docker on first start.
- **Roles decide what you see.** Each role has its own dashboard and permissions
  (`ROLE_PERMISSIONS` in `lib/types.ts`); a transfer only completes when the receiving side confirms it.
- **Public verification.** `/verify?code=...` needs no login. Batch QR codes encode that URL and can
  be downloaded as PNG for printing on bags.
- **English and Amharic** across the dashboard, switchable from the sidebar.
- **Ask about a batch.** `/verify` has a chat that answers questions such as "where is this coffee
  from?" in English or Amharic, from the batch record. See below.

About the ledger: every event carries a hash, and the UI shows the chain, but in this version the
hashes are generated, not written to a real ledger. The demo says so on screen. Anchoring them
somewhere tamper-proof is the obvious next step, and I didn't want to claim it before it exists.

## The chat on /verify

The chat uses [AI Connect](https://github.com/tensorpass/aiconnect), so an answer runs on the visitor's
own AI account and this app holds no model key. With a TensorPass site key set, a visitor without an
account gets a few free answers first.

- The model gets one read-only tool, which returns the same public record the page shows
  (`lib/batch-chat.ts`). It is told to answer from that record only, and an unknown code comes back as
  "not found" with nothing to guess from.
- The tool runs in the page instead of on an MCP server. In demo mode the batches live in the visitor's
  browser, so a server could not see a batch they had just registered.
- Values the record lacks are sent as `null`, the farmer's name is left out, and every record carries a
  note that the ledger is simulated.
- AI Connect ships no Amharic, so the chat's Amharic wording is in `lib/batch-chat-copy.ts`.

To turn on the free answers, create a key for your domain at
[plan.tensorpass.app/sites](https://plan.tensorpass.app/sites) and set
`NEXT_PUBLIC_TENSORPASS_SITE_KEY` before you build. The key is public and also works on localhost.

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000, demo mode
```

On PostgreSQL instead:

```bash
docker compose up -d    # Postgres 16 on localhost:54329, loads scripts/001 + 002
DATA_MODE=postgres NEXT_PUBLIC_DATA_MODE=postgres \
  DATABASE_URL=postgres://coffee:coffee_dev_only@localhost:54329/coffee pnpm dev
```

Same demo logins. Reset the database with `docker compose down -v && docker compose up -d`. For a
hosted database (Supabase works), run the two SQL files in its editor and set the three variables
in your host's settings; `.env.example` has the shape. Never commit the URL.

## Checks

```bash
npx tsc --noEmit
pnpm test
pnpm build
```

`next build` is set to skip type errors, so CI runs `tsc` on its own first.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, Radix UI, `pg`, `qrcode.react`. The first
screens started from a v0 prototype; the data layer, flows, Postgres mode and QR codes came after.

## Not production-ready

- Sessions are unsigned demo cookies. Real use needs proper auth.
- The ledger is simulated, as above.
- Some dashboard tiles (member counts, activity feeds, system health) are illustrative.
