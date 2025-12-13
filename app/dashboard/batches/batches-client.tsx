"use client"

import { useState } from "react"
import type { Session } from "@/lib/auth"
import type { CoffeeBatch } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import { BatchTable } from "@/components/dashboard/batch-table"
import { RegisterBatchDialog } from "@/components/dialogs/register-batch-dialog"
import { BatchDetailDialog } from "@/components/dialogs/batch-detail-dialog"
import { TransferBatchDialog } from "@/components/dialogs/transfer-batch-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Package, Clock, CheckCircle2, Truck } from "lucide-react"

// Extended demo data
const allBatches: CoffeeBatch[] = [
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

interface BatchesPageClientProps {
  session: Session
}

export function BatchesPageClient({ session }: BatchesPageClientProps) {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState<CoffeeBatch | null>(null)
  const [transferBatch, setTransferBatch] = useState<CoffeeBatch | null>(null)
  const { t } = useI18n()

  // Filter batches based on role
  const getFilteredBatches = () => {
    switch (session.role) {
      case "farmer":
        return allBatches.filter((b) => b.farmerId === session.userId)
      case "platform_admin":
      case "government_certifier":
        return allBatches
      default:
        return allBatches.filter((b) => b.currentOwnerId === session.userId)
    }
  }

  const batches = getFilteredBatches()
  const activeBatches = batches.filter((b) => !["sold", "exported"].includes(b.status))
  const completedBatches = batches.filter((b) => ["sold", "exported"].includes(b.status))
  const pendingBatches = batches.filter((b) => b.status === "registered")

  const canRegisterBatch = session.role === "farmer"
  const canTransfer = [
    "farmer",
    "cooperative_admin",
    "washing_station_operator",
    "exporter",
    "importer",
    "roaster",
    "retailer",
  ].includes(session.role)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("nav.batches")}</h1>
          <p className="text-muted-foreground mt-1">
            {session.role === "platform_admin" || session.role === "government_certifier"
              ? "View and manage all coffee batches in the system"
              : "Manage your coffee batches and track their journey"}
          </p>
        </div>
        {canRegisterBatch && (
          <Button onClick={() => setIsRegisterOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Register New Batch
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/10">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{batches.length}</p>
              <p className="text-sm text-muted-foreground">Total Batches</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-yellow-500/10">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingBatches.length}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-blue-500/10">
              <Truck className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeBatches.length}</p>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-accent/10">
              <CheckCircle2 className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{completedBatches.length}</p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batches Table with Tabs */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-0">
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Batches ({batches.length})</TabsTrigger>
              <TabsTrigger value="active">Active ({activeBatches.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pendingBatches.length})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({completedBatches.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6">
              <BatchTable
                batches={batches}
                onView={setSelectedBatch}
                onTransfer={canTransfer ? setTransferBatch : undefined}
                onGenerateQR={() => {}}
              />
            </TabsContent>

            <TabsContent value="active" className="mt-6">
              <BatchTable
                batches={activeBatches}
                onView={setSelectedBatch}
                onTransfer={canTransfer ? setTransferBatch : undefined}
                onGenerateQR={() => {}}
              />
            </TabsContent>

            <TabsContent value="pending" className="mt-6">
              <BatchTable
                batches={pendingBatches}
                onView={setSelectedBatch}
                onTransfer={canTransfer ? setTransferBatch : undefined}
                onGenerateQR={() => {}}
              />
            </TabsContent>

            <TabsContent value="completed" className="mt-6">
              <BatchTable batches={completedBatches} onView={setSelectedBatch} onGenerateQR={() => {}} />
            </TabsContent>
          </Tabs>
        </CardHeader>
        <CardContent className="pt-0" />
      </Card>

      {/* Dialogs */}
      <RegisterBatchDialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen} />
      <BatchDetailDialog
        batch={selectedBatch}
        open={!!selectedBatch}
        onOpenChange={(open) => !open && setSelectedBatch(null)}
      />
      <TransferBatchDialog
        batch={transferBatch}
        open={!!transferBatch}
        onOpenChange={(open) => !open && setTransferBatch(null)}
        currentUserRole={session.role}
      />
    </div>
  )
}
