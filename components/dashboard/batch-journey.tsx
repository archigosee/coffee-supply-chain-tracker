"use client"

import type React from "react"

import { cn } from "@/lib/utils"
import type { BatchStatus } from "@/lib/types"
import { useI18n } from "@/lib/i18n"
import {
  Sprout,
  Users,
  Droplets,
  Package,
  Award,
  Truck,
  Ship,
  Warehouse,
  Flame,
  Store,
  CheckCircle2,
} from "lucide-react"

interface BatchJourneyProps {
  currentStatus: BatchStatus
  className?: string
}

const journeySteps: { status: BatchStatus; icon: React.ElementType; label: string }[] = [
  { status: "registered", icon: Sprout, label: "Registered" },
  { status: "cooperative_verified", icon: Users, label: "Verified" },
  { status: "processing", icon: Droplets, label: "Processing" },
  { status: "processed", icon: Package, label: "Processed" },
  { status: "quality_tested", icon: Award, label: "Tested" },
  { status: "certified", icon: CheckCircle2, label: "Certified" },
  { status: "packaged", icon: Package, label: "Packaged" },
  { status: "exported", icon: Truck, label: "Exported" },
  { status: "in_transit", icon: Ship, label: "In Transit" },
  { status: "imported", icon: Warehouse, label: "Imported" },
  { status: "roasted", icon: Flame, label: "Roasted" },
  { status: "retail_ready", icon: Store, label: "Ready" },
  { status: "sold", icon: CheckCircle2, label: "Sold" },
]

const statusOrder: BatchStatus[] = [
  "registered",
  "cooperative_verified",
  "processing",
  "processed",
  "quality_tested",
  "certified",
  "packaged",
  "exported",
  "in_transit",
  "imported",
  "roasted",
  "retail_ready",
  "sold",
]

export function BatchJourney({ currentStatus, className }: BatchJourneyProps) {
  const { t } = useI18n()
  const currentIndex = statusOrder.indexOf(currentStatus)

  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <div className="flex items-center min-w-max px-4 py-6">
        {journeySteps.map((step, index) => {
          const Icon = step.icon
          const isCompleted = index < currentIndex
          const isCurrent = index === currentIndex
          const isPending = index > currentIndex

          return (
            <div key={step.status} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors",
                    isCompleted && "bg-accent border-accent text-accent-foreground",
                    isCurrent && "bg-primary border-primary text-primary-foreground",
                    isPending && "bg-muted border-border text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span
                  className={cn(
                    "mt-2 text-xs font-medium whitespace-nowrap",
                    isCompleted && "text-accent",
                    isCurrent && "text-primary",
                    isPending && "text-muted-foreground",
                  )}
                >
                  {t(`status.${step.status}`) || step.label}
                </span>
              </div>

              {index < journeySteps.length - 1 && (
                <div className={cn("h-0.5 w-8 mx-2", index < currentIndex ? "bg-accent" : "bg-border")} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
