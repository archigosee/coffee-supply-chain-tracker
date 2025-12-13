import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { FarmerDashboard } from "@/components/dashboards/farmer-dashboard"
import { CooperativeDashboard } from "@/components/dashboards/cooperative-dashboard"
import { ExporterDashboard } from "@/components/dashboards/exporter-dashboard"
import { GovernmentDashboard } from "@/components/dashboards/government-dashboard"
import { AdminDashboard } from "@/components/dashboards/admin-dashboard"

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  switch (session.role) {
    case "farmer":
      return <FarmerDashboard session={session} />
    case "cooperative_admin":
      return <CooperativeDashboard session={session} />
    case "exporter":
      return <ExporterDashboard session={session} />
    case "government_certifier":
      return <GovernmentDashboard session={session} />
    case "platform_admin":
      return <AdminDashboard session={session} />
    default:
      return <FarmerDashboard session={session} />
  }
}
