"use client"

// Client-side demo data store (no database needed for the demo MVP).
// Seed batches live here; changes persist per browser in localStorage.
// A real deployment would swap these functions for API calls backed by PostgreSQL (scripts/001-create-tables.sql).

import { useSyncExternalStore } from "react"
import type { BatchStatus, CoffeeBatch, OwnershipTransfer, UserRole } from "./types"

export interface ChainEvent {
  id: string
  batchCode: string
  type: "BATCH_REGISTERED" | "OWNERSHIP_TRANSFERRED"
  actor: string
  detail: string
  txHash: string
  at: string
}

export type DemoTransfer = OwnershipTransfer & {
  batchCode: string
  fromName: string
  toName: string
  status: "pending" | "confirmed" | "rejected"
}

interface DemoState {
  batches: CoffeeBatch[]
  events: ChainEvent[]
  transfers: DemoTransfer[]
}

const STORAGE_KEY = "coffee-demo-store-v1"

const SEED_TRANSFERS: DemoTransfer[] = [
  {
    id: "1",
    batchId: "1",
    batchCode: "ETH-SID-2024-001",
    fromUserId: "1",
    toUserId: "2",
    fromRole: "farmer",
    toRole: "cooperative_admin",
    fromName: "Abebe Kebede",
    toName: "Yirgacheffe Coffee Cooperative",
    quantityKg: 500,
    pricePerKg: 85,
    currency: "ETB",
    priceVisible: true,
    notes: "Premium quality heirloom beans from November harvest",
    blockchainTxHash: "0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180",
    confirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: "confirmed",
  },
  {
    id: "2",
    batchId: "3",
    batchCode: "ETH-YIR-2024-015",
    fromUserId: "2",
    toUserId: "5",
    fromRole: "cooperative_admin",
    toRole: "washing_station_operator",
    fromName: "Yirgacheffe Coffee Cooperative",
    toName: "Gedeo Premium Washing Station",
    quantityKg: 1200,
    pricePerKg: 95,
    currency: "ETB",
    priceVisible: false,
    blockchainTxHash: "0x3a2bc4d5e6f7890123456789abcdef0123456789abcdef01",
    confirmedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    status: "confirmed",
  },
  {
    id: "3",
    batchId: "2",
    batchCode: "ETH-SID-2024-002",
    fromUserId: "1",
    toUserId: "2",
    fromRole: "farmer",
    toRole: "cooperative_admin",
    fromName: "Abebe Kebede",
    toName: "Sidamo Union Cooperative",
    quantityKg: 350,
    currency: "ETB",
    priceVisible: false,
    notes: "Natural process Yirgacheffe",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    status: "pending",
  },
  {
    id: "4",
    batchId: "4",
    batchCode: "ETH-GUJ-2024-008",
    fromUserId: "3",
    toUserId: "6",
    fromRole: "exporter",
    toRole: "importer",
    fromName: "Ethiopian Coffee Export PLC",
    toName: "Hamburg Coffee Imports GmbH",
    quantityKg: 250,
    pricePerKg: 320,
    currency: "USD",
    priceVisible: true,
    notes: "Specialty grade Gesha - 91.5 cupping score",
    blockchainTxHash: "0x1f2e3d4c5b6a79808f7e6d5c4b3a2910e8f7d6c5b4a39281",
    confirmedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    status: "confirmed",
  },
]

