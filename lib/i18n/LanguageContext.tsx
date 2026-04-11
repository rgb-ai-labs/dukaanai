'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Language, dictionaries, Dictionary } from './dictionaries'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: Dictionary
}

const defaultLang: Language = 'hin';

const LanguageContext = createContext<LanguageContextType>({
  language: defaultLang,
  setLanguage: () => {},
  t: dictionaries[defaultLang],
})

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(defaultLang)

  useEffect(() => {
    // Check if user has a saved preference, otherwise default to "hin" (Hinglish)
    const saved = localStorage.getItem('dukan_lang') as Language
    if (saved && ['en', 'hi', 'hin'].includes(saved)) {
      setLanguageState(saved)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('dukan_lang', lang)
  }

  const t = dictionaries[language] || dictionaries[defaultLang]

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => useContext(LanguageContext)
