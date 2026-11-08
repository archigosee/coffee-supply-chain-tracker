"use client"

import type React from "react"

import { useState } from "react"
import type { CoffeeBatch, UserRole } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import type { Session } from "@/lib/auth"
import { transferBatch } from "@/lib/data-source"
import { toast } from "sonner"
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
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Loader2, ArrowRight, AlertCircle } from "lucide-react"

interface TransferBatchDialogProps {
  batch: CoffeeBatch | null
  open: boolean
  onOpenChange: (open: boolean) => void
  currentUserRole: UserRole
  session: Session
}

// Define valid transfer targets based on current role
const transferTargets: Record<UserRole, { role: UserRole; label: string }[]> = {
  farmer: [{ role: "cooperative_admin", label: "Cooperative" }],
  cooperative_admin: [{ role: "washing_station_operator", label: "Washing Station" }],
  washing_station_operator: [{ role: "exporter", label: "Exporter" }],
  exporter: [{ role: "importer", label: "Importer" }],
  importer: [{ role: "roaster", label: "Roaster" }],
  roaster: [{ role: "retailer", label: "Retailer" }],
  retailer: [],
  government_certifier: [],
  platform_admin: [],
}

// Mock recipients for demo
const mockRecipients: Record<UserRole, { id: string; name: string; organization: string }[]> = {
  cooperative_admin: [
    { id: "coop1", name: "Mulu Girma", organization: "Yirgacheffe Coffee Cooperative" },
    { id: "coop2", name: "Bekele Tadesse", organization: "Sidamo Union Cooperative" },
  ],
  washing_station_operator: [
    { id: "ws1", name: "Alemayehu Desta", organization: "Dale Washing Station" },
    { id: "ws2", name: "Tigist Hailu", organization: "Gedeo Premium Station" },
  ],
  exporter: [
    { id: "exp1", name: "Sara Tesfaye", organization: "Ethiopian Coffee Export PLC" },
    { id: "exp2", name: "Yonas Kebede", organization: "Addis Specialty Exports" },
  ],
  importer: [
    { id: "imp1", name: "Hans Mueller", organization: "Hamburg Coffee Imports GmbH" },
    { id: "imp2", name: "John Smith", organization: "Seattle Bean Co." },
  ],
  roaster: [
    { id: "roast1", name: "Marie Dupont", organization: "Paris Roasters SARL" },
    { id: "roast2", name: "Tanaka Hiroshi", organization: "Tokyo Coffee Roasters" },
  ],
  retailer: [
    { id: "ret1", name: "Coffee Shop Berlin", organization: "Specialty Store Berlin" },
    { id: "ret2", name: "NY Coffee House", organization: "Manhattan Coffee LLC" },
  ],
  farmer: [],
  government_certifier: [],
  platform_admin: [],
}

export function TransferBatchDialog({ batch, open, onOpenChange, currentUserRole, session }: TransferBatchDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [targetRole, setTargetRole] = useState<UserRole | "">("")
  const [recipientId, setRecipientId] = useState("")
  const [quantity, setQuantity] = useState("")
  const [pricePerKg, setPricePerKg] = useState("")
  const [priceVisible, setPriceVisible] = useState(false)
  const [notes, setNotes] = useState("")
  const { t } = useI18n()

  const availableTargets = transferTargets[currentUserRole] || []
  const recipients = targetRole ? mockRecipients[targetRole] || [] : []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    if (!batch || !targetRole || !recipientId) {
      toast.error("Choose a recipient type and recipient")
      setIsLoading(false)
      return
    }

    const recipient = recipients.find((r) => r.id === recipientId)
    let detail: string
    try {
      detail = await transferBatch({
      batchId: batch.id,
      fromName: session.fullName,
      fromRole: currentUserRole,
      toRole: targetRole,
      pricePerKg: Number(pricePerKg) || undefined,
      priceVisible,
      notes: notes || undefined,
      recipientId,
      recipientName: recipient ? `${recipient.name} (${recipient.organization})` : recipientId,
      quantityKg: Number(quantity),
      })
    } catch (err) {
      setIsLoading(false)
      toast.error("Transfer failed", { description: err instanceof Error ? err.message : undefined })
      return
    }

    setIsLoading(false)
    onOpenChange(false)
    toast.success(`${batch.batchCode} transferred`, { description: detail })

    // Reset form
    setTargetRole("")
    setRecipientId("")
    setQuantity("")
    setPricePerKg("")
    setPriceVisible(false)
    setNotes("")
  }

  if (!batch) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Transfer Ownership
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </DialogTitle>
          <DialogDescription>
            Transfer batch <span className="font-mono font-medium">{batch.batchCode}</span> to the next party in the
            supply chain. This action will be recorded on the blockchain.
          </DialogDescription>
        </DialogHeader>

        {availableTargets.length === 0 ? (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 text-muted-foreground">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm">Your role cannot initiate transfers at this time.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Batch Info */}
            <div className="p-4 rounded-lg bg-muted/50 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Current Quantity</span>
                <span className="font-medium">{batch.currentQuantityKg.toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Origin</span>
                <span className="font-medium">
                  {batch.region}, {batch.woreda}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium">{t(`status.${batch.status}`)}</span>
              </div>
            </div>

            {/* Transfer To */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Transfer To</Label>
                <Select
                  value={targetRole}
                  onValueChange={(v) => {
                    setTargetRole(v as UserRole)
                    setRecipientId("")
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select recipient type" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTargets.map((target) => (
                      <SelectItem key={target.role} value={target.role}>
                        {target.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {targetRole && (
                <div className="space-y-2">
                  <Label>Recipient</Label>
                  <Select value={recipientId} onValueChange={setRecipientId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select recipient" />
                    </SelectTrigger>
                    <SelectContent>
                      {recipients.map((recipient) => (
                        <SelectItem key={recipient.id} value={recipient.id}>
                          <div>
                            <span className="font-medium">{recipient.name}</span>
                            <span className="text-muted-foreground ml-2">- {recipient.organization}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity to Transfer (kg)</Label>
              <Input
                id="quantity"
                type="number"
                placeholder={`Max: ${batch.currentQuantityKg}`}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                max={batch.currentQuantityKg}
                min={1}
                required
              />
            </div>

            {/* Price */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price per kg (ETB) - Optional</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="e.g., 85"
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(e.target.value)}
                  min={0}
                  step={0.01}
                />
              </div>

              {pricePerKg && (
                <div className="flex items-center justify-between">
                  <Label htmlFor="priceVisible" className="text-sm">
                    Make price publicly visible
                  </Label>
                  <Switch id="priceVisible" checked={priceVisible} onCheckedChange={setPriceVisible} />
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any relevant notes about this transfer..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            {/* Blockchain Notice */}
            <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 text-sm">
              <p className="text-accent font-medium">Blockchain Transaction</p>
              <p className="text-muted-foreground mt-1">
                This transfer will be permanently recorded on the blockchain and cannot be reversed.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || !targetRole || !recipientId || !quantity}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "Recording on Blockchain..." : "Confirm Transfer"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
