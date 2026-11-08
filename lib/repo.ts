// Postgres repository (DATA_MODE=postgres). Same verbs as lib/demo-store.ts; filled in step by step (see CLAUDE.md §7b).
import "server-only"
import { getPool } from "./db"
import { createHash } from "node:crypto"
import { demoUserIdForEmail } from "./auth"
import {
  batchRegionCode, CERT_PREFIX, STATUS_ON_RECEIVE,
  type BatchJson, type CertificationJson, type CertificationType, type PublicBatchView, type TransferJson, type UserRole,
} from "./types"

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

// ---------- Transfers (step 3) ----------

// Transfer-dialog recipient ids that have a users row in the seed (by email). Others can't receive in Postgres mode.
const RECIPIENT_EMAILS: Record<string, string> = {
  coop1: "coop@demo.com",
  exp1: "exporter@demo.com",
  ws2: "washing@demo.com",
  imp1: "importer@demo.com",
}

const ledgerHash = (seed: string) => "0x" + createHash("sha256").update(`${seed}:${Date.now()}`).digest("hex").slice(0, 48)
const who = (name: string | null, org: string | null) => (org && org !== name ? `${name} (${org})` : (name ?? org ?? ""))

/** Error with an HTTP status for the API routes. */
export class RepoError extends Error {
  constructor(message: string, public status: number) {
    super(message)
  }
}

const TRANSFER_SELECT = `SELECT t.*, b.batch_code,
    fu.email AS from_email, fu.full_name AS from_full, fu.organization_name AS from_org,
    tu.email AS to_email, tu.full_name AS to_full, tu.organization_name AS to_org
  FROM ownership_transfers t JOIN coffee_batches b ON b.id = t.batch_id
  JOIN users fu ON fu.id = t.from_user_id JOIN users tu ON tu.id = t.to_user_id`

function toTransferJson(t: Record<string, any>): TransferJson {
  return {
    id: t.id,
    batchId: t.batch_id,
    batchCode: t.batch_code,
    fromUserId: demoUserIdForEmail(t.from_email),
    toUserId: demoUserIdForEmail(t.to_email),
    fromRole: t.from_role,
    toRole: t.to_role,
    fromName: who(t.from_full, t.from_org),
    toName: who(t.to_full, t.to_org),
    quantityKg: Number(t.quantity_kg),
    pricePerKg: t.price_per_kg == null ? undefined : Number(t.price_per_kg),
    currency: t.currency ?? "ETB",
    priceVisible: !!t.price_visible,
    notes: t.notes ?? undefined,
    blockchainTxHash: t.blockchain_tx_hash ?? undefined,
    confirmedAt: t.confirmed_at ? new Date(t.confirmed_at).toISOString() : undefined,
    createdAt: new Date(t.created_at).toISOString(),
    status: t.confirmed_at ? "confirmed" : "pending",
  }
}

export async function listTransfers(): Promise<TransferJson[]> {
  const { rows } = await getPool().query(`${TRANSFER_SELECT} ORDER BY t.created_at DESC`)
  return rows.map(toTransferJson)
}

export interface TransferPgInput {
  batchId: string
  fromEmail: string
  fromRole: UserRole
  toRole: UserRole
  recipientId: string
  quantityKg: number
  pricePerKg?: number
  priceVisible?: boolean
  notes?: string
}

