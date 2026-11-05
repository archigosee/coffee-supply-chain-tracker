# CLAUDE.md: Coffee Supply-Chain Tracker

## 1. What it is
- Farm-to-cup traceability for Ethiopian coffee: farmers register batches, ownership moves along the chain (coop → washing station → exporter → ...), and anyone can verify a batch code publicly.
- Originally generated with v0. Ledger is SIMULATED (fake hashes), no real blockchain.
- Demo MVP goal: role logins, register batch, transfer batch, public verify, all working on seeded demo data with no DB; deployed on Vercel.

## 2. Stack
- Next.js 16.0.10 (App Router), React 19.2, TypeScript 5, Tailwind 4, Radix UI (shadcn-style `components/ui`), sonner toasts, recharts.
- Package manager: pnpm (v12 on this machine). `pnpm-workspace.yaml` allows build scripts for `@tailwindcss/oxide` and `sharp`.
- PostgreSQL schema exists (`scripts/001-create-tables.sql`) but is NOT used by the demo.

## 3. Commands (Windows, Git Bash)
- Install: `pnpm install`
- Dev: `pnpm dev` (http://localhost:3000)
- Type-check: `npx tsc --noEmit` (next.config has `ignoreBuildErrors: true`, so run this yourself)
- Build: `pnpm build`
- Deploy: `vercel --prod --yes` (linked to project coffee-origins-demo; Git integration disconnected on purpose, deploy manually)

## 4. Key paths
- `lib/auth.ts`: demo users + cookie session (JSON cookie, not signed; demo only)
- `lib/demo-store.ts`: client-side demo store (seed batches, register/transfer/lookup, localStorage key `coffee-demo-store-v1`)
- `lib/types.ts`: domain types, ROLE_PERMISSIONS, status transitions, en/am translations
- `lib/blockchain.ts`: old server-side ledger sim (node crypto); unused by UI
- `app/(auth)/login/page.tsx`, `app/api/auth/{login,logout}/route.ts`
- `app/dashboard/page.tsx`: picks a role dashboard from `components/dashboards/*`
- `app/dashboard/batches/batches-client.tsx`: batch list, register/transfer dialogs, Reset demo data
- `components/dialogs/{register,transfer}-batch-dialog.tsx`: write to the demo store
- `components/batch-qr.tsx`: BatchQrCode (qrcode.react canvas → absolute /verify?code= URL) + BatchQrDialog (PNG download, copy link)
- `app/verify/page.tsx`: public verify; looks up the demo store, plus the hardcoded showcase batch ETH-SID-2024-001

## 5. Architecture / data
- Server components check `getSession()` and redirect to /login; pages render client components.
- Data: batches, chain events, transfers, certifications in `lib/demo-store.ts` (useSyncExternalStore + localStorage, per browser).
- Transfer to demo recipients `coop1` → user 2 (coop@demo.com) and `exp1` → user 3 (exporter@demo.com), so it shows on their dashboard.
- Static/illustrative only: member farmer counts, user totals, system health, activity feeds.
- Routes: `/`, `/login`, `/verify`, `/dashboard`, `/dashboard/{batches,transfers,certifications,settings}`; API `POST /api/auth/login`, `POST /api/auth/logout`.

## 6. Conventions
- Demo logins: farmer@ / coop@ / exporter@ / gov@ / admin@demo.com, password `demo`.
- Client components with "use client"; `@/` path alias; toasts via `sonner`.
- All demo/mock data lives in `lib/demo-store.ts` (batches) and `lib/auth.ts` (users). Move other inline mocks there when touching them.

## 7. MVP checklist
- [x] Review + CLAUDE.md
- [x] Build passes (`pnpm build`)
- [x] Register batch persists and appears in lists (farmer)
- [x] Transfer batch changes owner/status (shows for coop/exporter)
- [x] Public verify finds any stored batch code
- [x] Deployed: https://coffee-origins-demo.vercel.app (Vercel project coffee-origins-demo)
- [x] README rewritten (how to run, demo logins)
- [x] Transfers page reads the store; recipient role can confirm pending transfers
- [x] Certifications page + gov certifier issues certs via the store (`components/dialogs/issue-cert-dialog.tsx`)
- [x] Live store counts on role dashboards; coop/exporter list held batches (`components/dashboard/owned-batches.tsx`)
- [x] DEMO MODE badge (app/layout.tsx)
- [x] Shareable `/verify?code=...` (auto-search; linked from batch details)
- [x] Real scannable QR per batch: "Generate QR" row action + inline in batch details (decoded with jsQR live)

## 7b. Postgres plan (polish item 6, IN PROGRESS: next session implements)
- Mode switch: `DATA_MODE=postgres` + `DATABASE_URL` → Postgres; unset → demo store (deployed default, no env vars on Vercel).
- Dev DB: `docker-compose.yml` with postgres:16, mounts `scripts/` into `/docker-entrypoint-initdb.d` (001 schema + new 002 seed mirroring demo-store seed).
- Server: `lib/db.ts` (`pg` Pool), `lib/repo.ts` with the same verbs as demo-store (list/register/transfer/confirm/certify/findByCode).
- API: `app/api/batches` (GET, POST), `[id]/transfer`, `transfers/[id]/confirm`, `certifications` (POST), `verify?code=`.
- Client: `lib/data-source.ts` picks demo-store hooks or fetch+SWR-style refresh by `NEXT_PUBLIC_DATA_MODE`; components switch imports to it.
- Steps: (1) compose + seed SQL + db.ts + verify route, (2) batches list/register, (3) transfer/confirm/certify, (4) README + gotchas.
- Hosted DB: Supabase (Kaleab, 2026-11-05). Use plain `pg` + `DATABASE_URL` (Supabase pooler string, `?sslmode=require`), no supabase-js, so local Docker and Supabase share one code path. Schema goes in via Supabase SQL editor (scripts/001, 002). Kaleab creates the project and sets DATABASE_URL + DATA_MODE in Vercel himself; never commit it.

## 8. Gotchas
- Store smoke test: `npx -y tsx <script>.mts` with a stub `window.localStorage`; import the store via a `file:///C:/...` URL.
- `vercel link` auto-connects the GitHub repo; run `vercel git disconnect --yes` (task rule: no Git integration).
- pnpm 12 fails install with ERR_PNPM_IGNORED_BUILDS unless `pnpm-workspace.yaml` allows builds (already added).
- `next build` skips type errors (`ignoreBuildErrors`), so always run `npx tsc --noEmit`.
- Demo store is per-browser: a batch registered as farmer is visible to coop only in the same browser.
- QR uses window.location.origin, so it renders after mount (placeholder on SSR).
- Seed batch dates are `new Date()` at load; harvest dates are fixed.

## 9. Last updated
- 2026-11-05: real QR codes (qrcode.react 4.2.0) on batches; deployed.
