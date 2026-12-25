// The words around the chat on /verify, in the app's two languages. AI Connect ships no Amharic, so the Amharic copy
// is laid over its English words: anything left out here shows in English.
import {
  builtInFailureMessages,
  builtInMessages,
  builtInModuleMessages,
  builtInWebMessages,
  type AiConnectProviderProps,
} from "@tensorpass/aiconnect-react"
import type { Language } from "./types"

type ProviderCopy = Pick<AiConnectProviderProps, "messages" | "moduleMessages" | "webMessages" | "failureMessages">

const pickerEn = builtInMessages.en
const webEn = builtInWebMessages.en
const failuresEn = builtInFailureMessages.en

const amharic: ProviderCopy = {
  messages: {
    ...pickerEn,
    title: "የእርስዎን AI ያገናኙ",
    close: "ዝጋ",
    back: "ተመለስ",
    help: "እንዴት እንደሚሰራ",
    connectTitle: "እዚህ የራስዎን AI ይጠቀሙ",
    connectButton: "{wallet} ያገናኙ",
    installTitle: "የChatGPT፣ Claude ወይም Gemini አገልግሎትዎን እዚህ ይጠቀሙ",
    installButton: "AI Wallet ይጫኑ",
  },
  moduleMessages: {
    ...builtInModuleMessages.en,
    title: "ስለ ቡናው ይጠይቁ",
    openChat: "ውይይቱን ክፈት",
    closeChat: "ውይይቱን ዝጋ",
    intro: "ስለ ቡናው ምን ማወቅ ይፈልጋሉ?",
    placeholder: "ጥያቄዎን ይጻፉ",
    suggestionsLabel: "የተጠቆሙ ጥያቄዎች",
    send: "ላክ",
    stop: "አቁም",
    stopped: "መልሱ ቆሟል",
    newChat: "አዲስ ውይይት",
    close: "ዝጋ",
    clear: "አጥፋ",
    question: "የእርስዎ ጥያቄ",
    answersWith: "መልስ የሚሰጠው",
    accountMenu: "መለያ",
    signOutOf: "ከ{account} ውጣ",
    thinking: "በማሰብ ላይ",
    toolRunning: "በሂደት ላይ",
    toolDone: "ተጠናቋል",
    toolFailed: "አልተሳካም",
    connect: "የእርስዎን AI ያገናኙ",
    pendingText: "ጥያቄዎ ዝግጁ ነው። መልሱን ለማየት የእርስዎን AI ያገናኙ።",
    retry: "እንደገና ይሞክሩ",
    guardQuestion: "ይህ ውይይት ስለ ቡና ስብስቦች የሚነሱ ጥያቄዎችን ይመልሳል። ስለሚፈልጉት ስብስብ ይጠይቁ።",
    guardAnswer: "ይህ መልስ የድረ-ገጹን ደንብ ስላላሟላ አልታየም። ጥያቄዎን በሌላ መንገድ ይጠይቁ።",
    credit: "የAI አገልግሎት በTensorPass",
  },
  webMessages: {
    ...webEn,
    offerTitle: "ወይም እዚህ መለያ ይጠቀሙ",
    signInWith: "በ{account} ይግቡ",
    cancel: "ይቅር",
    signOut: "ውጣ",
    free: {
      ...webEn.free,
      intro:
        "የመጀመሪያዎቹ ጥቂት ጥያቄዎች ያለ ምዝገባ በነጻ ይመለሳሉ። መልሱን የሚጽፉት ነጻ የAI ሞዴሎች ናቸው፤ አቅራቢዎቻቸው ጥያቄዎን ሞዴሎቻቸውን ለማሰልጠን ሊጠቀሙበት ይችላሉ።",
      left: "{count} ነጻ መልሶች ቀርተዋል",
      leftOne: "1 ነጻ መልስ ቀርቷል",
      title: "ውይይቱን ይቀጥሉ",
      used: "የዚህን ድረ-ገጽ ነጻ መልሶች ጨርሰዋል። በሳምንት 5 ነጻ መልሶች ለማግኘት በTensorPass ይግቡ።",
      busy: "ነጻ መልሶች ለዛሬ ቆመዋል። በሳምንት 5 ነጻ መልሶች ለማግኘት በTensorPass ይግቡ።",
      refused: "ነጻ መልሶች እዚህ አይገኙም። በሳምንት 5 ነጻ መልሶች ለማግኘት በTensorPass ይግቡ።",
      continueWith: "በTensorPass ይቀጥሉ",
      ownAi: "ወይም የራስዎን AI ይጠቀሙ",
    },
  },
  failureMessages: {
    ...failuresEn,
    codes: {
      ...failuresEn.codes,
      free_used: "የዚህን ድረ-ገጽ ነጻ መልሶች ጨርሰዋል። ለመቀጠል ይግቡ።",
      site_tools_failed: "የስብስቡን መረጃ ማግኘት አልተቻለም። ከጥቂት ጊዜ በኋላ እንደገና ይሞክሩ።",
    },
    generic: "ችግር ተፈጥሯል። ከጥቂት ጊዜ በኋላ እንደገና ይሞክሩ።",
  },
}

export const providerCopy: Record<Language, ProviderCopy> = { en: {}, am: amharic }

// One suggestion is always in the other language, so a visitor sees that both work.
export const chatCopy = {
  en: {
    title: "Ask about this coffee",
    lookingUp: "Reading the batch record",
    withBatch: ["Where is this coffee from?", "What certificates does it have?", "ይህ ቡና ከየት ነው?"],
    noBatch: ["Where is batch ETH-SID-2024-001 from?", "What does cupping score mean?", "ስብስብ ETH-YIR-2024-015 ከየት ነው?"],
  },
  am: {
    title: "ስለ ቡናው ይጠይቁ",
    lookingUp: "የስብስቡን መዝገብ በማንበብ ላይ",
    withBatch: ["ይህ ቡና ከየት ነው?", "ምን ምስክር ወረቀቶች አሉት?", "Where is this coffee from?"],
    noBatch: ["ስብስብ ETH-SID-2024-001 ከየት ነው?", "የቡና ቅምሻ ነጥብ ምን ማለት ነው?", "Where is batch ETH-YIR-2024-015 from?"],
  },
} satisfies Record<Language, { title: string; lookingUp: string; withBatch: string[]; noBatch: string[] }>
