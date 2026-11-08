import { NextResponse } from "next/server"
import { readJson, repoFailure, requirePg } from "@/lib/api-helpers"
import { listTransfers, transferBatchPg } from "@/lib/repo"
import { ROLE_PERMISSIONS, type UserRole } from "@/lib/types"

export const dynamic = "force-dynamic"

// GET /api/transfers → all transfers (pages split pending/confirmed and check the recipient).
export async function GET() {
  const s = await requirePg()
  if (s instanceof NextResponse) return s
  try {
    return NextResponse.json(await listTransfers())
  } catch (err) {
    return repoFailure("list transfers", err)
  }
}

// POST /api/transfers → hand a batch the signed-in user holds to a recipient.
export async function POST(req: Request) {
  const s = await requirePg("transfer:initiate")
  if (s instanceof NextResponse) return s
  const body = await readJson(req)
  const toRole = body.toRole as UserRole
  const batchId = typeof body.batchId === "string" ? body.batchId : ""
  const recipientId = typeof body.recipientId === "string" ? body.recipientId : ""
  if (!batchId || !recipientId || !(toRole in ROLE_PERMISSIONS)) {
    return NextResponse.json({ error: "batchId, recipientId and a valid toRole are required" }, { status: 400 })
  }
  try {
    const transfer = await transferBatchPg({
      batchId,
      fromEmail: s.email,
      fromRole: s.role,
      toRole,
      recipientId,
      quantityKg: Number(body.quantityKg) || 0,
      pricePerKg: Number(body.pricePerKg) || undefined,
      priceVisible: body.priceVisible === true,
      notes: typeof body.notes === "string" && body.notes.trim() ? body.notes.trim() : undefined,
    })
    return NextResponse.json(transfer, { status: 201 })
  } catch (err) {
    return repoFailure("transfer batch", err)
  }
}
