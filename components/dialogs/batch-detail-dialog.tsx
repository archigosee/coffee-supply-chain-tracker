"use client"

import type { CoffeeBatch } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import { BatchJourney } from "@/components/dashboard/batch-journey"
import { BatchQrCode } from "@/components/batch-qr"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MapPin, Mountain, Calendar, Package, Link2 } from "lucide-react"

interface BatchDetailDialogProps {
  batch: CoffeeBatch | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BatchDetailDialog({ batch, open, onOpenChange }: BatchDetailDialogProps) {
  const { t } = useI18n()

  if (!batch) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <DialogTitle className="font-mono">{batch.batchCode}</DialogTitle>
            <Badge variant="outline">{t(`status.${batch.status}`)}</Badge>
          </div>
        </DialogHeader>

        <Tabs defaultValue="details" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="journey">Journey</TabsTrigger>
            <TabsTrigger value="blockchain">Ledger</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-4 space-y-6">
            {/* Origin */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Origin
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Region</p>
                  <p className="font-medium">{batch.region}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Woreda</p>
                  <p className="font-medium">{batch.woreda}</p>
                </div>
                {batch.kebele && (
                  <div>
                    <p className="text-muted-foreground">Kebele</p>
                    <p className="font-medium">{batch.kebele}</p>
                  </div>
                )}
                {batch.altitudeMeters && (
                  <div className="flex items-start gap-2">
                    <Mountain className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-muted-foreground">Altitude</p>
                      <p className="font-medium">{batch.altitudeMeters}m</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Coffee Details */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Package className="h-4 w-4" />
                Coffee Details
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Variety</p>
                  <p className="font-medium">{batch.variety}</p>
                </div>
                {batch.processingMethod && (
                  <div>
                    <p className="text-muted-foreground">Processing</p>
                    <p className="font-medium">{batch.processingMethod}</p>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-muted-foreground">Harvest Date</p>
                    <p className="font-medium">{new Date(batch.harvestDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Quantity</p>
                  <p className="font-medium">{batch.currentQuantityKg.toLocaleString()} kg</p>
                </div>
                {batch.grade && (
                  <div>
                    <p className="text-muted-foreground">Grade</p>
                    <p className="font-medium">{batch.grade}</p>
                  </div>
                )}
                {batch.cuppingScore && (
                  <div>
                    <p className="text-muted-foreground">Cupping Score</p>
                    <p className="font-medium">{batch.cuppingScore}/100</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="journey" className="mt-4">
            <BatchJourney currentStatus={batch.status} />
            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-semibold">Timeline</h3>
              <div className="space-y-3">
                <div className="flex gap-3 text-sm">
                  <div className="h-2 w-2 rounded-full bg-accent mt-1.5" />
                  <div>
                    <p className="font-medium">Registered by Farmer</p>
                    <p className="text-muted-foreground">{new Date(batch.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                {batch.status !== "registered" && (
                  <div className="flex gap-3 text-sm">
                    <div className="h-2 w-2 rounded-full bg-accent mt-1.5" />
                    <div>
                      <p className="font-medium">Verified by Cooperative</p>
                      <p className="text-muted-foreground">Yirgacheffe Coffee Cooperative</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="blockchain" className="mt-4 space-y-4">
            <div className="p-4 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center gap-2 mb-3">
                <Link2 className="h-4 w-4 text-accent" />
                <h3 className="text-sm font-semibold">Ledger record</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-muted-foreground">Transaction Hash</p>
                  <p className="font-mono text-xs break-all">{batch.blockchainHash || "Pending..."}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Public verification</p>
                  <a
                    href={`/verify?code=${encodeURIComponent(batch.batchCode)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-primary underline underline-offset-2"
                  >
                    /verify?code={batch.batchCode}
                  </a>
                  <div className="mt-2">
                    <BatchQrCode batchCode={batch.batchCode} size={120} />
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Network</p>
                  <p className="font-medium">Simulated ledger (demo)</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                    Confirmed
                  </Badge>
                </div>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Each event gets a hash chained to the one before it, so editing an old record would break the
              chain. In this demo the hashes are simulated; a production deployment would anchor them on a real ledger.
            </p>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
