"use client"

import { useState } from "react"
import type { Session } from "@/lib/auth"
import type { Certification, CertificationType } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Award, CheckCircle2, Clock, AlertTriangle, FileText, ExternalLink, Download } from "lucide-react"
import { cn } from "@/lib/utils"

// Demo certifications
const demoCertifications: (Certification & {
  batchCode: string
  status: "active" | "pending" | "expired"
})[] = [
  {
    id: "1",
    batchId: "1",
    batchCode: "ETH-SID-2024-001",
    certificationType: "organic",
    issuerId: "4",
    issuerOrganization: "Ethiopian Coffee & Tea Authority",
    certificateNumber: "ORG-2024-0156",
    issuedDate: new Date("2024-11-25"),
    expiryDate: new Date("2025-11-25"),
    documentUrl: "/certificates/ORG-2024-0156.pdf",
    documentHash: "0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b",
    blockchainHash: "0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180",
    isValid: true,
    createdAt: new Date("2024-11-25"),
    status: "active",
  },
  {
    id: "2",
    batchId: "1",
    batchCode: "ETH-SID-2024-001",
    certificationType: "fair_trade",
    issuerId: "4",
    issuerOrganization: "Fair Trade International",
    certificateNumber: "FT-ETH-2024-0089",
    issuedDate: new Date("2024-11-26"),
    expiryDate: new Date("2025-11-26"),
    documentHash: "0x1a2b3c4d5e6f7890abcdef0123456789abcdef01",
    blockchainHash: "0x3a2bc4d5e6f7890123456789abcdef0123456789abcdef01",
    isValid: true,
    createdAt: new Date("2024-11-26"),
    status: "active",
  },
  {
    id: "3",
    batchId: "3",
    batchCode: "ETH-YIR-2024-015",
    certificationType: "specialty_grade",
    issuerId: "4",
    issuerOrganization: "Specialty Coffee Association",
    certificateNumber: "SCA-SPE-2024-0234",
    issuedDate: new Date("2024-11-20"),
    expiryDate: new Date("2025-05-20"),
    documentHash: "0x2b3c4d5e6f7890abcdef0123456789abcdef0123",
    blockchainHash: "0x1f2e3d4c5b6a79808f7e6d5c4b3a2910e8f7d6c5b4a39281",
    isValid: true,
    createdAt: new Date("2024-11-20"),
    status: "active",
  },
  {
    id: "4",
    batchId: "4",
    batchCode: "ETH-GUJ-2024-008",
    certificationType: "export_grade",
    issuerId: "4",
    issuerOrganization: "Ethiopian Coffee & Tea Authority",
    certificateNumber: "EXP-2024-0567",
    issuedDate: new Date("2024-12-01"),
    expiryDate: new Date("2025-06-01"),
    blockchainHash: "0x4d5e6f7890abcdef0123456789abcdef01234567",
    isValid: true,
    createdAt: new Date("2024-12-01"),
    status: "active",
  },
  {
    id: "5",
    batchId: "2",
    batchCode: "ETH-SID-2024-002",
    certificationType: "organic",
    issuerId: "4",
    issuerOrganization: "Ethiopian Coffee & Tea Authority",
    issuedDate: new Date(),
    isValid: false,
    createdAt: new Date(),
    status: "pending",
  },
]

const certTypeLabels: Record<CertificationType, string> = {
  organic: "Organic",
  fair_trade: "Fair Trade",
  rainforest_alliance: "Rainforest Alliance",
  specialty_grade: "Specialty Grade",
  export_grade: "Export Grade",
  government_approved: "Government Approved",
}

const certTypeColors: Record<CertificationType, string> = {
  organic: "bg-green-500/10 text-green-600 border-green-500/20",
  fair_trade: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  rainforest_alliance: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  specialty_grade: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  export_grade: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  government_approved: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
}

interface CertificationsPageClientProps {
  session: Session
}

