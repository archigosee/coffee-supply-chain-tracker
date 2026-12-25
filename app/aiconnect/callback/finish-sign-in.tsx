"use client"

import { useEffect } from "react"
import { finishSignIn } from "@tensorpass/aiconnect/callback"

export function FinishSignIn() {
  useEffect(() => {
    finishSignIn()
  }, [])
  return null
}
