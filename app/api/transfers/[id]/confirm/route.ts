import { NextResponse } from "next/server"
import { repoFailure, requirePg } from "@/lib/api-helpers"
import { confirmTransferPg } from "@/lib/repo"

export const dynamic = "force-dynamic"

// POST /api/transfers/:id/confirm → the recipient confirms receipt.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await requirePg("transfer:accept")
  if (s instanceof NextResponse) return s
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Transfer not found" }, { status: 404 })
  try {
    return NextResponse.json(await confirmTransferPg(id, s.email))
  } catch (err) {
    return repoFailure("confirm transfer", err)
  }
}
