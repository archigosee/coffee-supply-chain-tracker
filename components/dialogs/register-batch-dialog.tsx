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

interface RegisterBatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const regions = ["Sidamo", "Yirgacheffe", "Guji", "Harrar", "Limu", "Jimma", "Kaffa", "Bench Maji"]
const varieties = ["Heirloom", "Ethiopian Yirgacheffe", "Typica", "Bourbon", "Gesha", "Mixed Local"]
const processingMethods = ["Washed", "Natural", "Honey", "Semi-Washed"]

export function RegisterBatchDialog({ open, onOpenChange }: RegisterBatchDialogProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsLoading(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Register New Coffee Batch</DialogTitle>
          <DialogDescription>
            Enter the details of your coffee harvest. This will be recorded on the blockchain.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Origin Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Origin Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="region">Region</Label>
                <Select required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map((region) => (
                      <SelectItem key={region} value={region.toLowerCase()}>
                        {region}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="woreda">Woreda</Label>
                <Input id="woreda" placeholder="Enter woreda" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="kebele">Kebele</Label>
                <Input id="kebele" placeholder="Enter kebele" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="altitude">Altitude (meters)</Label>
                <Input id="altitude" type="number" placeholder="e.g., 1850" />
              </div>
            </div>
          </div>

          {/* Coffee Details Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Coffee Details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="variety">Variety</Label>
                <Select required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select variety" />
                  </SelectTrigger>
                  <SelectContent>
                    {varieties.map((variety) => (
                      <SelectItem key={variety} value={variety.toLowerCase().replace(" ", "-")}>
                        {variety}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="processing">Processing Method</Label>
                <Select required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {processingMethods.map((method) => (
                      <SelectItem key={method} value={method.toLowerCase()}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="harvestDate">Harvest Date</Label>
                <Input id="harvestDate" type="date" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity (kg)</Label>
                <Input id="quantity" type="number" placeholder="e.g., 500" required min="1" />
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
