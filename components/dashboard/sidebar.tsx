"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useI18n } from "@/lib/i18n"
import type { UserRole } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Coffee,
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Award,
  FileText,
  Settings,
  Users,
  ShieldCheck,
  Globe,
  Menu,
  X,
  LogOut,
  ChevronDown,
} from "lucide-react"

interface SidebarProps {
  userRole: UserRole
  userName: string
  organizationName?: string
  onLogout: () => void
}

const roleNavItems: Record<UserRole, { href: string; icon: React.ElementType; labelKey: string }[]> = {
  farmer: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "nav.batches" },
    { href: "/dashboard/transfers", icon: ArrowLeftRight, labelKey: "nav.transfers" },
    { href: "/dashboard/certifications", icon: Award, labelKey: "nav.certifications" },
  ],
  cooperative_admin: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "nav.batches" },
    { href: "/dashboard/transfers", icon: ArrowLeftRight, labelKey: "nav.transfers" },
    { href: "/dashboard/members", icon: Users, labelKey: "Members" },
    { href: "/dashboard/reports", icon: FileText, labelKey: "nav.reports" },
  ],
  washing_station_operator: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "nav.batches" },
    { href: "/dashboard/processing", icon: Coffee, labelKey: "Processing" },
    { href: "/dashboard/transfers", icon: ArrowLeftRight, labelKey: "nav.transfers" },
  ],
  exporter: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "nav.batches" },
    { href: "/dashboard/transfers", icon: ArrowLeftRight, labelKey: "nav.transfers" },
    { href: "/dashboard/shipments", icon: Globe, labelKey: "Shipments" },
    { href: "/dashboard/certifications", icon: Award, labelKey: "nav.certifications" },
    { href: "/dashboard/reports", icon: FileText, labelKey: "nav.reports" },
  ],
  importer: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "nav.batches" },
    { href: "/dashboard/transfers", icon: ArrowLeftRight, labelKey: "nav.transfers" },
    { href: "/dashboard/reports", icon: FileText, labelKey: "nav.reports" },
  ],
  roaster: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "nav.batches" },
    { href: "/dashboard/processing", icon: Coffee, labelKey: "Roasting" },
    { href: "/dashboard/transfers", icon: ArrowLeftRight, labelKey: "nav.transfers" },
  ],
  retailer: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "nav.batches" },
    { href: "/dashboard/sales", icon: FileText, labelKey: "Sales" },
  ],
  government_certifier: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/batches", icon: Package, labelKey: "All Batches" },
    { href: "/dashboard/certifications", icon: Award, labelKey: "nav.certifications" },
    { href: "/dashboard/audit", icon: ShieldCheck, labelKey: "Audit Logs" },
    { href: "/dashboard/reports", icon: FileText, labelKey: "Compliance" },
  ],
  platform_admin: [
    { href: "/dashboard", icon: LayoutDashboard, labelKey: "nav.dashboard" },
    { href: "/dashboard/users", icon: Users, labelKey: "Users" },
    { href: "/dashboard/batches", icon: Package, labelKey: "All Batches" },
    { href: "/dashboard/audit", icon: ShieldCheck, labelKey: "Audit Logs" },
    { href: "/dashboard/blockchain", icon: Globe, labelKey: "Blockchain" },
    { href: "/dashboard/reports", icon: FileText, labelKey: "nav.reports" },
    { href: "/dashboard/settings", icon: Settings, labelKey: "nav.settings" },
  ],
}

export function DashboardSidebar({ userRole, userName, organizationName, onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const pathname = usePathname()
  const { t, language, setLanguage } = useI18n()

  const navItems = roleNavItems[userRole] || []
  const roleLabel = t(`roles.${userRole}`)

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden bg-sidebar text-sidebar-foreground"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-transform duration-300 ease-in-out",
          "md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
              <Coffee className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">{t("app.name")}</span>
              <span className="text-xs text-sidebar-foreground/60">{roleLabel}</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon
                const label = item.labelKey.startsWith("nav.") ? t(item.labelKey) : item.labelKey

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Language Switcher */}
          <div className="px-3 py-2 border-t border-sidebar-border">
            <div className="flex gap-1 p-1 bg-sidebar-accent/30 rounded-lg">
              <button
                onClick={() => setLanguage("en")}
                className={cn(
                  "flex-1 py-1.5 text-xs font-medium rounded-md transition-colors",
                  language === "en"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
                )}
              >
                English
              </button>
              <button
                onClick={() => setLanguage("am")}
                className={cn(
                  "flex-1 py-1.5 text-xs font-medium rounded-md transition-colors",
                  language === "am"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground",
                )}
              >
                አማርኛ
              </button>
            </div>
          </div>

          {/* User Profile */}
          <div className="border-t border-sidebar-border p-3">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-sidebar-accent/50 transition-colors"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground text-sm font-medium">
                {userName.charAt(0)}
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium truncate">{userName}</p>
                {organizationName && <p className="text-xs text-sidebar-foreground/60 truncate">{organizationName}</p>}
              </div>
              <ChevronDown
                className={cn("h-4 w-4 text-sidebar-foreground/60 transition-transform", isProfileOpen && "rotate-180")}
              />
            </button>

            {isProfileOpen && (
              <div className="mt-1 space-y-1">
                <Link
                  href="/dashboard/settings"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                >
                  <Settings className="h-4 w-4" />
                  {t("nav.settings")}
                </Link>
                <button
                  onClick={onLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
