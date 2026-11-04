"use client"

import type { Session } from "@/lib/auth"
import { useI18n } from "@/lib/i18n"
import { useDemoStore } from "@/lib/demo-store"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShieldCheck, AlertTriangle, FileText, CheckCircle2 } from "lucide-react"

interface GovernmentDashboardProps {
  session: Session
}

export function GovernmentDashboard({ session }: GovernmentDashboardProps) {
  const { t } = useI18n()
  const { batches, certifications } = useDemoStore()
  const uncertified = batches.filter((b) => !certifications.some((c) => c.batchId === b.id)).length
  const now = new Date()
  const issuedThisMonth = certifications.filter(
    (c) => c.issuedDate.getMonth() === now.getMonth() && c.issuedDate.getFullYear() === now.getFullYear(),
  ).length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("nav.dashboard")}</h1>
        <p className="text-muted-foreground mt-1">{session.organizationName} - Compliance & Certification</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Pending Certifications"
          value={String(uncertified)}
          change="Awaiting review"
          changeType="neutral"
          icon={FileText}
        />
        <StatsCard
          title="Issued This Month"
          value={String(issuedThisMonth)}
          change="+12% vs last month"
          changeType="positive"
          icon={CheckCircle2}
        />
        <StatsCard
          title="Compliance Alerts"
          value="3"
          change="Requires attention"
          changeType="negative"
          icon={AlertTriangle}
        />
        <StatsCard title="Audit Score" value="98.5%" change="Excellent" changeType="positive" icon={ShieldCheck} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Certification Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { batch: "ETH-SID-2024-156", type: "Export Grade", exporter: "ABC Export PLC", priority: "high" },
                { batch: "ETH-YIR-2024-089", type: "Organic", exporter: "Green Coffee Ltd", priority: "medium" },
                { batch: "ETH-HAR-2024-045", type: "Specialty", exporter: "Ethiopian Aroma", priority: "low" },
              ].map((req) => (
                <div key={req.batch} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium font-mono text-sm">{req.batch}</p>
                      <Badge
                        variant={
                          req.priority === "high" ? "destructive" : req.priority === "medium" ? "secondary" : "outline"
                        }
                      >
                        {req.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {req.type} - {req.exporter}
                    </p>
                  </div>
                  <button className="px-3 py-1.5 text-sm font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90">
                    Review
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Compliance Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  title: "Documentation Missing",
                  description: "ETH-GUJ-2024-023 missing lab report",
                  severity: "warning",
                },
                {
                  title: "Certificate Expiring",
                  description: "Organic cert for Exporter #12 expires in 7 days",
                  severity: "info",
                },
                {
                  title: "Quality Below Threshold",
                  description: "Batch ETH-LIM-2024-011 cupping score 78.5",
                  severity: "error",
                },
              ].map((alert, i) => (
                <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-muted/30">
                  <AlertTriangle
                    className={`h-5 w-5 flex-shrink-0 ${
                      alert.severity === "error"
                        ? "text-destructive"
                        : alert.severity === "warning"
                          ? "text-yellow-500"
                          : "text-blue-500"
                    }`}
                  />
                  <div>
                    <p className="font-medium">{alert.title}</p>
                    <p className="text-sm text-muted-foreground">{alert.description}</p>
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
