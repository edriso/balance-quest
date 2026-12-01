import type { Copy, Lang } from './types'

function makeFormat(lang: Lang) {
  // Arabic uses Arabic-Indic digits everywhere; English uses Western digits.
  const locale = lang === 'ar' ? 'ar-u-nu-arab' : 'en'
  const number = new Intl.NumberFormat(locale)
  const twoDigits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false })
  const minutes = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'long' })
  // Totals sit in narrow stat tiles, so English uses the short form ("12 min").
  const totalMinutes = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: lang === 'ar' ? 'long' : 'short' })
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', calendar: 'gregory' })
  const num = (value: number) => number.format(value)
  return {
    num,
    minuteLabel: (value: number) => minutes.format(value),
    dateLabel: (value: number) => date.format(value),
    timerLabel: (seconds: number) => `${num(Math.floor(seconds / 60))}:${twoDigits.format(seconds % 60)}`,
    practiceTime(seconds: number, ui: Copy['ui']) {
      if (seconds > 0 && seconds < 60) return ui.underMinute
      const total = Math.floor(seconds / 60)
      return total < 60 ? totalMinutes.format(total) : ui.hoursMinutes(num(Math.floor(total / 60)), num(total % 60))
    },
  }
}

export type Format = ReturnType<typeof makeFormat>
export const formats: Record<Lang, Format> = { ar: makeFormat('ar'), en: makeFormat('en') }

/** Accepts Western, Arabic-Indic, and Persian digits whatever the interface language is. */
export function parsePracticeMinutes(value: string) {
  const localizedDigits = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'
  const digits = value.trim().replace(/[٠-٩۰-۹]/g, (digit) => String(localizedDigits.indexOf(digit) % 10))
  if (!digits) return 0
  if (!/^[0-9]{1,3}$/.test(digits) || Number(digits) > 180) return null
  return Number(digits)
}
