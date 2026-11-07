// Postgres repository (DATA_MODE=postgres). Same verbs as lib/demo-store.ts; filled in step by step (see CLAUDE.md §7b).
import "server-only"
import { getPool } from "./db"
import { createHash } from "node:crypto"
import { demoUserIdForEmail } from "./auth"
import { batchRegionCode, type BatchJson, type PublicBatchView } from "./types"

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

const BATCH_SELECT = `SELECT b.*, f.email AS farmer_email, o.email AS owner_email
  FROM coffee_batches b JOIN users f ON f.id = b.farmer_id JOIN users o ON o.id = b.current_owner_id`

// DB row → JSON batch. User UUIDs are mapped to app user ids (by email) so session.userId filters keep working.
function toBatchJson(b: Record<string, any>): BatchJson {
  const iso = (d: Date | string) => new Date(d).toISOString()
  return {
    id: b.id,
    batchCode: b.batch_code,
    farmerId: demoUserIdForEmail(b.farmer_email),
    currentOwnerId: demoUserIdForEmail(b.owner_email),
    farmName: b.farm_name ?? undefined,
    region: b.region,
    woreda: b.woreda,
    kebele: b.kebele ?? undefined,
    altitudeMeters: b.altitude_meters ?? undefined,
    variety: b.variety,
    processingMethod: b.processing_method ?? undefined,
    harvestDate: iso(b.harvest_date),
    quantityKg: b.quantity_kg,
    currentQuantityKg: b.current_quantity_kg,
    grade: b.grade ?? undefined,
    cuppingScore: b.cupping_score ?? undefined,
    status: b.status,
    blockchainHash: b.blockchain_hash ?? undefined,
    createdAt: iso(b.created_at),
    updatedAt: iso(b.updated_at),
  }
}

export async function listBatches(): Promise<BatchJson[]> {
  const { rows } = await getPool().query(`${BATCH_SELECT} WHERE b.deleted_at IS NULL ORDER BY b.created_at DESC`)
  return rows.map(toBatchJson)
}

export interface RegisterBatchPgInput {
  farmerEmail: string
  farmName?: string
  region: string
  woreda: string
  kebele?: string
  altitudeMeters?: number
  variety: string
  processingMethod?: string
  harvestDate: string
  quantityKg: number
}

export async function registerBatchPg(input: RegisterBatchPgInput): Promise<BatchJson> {
  const db = getPool()
  const farmer = await db.query(`SELECT id FROM users WHERE email = $1`, [input.farmerEmail])
  if (!farmer.rows[0]) throw new Error(`No users row for ${input.farmerEmail}`)
  const farmerId = farmer.rows[0].id
  const year = new Date(input.harvestDate).getFullYear() || new Date().getFullYear()
  const prefix = `ETH-${batchRegionCode(input.region)}-${year}-`

  // Next sequence number for this prefix; retry if a concurrent insert took the code (unique violation).
  for (let attempt = 0; attempt < 3; attempt++) {
    const { rows } = await db.query(
      `SELECT count(*)::int AS n FROM coffee_batches WHERE batch_code LIKE $1`,
      [`${prefix}%`],
    )
    const batchCode = `${prefix}${String(rows[0].n + 1 + attempt).padStart(3, "0")}`
    // Simulated ledger hash (demo; no real chain).
    const hash = "0x" + createHash("sha256").update(`${batchCode}:${Date.now()}`).digest("hex").slice(0, 48)
    try {
      const ins = await db.query(
        `INSERT INTO coffee_batches (batch_code, farmer_id, current_owner_id, farm_name, region, woreda, kebele,
           altitude_meters, variety, processing_method, harvest_date, quantity_kg, current_quantity_kg, blockchain_hash)
         VALUES ($1,$2,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11,$12) RETURNING id`,
        [batchCode, farmerId, input.farmName ?? null, input.region, input.woreda, input.kebele ?? null,
         input.altitudeMeters ?? null, input.variety, input.processingMethod ?? null, input.harvestDate, input.quantityKg, hash],
      )
      const { rows: out } = await db.query(`${BATCH_SELECT} WHERE b.id = $1`, [ins.rows[0].id])
      return toBatchJson(out[0])
    } catch (err) {
      if ((err as { code?: string }).code !== "23505") throw err
    }
  }
  throw new Error("Could not allocate a batch code")
}
