import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { BatchesPageClient } from "./batches-client"

export default async function BatchesPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return <BatchesPageClient session={session} />
}
