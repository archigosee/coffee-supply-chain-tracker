// Core Types for Coffee Origins Tracker

export type UserRole =
  | "farmer"
  | "cooperative_admin"
  | "washing_station_operator"
  | "exporter"
  | "importer"
  | "roaster"
  | "retailer"
  | "government_certifier"
  | "platform_admin"

export type BatchStatus =
  | "registered"
  | "cooperative_verified"
  | "processing"
  | "processed"
  | "quality_tested"
  | "certified"
  | "packaged"
  | "exported"
  | "in_transit"
  | "imported"
  | "roasted"
  | "retail_ready"
  | "sold"

export type CertificationType =
  | "organic"
  | "fair_trade"
  | "rainforest_alliance"
  | "specialty_grade"
  | "export_grade"
  | "government_approved"

export interface User {
  id: string
  email: string
  fullName: string
  role: UserRole
  organizationName?: string
  phone?: string
  region?: string
  woreda?: string
  kebele?: string
  licenseNumber?: string
  isActive: boolean
  isVerified: boolean
  mfaEnabled: boolean
  lastLoginAt?: Date
  createdAt: Date
  updatedAt: Date
}

export interface CoffeeBatch {
  id: string
  batchCode: string
  farmerId: string
  currentOwnerId: string
  farmName?: string
  region: string
  woreda: string
  kebele?: string
  altitudeMeters?: number
  latitude?: number
  longitude?: number
  variety: string
  processingMethod?: string
  harvestDate: Date
  quantityKg: number
  currentQuantityKg: number
  grade?: string
  cuppingScore?: number
  status: BatchStatus
  blockchainHash?: string
  qrCodeUrl?: string
  createdAt: Date
  updatedAt: Date
}

export interface OwnershipTransfer {
  id: string
  batchId: string
  fromUserId: string
  toUserId: string
  fromRole: UserRole
  toRole: UserRole
  quantityKg: number
  pricePerKg?: number
  currency: string
  priceVisible: boolean
  notes?: string
  blockchainTxHash?: string
  confirmedAt?: Date
  createdAt: Date
}

export interface Certification {
  id: string
  batchId: string
  certificationType: CertificationType
  issuerId: string
  issuerOrganization: string
  certificateNumber?: string
  issuedDate: Date
  expiryDate?: Date
  documentHash?: string
  documentUrl?: string
  blockchainHash?: string
  isValid: boolean
  createdAt: Date
}

export interface ProcessingRecord {
  id: string
  batchId: string
  processorId: string
  processType: string
  inputQuantityKg: number
  outputQuantityKg: number
  moistureContent?: number
  defectPercentage?: number
  notes?: string
  startedAt: Date
  completedAt?: Date
  blockchainHash?: string
  createdAt: Date
}

export interface QualityTest {
  id: string
  batchId: string
  testerId: string
  testType: string
  cuppingScore?: number
  moistureContent?: number
  screenSize?: string
  defectCount?: number
  flavorNotes?: string[]
  aromaNotes?: string[]
  acidityLevel?: string
  bodyLevel?: string
  reportUrl?: string
  reportHash?: string
  testedAt: Date
  createdAt: Date
}

export interface AuditLog {
  id: string
  userId?: string
  action: string
  entityType: string
  entityId: string
  oldState?: Record<string, unknown>
  newState?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
  deviceInfo?: Record<string, unknown>
  createdAt: Date
}

// Role permissions
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  farmer: ["batch:create", "batch:read:own", "batch:update:own", "transfer:initiate", "certification:read"],
  cooperative_admin: [
    "batch:read:cooperative",
    "batch:verify",
    "transfer:accept",
    "transfer:initiate",
    "member:manage",
    "report:cooperative",
  ],
  washing_station_operator: [
    "batch:read:assigned",
    "processing:create",
    "processing:update",
    "transfer:accept",
    "transfer:initiate",
    "quality:basic",
  ],
  exporter: [
    "batch:read:owned",
    "transfer:accept",
    "transfer:initiate",
    "shipment:create",
    "shipment:manage",
    "certification:request",
    "report:export",
  ],
  importer: ["batch:read:imported", "transfer:accept", "transfer:initiate", "shipment:confirm", "report:import"],
  roaster: ["batch:read:owned", "processing:create", "transfer:accept", "transfer:initiate", "quality:full"],
  retailer: ["batch:read:owned", "transfer:accept", "batch:sell", "report:sales"],
  government_certifier: [
    "batch:read:all",
    "certification:issue",
    "certification:revoke",
    "audit:full",
    "report:compliance",
  ],
  platform_admin: [
    "user:manage",
    "batch:read:all",
    "system:configure",
    "audit:full",
    "report:all",
    "blockchain:manage",
  ],
}

// Status flow validation
export const VALID_STATUS_TRANSITIONS: Record<BatchStatus, BatchStatus[]> = {
  registered: ["cooperative_verified"],
  cooperative_verified: ["processing"],
  processing: ["processed"],
  processed: ["quality_tested"],
  quality_tested: ["certified", "processed"],
  certified: ["packaged"],
  packaged: ["exported"],
  exported: ["in_transit"],
  in_transit: ["imported"],
  imported: ["roasted"],
  roasted: ["retail_ready"],
  retail_ready: ["sold"],
  sold: [],
}

