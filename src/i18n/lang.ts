import { ar } from './ar'
import { en } from './en'
import type { Copy, Lang } from './types'

export const copies: Record<Lang, Copy> = { ar, en }
export const defaultLang: Lang = 'ar'
export const langKey = 'balance-quest.lang'

export function loadLang(storage?: Pick<Storage, 'getItem'>): Lang {
  try {
    return (storage ?? window.localStorage).getItem(langKey) === 'en' ? 'en' : defaultLang
  } catch {
    return defaultLang
  }
}

export function saveLang(lang: Lang, storage?: Pick<Storage, 'setItem'>) {
  try {
    (storage ?? window.localStorage).setItem(langKey, lang)
  } catch {
    // The choice still applies to this tab.
  }
}

export function applyDocumentLang(lang: Lang, doc: Document = document) {
  const { meta } = copies[lang]
  doc.documentElement.lang = lang
  doc.documentElement.dir = meta.dir
  doc.title = meta.title
  doc.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
}
