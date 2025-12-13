"use client"

import { useState } from "react"
import type { CoffeeBatch, BatchStatus } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreHorizontal, Eye, ArrowRight, FileText, QrCode } from "lucide-react"

interface BatchTableProps {
  batches: CoffeeBatch[]
  onView?: (batch: CoffeeBatch) => void
  onTransfer?: (batch: CoffeeBatch) => void
  onViewCertifications?: (batch: CoffeeBatch) => void
  onGenerateQR?: (batch: CoffeeBatch) => void
}

const statusColors: Record<BatchStatus, string> = {
  registered: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  cooperative_verified: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
  processing: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  processed: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  quality_tested: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  certified: "bg-green-500/10 text-green-600 border-green-500/20",
  packaged: "bg-teal-500/10 text-teal-600 border-teal-500/20",
  exported: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  in_transit: "bg-sky-500/10 text-sky-600 border-sky-500/20",
  imported: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  roasted: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  retail_ready: "bg-lime-500/10 text-lime-600 border-lime-500/20",
  sold: "bg-gray-500/10 text-gray-600 border-gray-500/20",
}

export function BatchTable({ batches, onView, onTransfer, onViewCertifications, onGenerateQR }: BatchTableProps) {
  const [search, setSearch] = useState("")
  const { t } = useI18n()

  const filteredBatches = batches.filter(
    (batch) =>
      batch.batchCode.toLowerCase().includes(search.toLowerCase()) ||
      batch.region.toLowerCase().includes(search.toLowerCase()) ||
      batch.variety.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search batches..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Batch Code</TableHead>
              <TableHead className="font-semibold">Origin</TableHead>
              <TableHead className="font-semibold">Variety</TableHead>
              <TableHead className="font-semibold">Quantity</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Harvest Date</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBatches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No batches found
                </TableCell>
              </TableRow>
            ) : (
              filteredBatches.map((batch) => (
                <TableRow key={batch.id} className="hover:bg-muted/30">
                  <TableCell className="font-mono text-sm font-medium">{batch.batchCode}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{batch.region}</p>
                      <p className="text-xs text-muted-foreground">{batch.woreda}</p>
                    </div>
                  </TableCell>
                  <TableCell>{batch.variety}</TableCell>
                  <TableCell>{batch.currentQuantityKg.toLocaleString()} kg</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("font-medium", statusColors[batch.status])}>
                      {t(`status.${batch.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(batch.harvestDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {onView && (
                          <DropdownMenuItem onClick={() => onView(batch)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                        )}
                        {onTransfer && (
                          <DropdownMenuItem onClick={() => onTransfer(batch)}>
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Transfer
                          </DropdownMenuItem>
                        )}
                        {onViewCertifications && (
                          <DropdownMenuItem onClick={() => onViewCertifications(batch)}>
                            <FileText className="h-4 w-4 mr-2" />
                            Certifications
                          </DropdownMenuItem>
                        )}
                        {onGenerateQR && (
                          <DropdownMenuItem onClick={() => onGenerateQR(batch)}>
                            <QrCode className="h-4 w-4 mr-2" />
                            Generate QR
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
