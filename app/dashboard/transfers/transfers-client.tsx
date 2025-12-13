"use client"

import { useState } from "react"
import type { Session } from "@/lib/auth"
import type { OwnershipTransfer, UserRole } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ArrowRight, CheckCircle2, Clock, XCircle, ExternalLink, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

// Demo transfers data
const demoTransfers: (OwnershipTransfer & {
  batchCode: string
  fromName: string
  toName: string
  status: "pending" | "confirmed" | "rejected"
})[] = [
  {
    id: "1",
    batchId: "1",
    batchCode: "ETH-SID-2024-001",
    fromUserId: "1",
    toUserId: "2",
    fromRole: "farmer",
    toRole: "cooperative_admin",
    fromName: "Abebe Kebede",
    toName: "Yirgacheffe Coffee Cooperative",
    quantityKg: 500,
    pricePerKg: 85,
    currency: "ETB",
    priceVisible: true,
    notes: "Premium quality heirloom beans from November harvest",
    blockchainTxHash: "0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180",
    confirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: "confirmed",
  },
  {
    id: "2",
    batchId: "3",
    batchCode: "ETH-YIR-2024-015",
    fromUserId: "2",
    toUserId: "5",
    fromRole: "cooperative_admin",
    toRole: "washing_station_operator",
    fromName: "Yirgacheffe Coffee Cooperative",
    toName: "Gedeo Premium Washing Station",
    quantityKg: 1200,
    pricePerKg: 95,
    currency: "ETB",
    priceVisible: false,
    blockchainTxHash: "0x3a2bc4d5e6f7890123456789abcdef0123456789abcdef01",
    confirmedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    status: "confirmed",
  },
  {
    id: "3",
    batchId: "2",
    batchCode: "ETH-SID-2024-002",
    fromUserId: "1",
    toUserId: "2",
    fromRole: "farmer",
    toRole: "cooperative_admin",
    fromName: "Abebe Kebede",
    toName: "Sidamo Union Cooperative",
    quantityKg: 350,
    currency: "ETB",
    priceVisible: false,
    notes: "Natural process Yirgacheffe",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    status: "pending",
  },
  {
    id: "4",
    batchId: "4",
    batchCode: "ETH-GUJ-2024-008",
    fromUserId: "3",
    toUserId: "6",
    fromRole: "exporter",
    toRole: "importer",
    fromName: "Ethiopian Coffee Export PLC",
    toName: "Hamburg Coffee Imports GmbH",
    quantityKg: 250,
    pricePerKg: 320,
    currency: "USD",
    priceVisible: true,
    notes: "Specialty grade Gesha - 91.5 cupping score",
    blockchainTxHash: "0x1f2e3d4c5b6a79808f7e6d5c4b3a2910e8f7d6c5b4a39281",
    confirmedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    status: "confirmed",
  },
]

const roleLabels: Record<UserRole, string> = {
  farmer: "Farmer",
  cooperative_admin: "Cooperative",
  washing_station_operator: "Washing Station",
  exporter: "Exporter",
  importer: "Importer",
  roaster: "Roaster",
  retailer: "Retailer",
  government_certifier: "Government",
  platform_admin: "Admin",
}

interface TransfersPageClientProps {
  session: Session
}

