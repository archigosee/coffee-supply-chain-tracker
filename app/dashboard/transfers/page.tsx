import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { TransfersPageClient } from "./transfers-client"

export default async function TransfersPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return <TransfersPageClient session={session} />
}
