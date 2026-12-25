import type { Metadata } from "next"
import { FinishSignIn } from "./finish-sign-in"

// Where a TensorPass or OpenRouter sign-in window comes back to. It hands the answer to the chat and closes.
export const metadata: Metadata = { title: "Signing in", robots: { index: false } }

export default function AiConnectCallbackPage() {
  return <FinishSignIn />
}
