"use client"

import type React from "react"

import { useRouter } from "next/navigation"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import type { Session } from "@/lib/auth"

interface DashboardLayoutClientProps {
  children: React.ReactNode
  session: Session
}

export function DashboardLayoutClient({ children, session }: DashboardLayoutClientProps) {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar
        userRole={session.role}
        userName={session.fullName}
        organizationName={session.organizationName}
        onLogout={handleLogout}
      />
      <main className="md:ml-64 min-h-screen">
        <div className="p-6 md:p-8">{children}</div>
      </main>
    </div>
  )
}
