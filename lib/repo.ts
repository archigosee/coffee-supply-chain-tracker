// Postgres repository (DATA_MODE=postgres). Same verbs as lib/demo-store.ts; filled in step by step (see CLAUDE.md §7b).
import "server-only"
import { getPool } from "./db"
import type { PublicBatchView } from "./types"

const day = (d: Date | string | null) => (d ? new Date(d).toISOString().slice(0, 10) : "")
const title = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase())

export async function findPublicBatch(code: string): Promise<PublicBatchView | null> {
  const db = getPool()
  const { rows } = await db.query(
    `SELECT b.*, f.full_name AS farmer_name
       FROM coffee_batches b JOIN users f ON f.id = b.farmer_id
      WHERE upper(b.batch_code) = upper($1) AND b.deleted_at IS NULL`,
    [code.trim()],
  )
  const b = rows[0]
  if (!b) return null

  const [certs, transfers] = await Promise.all([
    db.query(
      `SELECT certification_type, issuer_organization, is_valid, expiry_date
         FROM certifications WHERE batch_id = $1 ORDER BY issued_date`,
      [b.id],
    ),
    db.query(
      `SELECT t.created_at, t.confirmed_at, t.blockchain_tx_hash, t.quantity_kg,
              fu.organization_name AS from_org, tu.organization_name AS to_org, tu.region AS to_region
         FROM ownership_transfers t
         JOIN users fu ON fu.id = t.from_user_id JOIN users tu ON tu.id = t.to_user_id
        WHERE t.batch_id = $1 ORDER BY t.created_at`,
      [b.id],
    ),
  ])

  const today = day(new Date())
  return {
    batchCode: b.batch_code,
    farmName: b.farm_name ?? "Registered farm",
    farmerName: b.farmer_name ?? "",
    region: b.region,
    woreda: b.woreda,
    kebele: b.kebele ?? "",
    altitude: b.altitude_meters ?? 0,
    variety: b.variety,
    processingMethod: b.processing_method ?? "Not specified",
    harvestDate: day(b.harvest_date),
    status: b.status as PublicBatchView["status"],
    grade: b.grade ?? "Ungraded",
    cuppingScore: b.cupping_score ?? 0,
    certifications: certs.rows.map((c) => ({
      type: title(c.certification_type),
      issuer: c.issuer_organization,
      valid: c.is_valid && (!c.expiry_date || day(c.expiry_date) >= today),
    })),
    timeline: [
      { date: day(b.harvest_date), event: "Harvested by farmer", location: `${b.region}, ${b.woreda}` },
      ...transfers.rows.map((t) => ({
        date: day(t.confirmed_at ?? t.created_at),
        event: `${t.confirmed_at ? "Transferred" : "Transfer pending"}: ${t.from_org} → ${t.to_org} (${t.quantity_kg} kg)`,
        location: t.blockchain_tx_hash ? `Ledger tx ${String(t.blockchain_tx_hash).slice(0, 12)}…` : (t.to_region ?? ""),
      })),
    ],
    blockchainHash: b.blockchain_hash ?? "",
  }
}
