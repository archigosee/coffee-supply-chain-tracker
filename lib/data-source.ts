"use client"

// Picks where batch data comes from: the in-browser demo store (default, deployed) or the
// Postgres API (NEXT_PUBLIC_DATA_MODE=postgres). Components import from here, not from demo-store.
import { useEffect, useSyncExternalStore } from "react"
import * as demo from "./demo-store"
import type { BatchJson, CoffeeBatch } from "./types"

export const isPostgresClient = process.env.NEXT_PUBLIC_DATA_MODE === "postgres"

// --- Postgres mode: small fetch cache shared by all components ---
let pgBatches: CoffeeBatch[] = []
let pgLoaded = false
let pgError: string | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const EMPTY: CoffeeBatch[] = []

const fromJson = (b: BatchJson): CoffeeBatch => ({
  ...b,
  harvestDate: new Date(b.harvestDate),
  createdAt: new Date(b.createdAt),
  updatedAt: new Date(b.updatedAt),
})

async function apiError(res: Response): Promise<string> {
  const body = (await res.json().catch(() => null)) as { error?: string } | null
  return body?.error ?? `Request failed (${res.status})`
}

export async function refreshBatches(): Promise<void> {
  try {
    const res = await fetch("/api/batches", { cache: "no-store" })
    if (!res.ok) throw new Error(await apiError(res))
    pgBatches = ((await res.json()) as BatchJson[]).map(fromJson)
    pgError = null
  } catch (err) {
    pgError = err instanceof Error ? err.message : "Could not load batches"
  }
  pgLoaded = true
  emit()
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

function usePgBatches(): CoffeeBatch[] {
  const batches = useSyncExternalStore(subscribe, () => pgBatches, () => EMPTY)
  useEffect(() => {
    if (!pgLoaded) void refreshBatches()
  }, [])
  return batches
}

/** All batches visible to the app (callers filter by owner/role). */
export const useBatches: () => CoffeeBatch[] = isPostgresClient ? usePgBatches : demo.useBatches

/** Load error in Postgres mode (null in demo mode or when fine). */
export function useBatchesError(): string | null {
  return useSyncExternalStore(subscribe, () => (isPostgresClient ? pgError : null), () => null)
}

export type NewBatchInput = demo.NewBatchInput

/** Register a batch. Postgres mode: POST /api/batches (farmer comes from the session cookie). Throws on failure. */
export async function registerBatch(input: NewBatchInput): Promise<CoffeeBatch> {
  if (!isPostgresClient) {
    await new Promise((r) => setTimeout(r, 600)) // simulated ledger write
    return demo.registerBatch(input)
  }
  const { farmerId: _f, farmerName: _n, ...body } = input
  const res = await fetch("/api/batches", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await apiError(res))
  const batch = fromJson((await res.json()) as BatchJson)
  pgBatches = [batch, ...pgBatches]
  emit()
  return batch
}
