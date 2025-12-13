import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { SettingsPageClient } from "./settings-client"

export default async function SettingsPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return <SettingsPageClient session={session} />
}
