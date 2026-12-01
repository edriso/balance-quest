const locale = 'ar-u-nu-arab'
const number = new Intl.NumberFormat(locale)
const twoDigits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false })
const minutes = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'long' })
const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', calendar: 'gregory' })

export const num = (value: number) => number.format(value)
export const minuteLabel = (value: number) => minutes.format(value)
export const dateLabel = (value: number) => date.format(value)
export const timerLabel = (seconds: number) => `${num(Math.floor(seconds / 60))}:${twoDigits.format(seconds % 60)}`

export function parsePracticeMinutes(value: string) {
  const localizedDigits = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'
  const digits = value.trim().replace(/[٠-٩۰-۹]/g, (digit) => String(localizedDigits.indexOf(digit) % 10))
  if (!digits) return 0
  if (!/^[0-9]{1,3}$/.test(digits) || Number(digits) > 180) return null
  return Number(digits)
}
