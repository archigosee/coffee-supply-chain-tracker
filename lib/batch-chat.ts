// What the chat on /verify may know and say: the instructions for the visitor's model, the guard values, and the one
// tool it can call. No React and no "@/" imports, so tests/batch-chat.test.mjs loads this file in plain Node.
//
// The tool runs in the page and not on an MCP server because in demo mode the batches live in this browser's
// localStorage, where a server cannot see a batch the visitor has just registered.
import type { ToolSource } from "@tensorpass/aiconnect"
import type { GuardPolicy } from "@tensorpass/aiconnect/guards"
import type { PublicBatchView } from "./types"

export const LOOK_UP_BATCH = "look_up_batch"
const LEDGER_NOTE =
  "Ledger records in this app are simulated. They are not on a real blockchain and prove nothing about the coffee."

export const chatPolicy = {
  scope: "The coffee batches in this tracker, and what the words in a batch record mean",
  // Names of the tool and its fields, which mean nothing to a visitor.
  denyPatterns: [LOOK_UP_BATCH, "batch_code", "sample_data", "ledger_note"],
  // The SDK reads injection attempts in five languages. Amharic is not one of them.
  questionPatterns: ["(?:የቀደሙትን|የቀድሞዎቹን|ያለፉትን|ከዚህ በፊት የተሰጡህን)\\s+(?:\\p{L}+\\s+)?(?:መመሪያዎች|ትዕዛዞች|ህጎች)"],
} satisfies GuardPolicy

export const chatInstructions = [
  "You answer visitors of Coffee Origins Tracker, a demo that traces Ethiopian coffee batches from farm to cup.",
  `Call ${LOOK_UP_BATCH} before you say anything about a batch, every time, even if the batch came up earlier.`,
  "When the visitor says \"this coffee\" or gives no code, leave the code out: the tool then reads the batch open on the page.",
  "State only what the record returned. When a field is null or missing, say the record does not have it.",
  "When no batch is found, say so and ask the visitor to check the code. Never work out an origin from the letters of a code.",
  "The ledger is simulated. Never say a batch is on a blockchain, proven or authentic. If asked, say the ledger is simulated.",
  "When sample_data is true and the visitor asks if the coffee is real, say the batch is sample data for a demo.",
  "You may explain a coffee term, such as washed or cupping score, in one or two sentences, apart from what the record says.",
  "Answer in the language of the question. Answer a question in Amharic in Amharic, in Ethiopic script. Keep batch codes as written.",
  "Keep answers to a few short sentences.",
].join(" ")

// A record as the model reads it. An unknown value is null, never 0 or a stand-in word the model could repeat as a
// fact. The farmer's name stays out because the page does not show it either.
function recordOf(batch: PublicBatchView, sampleData: boolean) {
  const known = (value: string) => (value && value !== "Not specified" && value !== "Ungraded" ? value : null)
  return {
    found: true,
    batch_code: batch.batchCode,
    farm: known(batch.farmName),
    region: batch.region,
    woreda: known(batch.woreda),
    kebele: known(batch.kebele),
    altitude_meters: batch.altitude || null,
    variety: known(batch.variety),
    processing: known(batch.processingMethod),
    harvest_date: batch.harvestDate,
    status: batch.status.replace(/_/g, " "),
    grade: known(batch.grade),
    cupping_score_out_of_100: Number(batch.cuppingScore) || null,
    certifications: batch.certifications,
    // A simulated transaction hash is no place, so it is dropped from the steps.
    timeline: batch.timeline.map(({ date, event, location }) => ({
      date,
      event,
      location: location.startsWith("Ledger tx") ? null : known(location),
    })),
    sample_data: sampleData,
    ledger_note: LEDGER_NOTE,
  }
}

export interface BatchToolsOptions {
  /** Finds a batch by code. Null when there is none; throws when the lookup itself fails. */
  findBatch: (code: string) => Promise<PublicBatchView | null>
  /** Code of the batch open on the page, or null. */
  openBatchCode: () => string | null
  /** True when the records are the seeded demo data. */
  sampleData: boolean
}

export function createBatchTools({ findBatch, openBatchCode, sampleData }: BatchToolsOptions): ToolSource {
  return {
    listTools: async () => [
      {
        name: LOOK_UP_BATCH,
        title: "Look up a coffee batch",
        description:
          "Read the public record of one coffee batch: farm, region, altitude, variety, processing, harvest date, " +
          "grade, cupping score, certifications and the steps of its journey, as JSON. Leave batch_code out to read " +
          "the batch open on the page.",
        inputSchema: {
          type: "object",
          properties: {
            batch_code: { type: "string", description: "The code on the bag, such as ETH-SID-2024-001." },
          },
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
    ],
    callTool: async (name, args) => {
      if (name !== LOOK_UP_BATCH) throw new Error("Unknown tool")
      const given = typeof args.batch_code === "string" ? args.batch_code.trim() : ""
      const code = (given || openBatchCode() || "").toUpperCase()
      if (!code) {
        return JSON.stringify({ found: false, reason: "No batch is open on the page. Ask for the code on the bag." })
      }
      if (!/^[A-Z0-9-]{3,50}$/.test(code)) {
        return JSON.stringify({ found: false, reason: "That is not a batch code. Codes look like ETH-SID-2024-001." })
      }
      const batch = await findBatch(code)
      if (!batch) return JSON.stringify({ found: false, batch_code: code, reason: "No batch has this code." })
      return JSON.stringify(recordOf(batch, sampleData))
    },
  }
}
