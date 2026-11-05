"use client"

import { useEffect, useRef, useState } from "react"
import { QRCodeCanvas } from "qrcode.react"
import type { CoffeeBatch } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Download, Copy, ExternalLink } from "lucide-react"
import { toast } from "sonner"

/** Absolute public verify URL for a batch (uses the current origin). */
export function verifyUrl(batchCode: string) {
  const origin = typeof window !== "undefined" ? window.location.origin : ""
  return `${origin}/verify?code=${encodeURIComponent(batchCode)}`
}

/** Scannable QR code linking to the batch's public /verify page. */
export function BatchQrCode({ batchCode, size = 160 }: { batchCode: string; size?: number }) {
  // Origin is only known in the browser; render after mount to avoid hydration mismatch.
  const [url, setUrl] = useState("")
  useEffect(() => setUrl(verifyUrl(batchCode)), [batchCode])
  if (!url) return <div style={{ width: size, height: size }} className="rounded bg-muted" />
  return (
    <QRCodeCanvas
      value={url}
      size={size}
      marginSize={2}
      level="M"
      data-batch-qr={batchCode}
      title={`Verify ${batchCode}`}
      className="rounded bg-white"
    />
  )
}

export function BatchQrDialog({
  batch,
  open,
  onOpenChange,
}: {
  batch: CoffeeBatch | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  if (!batch) return null
  const url = verifyUrl(batch.batchCode)

  const download = () => {
    const canvas = wrapRef.current?.querySelector("canvas")
    if (!canvas) return
    const a = document.createElement("a")
    a.href = canvas.toDataURL("image/png")
    a.download = `${batch.batchCode}-qr.png`
    a.click()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Verify link copied")
    } catch {
      toast.error("Could not copy the link")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>QR code: {batch.batchCode}</DialogTitle>
          <DialogDescription>
            Print this on the package. Scanning it opens the public verification page for this batch.
          </DialogDescription>
        </DialogHeader>
        <div ref={wrapRef} className="flex justify-center py-2">
          <BatchQrCode batchCode={batch.batchCode} size={240} />
        </div>
        <p className="break-all text-center text-xs text-muted-foreground">{url}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={download}>
            <Download className="mr-2 h-4 w-4" /> Download PNG
          </Button>
          <Button size="sm" variant="outline" onClick={copy}>
            <Copy className="mr-2 h-4 w-4" /> Copy link
          </Button>
          <Button size="sm" variant="outline" asChild>
            <a href={url} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" /> Open
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
