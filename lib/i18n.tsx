"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { translations, type Language } from "./types"

interface I18nContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextType | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    if (typeof window !== "undefined") {
      localStorage.setItem("language", lang)
    }
  }, [])

  const t = useCallback(
    (key: string): string => {
      const keys = key.split(".")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let value: any = translations[language]

      for (const k of keys) {
        value = value?.[k]
      }

      return value || key
    },
    [language],
  )

  return <I18nContext.Provider value={{ language, setLanguage, t }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider")
  }
  return context
}
