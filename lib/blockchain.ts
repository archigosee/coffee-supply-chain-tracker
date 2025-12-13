// Blockchain simulation layer
// In production, this would connect to Hyperledger Fabric or Polygon

import crypto from "crypto"

export interface BlockchainTransaction {
  txHash: string
  timestamp: Date
  type: "BATCH_REGISTERED" | "OWNERSHIP_TRANSFERRED" | "CERTIFICATION_ISSUED" | "PROCESSING_RECORDED"
  data: Record<string, unknown>
  previousHash?: string
}

// Simulated blockchain ledger (in-memory for demo)
const ledger: BlockchainTransaction[] = []

function generateHash(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex")
}

export function recordBatchRegistration(batchId: string, farmerId: string, data: Record<string, unknown>): string {
  const txHash = generateHash(`BATCH_${batchId}_${Date.now()}`)

  ledger.push({
    txHash,
    timestamp: new Date(),
    type: "BATCH_REGISTERED",
    data: {
      batchId,
      farmerId,
      ...data,
    },
    previousHash: ledger.length > 0 ? ledger[ledger.length - 1].txHash : undefined,
  })

  return txHash
}

export function recordOwnershipTransfer(
  batchId: string,
  fromUserId: string,
  toUserId: string,
  quantityKg: number,
): string {
  const txHash = generateHash(`TRANSFER_${batchId}_${fromUserId}_${toUserId}_${Date.now()}`)

  ledger.push({
    txHash,
    timestamp: new Date(),
    type: "OWNERSHIP_TRANSFERRED",
    data: {
      batchId,
      fromUserId,
      toUserId,
      quantityKg,
    },
    previousHash: ledger.length > 0 ? ledger[ledger.length - 1].txHash : undefined,
  })

  return txHash
}

export function recordCertification(batchId: string, certificationId: string, type: string, issuerId: string): string {
  const txHash = generateHash(`CERT_${batchId}_${certificationId}_${Date.now()}`)

  ledger.push({
    txHash,
    timestamp: new Date(),
    type: "CERTIFICATION_ISSUED",
    data: {
      batchId,
      certificationId,
      type,
      issuerId,
    },
    previousHash: ledger.length > 0 ? ledger[ledger.length - 1].txHash : undefined,
  })

  return txHash
}

export function verifyTransaction(txHash: string): BlockchainTransaction | null {
  return ledger.find((tx) => tx.txHash === txHash) || null
}

export function getBatchHistory(batchId: string): BlockchainTransaction[] {
  return ledger.filter((tx) => tx.data.batchId === batchId)
}

export function getLedger(): BlockchainTransaction[] {
  return [...ledger]
}
