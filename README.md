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

Next.js 16, React 19, TypeScript, Tailwind 4, Radix UI. A PostgreSQL schema for a real backend is in `scripts/001-create-tables.sql` (not used by the demo).
