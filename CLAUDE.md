# CLAUDE.md: Coffee Supply-Chain Tracker

## 1. What it is
- Farm-to-cup traceability for Ethiopian coffee: farmers register batches, ownership moves along the chain (coop → washing station → exporter → ...), and anyone can verify a batch code publicly.
- Originally generated with v0. Ledger is SIMULATED (fake hashes), no real blockchain.
- Demo MVP goal: role logins, register batch, transfer batch, public verify, all working on seeded demo data with no DB; deployed on Vercel.

## 2. Stack
- Next.js 16.0.10 (App Router), React 19.2, TypeScript 5, Tailwind 4, Radix UI (shadcn-style `components/ui`), sonner toasts, recharts.
- Package manager: pnpm (v12 on this machine). `pnpm-workspace.yaml` allows build scripts for `@tailwindcss/oxide` and `sharp`.
- PostgreSQL 16 (optional, `pg` 8.23): schema `scripts/001`, seed `scripts/002`; only used when `DATA_MODE=postgres` (all flows: batches, transfers, confirm, certs, verify).

## 3. Commands (Windows, Git Bash)
- Install: `pnpm install`
- Dev: `pnpm dev` (http://localhost:3000)
- Type-check: `npx tsc --noEmit` (next.config has `ignoreBuildErrors: true`, so run this yourself)
- Test: `pnpm test` (Node 22.18+, no server)
- Build: `pnpm build`
- Local DB: `docker compose up -d` (port 54329; reset/reseed: `docker compose down -v && docker compose up -d`)
- Dev on Postgres: `DATA_MODE=postgres NEXT_PUBLIC_DATA_MODE=postgres DATABASE_URL=postgres://coffee:coffee_dev_only@localhost:54329/coffee npx next dev -p 3011` (see `.env.example`)
- Deploy: `vercel --prod --yes` (linked to project coffee-origins-demo; Git integration disconnected on purpose, deploy manually)

## 4. Key paths
- `lib/auth.ts`: demo users + cookie session (JSON cookie, not signed; demo only)
- `lib/demo-store.ts`: client-side demo store (seed batches, register/transfer/lookup, localStorage key `coffee-demo-store-v1`)
- `lib/types.ts`: domain types, ROLE_PERMISSIONS, status transitions, en/am translations
- `lib/db.ts` (pg Pool, `isPostgresMode()`), `lib/repo.ts` (Postgres verbs + RepoError), `lib/api-helpers.ts` (requirePg/repoFailure guards)
- `app/api/{verify,batches,transfers,transfers/[id]/confirm,certifications}/route.ts`
- `lib/data-source.ts`: client switch (demo store vs /api): useBatches/useTransfers/useCertifications + async register/transfer/confirm/issue (throw on error). Components import from HERE
- `lib/blockchain.ts`: old server-side ledger sim (node crypto); unused by UI
- `app/(auth)/login/page.tsx`, `app/api/auth/{login,logout}/route.ts`
- `app/dashboard/page.tsx`: picks a role dashboard from `components/dashboards/*`
- `app/dashboard/batches/batches-client.tsx`: batch list, register/transfer dialogs, Reset demo data
- `components/dialogs/{register,transfer}-batch-dialog.tsx`, `issue-cert-dialog.tsx`: write via lib/data-source
- `components/batch-qr.tsx`: BatchQrCode (qrcode.react canvas → absolute /verify?code= URL) + BatchQrDialog (PNG download, copy link)
- `lib/public-batch.ts`: `findPublicBatch(code)`, the one lookup behind /verify and its chat (demo store + showcase batch ETH-SID-2024-001, or `/api/verify` in Postgres mode)
- `app/verify/page.tsx`: public verify
- `lib/batch-chat.ts`: instructions, guards and the `look_up_batch` tool of the /verify chat (tested in `tests/batch-chat.test.mjs`); `lib/batch-chat-copy.ts`: its English/Amharic words; `components/verify/batch-chat.tsx`: the AI Connect popup; `app/aiconnect/callback`: where its sign-in window returns

## 5. Architecture / data
- Server components check `getSession()` and redirect to /login; pages render client components.
- Data: batches, chain events, transfers, certifications in `lib/demo-store.ts` (useSyncExternalStore + localStorage, per browser).
- Transfer to demo recipients `coop1` → user 2 (coop@demo.com) and `exp1` → user 3 (exporter@demo.com), so it shows on their dashboard.
- Static/illustrative only: member farmer counts, user totals, system health, activity feeds.
- Routes: `/`, `/login`, `/verify`, `/dashboard`, `/dashboard/{batches,transfers,certifications,settings}`; API `POST /api/auth/login`, `POST /api/auth/logout`; Postgres mode only (else 501): `GET|POST /api/batches`, `GET|POST /api/transfers`, `POST /api/transfers/:id/confirm`, `GET|POST /api/certifications`, `GET /api/verify?code=`.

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

## 7b. Postgres backend (polish item 6, DONE 2026-11-08: all 4 steps; hosted DB waits on Kaleab)
- Mode switch: `DATA_MODE=postgres` + `DATABASE_URL` → Postgres; unset → demo store (deployed default, no env vars on Vercel).
- Dev DB: `docker-compose.yml` with postgres:16, mounts `scripts/` into `/docker-entrypoint-initdb.d` (001 schema + new 002 seed mirroring demo-store seed).
- Server: `lib/db.ts` (`pg` Pool), `lib/repo.ts` with the same verbs as demo-store (list/register/transfer/confirm/certify/findByCode).
- API: `batches` (GET, POST), `transfers` (GET, POST), `transfers/[id]/confirm`, `certifications` (GET, POST), `verify?code=`.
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
- Seed batch dates are `new Date()` at load; harvest dates are fixed. Seed cert issued/expiry dates are relative to today (demo `daysFromNow`, SQL `CURRENT_DATE ± n`) so they never go stale.
- Seed SQL only runs on a fresh volume: after editing scripts/*.sql do `docker compose down -v` first.
- `/api/verify` returns 501 when Postgres mode is off; the verify page only calls it when `NEXT_PUBLIC_DATA_MODE=postgres`.
- Postgres mode maps DB user UUIDs to app ids by email (`demoUserIdForEmail` in lib/auth.ts); washing@/importer@ have no app login.
- Postgres transfers only to recipients with a users row (`RECIPIENT_EMAILS` in lib/repo.ts: coop1, ws2, exp1, imp1); others get a 400.
- Dashboards' counts/activity (`components/dashboards/*`) still read `useDemoStore` in both modes (illustrative).
- `server-only` isn't a package (Next aliases it), so tsx smoke tests of lib/repo.ts need a copy with that import stripped.
- Postgres smoke test (no server): copy lib/db.ts + lib/repo.ts to scratch, strip server-only, import with file:/// URLs, run with tsx + DATA_MODE/DATABASE_URL.

- /verify chat: `NEXT_PUBLIC_TENSORPASS_SITE_KEY` is inlined at build time, so rebuild after setting it. The key is tied to one domain (plus localhost).
- `lib/batch-chat.ts` must stay free of `@/` and runtime package imports: the test loads it in plain Node.

## 9. Last updated
- 2026-12-25: chat on /verify with TensorPass AI Connect.
- 2026-11-08: Postgres steps 3-4: transfer/confirm/certify repo + API + data-source hooks; dialogs/pages switched; README section. Repo smoke-tested on local DB.