// Translations (Amharic + English)
export const translations = {
  en: {
    app: {
      name: "Coffee Origins Tracker",
      tagline: "From Ethiopian Farms to Your Cup",
    },
    roles: {
      farmer: "Farmer",
      cooperative_admin: "Cooperative Admin",
      washing_station_operator: "Washing Station",
      exporter: "Exporter",
      importer: "Importer",
      roaster: "Roaster",
      retailer: "Retailer",
      government_certifier: "Government Certifier",
      platform_admin: "Platform Admin",
    },
    status: {
      registered: "Registered",
      cooperative_verified: "Cooperative Verified",
      processing: "Processing",
      processed: "Processed",
      quality_tested: "Quality Tested",
      certified: "Certified",
      packaged: "Packaged",
      exported: "Exported",
      in_transit: "In Transit",
      imported: "Imported",
      roasted: "Roasted",
      retail_ready: "Retail Ready",
      sold: "Sold",
    },
    nav: {
      dashboard: "Dashboard",
      batches: "Coffee Batches",
      transfers: "Transfers",
      certifications: "Certifications",
      reports: "Reports",
      settings: "Settings",
    },
  },
  am: {
    app: {
      name: "የቡና ምንጭ ተከታታይ",
      tagline: "ከኢትዮጵያ እርሻዎች እስከ ስኒዎ",
    },
    roles: {
      farmer: "ገበሬ",
      cooperative_admin: "የህብረት ስራ አስተዳዳሪ",
      washing_station_operator: "የማጠቢያ ጣቢያ",
      exporter: "ላኪ",
      importer: "አስመጪ",
      roaster: "ቆላ",
      retailer: "ችርቻሮ",
      government_certifier: "የመንግስት አረጋጋጭ",
      platform_admin: "የመድረክ አስተዳዳሪ",
    },
    status: {
      registered: "ተመዝግቧል",
      cooperative_verified: "በህብረት ስራ ተረጋግጧል",
      processing: "በሂደት ላይ",
      processed: "ተሰራ",
      quality_tested: "ጥራት ተፈትሾ",
      certified: "ተረጋግጧል",
      packaged: "ታሽጓል",
      exported: "ተልኳል",
      in_transit: "በመጓጓዣ ላይ",
      imported: "ገብቷል",
      roasted: "ተቆልቷል",
      retail_ready: "ለችርቻሮ ዝግጁ",
      sold: "ተሽጧል",
    },
    nav: {
      dashboard: "ዳሽቦርድ",
      batches: "የቡና ስብስቦች",
      transfers: "ዝውውሮች",
      certifications: "ምስክር ወረቀቶች",
      reports: "ሪፖርቶች",
      settings: "ቅንብሮች",
    },
  },
}

export type Language = "en" | "am"

// Public, unauthenticated view of a batch (/verify page and GET /api/verify).
export interface PublicBatchView {
  batchCode: string
  farmName: string
  farmerName: string
  region: string
  woreda: string
  kebele: string
  altitude: number
  variety: string
  processingMethod: string
  harvestDate: string
  status: BatchStatus
  grade: string
  cuppingScore: number
  certifications: { type: string; issuer: string; valid: boolean }[]
  timeline: { date: string; event: string; location: string }[]
  blockchainHash: string
}

// Region → 3-letter code used in batch codes (ETH-SID-2024-001). Shared by the demo store and Postgres repo.
const REGION_CODES: Record<string, string> = {
  sidamo: "SID", yirgacheffe: "YIR", guji: "GUJ", harrar: "HAR", limu: "LIM", jimma: "JIM", kaffa: "KAF", "bench maji": "BEN",
}
export function batchRegionCode(region: string): string {
  return REGION_CODES[region.toLowerCase()] ?? region.slice(0, 3).toUpperCase()
}

// Batch as sent over JSON by /api/batches (dates are ISO strings).
export type BatchJson = Omit<CoffeeBatch, "harvestDate" | "createdAt" | "updatedAt"> & {
  harvestDate: string
  createdAt: string
  updatedAt: string
}

// Status a batch moves to when handed to each role (simplified demo journey). Shared by demo store and Postgres repo.
export const STATUS_ON_RECEIVE: Partial<Record<UserRole, BatchStatus>> = {
  cooperative_admin: "cooperative_verified",
  washing_station_operator: "processed",
  exporter: "packaged",
  importer: "exported",
  roaster: "imported",
  retailer: "retail_ready",
}

export const CERT_PREFIX: Record<CertificationType, string> = {
  organic: "ORG", fair_trade: "FT", rainforest_alliance: "RA",
  specialty_grade: "SPG", export_grade: "EXP", government_approved: "GOV",
}

// JSON shapes returned by /api/transfers and /api/certifications (Postgres mode); dates as ISO strings.
export type TransferJson = Omit<OwnershipTransfer, "createdAt" | "confirmedAt"> & {
  createdAt: string
  confirmedAt?: string
  batchCode: string
  fromName: string
  toName: string
  status: "pending" | "confirmed" | "rejected"
}
export type CertificationJson = Omit<Certification, "issuedDate" | "expiryDate" | "createdAt"> & {
  issuedDate: string
  expiryDate?: string
  createdAt: string
  batchCode: string
  status: "active" | "pending" | "expired"
}
