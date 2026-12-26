"use client"

import type React from "react"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useI18n } from "@/lib/i18n"
import { BatchJourney } from "@/components/dashboard/batch-journey"
import { findPublicBatch } from "@/lib/public-batch"
import type { PublicBatchView } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Coffee,
  Search,
  QrCode,
  MapPin,
  Mountain,
  Calendar,
  Package,
  Award,
  CheckCircle2,
  Leaf,
  ArrowLeft,
  MessageCircle,
} from "lucide-react"

// Loaded on its own after the page, so the batch shows without waiting for the chat.
const BatchChat = dynamic(() => import("@/components/verify/batch-chat"), { ssr: false })

export default function VerifyPage() {
  const [searchCode, setSearchCode] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [result, setResult] = useState<PublicBatchView | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const { t, language, setLanguage } = useI18n()

  const runSearch = async (code: string) => {
    setIsSearching(true)
    setNotFound(false)

    // Demo mode answers from the browser at once, so pause long enough for the button to show it is searching.
    const pause = process.env.NEXT_PUBLIC_DATA_MODE === "postgres" ? 0 : 500
    await new Promise((resolve) => setTimeout(resolve, pause))

    const batch = await findPublicBatch(code).catch(() => null)
    setResult(batch)
    setNotFound(!batch)
    setIsSearching(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const url = new URL(window.location.href)
    if (searchCode.trim()) url.searchParams.set("code", searchCode.trim().toUpperCase())
    else url.searchParams.delete("code")
    window.history.replaceState(null, "", url)
    runSearch(searchCode)
  }

  // Shareable links / QR targets: /verify?code=ETH-...
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code")
    if (code) {
      setSearchCode(code)
      runSearch(code)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Coffee className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">{t("app.name")}</h1>
              <p className="text-xs text-muted-foreground">Public Verification</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              lang={language === "en" ? "am" : "en"}
              onClick={() => setLanguage(language === "en" ? "am" : "en")}
            >
              {language === "en" ? "አማርኛ" : "English"}
            </Button>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!result ? (
          // Search View
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 mb-4">
                <QrCode className="h-8 w-8 text-accent" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Verify Coffee Origin</h2>
              <p className="text-muted-foreground">
                Enter the batch code or scan the QR code on your coffee package to look up its demo record and
                trace its journey.
              </p>
            </div>

            <Card className="border-border">
              <CardContent className="p-6">
                <form onSubmit={handleSearch} className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Enter batch code (e.g., ETH-SID-2024-001)"
                      value={searchCode}
                      onChange={(e) => setSearchCode(e.target.value)}
                      className="pl-10 h-12 text-lg"
                    />
                  </div>
                  <Button type="submit" className="w-full h-12" disabled={isSearching}>
                    {isSearching ? "Searching..." : "Verify Origin"}
                  </Button>
                </form>

                {notFound && (
                  <div className="mt-4 p-4 rounded-lg bg-destructive/10 text-destructive text-sm text-center">
                    No batch found with that code. Please check and try again.
                  </div>
                )}

                <p className="text-center text-sm text-muted-foreground mt-4">
                  Try:{" "}
                  <button onClick={() => setSearchCode("ETH-SID-2024-001")} className="text-primary hover:underline">
                    ETH-SID-2024-001
                  </button>
                </p>
              </CardContent>
            </Card>

            {/* Info Cards */}
            <div className="grid gap-4 md:grid-cols-3 mt-8">
              <Card className="border-border">
                <CardContent className="p-4 text-center">
                  <CheckCircle2 className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h3 className="font-semibold mb-1">Traceable Origins</h3>
                  <p className="text-sm text-muted-foreground">Each demo batch lists its farm and region</p>
                </CardContent>
              </Card>
              <Card className="border-border">
                <CardContent className="p-4 text-center">
                  <Leaf className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h3 className="font-semibold mb-1">Fair Trade</h3>
                  <p className="text-sm text-muted-foreground">Ensuring fair prices for farmers</p>
                </CardContent>
              </Card>
              <Card className="border-border">
                <CardContent className="p-4 text-center">
                  <Award className="h-8 w-8 text-accent mx-auto mb-2" />
                  <h3 className="font-semibold mb-1">Certified Quality</h3>
                  <p className="text-sm text-muted-foreground">Government-approved export grade</p>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          // Result View
          <div className="max-w-4xl mx-auto">
            <Button
              variant="ghost"
              className="mb-6"
              onClick={() => {
                setResult(null)
                setSearchCode("")
              }}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Search Another
            </Button>

            {/* Verification Badge */}
            <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg bg-accent/10 border border-accent/20 mb-6">
              <CheckCircle2 className="h-6 w-6 text-accent" />
              <div className="flex-1">
                <p className="font-semibold text-accent">Demo record verified</p>
                <p className="text-sm text-muted-foreground">This batch is in the tracker. Its ledger is simulated.</p>
              </div>
              <Button size="sm" onClick={() => setChatOpen(true)}>
                <MessageCircle className="h-4 w-4 mr-2" />
                {language === "en" ? "Ask about this coffee" : "ስለ ቡናው ይጠይቁ"}
              </Button>
            </div>

            {/* Batch Header */}
            <Card className="border-border mb-6">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Batch Code</p>
                    <CardTitle className="font-mono text-2xl">{result.batchCode}</CardTitle>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.certifications.map((cert) => (
                      <Badge key={cert.type} variant="outline" className="bg-accent/10 text-accent border-accent/20">
                        {cert.type}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Origin</p>
                        <p className="font-medium">
                          {result.region}, {result.woreda}
                        </p>
                        <p className="text-sm text-muted-foreground">{result.farmName}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mountain className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Altitude</p>
                        <p className="font-medium">{result.altitude}m above sea level</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Coffee Details</p>
                        <p className="font-medium">
                          {result.variety} - {result.processingMethod}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {result.grade} | Score: {result.cuppingScore}/100
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Harvest Date</p>
                        <p className="font-medium">
                          {new Date(result.harvestDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Journey */}
            <Card className="border-border mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Supply Chain Journey</CardTitle>
              </CardHeader>
              <CardContent>
                <BatchJourney currentStatus={result.status} />
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card className="border-border mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Complete Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {result.timeline.map((event, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-accent" />
                        {i < result.timeline.length - 1 && <div className="w-0.5 h-full bg-border mt-1" />}
                      </div>
                      <div className="pb-4">
                        <p className="font-medium">{event.event}</p>
                        <p className="text-sm text-muted-foreground">{event.location}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(event.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Ledger proof */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">Ledger record</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-muted/50 font-mono text-xs break-all">{result.blockchainHash}</div>
                <p className="text-sm text-muted-foreground mt-3">
                  Demo: this hash is a simulated ledger record for this batch. A production deployment would anchor it
                  on a real ledger.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-8 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Coffee Origins Tracker - Ensuring transparency in Ethiopian coffee supply chain</p>
        </div>
      </footer>

      <BatchChat batchCode={result?.batchCode ?? null} open={chatOpen} onOpenChange={setChatOpen} />
    </div>
  )
}
