// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { exercises } from '../training/library'
import { ar } from './ar'
import { en } from './en'
import { formats, parsePracticeMinutes } from './format'
import { applyDocumentLang, langKey, loadLang, saveLang } from './lang'
import { exerciseText } from './text'
import type { Copy } from './types'

afterEach(() => localStorage.clear())

const arabicLetters = /[؀-ۿ]/

function allStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') return allStrings(value('1', '2'))
  if (Array.isArray(value)) return value.flatMap(allStrings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(allStrings)
  return []
}

describe('copy', () => {
  it('gives every exercise the same shape in both languages', () => {
    for (const exercise of exercises) {
      const arabic = exerciseText(ar, exercise)
      const english = exerciseText(en, exercise)
      expect(english.steps.length, exercise.id).toBe(arabic.steps.length)
      expect(Boolean(english.reps), exercise.id).toBe(Boolean(arabic.reps))
      for (const copy of [arabic, english]) {
        expect(copy.title && copy.description && copy.mistake && copy.easier, exercise.id).toBeTruthy()
      }
    }
    expect(en.encouragements).toHaveLength(ar.encouragements.length)
    expect(en.indoorSafety).toHaveLength(ar.indoorSafety.length)
    expect(en.outdoorSafety).toHaveLength(ar.outdoorSafety.length)
  })

  it('keeps each language in its own script', () => {
    const { switchTo: arSwitch, meta: arMeta, ...arRest } = ar
    const { switchTo: enSwitch, meta: enMeta, ...enRest } = en
    expect(arabicLetters.test(arMeta.title + arMeta.description)).toBe(true)
    expect(arabicLetters.test(enMeta.title + enMeta.description)).toBe(false)
    const english = allStrings(enRest as Partial<Copy>)
    expect(english.filter((line) => arabicLetters.test(line))).toEqual([])
    expect(arabicLetters.test(enSwitch.label)).toBe(true)
    expect(arabicLetters.test(arSwitch.label)).toBe(false)
    const arabicWords = allStrings(arRest as Partial<Copy>).filter((line) => /[a-z]{3}/i.test(line))
    expect(arabicWords).toEqual([])
  })
})

describe('formatting', () => {
  it('uses Arabic-Indic digits in Arabic and Western digits in English', () => {
    expect(formats.ar.timerLabel(65)).toBe('١:٠٥')
    expect(formats.en.timerLabel(65)).toBe('1:05')
    expect(formats.en.practiceTime(30, en.ui)).toBe('Under a minute')
    expect(formats.en.practiceTime(12 * 60, en.ui)).toBe('12 min')
    expect(formats.en.practiceTime(125 * 60, en.ui)).toBe('2\u00a0h 5\u00a0min')
    expect(formats.ar.practiceTime(12 * 60, ar.ui)).toBe('١٢ دقيقة')
    expect(formats.ar.practiceTime(125 * 60, ar.ui)).toBe('٢\u00a0س و٥\u00a0د')
  })

  it('reads practice minutes typed with any digits', () => {
    expect(parsePracticeMinutes('١٢')).toBe(12)
    expect(parsePracticeMinutes('12')).toBe(12)
    expect(parsePracticeMinutes('')).toBe(0)
    expect(parsePracticeMinutes('181')).toBeNull()
    expect(parsePracticeMinutes('1.5')).toBeNull()
  })
})

describe('language preference', () => {
  it('defaults to Arabic, remembers English, and survives storage errors', () => {
    expect(loadLang()).toBe('ar')
    localStorage.setItem(langKey, 'fr')
    expect(loadLang()).toBe('ar')
    saveLang('en')
    expect(loadLang()).toBe('en')
    expect(loadLang({ getItem() { throw new Error('blocked') } })).toBe('ar')
    expect(() => saveLang('en', { setItem() { throw new Error('full') } })).not.toThrow()
  })

  it('sets the page language, direction, and title', () => {
    applyDocumentLang('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(document.title).toBe('Balance Quest')
    applyDocumentLang('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.title).toBe('رحلة التوازن')
  })
})
