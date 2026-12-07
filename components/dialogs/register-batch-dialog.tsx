"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { Session } from "@/lib/auth"
import { registerBatch } from "@/lib/data-source"

interface RegisterBatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: Session
}

const regions = ["Sidamo", "Yirgacheffe", "Guji", "Harrar", "Limu", "Jimma", "Kaffa", "Bench Maji"]
const varieties = ["Heirloom", "Ethiopian Yirgacheffe", "Typica", "Bourbon", "Gesha", "Mixed Local"]
const processingMethods = ["Washed", "Natural", "Honey", "Semi-Washed"]

export function RegisterBatchDialog({ open, onOpenChange, session }: RegisterBatchDialogProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const fd = new FormData(e.currentTarget as HTMLFormElement)
    const get = (k: string) => String(fd.get(k) ?? "").trim()
    if (!get("region") || !get("variety")) {
      toast.error("Please choose a region and variety")
      setIsLoading(false)
      return
    }

    let batch
    try {
      batch = await registerBatch({
        farmerId: session.userId,
        farmerName: session.fullName,
        farmName: session.organizationName,
        region: get("region"),
        woreda: get("woreda"),
        kebele: get("kebele") || undefined,
        altitudeMeters: Number(get("altitude")) || undefined,
        variety: get("variety"),
        processingMethod: get("processingMethod") || undefined,
        harvestDate: get("harvestDate"),
        quantityKg: Number(get("quantity")),
      })
    } catch (err) {
      setIsLoading(false)
      toast.error("Could not register batch", { description: err instanceof Error ? err.message : undefined })
      return
    }

    setIsLoading(false)
    onOpenChange(false)
    toast.success(`Batch ${batch.batchCode} registered`, { description: `Ledger tx ${batch.blockchainHash?.slice(0, 18)}…` })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Register New Coffee Batch</DialogTitle>
          <DialogDescription>
            Enter the details of your coffee harvest. It gets a batch code and the first entry in its ledger.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Origin Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Origin Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="region">Region</Label>
                <Select required name="region">
                  <SelectTrigger>
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map((region) => (
                      <SelectItem key={region} value={region}>
                        {region}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="woreda">Woreda</Label>
                <Input id="woreda" name="woreda" placeholder="Enter woreda" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="kebele">Kebele</Label>
                <Input id="kebele" name="kebele" placeholder="Enter kebele" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="altitude">Altitude (meters)</Label>
                <Input id="altitude" name="altitude" type="number" placeholder="e.g., 1850" />
              </div>
            </div>
          </div>

          {/* Coffee Details Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Coffee Details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="variety">Variety</Label>
                <Select required name="variety">
                  <SelectTrigger>
                    <SelectValue placeholder="Select variety" />
                  </SelectTrigger>
                  <SelectContent>
                    {varieties.map((variety) => (
                      <SelectItem key={variety} value={variety}>
                        {variety}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="processing">Processing Method</Label>
                <Select required name="processingMethod">
                  <SelectTrigger>
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {processingMethods.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="harvestDate">Harvest Date</Label>
                <Input id="harvestDate" name="harvestDate" type="date" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity (kg)</Label>
                <Input id="quantity" name="quantity" type="number" placeholder="e.g., 500" required min="1" />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Register Batch
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
