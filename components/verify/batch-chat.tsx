"use client"

// The chat on /verify. AI Connect answers on the visitor's own AI account (or a few free answers when the site key is
// set), so this app pays for no model and holds no provider key. The model reads batches through lib/batch-chat.ts.
import { useEffect, useRef, useState } from "react"
import { AiConnect } from "@tensorpass/aiconnect"
import { AiChatPopup, AiConnectProvider } from "@tensorpass/aiconnect-react"
import "@tensorpass/aiconnect-react/styles.css"
import "./batch-chat.css"
import { chatInstructions, chatPolicy, createBatchTools, LOOK_UP_BATCH } from "@/lib/batch-chat"
import { chatCopy, providerCopy } from "@/lib/batch-chat-copy"
import { useI18n } from "@/lib/i18n"
import { findPublicBatch } from "@/lib/public-batch"

interface BatchChatProps {
  /** Code of the batch shown on the page, which "this coffee" stands for. */
  batchCode: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function BatchChat({ batchCode, open, onOpenChange }: BatchChatProps) {
  const { language } = useI18n()
  const copy = chatCopy[language]

  // The key is public. It works only on the domain it was made for and on localhost.
  const [client] = useState(
    () =>
      new AiConnect({
        siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY,
        signInCallback: "/aiconnect/callback",
      }),
  )

  // One tool source for the whole visit; it reads the open batch at the moment of each call.
  const openBatch = useRef(batchCode)
  useEffect(() => {
    openBatch.current = batchCode
  }, [batchCode])
  const [tools] = useState(() =>
    createBatchTools({
      findBatch: findPublicBatch,
      openBatchCode: () => openBatch.current,
      sampleData: process.env.NEXT_PUBLIC_DATA_MODE !== "postgres",
    }),
  )

  return (
    <AiConnectProvider client={client} locale="en" {...providerCopy[language]}>
      <AiChatPopup
        open={open}
        onOpenChange={onOpenChange}
        system={chatInstructions}
        tools={tools}
        guards={chatPolicy}
        title={copy.title}
        suggestions={batchCode ? copy.withBatch : copy.noBatch}
        toolLabels={{ [LOOK_UP_BATCH]: copy.lookingUp }}
        credit
      />
    </AiConnectProvider>
  )
}
