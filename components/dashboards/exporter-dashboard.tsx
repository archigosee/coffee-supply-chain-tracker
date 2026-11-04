"use client"

import type { Session } from "@/lib/auth"
import { useI18n } from "@/lib/i18n"
import { useDemoStore } from "@/lib/demo-store"
import { OwnedBatches } from "@/components/dashboard/owned-batches"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Ship, Globe, TrendingUp } from "lucide-react"

interface ExporterDashboardProps {
  session: Session
}

export function ExporterDashboard({ session }: ExporterDashboardProps) {
  const { t } = useI18n()
  const { batches } = useDemoStore()
  const held = batches.filter((b) => b.currentOwnerId === session.userId)
  const ready = held.filter((b) => ["certified", "packaged"].includes(b.status)).length
  const inTransit = batches.filter((b) => ["exported", "in_transit"].includes(b.status)).length
  const volume = held.reduce((n, b) => n + b.currentQuantityKg, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("nav.dashboard")}</h1>
        <p className="text-muted-foreground mt-1">{session.organizationName} - Export Operations</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Ready for Export"
          value={String(ready)}
          change="Batches certified"
          changeType="positive"
          icon={Package}
        />
        <StatsCard title="In Transit" value={String(inTransit)} change="Active shipments" changeType="neutral" icon={Ship} />
        <StatsCard title="Destinations" value="12" change="Countries this year" changeType="positive" icon={Globe} />
        <StatsCard title="Export Volume" value={`${(volume / 1000).toFixed(1)} t`} change="Held by you" changeType="neutral" icon={TrendingUp} />
      </div>

      <OwnedBatches session={session} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Active Shipments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { id: "SHP-2024-089", destination: "Germany", status: "In Transit", eta: "5 days" },
                { id: "SHP-2024-088", destination: "Japan", status: "At Port", eta: "2 days" },
                { id: "SHP-2024-087", destination: "USA", status: "Cleared", eta: "Delivered" },
              ].map((shipment) => (
                <div key={shipment.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-medium">{shipment.id}</p>
                    <p className="text-sm text-muted-foreground">To: {shipment.destination}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{shipment.status}</p>
                    <p className="text-xs text-muted-foreground">ETA: {shipment.eta}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Export by Destination</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { country: "Germany", percentage: 28 },
                { country: "USA", percentage: 22 },
                { country: "Japan", percentage: 18 },
                { country: "Saudi Arabia", percentage: 15 },
                { country: "Others", percentage: 17 },
              ].map((dest) => (
                <div key={dest.country} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{dest.country}</span>
                    <span className="font-medium">{dest.percentage}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${dest.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
