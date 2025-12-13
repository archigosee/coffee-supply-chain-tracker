import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Package, ArrowRight, Award, CheckCircle2 } from "lucide-react"

interface Activity {
  id: string
  type: "batch_registered" | "transfer" | "certification" | "status_change"
  title: string
  description: string
  timestamp: Date
}

interface ActivityFeedProps {
  activities: Activity[]
  className?: string
}

const activityIcons = {
  batch_registered: Package,
  transfer: ArrowRight,
  certification: Award,
  status_change: CheckCircle2,
}

const activityColors = {
  batch_registered: "bg-blue-500/10 text-blue-600",
  transfer: "bg-purple-500/10 text-purple-600",
  certification: "bg-green-500/10 text-green-600",
  status_change: "bg-orange-500/10 text-orange-600",
}

export function ActivityFeed({ activities, className }: ActivityFeedProps) {
  return (
    <Card className={cn("bg-card border-border", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
          ) : (
            activities.map((activity) => {
              const Icon = activityIcons[activity.type]
              return (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={cn("p-2 rounded-lg", activityColors[activity.type])}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-card-foreground">{activity.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
