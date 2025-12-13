import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { CertificationsPageClient } from "./certifications-client"

export default async function CertificationsPage() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return <CertificationsPageClient session={session} />
}
