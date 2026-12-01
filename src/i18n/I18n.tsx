import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Exercise } from '../training/library'
import { formats, type Format } from './format'
import { copies } from './lang'
import { exerciseText } from './text'
import type { Copy, ExerciseText, Lang } from './types'

interface I18n {
  lang: Lang
  copy: Copy
  ui: Copy['ui']
  f: Format
  text: (exercise: Exercise) => ExerciseText
  setLang: (lang: Lang) => void
}

function make(lang: Lang, setLang: (lang: Lang) => void): I18n {
  const copy = copies[lang]
  return { lang, copy, ui: copy.ui, f: formats[lang], text: (exercise) => exerciseText(copy, exercise), setLang }
}

const Context = createContext<I18n>(make('ar', () => {}))

export function I18nProvider({ lang, setLang, children }: { lang: Lang; setLang: (lang: Lang) => void; children: ReactNode }) {
  const value = useMemo(() => make(lang, setLang), [lang, setLang])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export const useI18n = () => useContext(Context)
