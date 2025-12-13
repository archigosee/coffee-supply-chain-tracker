"use client"

import { useState } from "react"
import type { Session } from "@/lib/auth"
import type { CoffeeBatch } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import { StatsCard } from "@/components/dashboard/stats-card"
import { BatchTable } from "@/components/dashboard/batch-table"
import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { BatchJourney } from "@/components/dashboard/batch-journey"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, TrendingUp, Award, Coins, Plus } from "lucide-react"
import { RegisterBatchDialog } from "@/components/dialogs/register-batch-dialog"
import { BatchDetailDialog } from "@/components/dialogs/batch-detail-dialog"

// Demo data for farmer
const demoBatches: CoffeeBatch[] = [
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
    blockchainHash: "0x8f7e6d5c4b3a2910...",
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
]

const demoActivities = [
  {
    id: "1",
    type: "certification" as const,
    title: "Batch Verified by Cooperative",
    description: "ETH-SID-2024-001 verified by Yirgacheffe Cooperative",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: "2",
    type: "batch_registered" as const,
    title: "New Batch Registered",
    description: "ETH-SID-2024-002 - 350kg Yirgacheffe Natural",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: "3",
    type: "status_change" as const,
    title: "Status Update",
    description: "ETH-SID-2024-001 moved to processing",
    timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
  },
]

interface FarmerDashboardProps {
  session: Session
}

export function FarmerDashboard({ session }: FarmerDashboardProps) {
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState<CoffeeBatch | null>(null)
  const { t } = useI18n()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("nav.dashboard")}</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {session.fullName}</p>
        </div>
        <Button onClick={() => setIsRegisterOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Register New Batch
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Batches"
          value={demoBatches.length}
          change="+2 this month"
          changeType="positive"
          icon={Package}
        />
        <StatsCard
          title="Total Quantity"
          value="850 kg"
          change="Active inventory"
          changeType="neutral"
          icon={TrendingUp}
        />
        <StatsCard title="Certifications" value="3" change="All valid" changeType="positive" icon={Award} />
        <StatsCard
          title="Est. Revenue"
          value="42,500 ETB"
          change="+15% vs last season"
          changeType="positive"
          icon={Coins}
        />
      </div>

      {/* Active Batch Journey */}
      {demoBatches[0] && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Active Batch Journey - {demoBatches[0].batchCode}</CardTitle>
          </CardHeader>
          <CardContent>
            <BatchJourney currentStatus={demoBatches[0].status} />
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Batches Table */}
        <div className="lg:col-span-2">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Your Coffee Batches</CardTitle>
            </CardHeader>
            <CardContent>
              <BatchTable
                batches={demoBatches}
                onView={setSelectedBatch}
                onTransfer={() => {}}
                onGenerateQR={() => {}}
              />
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed */}
        <div>
          <ActivityFeed activities={demoActivities} />
        </div>
      </div>

      {/* Dialogs */}
      <RegisterBatchDialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen} />
      <BatchDetailDialog
        batch={selectedBatch}
        open={!!selectedBatch}
        onOpenChange={(open) => !open && setSelectedBatch(null)}
      />
    </div>
  )
}
