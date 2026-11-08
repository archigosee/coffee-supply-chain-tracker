import { NextResponse } from "next/server"
import { readJson, repoFailure, requirePg } from "@/lib/api-helpers"
import { issueCertificationPg, listCertifications } from "@/lib/repo"
import { CERT_PREFIX, type CertificationType } from "@/lib/types"

export const dynamic = "force-dynamic"

// GET /api/certifications → all certificates (the page filters farmers to their own batches).
export async function GET() {
  const s = await requirePg()
  if (s instanceof NextResponse) return s
  try {
    return NextResponse.json(await listCertifications())
  } catch (err) {
    return repoFailure("list certifications", err)
  }
}

// POST /api/certifications → government certifier issues a certificate for a batch.
export async function POST(req: Request) {
  const s = await requirePg("certification:issue")
  if (s instanceof NextResponse) return s
  const body = await readJson(req)
  const type = body.certificationType as CertificationType
  const batchId = typeof body.batchId === "string" ? body.batchId : ""
  const expiry = typeof body.expiryDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.expiryDate) ? body.expiryDate : undefined
  if (!batchId || !(type in CERT_PREFIX)) {
    return NextResponse.json({ error: "batchId and a valid certificationType are required" }, { status: 400 })
  }
  try {
    const cert = await issueCertificationPg({
      batchId,
      certificationType: type,
      issuerEmail: s.email,
      issuerOrganization: s.organizationName ?? "Certifying authority",
      expiryDate: expiry,
    })
    return NextResponse.json(cert, { status: 201 })
  } catch (err) {
    return repoFailure("issue certification", err)
  }
}