export function CertificationsPageClient({ session }: CertificationsPageClientProps) {
  const [selectedCert, setSelectedCert] = useState<(typeof demoCertifications)[0] | null>(null)
  const { t } = useI18n()

  const activeCerts = demoCertifications.filter((c) => c.status === "active")
  const pendingCerts = demoCertifications.filter((c) => c.status === "pending")

  const isGovernment = session.role === "government_certifier"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("nav.certifications")}</h1>
          <p className="text-muted-foreground mt-1">
            {isGovernment
              ? "Issue and manage certifications for coffee batches"
              : "View certifications for your coffee batches"}
          </p>
        </div>
        {isGovernment && (
          <Button className="gap-2">
            <Award className="h-4 w-4" />
            Issue New Certificate
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-accent/10">
              <Award className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{demoCertifications.length}</p>
              <p className="text-sm text-muted-foreground">Total Certificates</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-500/10">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCerts.length}</p>
              <p className="text-sm text-muted-foreground">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-yellow-500/10">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingCerts.length}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-orange-500/10">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-muted-foreground">Expiring Soon</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Certifications Table */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">All Certifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Certificate</TableHead>
                  <TableHead className="font-semibold">Batch</TableHead>
                  <TableHead className="font-semibold">Type</TableHead>
                  <TableHead className="font-semibold">Issuer</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Expiry</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {demoCertifications.map((cert) => (
                  <TableRow key={cert.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono text-sm">{cert.certificateNumber || "Pending..."}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{cert.batchCode}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("font-medium", certTypeColors[cert.certificationType])}>
                        {certTypeLabels[cert.certificationType]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{cert.issuerOrganization}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          cert.status === "active" && "bg-accent/10 text-accent border-accent/20",
                          cert.status === "pending" && "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
                          cert.status === "expired" && "bg-destructive/10 text-destructive border-destructive/20",
                        )}
                      >
                        {cert.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {cert.expiryDate ? new Date(cert.expiryDate).toLocaleDateString() : "-"}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedCert(cert)}>
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Certificate Detail Dialog */}
      <Dialog open={!!selectedCert} onOpenChange={(open) => !open && setSelectedCert(null)}>
        <DialogContent className="max-w-lg">
          {selectedCert && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-lg", certTypeColors[selectedCert.certificationType].split(" ")[0])}>
                    <Award className={cn("h-5 w-5", certTypeColors[selectedCert.certificationType].split(" ")[1])} />
                  </div>
                  <div>
                    <DialogTitle>{certTypeLabels[selectedCert.certificationType]} Certificate</DialogTitle>
                    <DialogDescription>{selectedCert.certificateNumber || "Pending Issuance"}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Batch</span>
                    <span className="font-mono font-medium">{selectedCert.batchCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Issuer</span>
                    <span className="font-medium">{selectedCert.issuerOrganization}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Issued Date</span>
                    <span>{new Date(selectedCert.issuedDate).toLocaleDateString()}</span>
                  </div>
                  {selectedCert.expiryDate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expiry Date</span>
                      <span>{new Date(selectedCert.expiryDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <Badge
                      variant="outline"
                      className={cn(
                        selectedCert.status === "active" && "bg-accent/10 text-accent border-accent/20",
                        selectedCert.status === "pending" && "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
                        selectedCert.status === "expired" && "bg-destructive/10 text-destructive border-destructive/20",
                      )}
                    >
                      {selectedCert.status}
                    </Badge>
                  </div>
                </div>

                {/* Blockchain Verification */}
                {selectedCert.blockchainHash && (
                  <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-accent">Blockchain Verified</p>
                      <CheckCircle2 className="h-4 w-4 text-accent" />
                    </div>
                    <p className="font-mono text-xs break-all text-muted-foreground">{selectedCert.blockchainHash}</p>
                  </div>
                )}

                {/* Document Hash */}
                {selectedCert.documentHash && (
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground mb-1">Document Hash</p>
                    <p className="font-mono text-xs break-all">{selectedCert.documentHash}</p>
                  </div>
                )}
              </div>

              <DialogFooter>
                {selectedCert.documentUrl && (
                  <Button variant="outline" className="gap-2 bg-transparent">
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                )}
                <Button variant="outline" className="gap-2 bg-transparent">
                  <ExternalLink className="h-4 w-4" />
                  View on Blockchain
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
