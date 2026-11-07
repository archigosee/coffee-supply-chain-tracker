// Server-only Postgres access. Used only when DATA_MODE=postgres (demo store is the default).
import "server-only"
import { Pool, types } from "pg"

// NUMERIC/DECIMAL come back as strings by default; the app wants numbers.
types.setTypeParser(1700, (v) => (v === null ? null : Number(v)))

export function isPostgresMode(): boolean {
  return process.env.DATA_MODE === "postgres" && !!process.env.DATABASE_URL
}

const globalForPg = globalThis as unknown as { coffeePgPool?: Pool }

export function getPool(): Pool {
  if (!isPostgresMode()) throw new Error("Postgres mode is off (set DATA_MODE=postgres and DATABASE_URL)")
  if (!globalForPg.coffeePgPool) {
    // Hosted URLs (e.g. Supabase pooler) carry ?sslmode=require; local Docker needs no SSL.
    globalForPg.coffeePgPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  }
  return globalForPg.coffeePgPool
}
