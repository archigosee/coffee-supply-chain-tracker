"use client"

// Picks where data comes from: the in-browser demo store (default, deployed) or the Postgres API
// (NEXT_PUBLIC_DATA_MODE=postgres). Components import batches/transfers/certifications from here, not from demo-store.
import { useEffect, useSyncExternalStore } from "react"
import * as demo from "./demo-store"
import type { BatchJson, CertificationJson, CoffeeBatch, TransferJson } from "./types"

export const isPostgresClient = process.env.NEXT_PUBLIC_DATA_MODE === "postgres"
export type Transfer = demo.DemoTransfer
export type Cert = demo.DemoCertification

async function apiError(res: Response): Promise<string> {
  const body = (await res.json().catch(() => null)) as { error?: string } | null
  return body?.error ?? `Request failed (${res.status})`
}

async function send<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  })
  if (!res.ok) throw new Error(await apiError(res))
  return (await res.json()) as T
}

// --- Postgres mode: one small fetch cache per collection, shared by all components ---
function pgCollection<J, T extends { id: string }>(url: string, fromJson: (j: J) => T) {
  let items: T[] = []
  let loaded = false
  let error: string | null = null
  const listeners = new Set<() => void>()
  const EMPTY: T[] = []
  const emit = () => listeners.forEach((l) => l())
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  }

  async function refresh() {
    try {
      const res = await fetch(url, { cache: "no-store" })
      if (!res.ok) throw new Error(await apiError(res))
      items = ((await res.json()) as J[]).map(fromJson)
      error = null
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not load data"
    }
    loaded = true
    emit()
  }

  function useItems(): T[] {
    const value = useSyncExternalStore(subscribe, () => items, () => EMPTY)
    useEffect(() => {
      if (!loaded) void refresh()
    }, [])
    return value
  }

  const useError = () => useSyncExternalStore(subscribe, () => error, () => null)

  /** Insert or replace one item locally after a successful write. */
  function upsert(item: T) {
    items = items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [item, ...items]
    emit()
  }

  return { refresh, useItems, useError, upsert }
}

const batchFromJson = (b: BatchJson): CoffeeBatch => ({
  ...b,
  harvestDate: new Date(b.harvestDate),
  createdAt: new Date(b.createdAt),
  updatedAt: new Date(b.updatedAt),
})
const transferFromJson = (t: TransferJson): Transfer => ({
  ...t,
  createdAt: new Date(t.createdAt),
  confirmedAt: t.confirmedAt ? new Date(t.confirmedAt) : undefined,
})
const certFromJson = (c: CertificationJson): Cert => ({
  ...c,
  issuedDate: new Date(c.issuedDate),
  expiryDate: c.expiryDate ? new Date(c.expiryDate) : undefined,
  createdAt: new Date(c.createdAt),
})

const pgBatches = pgCollection("/api/batches", batchFromJson)
const pgTransfers = pgCollection("/api/transfers", transferFromJson)
const pgCerts = pgCollection("/api/certifications", certFromJson)

export const refreshBatches = pgBatches.refresh

const useDemoTransfers = () => demo.useDemoStore().transfers
const useDemoCerts = () => demo.useDemoStore().certifications

/** All batches visible to the app (callers filter by owner/role). */
export const useBatches: () => CoffeeBatch[] = isPostgresClient ? pgBatches.useItems : demo.useBatches
export const useTransfers: () => Transfer[] = isPostgresClient ? pgTransfers.useItems : useDemoTransfers
export const useCertifications: () => Cert[] = isPostgresClient ? pgCerts.useItems : useDemoCerts

/** Load error in Postgres mode (null in demo mode or when fine). */
export function useBatchesError(): string | null {
  const b = pgBatches.useError()
  const t = pgTransfers.useError()
  const c = pgCerts.useError()
  return isPostgresClient ? (b ?? t ?? c) : null
}

const simulateLedger = (ms: number) => new Promise((r) => setTimeout(r, ms))

export type NewBatchInput = demo.NewBatchInput

/** Register a batch. Postgres mode: POST /api/batches (farmer comes from the session cookie). Throws on failure. */
export async function registerBatch(input: NewBatchInput): Promise<CoffeeBatch> {
  if (!isPostgresClient) {
    await simulateLedger(600)
    return demo.registerBatch(input)
  }
  const { farmerId: _f, farmerName: _n, ...body } = input
  const batch = batchFromJson(await send<BatchJson>("/api/batches", body))
  pgBatches.upsert(batch)
  return batch
}

export type TransferInput = demo.TransferInput

/** Transfer a batch. Returns a one-line description for the toast. Throws on failure. */
export async function transferBatch(input: TransferInput): Promise<string> {
  if (!isPostgresClient) {
    await simulateLedger(800)
    const event = demo.transferBatch(input)
    if (!event) throw new Error("Batch not found")
    return event.detail
  }
  const { fromName: _f, recipientName: _r, ...body } = input
  const t = transferFromJson(await send<TransferJson>("/api/transfers", body))
  pgTransfers.upsert(t)
  void pgBatches.refresh() // owner/status/quantity changed server-side
  return `Transferred ${t.quantityKg} kg to ${t.toName}`
}

/** Recipient confirms a pending transfer. Throws on failure. */
export async function confirmTransfer(id: string): Promise<void> {
  if (!isPostgresClient) {
    await simulateLedger(600)
    demo.confirmTransfer(id)
    return
  }
  pgTransfers.upsert(transferFromJson(await send<TransferJson>(`/api/transfers/${id}/confirm`)))
}

export type IssueCertInput = demo.IssueCertInput

/** Issue a certificate (government certifier). Throws on failure. */
export async function issueCertification(input: IssueCertInput): Promise<Cert> {
  if (!isPostgresClient) {
    await simulateLedger(600)
    const cert = demo.issueCertification(input)
    if (!cert) throw new Error("Batch not found")
    return cert
  }
  const { issuerId: _i, issuerName: _n, issuerOrganization: _o, ...body } = input
  const cert = certFromJson(await send<CertificationJson>("/api/certifications", body))
  pgCerts.upsert(cert)
  return cert
}