export function TransfersPageClient({ session }: TransfersPageClientProps) {
  const [selectedTransfer, setSelectedTransfer] = useState<(typeof demoTransfers)[0] | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const { t } = useI18n()

  const pendingTransfers = demoTransfers.filter((t) => t.status === "pending")
  const confirmedTransfers = demoTransfers.filter((t) => t.status === "confirmed")

  // Check if user can confirm (is the recipient)
  const canConfirm = (transfer: (typeof demoTransfers)[0]) => {
    return transfer.status === "pending" && transfer.toRole === session.role
  }

  const handleConfirm = async () => {
    setIsConfirming(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsConfirming(false)
    setSelectedTransfer(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("nav.transfers")}</h1>
        <p className="text-muted-foreground mt-1">Track and manage ownership transfers in the supply chain</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-yellow-500/10">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingTransfers.length}</p>
              <p className="text-sm text-muted-foreground">Pending Confirmation</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-accent/10">
              <CheckCircle2 className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{confirmedTransfers.length}</p>
              <p className="text-sm text-muted-foreground">Confirmed</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/10">
              <ArrowRight className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{demoTransfers.length}</p>
              <p className="text-sm text-muted-foreground">Total Transfers</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transfers Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-0">
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Transfers</TabsTrigger>
              <TabsTrigger value="pending">
                Pending
                {pendingTransfers.length > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-600">
                    {pendingTransfers.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6">
              <TransferTable transfers={demoTransfers} onSelect={setSelectedTransfer} canConfirm={canConfirm} />
            </TabsContent>

            <TabsContent value="pending" className="mt-6">
              <TransferTable transfers={pendingTransfers} onSelect={setSelectedTransfer} canConfirm={canConfirm} />
            </TabsContent>

            <TabsContent value="confirmed" className="mt-6">
              <TransferTable transfers={confirmedTransfers} onSelect={setSelectedTransfer} canConfirm={canConfirm} />
            </TabsContent>
          </Tabs>
        </CardHeader>
        <CardContent className="pt-0" />
      </Card>

      {/* Transfer Detail Dialog */}
      <Dialog open={!!selectedTransfer} onOpenChange={(open) => !open && setSelectedTransfer(null)}>
        <DialogContent className="max-w-lg">
          {selectedTransfer && (
            <>
              <DialogHeader>
                <DialogTitle>Transfer Details</DialogTitle>
                <DialogDescription>
                  Batch <span className="font-mono font-medium">{selectedTransfer.batchCode}</span>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Transfer Flow */}
                <div className="flex items-center justify-center gap-4 p-4 rounded-lg bg-muted/50">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">{roleLabels[selectedTransfer.fromRole]}</p>
                    <p className="font-medium">{selectedTransfer.fromName}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">{roleLabels[selectedTransfer.toRole]}</p>
                    <p className="font-medium">{selectedTransfer.toName}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Quantity</span>
                    <span className="font-medium">{selectedTransfer.quantityKg.toLocaleString()} kg</span>
                  </div>
                  {selectedTransfer.priceVisible && selectedTransfer.pricePerKg && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Price</span>
                      <span className="font-medium">
                        {selectedTransfer.pricePerKg} {selectedTransfer.currency}/kg
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Status</span>
                    <Badge
                      variant="outline"
                      className={cn(
                        selectedTransfer.status === "confirmed" && "bg-accent/10 text-accent border-accent/20",
                        selectedTransfer.status === "pending" &&
                          "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
                        selectedTransfer.status === "rejected" &&
                          "bg-destructive/10 text-destructive border-destructive/20",
                      )}
                    >
                      {selectedTransfer.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Initiated</span>
                    <span>{new Date(selectedTransfer.createdAt).toLocaleString()}</span>
                  </div>
                  {selectedTransfer.confirmedAt && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Confirmed</span>
                      <span>{new Date(selectedTransfer.confirmedAt).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Notes */}
                {selectedTransfer.notes && (
                  <div className="p-3 rounded-lg bg-muted/30 text-sm">
                    <p className="text-muted-foreground mb-1">Notes</p>
                    <p>{selectedTransfer.notes}</p>
                  </div>
                )}

                {/* Blockchain Info */}
                {selectedTransfer.blockchainTxHash && (
                  <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-accent">Blockchain Record</p>
                      <ExternalLink className="h-4 w-4 text-accent" />
                    </div>
                    <p className="font-mono text-xs break-all text-muted-foreground">
                      {selectedTransfer.blockchainTxHash}
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter>
                {canConfirm(selectedTransfer) ? (
                  <>
                    <Button variant="outline" onClick={() => setSelectedTransfer(null)}>
                      Reject
                    </Button>
                    <Button onClick={handleConfirm} disabled={isConfirming}>
                      {isConfirming && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isConfirming ? "Confirming..." : "Confirm Receipt"}
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setSelectedTransfer(null)}>
                    Close
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Transfer Table Component
function TransferTable({
  transfers,
  onSelect,
  canConfirm,
}: {
  transfers: typeof demoTransfers
  onSelect: (transfer: (typeof demoTransfers)[0]) => void
  canConfirm: (transfer: (typeof demoTransfers)[0]) => boolean
}) {
  if (transfers.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No transfers found</div>
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Batch</TableHead>
            <TableHead className="font-semibold">From</TableHead>
            <TableHead className="font-semibold">To</TableHead>
            <TableHead className="font-semibold">Quantity</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold">Date</TableHead>
            <TableHead className="w-[100px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transfers.map((transfer) => (
            <TableRow key={transfer.id} className="hover:bg-muted/30">
              <TableCell className="font-mono text-sm">{transfer.batchCode}</TableCell>
              <TableCell>
                <div>
                  <p className="text-sm font-medium">{roleLabels[transfer.fromRole]}</p>
                  <p className="text-xs text-muted-foreground">{transfer.fromName}</p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="text-sm font-medium">{roleLabels[transfer.toRole]}</p>
                  <p className="text-xs text-muted-foreground">{transfer.toName}</p>
                </div>
              </TableCell>
              <TableCell>{transfer.quantityKg.toLocaleString()} kg</TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn(
                    transfer.status === "confirmed" && "bg-accent/10 text-accent border-accent/20",
                    transfer.status === "pending" && "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
                    transfer.status === "rejected" && "bg-destructive/10 text-destructive border-destructive/20",
                  )}
                >
                  {transfer.status === "confirmed" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                  {transfer.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                  {transfer.status === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                  {transfer.status}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {new Date(transfer.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" onClick={() => onSelect(transfer)}>
                  {canConfirm(transfer) ? "Review" : "View"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
