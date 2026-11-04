"use client"

import type { Session } from "@/lib/auth"
import { useI18n } from "@/lib/i18n"
import { useDemoStore } from "@/lib/demo-store"
import { OwnedBatches } from "@/components/dashboard/owned-batches"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Users, CheckCircle2, TrendingUp } from "lucide-react"

interface CooperativeDashboardProps {
  session: Session
}

export function CooperativeDashboard({ session }: CooperativeDashboardProps) {
  const { t } = useI18n()
  const { batches } = useDemoStore()
  const held = batches.filter((b) => b.currentOwnerId === session.userId)
  const pending = batches.filter((b) => b.status === "registered").length
  const verified = batches.filter((b) => b.status !== "registered").length
  const volume = held.reduce((n, b) => n + b.currentQuantityKg, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("nav.dashboard")}</h1>
        <p className="text-muted-foreground mt-1">{session.organizationName} - Cooperative Management</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Member Farmers" value="127" change="+8 this quarter" changeType="positive" icon={Users} />
        <StatsCard
          title="Pending Verification"
          value={String(pending)}
          change="Requires action"
          changeType="neutral"
          icon={Package}
        />
        <StatsCard
          title="Verified Batches"
          value={String(verified)}
          change="This season"
          changeType="positive"
          icon={CheckCircle2}
        />
        <StatsCard
          title="Total Volume"
          value={`${volume.toLocaleString()} kg`}
          change="+23% vs last year"
          changeType="positive"
          icon={TrendingUp}
        />
      </div>

      <OwnedBatches session={session} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Pending Verifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-medium">ETH-YIR-2024-00{i}</p>
                    <p className="text-sm text-muted-foreground">Submitted by Farmer #{i}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 text-sm font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90">
                      Verify
                    </button>
                    <button className="px-3 py-1.5 text-sm font-medium rounded-md bg-muted text-muted-foreground hover:bg-muted/80">
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Top Farmers This Season</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {["Abebe Kebede", "Tigist Haile", "Dawit Mulugeta"].map((name, i) => (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                      {i + 1}
                    </div>
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="text-sm text-muted-foreground">{1200 - i * 150} kg delivered</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-accent">Grade {["A", "A", "A-"][i]}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
