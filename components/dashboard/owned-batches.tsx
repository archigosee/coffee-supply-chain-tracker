"use client"

import { useState } from "react"
import Link from "next/link"
import type { Session } from "@/lib/auth"
import type { CoffeeBatch } from "@/lib/types"
import { useBatches } from "@/lib/data-source"
import { BatchTable } from "@/components/dashboard/batch-table"
import { BatchDetailDialog } from "@/components/dialogs/batch-detail-dialog"
import { BatchQrDialog } from "@/components/batch-qr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

// Batches currently held by the logged-in party (live from the demo store).
export function OwnedBatches({ session, title = "Batches you hold" }: { session: Session; title?: string }) {
  const batches = useBatches().filter((b) => b.currentOwnerId === session.userId)
  const [selected, setSelected] = useState<CoffeeBatch | null>(null)
  const [qrBatch, setQrBatch] = useState<CoffeeBatch | null>(null)

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">
          {title} ({batches.length})
        </CardTitle>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/batches">Manage batches</Link>
        </Button>
      </CardHeader>
      <CardContent>
        {batches.length === 0 ? (
          <p className="text-sm text-muted-foreground">No batches yet. Transfers sent to you will appear here.</p>
        ) : (
          <BatchTable
            batches={batches}
            onView={setSelected}
            onGenerateQR={setQrBatch}
          />
        )}
      </CardContent>
      <BatchQrDialog batch={qrBatch} open={!!qrBatch} onOpenChange={(o) => !o && setQrBatch(null)} />
      <BatchDetailDialog batch={selected} open={!!selected} onOpenChange={(o) => !o && setSelected(null)} />
    </Card>
  )
}
