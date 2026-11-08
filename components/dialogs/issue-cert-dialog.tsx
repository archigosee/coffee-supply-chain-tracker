"use client"

import type React from "react"
import { useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import type { Session } from "@/lib/auth"
import type { CertificationType } from "@/lib/types"
import { issueCertification, useBatches, type Cert } from "@/lib/data-source"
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

interface IssueCertificationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: Session
  labels: Record<CertificationType, string>
}

export function IssueCertificationDialog({ open, onOpenChange, session, labels }: IssueCertificationDialogProps) {
  const batches = useBatches()
  const [batchId, setBatchId] = useState("")
  const [certType, setCertType] = useState<CertificationType | "">("")
  const [expiryDate, setExpiryDate] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!batchId || !certType) {
      toast.error("Choose a batch and certification type")
      return
    }
    setIsLoading(true)
    let cert: Cert
    try {
      cert = await issueCertification({
      batchId,
      certificationType: certType,
      issuerId: session.userId,
      issuerName: session.fullName,
      issuerOrganization: session.organizationName ?? "Certifying authority",
      expiryDate: expiryDate || undefined,
      })
    } catch (err) {
      setIsLoading(false)
      toast.error("Could not issue certificate", { description: err instanceof Error ? err.message : undefined })
      return
    }
    setIsLoading(false)
    toast.success(`Certificate ${cert.certificateNumber} issued`, { description: `For batch ${cert.batchCode}` })
    setBatchId("")
    setCertType("")
    setExpiryDate("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Issue Certification</DialogTitle>
          <DialogDescription>Certify a coffee batch. The certificate is recorded on the (simulated) ledger.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Batch</Label>
            <Select value={batchId} onValueChange={setBatchId}>
              <SelectTrigger>
                <SelectValue placeholder="Select batch" />
              </SelectTrigger>
              <SelectContent>
                {batches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    <span className="font-mono">{b.batchCode}</span>
                    <span className="text-muted-foreground ml-2">- {b.region}, {b.variety}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Certification type</Label>
            <Select value={certType} onValueChange={(v) => setCertType(v as CertificationType)}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(labels) as CertificationType[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {labels[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiry">Expiry date (optional)</Label>
            <Input id="expiry" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Issue certificate
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
