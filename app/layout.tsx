import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { I18nProvider } from "@/lib/i18n"
import { Toaster } from "sonner"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Coffee Origins Tracker | Ethiopian Coffee Supply Chain",
  description:
    "Blockchain-based supply chain tracking for Ethiopian coffee. Verify authenticity, trace origins, and ensure fair trade transparency from farm to cup.",
  keywords: ["Ethiopian coffee", "supply chain", "blockchain", "traceability", "fair trade", "coffee origins"],
  authors: [{ name: "Coffee Origins Tracker" }],
  generator: "v0.app",
  icons: {
    icon: [
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#5c4033" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1512" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <I18nProvider>{children}</I18nProvider>
        <div
          className="fixed bottom-3 right-3 z-50 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-black shadow"
          title="Seeded demo data stored in your browser; ledger hashes are simulated"
        >
          DEMO MODE
        </div>
        <Toaster richColors position="top-right" />
        <Analytics />
      </body>
    </html>
  )
}
