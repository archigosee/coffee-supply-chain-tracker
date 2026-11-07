import { NextResponse } from "next/server"
import { getSession, hasPermission } from "@/lib/auth"
import { isPostgresMode } from "@/lib/db"
import { listBatches, registerBatchPg } from "@/lib/repo"

export const dynamic = "force-dynamic"

const off = () =>
  NextResponse.json({ error: "Postgres mode is off; batches live in the in-browser demo store" }, { status: 501 })

// GET /api/batches → all batches (signed-in users; pages filter by role/owner like the demo store does).
export async function GET() {
  if (!isPostgresMode()) return off()
  if (!(await getSession())) return NextResponse.json({ error: "Not signed in" }, { status: 401 })
  try {
    return NextResponse.json(await listBatches())
  } catch (err) {
    console.error("list batches failed", err)
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 })
  }
}

// POST /api/batches → register a batch for the signed-in farmer.
export async function POST(req: Request) {
  if (!isPostgresMode()) return off()
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 })
  if (!hasPermission(session.role, "batch:create")) return NextResponse.json({ error: "Not allowed" }, { status: 403 })

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const str = (k: string) => (typeof body?.[k] === "string" ? (body[k] as string).trim() : "")
  const num = (k: string) => Number(body?.[k])
  const quantityKg = num("quantityKg")
  if (!str("region") || !str("woreda") || !str("variety") || !/^\d{4}-\d{2}-\d{2}$/.test(str("harvestDate")) || !(quantityKg > 0)) {
    return NextResponse.json({ error: "region, woreda, variety, harvestDate (YYYY-MM-DD) and quantityKg > 0 are required" }, { status: 400 })
  }
  try {
    const batch = await registerBatchPg({
      farmerEmail: session.email,
      farmName: session.organizationName,
      region: str("region"),
      woreda: str("woreda"),
      kebele: str("kebele") || undefined,
      altitudeMeters: num("altitudeMeters") || undefined,
      variety: str("variety"),
      processingMethod: str("processingMethod") || undefined,
      harvestDate: str("harvestDate"),
      quantityKg,
    })
    return NextResponse.json(batch, { status: 201 })
  } catch (err) {
    console.error("register batch failed", err)
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 })
  }
}
