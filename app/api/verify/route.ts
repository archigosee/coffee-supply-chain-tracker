import { NextResponse } from "next/server"
import { isPostgresMode } from "@/lib/db"
import { findPublicBatch } from "@/lib/repo"

export const dynamic = "force-dynamic"

// GET /api/verify?code=ETH-... → public batch view from Postgres. In demo mode the page uses the browser store instead.
export async function GET(req: Request) {
  if (!isPostgresMode()) {
    return NextResponse.json({ error: "Postgres mode is off; verify runs on the in-browser demo store" }, { status: 501 })
  }
  const code = new URL(req.url).searchParams.get("code")?.trim() ?? ""
  if (!/^[A-Za-z0-9-]{3,50}$/.test(code)) return NextResponse.json({ error: "Invalid batch code" }, { status: 400 })
  try {
    const batch = await findPublicBatch(code)
    if (!batch) return NextResponse.json({ error: "Batch not found" }, { status: 404 })
    return NextResponse.json(batch)
  } catch (err) {
    console.error("verify lookup failed", err)
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 })
  }
}
