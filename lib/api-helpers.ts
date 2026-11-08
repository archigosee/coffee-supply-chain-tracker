import "server-only"
import { NextResponse } from "next/server"
import { getSession, hasPermission, type Session } from "./auth"
import { isPostgresMode } from "./db"
import { RepoError } from "./repo"

// Shared guards for the Postgres-mode API routes.

/** Returns the session, or a response to send back (501 demo mode / 401 / 403). */
export async function requirePg(permission?: string): Promise<Session | NextResponse> {
  if (!isPostgresMode()) {
    return NextResponse.json({ error: "Postgres mode is off; data lives in the in-browser demo store" }, { status: 501 })
  }
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 })
  if (permission && !hasPermission(session.role, permission)) return NextResponse.json({ error: "Not allowed" }, { status: 403 })
  return session
}

/** RepoError → its status; anything else → 503 (logged). */
export function repoFailure(what: string, err: unknown): NextResponse {
  if (err instanceof RepoError) return NextResponse.json({ error: err.message }, { status: err.status })
  console.error(`${what} failed`, err)
  return NextResponse.json({ error: "Database unavailable" }, { status: 503 })
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null)
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {}
}