// Extended demo data
const SEED_BATCHES: CoffeeBatch[] = [
  {
    id: "1",
    batchCode: "ETH-SID-2024-001",
    farmerId: "1",
    currentOwnerId: "1",
    farmName: "Sidamo Highland Farm",
    region: "Sidamo",
    woreda: "Dale",
    kebele: "Chuko",
    altitudeMeters: 1850,
    latitude: 6.7833,
    longitude: 38.2167,
    variety: "Heirloom",
    processingMethod: "Washed",
    harvestDate: new Date("2024-11-15"),
    quantityKg: 500,
    currentQuantityKg: 500,
    grade: "Grade 1",
    cuppingScore: 86.5,
    status: "cooperative_verified",
    blockchainHash: "0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    batchCode: "ETH-SID-2024-002",
    farmerId: "1",
    currentOwnerId: "1",
    farmName: "Sidamo Highland Farm",
    region: "Sidamo",
    woreda: "Dale",
    kebele: "Chuko",
    altitudeMeters: 1850,
    variety: "Ethiopian Yirgacheffe",
    processingMethod: "Natural",
    harvestDate: new Date("2024-11-20"),
    quantityKg: 350,
    currentQuantityKg: 350,
    status: "registered",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    batchCode: "ETH-YIR-2024-015",
    farmerId: "1",
    currentOwnerId: "2",
    farmName: "Yirgacheffe Cooperative",
    region: "Yirgacheffe",
    woreda: "Gedeo",
    altitudeMeters: 2000,
    variety: "Heirloom",
    processingMethod: "Washed",
    harvestDate: new Date("2024-10-28"),
    quantityKg: 1200,
    currentQuantityKg: 1200,
    grade: "Grade 1",
    cuppingScore: 88.0,
    status: "certified",
    blockchainHash: "0x3a2bc4d5e6f7890123456789abcdef0123456789abcdef01",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "4",
    batchCode: "ETH-GUJ-2024-008",
    farmerId: "1",
    currentOwnerId: "3",
    farmName: "Guji Mountain Farm",
    region: "Guji",
    woreda: "Uraga",
    altitudeMeters: 2100,
    variety: "Gesha",
    processingMethod: "Honey",
    harvestDate: new Date("2024-10-15"),
    quantityKg: 250,
    currentQuantityKg: 250,
    grade: "Specialty",
    cuppingScore: 91.5,
    status: "exported",
    blockchainHash: "0x1f2e3d4c5b6a79808f7e6d5c4b3a2910e8f7d6c5b4a39281",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "5",
    batchCode: "ETH-HAR-2024-003",
    farmerId: "1",
    currentOwnerId: "1",
    farmName: "Harrar Eastern Farm",
    region: "Harrar",
    woreda: "Kombolcha",
    altitudeMeters: 1750,
    variety: "Harrar",
    processingMethod: "Natural",
    harvestDate: new Date("2024-11-01"),
    quantityKg: 400,
    currentQuantityKg: 400,
    status: "processing",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]


// Demo recipients that map to real demo logins, so a transfer shows up in the next party's dashboard.
export const DEMO_RECIPIENT_USER_IDS: Record<string, string> = { coop1: "2", exp1: "3" }

// Status a batch moves to when handed to each role (simplified demo journey).
const STATUS_ON_RECEIVE: Partial<Record<UserRole, BatchStatus>> = {
  cooperative_admin: "cooperative_verified",
  washing_station_operator: "processed",
  exporter: "packaged",
  importer: "exported",
  roaster: "imported",
  retailer: "retail_ready",
}

const EMPTY: DemoState = { batches: [], events: [], transfers: [] }
let state: DemoState | null = null
const listeners = new Set<() => void>()

// Simulated ledger hash (demo only, not a real blockchain).
export function fakeTxHash(input: string): string {
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  const s = `${input}|${Date.now()}|${Math.random()}`
  for (let i = 0; i < s.length; i++) {
    h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619)
    h2 = Math.imul(h2 ^ s.charCodeAt(i), 2246822519)
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, "0")
  return "0x" + part(h1) + part(h2) + part(h1 ^ h2) + part(Math.imul(h1, h2))
}

function revive(b: CoffeeBatch): CoffeeBatch {
  return { ...b, harvestDate: new Date(b.harvestDate), createdAt: new Date(b.createdAt), updatedAt: new Date(b.updatedAt) }
}

function seedState(): DemoState {
  return {
    batches: SEED_BATCHES.map((b) => ({ ...b, blockchainHash: b.blockchainHash ?? fakeTxHash(b.batchCode) })),
    events: [],
    transfers: SEED_TRANSFERS,
  }
}

function load(): DemoState {
  if (state) return state
  if (typeof window === "undefined") return EMPTY
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      state = {
        batches: parsed.batches.map(revive),
        events: parsed.events ?? [],
        transfers: (parsed.transfers ?? SEED_TRANSFERS).map((t) => ({
          ...t,
          createdAt: new Date(t.createdAt),
          confirmedAt: t.confirmedAt ? new Date(t.confirmedAt) : undefined,
        })),
      }
      return state
    }
  } catch {
    // ignore corrupt storage and reseed
  }
  state = seedState()
  return state
}

