// Finds the public view of a batch for /verify and for its chat, so both read the same record.
// Postgres mode asks GET /api/verify; demo mode reads the in-browser store plus the showcase batch.
import { batchCertifications, batchEvents, findBatchByCode } from "./demo-store"
import type { CoffeeBatch, PublicBatchView } from "./types"

const isPostgres = process.env.NEXT_PUBLIC_DATA_MODE === "postgres"

// Demo verified batch for public view
const SHOWCASE_CODE = "ETH-SID-2024-001"
const showcaseBatch: PublicBatchView = {
  batchCode: SHOWCASE_CODE,
  farmName: "Sidamo Highland Farm",
  farmerName: "Abebe K.",
  region: "Sidamo",
  woreda: "Dale",
  kebele: "Chuko",
  altitude: 1850,
  variety: "Heirloom",
  processingMethod: "Washed",
  harvestDate: "2024-11-15",
  status: "exported",
  grade: "Grade 1",
  cuppingScore: 86.5,
  certifications: [
    { type: "Organic", issuer: "Ethiopian Coffee & Tea Authority", valid: true },
    { type: "Fair Trade", issuer: "Fair Trade International", valid: true },
    { type: "Export Grade", issuer: "ECTA", valid: true },
  ],
  timeline: [
    { date: "2024-11-15", event: "Harvested by farmer", location: "Sidamo, Dale" },
    { date: "2024-11-18", event: "Verified by cooperative", location: "Yirgacheffe Coop" },
    { date: "2024-11-22", event: "Processed at washing station", location: "Dale Station" },
    { date: "2024-11-28", event: "Quality tested - Score: 86.5", location: "Addis Ababa Lab" },
    { date: "2024-12-01", event: "Certified for export", location: "ECTA" },
    { date: "2024-12-05", event: "Exported to Germany", location: "Djibouti Port" },
  ],
  blockchainHash: "0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180e8f7d6c5b4a39281",
}

// Build the public view for any batch in the demo store (registered in this browser or seeded).
function toPublicView(b: CoffeeBatch): PublicBatchView {
  const events = batchEvents(b.batchCode).slice().reverse()
  const day = (d: Date | string) => new Date(d).toISOString().slice(0, 10)
  return {
    batchCode: b.batchCode,
    farmName: b.farmName ?? "Registered farm",
    farmerName: "",
    region: b.region,
    woreda: b.woreda,
    kebele: b.kebele ?? "",
    altitude: b.altitudeMeters ?? 0,
    variety: b.variety,
    processingMethod: b.processingMethod ?? "Not specified",
    harvestDate: day(b.harvestDate),
    status: b.status,
    grade: b.grade ?? "Ungraded",
    cuppingScore: b.cuppingScore ?? 0,
    certifications: batchCertifications(b.id).map((c) => ({
      type: c.certificationType.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()),
      issuer: c.issuerOrganization,
      valid: c.isValid && c.status === "active",
    })),
    timeline: [
      { date: day(b.harvestDate), event: "Harvested by farmer", location: `${b.region}, ${b.woreda}` },
      ...events.map((e) => ({ date: e.at.slice(0, 10), event: e.detail, location: `Ledger tx ${e.txHash.slice(0, 12)}…` })),
    ],
    blockchainHash: b.blockchainHash ?? "",
  }
}

/** The public record of a batch, or null when no batch has that code. Throws when the lookup itself fails. */
export async function findPublicBatch(code: string): Promise<PublicBatchView | null> {
  const wanted = code.trim().toUpperCase()

  if (isPostgres) {
    const res = await fetch(`/api/verify?code=${encodeURIComponent(wanted)}`)
    if (res.ok) return (await res.json()) as PublicBatchView
    if (res.status === 400 || res.status === 404) return null
    throw new Error(`Batch lookup failed (${res.status})`)
  }

  // An empty search opens the showcase batch, so the demo page always has something to show.
  if (wanted === "" || wanted.includes(SHOWCASE_CODE)) return showcaseBatch
  const stored = findBatchByCode(wanted)
  return stored ? toPublicView(stored) : null
}
