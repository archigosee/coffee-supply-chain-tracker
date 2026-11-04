"use client"

import type { Session } from "@/lib/auth"
import { useI18n } from "@/lib/i18n"
import { useDemoStore } from "@/lib/demo-store"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Package, Globe, ShieldCheck } from "lucide-react"

interface AdminDashboardProps {
  session: Session
}

export function AdminDashboard({ session }: AdminDashboardProps) {
  const { t } = useI18n()
  const { batches, events } = useDemoStore()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("nav.dashboard")}</h1>
        <p className="text-muted-foreground mt-1">Platform Administration - System Overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Users" value="1,247" change="+89 this month" changeType="positive" icon={Users} />
        <StatsCard title="Active Batches" value={String(batches.filter((b) => b.status !== "sold").length)} change="In supply chain" changeType="neutral" icon={Package} />
        <StatsCard title="Ledger Txns" value={String(events.length + batches.length)} change="Simulated, this browser" changeType="positive" icon={Globe} />
        <StatsCard title="System Health" value="99.9%" change="Uptime" changeType="positive" icon={ShieldCheck} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Users by Role</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { role: "Farmers", count: 892, color: "bg-chart-1" },
                { role: "Cooperatives", count: 45, color: "bg-chart-2" },
                { role: "Exporters", count: 28, color: "bg-chart-3" },
                { role: "Government", count: 12, color: "bg-chart-4" },
                { role: "Others", count: 270, color: "bg-chart-5" },
              ].map((item) => (
                <div key={item.role} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${item.color}`} />
                    <span className="text-sm">{item.role}</span>
                  </div>
                  <span className="text-sm font-medium">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Recent Blockchain Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { type: "Batch Registered", hash: "0x8f7e...2910", time: "2 min ago" },
                { type: "Ownership Transfer", hash: "0x3a2b...c4d5", time: "5 min ago" },
                { type: "Certification", hash: "0x1f2e...8a9b", time: "12 min ago" },
                { type: "Batch Registered", hash: "0x6c7d...e0f1", time: "18 min ago" },
              ].map((tx, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{tx.type}</p>
                    <p className="text-xs text-muted-foreground font-mono">{tx.hash}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{tx.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">System Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                <p className="text-sm font-medium text-accent">All Systems Operational</p>
                <p className="text-xs text-muted-foreground mt-1">Last checked 30 seconds ago</p>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>API Response: 45ms avg</p>
                <p>Database: Healthy</p>
                <p>Blockchain Node: Synced</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