/** Hand a batch to the next party: owner + status change now; the transfer stays pending until the recipient confirms. */
export async function transferBatchPg(input: TransferPgInput): Promise<TransferJson> {
  const toEmail = RECIPIENT_EMAILS[input.recipientId]
  if (!toEmail) throw new RepoError("No database account for this recipient. In Postgres mode use Mulu Girma (coop), Tigist Hailu (washing), Sara Tesfaye (exporter) or Hans Mueller (importer)", 400)
  const client = await getPool().connect()
  try {
    await client.query("BEGIN")
    const b = await client.query(
      `SELECT b.*, o.email AS owner_email FROM coffee_batches b JOIN users o ON o.id = b.current_owner_id
        WHERE b.id = $1 AND b.deleted_at IS NULL FOR UPDATE OF b`,
      [input.batchId],
    )
    const batch = b.rows[0]
    if (!batch) throw new RepoError("Batch not found", 404)
    if (batch.owner_email !== input.fromEmail) throw new RepoError("You don't hold this batch", 403)
    const to = await client.query(`SELECT id FROM users WHERE email = $1`, [toEmail])
    if (!to.rows[0]) throw new RepoError(`No users row for ${toEmail}`, 500)
    const held = Number(batch.current_quantity_kg)
    const qty = Math.min(held, input.quantityKg || held)
    const hash = ledgerHash(`${batch.batch_code}-${toEmail}`)
    await client.query(
      `UPDATE coffee_batches SET current_owner_id = $2, current_quantity_kg = $3, status = COALESCE($4::batch_status, status),
              blockchain_hash = $5, updated_at = NOW() WHERE id = $1`,
      [batch.id, to.rows[0].id, qty, STATUS_ON_RECEIVE[input.toRole] ?? null, hash],
    )
    const ins = await client.query(
      `INSERT INTO ownership_transfers (batch_id, from_user_id, to_user_id, from_role, to_role, quantity_kg,
         price_per_kg, price_visible, notes, blockchain_tx_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [batch.id, batch.current_owner_id, to.rows[0].id, input.fromRole, input.toRole, qty,
       input.pricePerKg ?? null, input.priceVisible ?? false, input.notes ?? null, hash],
    )
    await client.query("COMMIT")
    const { rows } = await getPool().query(`${TRANSFER_SELECT} WHERE t.id = $1`, [ins.rows[0].id])
    return toTransferJson(rows[0])
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

/** Recipient confirms a pending transfer (idempotent). */
export async function confirmTransferPg(id: string, byEmail: string): Promise<TransferJson> {
  const db = getPool()
  const { rows } = await db.query(`${TRANSFER_SELECT} WHERE t.id = $1`, [id])
  const t = rows[0]
  if (!t) throw new RepoError("Transfer not found", 404)
  if (t.to_email !== byEmail) throw new RepoError("Only the recipient can confirm", 403)
  if (!t.confirmed_at) await db.query(`UPDATE ownership_transfers SET confirmed_at = NOW() WHERE id = $1`, [id])
  const out = await db.query(`${TRANSFER_SELECT} WHERE t.id = $1`, [id])
  return toTransferJson(out.rows[0])
}

// ---------- Certifications (step 3) ----------

const CERT_SELECT = `SELECT c.*, b.batch_code, u.email AS issuer_email
  FROM certifications c JOIN coffee_batches b ON b.id = c.batch_id JOIN users u ON u.id = c.issuer_id`

function toCertJson(c: Record<string, any>): CertificationJson {
  const expiry = c.expiry_date ? day(c.expiry_date) : undefined
  return {
    id: c.id,
    batchId: c.batch_id,
    batchCode: c.batch_code,
    certificationType: c.certification_type,
    issuerId: demoUserIdForEmail(c.issuer_email),
    issuerOrganization: c.issuer_organization,
    certificateNumber: c.certificate_number ?? undefined,
    issuedDate: day(c.issued_date),
    expiryDate: expiry,
    blockchainHash: c.blockchain_hash ?? undefined,
    isValid: !!c.is_valid,
    createdAt: new Date(c.created_at).toISOString(),
    status: expiry && expiry < day(new Date()) ? "expired" : c.is_valid ? "active" : "pending",
  }
}

export async function listCertifications(): Promise<CertificationJson[]> {
  const { rows } = await getPool().query(`${CERT_SELECT} ORDER BY c.issued_date DESC, c.created_at DESC`)
  return rows.map(toCertJson)
}

export interface IssueCertPgInput {
  batchId: string
  certificationType: CertificationType
  issuerEmail: string
  issuerOrganization: string
  expiryDate?: string
}

export async function issueCertificationPg(input: IssueCertPgInput): Promise<CertificationJson> {
  const db = getPool()
  const [b, u] = await Promise.all([
    db.query(`SELECT id, batch_code FROM coffee_batches WHERE id = $1 AND deleted_at IS NULL`, [input.batchId]),
    db.query(`SELECT id FROM users WHERE email = $1`, [input.issuerEmail]),
  ])
  if (!b.rows[0]) throw new RepoError("Batch not found", 404)
  if (!u.rows[0]) throw new RepoError(`No users row for ${input.issuerEmail}`, 500)
  const prefix = `${CERT_PREFIX[input.certificationType] ?? "CERT"}-${new Date().getFullYear()}-`
  const seq = await db.query(`SELECT count(*)::int AS n FROM certifications WHERE certificate_number LIKE $1`, [`${prefix}%`])
  const ins = await db.query(
    `INSERT INTO certifications (batch_id, certification_type, issuer_id, issuer_organization, certificate_number,
       issued_date, expiry_date, blockchain_hash, is_valid)
     VALUES ($1,$2,$3,$4,$5,CURRENT_DATE,$6,$7,true) RETURNING id`,
    [b.rows[0].id, input.certificationType, u.rows[0].id, input.issuerOrganization,
     `${prefix}${String(seq.rows[0].n + 1).padStart(4, "0")}`, input.expiryDate ?? null,
     ledgerHash(`${b.rows[0].batch_code}-${input.certificationType}`)],
  )
  const { rows } = await db.query(`${CERT_SELECT} WHERE c.id = $1`, [ins.rows[0].id])
  return toCertJson(rows[0])
}