function save(next: DemoState) {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable: keep in memory only
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useDemoStore(): DemoState {
  return useSyncExternalStore(subscribe, load, () => EMPTY)
}

export function useBatches(): CoffeeBatch[] {
  return useDemoStore().batches
}

const REGION_CODES: Record<string, string> = {
  sidamo: "SID", yirgacheffe: "YIR", guji: "GUJ", harrar: "HAR", limu: "LIM", jimma: "JIM", kaffa: "KAF", "bench maji": "BEN",
}

export interface NewBatchInput {
  farmerId: string
  farmerName: string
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

export function registerBatch(input: NewBatchInput): CoffeeBatch {
  const s = load()
  const code = REGION_CODES[input.region.toLowerCase()] ?? input.region.slice(0, 3).toUpperCase()
  const year = new Date(input.harvestDate).getFullYear() || new Date().getFullYear()
  const seq = s.batches.filter((b) => b.batchCode.startsWith(`ETH-${code}-${year}-`)).length + 1
  const batchCode = `ETH-${code}-${year}-${String(seq).padStart(3, "0")}`
  const txHash = fakeTxHash(batchCode)
  const now = new Date()
  const batch: CoffeeBatch = {
    id: `b-${now.getTime()}`,
    batchCode,
    farmerId: input.farmerId,
    currentOwnerId: input.farmerId,
    farmName: input.farmName,
    region: input.region,
    woreda: input.woreda,
    kebele: input.kebele,
    altitudeMeters: input.altitudeMeters,
    variety: input.variety,
    processingMethod: input.processingMethod,
    harvestDate: new Date(input.harvestDate),
    quantityKg: input.quantityKg,
    currentQuantityKg: input.quantityKg,
    status: "registered",
    blockchainHash: txHash,
    createdAt: now,
    updatedAt: now,
  }
  const event: ChainEvent = {
    id: `e-${now.getTime()}`,
    batchCode,
    type: "BATCH_REGISTERED",
    actor: input.farmerName,
    detail: `Registered ${input.quantityKg} kg of ${input.variety}`,
    txHash,
    at: now.toISOString(),
  }
  save({ ...s, batches: [batch, ...s.batches], events: [event, ...s.events] })
  return batch
}

export interface TransferInput {
  batchId: string
  fromName: string
  fromRole: UserRole
  toRole: UserRole
  pricePerKg?: number
  priceVisible?: boolean
  notes?: string
  recipientId: string
  recipientName: string
  quantityKg: number
}

export function transferBatch(input: TransferInput): ChainEvent | null {
  const s = load()
  const batch = s.batches.find((b) => b.id === input.batchId)
  if (!batch) return null
  const now = new Date()
  const txHash = fakeTxHash(`${batch.batchCode}-${input.recipientId}`)
  const updated: CoffeeBatch = {
    ...batch,
    currentOwnerId: DEMO_RECIPIENT_USER_IDS[input.recipientId] ?? input.recipientId,
    currentQuantityKg: Math.min(batch.currentQuantityKg, input.quantityKg || batch.currentQuantityKg),
    status: STATUS_ON_RECEIVE[input.toRole] ?? batch.status,
    blockchainHash: txHash,
    updatedAt: now,
  }
  const event: ChainEvent = {
    id: `e-${now.getTime()}`,
    batchCode: batch.batchCode,
    type: "OWNERSHIP_TRANSFERRED",
    actor: input.fromName,
    detail: `Transferred ${updated.currentQuantityKg} kg to ${input.recipientName}`,
    txHash,
    at: now.toISOString(),
  }
  const transfer: DemoTransfer = {
    id: `t-${now.getTime()}`,
    batchId: batch.id,
    batchCode: batch.batchCode,
    fromUserId: batch.currentOwnerId,
    toUserId: updated.currentOwnerId,
    fromRole: input.fromRole,
    toRole: input.toRole,
    fromName: input.fromName,
    toName: input.recipientName,
    quantityKg: updated.currentQuantityKg,
    pricePerKg: input.pricePerKg,
    currency: "ETB",
    priceVisible: input.priceVisible ?? false,
    notes: input.notes,
    blockchainTxHash: txHash,
    status: "pending",
    createdAt: now,
  }
  save({
    batches: s.batches.map((b) => (b.id === batch.id ? updated : b)),
    events: [event, ...s.events],
    transfers: [transfer, ...s.transfers],
  })
  return event
}

export function findBatchByCode(code: string): CoffeeBatch | undefined {
  const c = code.trim().toUpperCase()
  return load().batches.find((b) => b.batchCode.toUpperCase() === c)
}

export function batchEvents(code: string): ChainEvent[] {
  return load().events.filter((e) => e.batchCode === code)
}

export function resetDemoData() {
  save(seedState())
}

export function confirmTransfer(id: string) {
  const s = load()
  save({
    ...s,
    transfers: s.transfers.map((t) => (t.id === id ? { ...t, status: "confirmed", confirmedAt: new Date() } : t)),
  })
}
