# Coffee Origins Tracker

Farm-to-cup traceability for Ethiopian coffee. Farmers register harvest batches, ownership moves along the supply chain (cooperative → washing station → exporter → importer → roaster → retailer), and anyone can verify a batch by its code.

> **Demo MVP.** Data is seeded and stored in your browser (localStorage). The "blockchain" ledger is simulated with fake hashes. No database or keys are needed.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Demo logins (password: `demo`)

| Email | Role |
| --- | --- |
| farmer@demo.com | Farmer |
| coop@demo.com | Cooperative admin |
| exporter@demo.com | Exporter |
| gov@demo.com | Government certifier |
| admin@demo.com | Platform admin |

## Try the core flow

1. Log in as **farmer@demo.com**, open **Batches**, click **Register New Batch**.
2. Transfer the batch to **Mulu Girma (Yirgacheffe Coffee Cooperative)**.
3. Log out, log in as **coop@demo.com**: the batch is in their list.
4. Open **/verify** and search the batch code (or the showcase code `ETH-SID-2024-001`).
5. **Reset demo data** on the Batches page restores the seed.

## Build

```bash
npx tsc --noEmit
pnpm build
```

## Stack

Next.js 16, React 19, TypeScript, Tailwind 4, Radix UI. Optional PostgreSQL 16 backend (`pg`), see below.

## Optional: run on PostgreSQL

Demo mode (no env vars) keeps everything in the browser and is what the public deploy uses. To run the same app on a real database:

```bash
docker compose up -d   # Postgres 16 on localhost:54329, loads scripts/001 (schema) + scripts/002 (seed)
DATA_MODE=postgres NEXT_PUBLIC_DATA_MODE=postgres   DATABASE_URL=postgres://coffee:coffee_dev_only@localhost:54329/coffee pnpm dev
```

- Same demo logins. Batches, transfers, confirmations, certificates and `/verify` then read and write Postgres through
  `/api/batches`, `/api/transfers`, `/api/transfers/:id/confirm`, `/api/certifications` and `/api/verify`.
- Transfer recipients with a database account: Mulu Girma (coop), Tigist Hailu (washing), Sara Tesfaye (exporter), Hans Mueller (importer).
- Reset the database: `docker compose down -v && docker compose up -d`.
- Hosted (e.g. Supabase): run `scripts/001` and `scripts/002` in its SQL editor, then set `DATA_MODE`, `NEXT_PUBLIC_DATA_MODE`
  and `DATABASE_URL` (pooler URL with `?sslmode=require`) in the host's env settings. Never commit the URL. See `.env.example`.
- The ledger is still simulated (hashes only), and sessions are unsigned demo cookies: not for production use.
