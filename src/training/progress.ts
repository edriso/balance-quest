import { minuteLabel, num } from '../locale'
import { durations, exerciseIndex, forLevel, levels, sessionInfo, type Duration, type Level } from './library'

export const storageKey = 'balance-quest.v1'
export const exerciseXp = 20

export interface Entry {
  id: string
  exerciseId: string
  seconds: number
  at: number
}

export interface Session {
  id: string
  minutes: Duration
  at: number
}

export interface Plan {
  id: string
  title: string
  queue: string[]
  index: number
  minutes?: Duration
  clock: Clock
}

export interface Clock {
  elapsed: number
  startedAt: number | null
}

export const emptyClock: Clock = { elapsed: 0, startedAt: null }

export function clockElapsed(clock: Clock, now: number, limit: number) {
  return Math.min(limit, clock.elapsed + (clock.startedAt === null ? 0 : Math.max(0, now - clock.startedAt)))
}

export interface Progress {
  entries: Entry[]
  sessions: Session[]
  draft: Plan | null
  rest: boolean
}

export const emptyProgress: Progress = { entries: [], sessions: [], draft: null, rest: true }

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function number(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function id(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function duration(value: unknown): value is Duration {
  return durations.some((minutes) => minutes === value)
}

function knownExercise(value: unknown): value is string {
  return id(value) && exerciseIndex.has(value)
}

function distinct<T extends { id: string }>(items: T[]) {
  return [...new Map(items.map((item) => [item.id, item])).values()]
}

function parsePlan(value: unknown): Plan | null {
  if (!object(value) || !id(value.id) || !id(value.title) || !Array.isArray(value.queue)
    || !value.queue.length || value.queue.length > 12 || !value.queue.every(knownExercise)
    || !number(value.index) || !Number.isInteger(value.index) || value.index >= value.queue.length) return null
  const clock = value.clock
  return {
    id: value.id,
    title: value.title,
    queue: value.queue,
    index: value.index,
    minutes: duration(value.minutes) ? value.minutes : undefined,
    clock: object(clock) && number(clock.elapsed) && (clock.startedAt === null || number(clock.startedAt))
      ? { elapsed: clock.elapsed, startedAt: clock.startedAt }
      : emptyClock,
  }
}

export function loadProgress(storage?: Pick<Storage, 'getItem'>): Progress {
  try {
    const value: unknown = JSON.parse((storage ?? window.localStorage).getItem(storageKey) ?? 'null')
    if (!object(value)) return emptyProgress
    const entries = Array.isArray(value.entries) ? distinct(value.entries.flatMap((item: unknown): Entry[] =>
      object(item) && id(item.id) && knownExercise(item.exerciseId) && number(item.seconds) && item.seconds <= 10_800 && number(item.at) && item.at <= 8.64e15
        ? [{ id: item.id, exerciseId: item.exerciseId, seconds: item.seconds, at: item.at }] : [],
    )) : []
    const sessions = Array.isArray(value.sessions) ? distinct(value.sessions.flatMap((item: unknown): Session[] =>
      object(item) && id(item.id) && duration(item.minutes) && number(item.at) && item.at <= 8.64e15
        ? [{ id: item.id, minutes: item.minutes, at: item.at }] : [],
    )) : []
    return { entries, sessions, draft: parsePlan(value.draft), rest: typeof value.rest === 'boolean' ? value.rest : true }
  } catch {
    return emptyProgress
  }
}

export function saveProgress(progress: Progress, storage?: Pick<Storage, 'setItem'>) {
  try {
    const target = storage ?? window.localStorage
    target.setItem(storageKey, JSON.stringify(progress))
  } catch {
    // The current tab can still use its in-memory progress.
  }
}

export function logExercise(progress: Progress, entry: Entry): Progress {
  if (progress.entries.some(({ id }) => id === entry.id)) return progress
  return { ...progress, entries: [...progress.entries, entry] }
}

export function logSession(progress: Progress, session: Session): Progress {
  if (progress.sessions.some(({ id }) => id === session.id)) return progress
  return { ...progress, sessions: [...progress.sessions, session] }
}

export function createPlan(title: string, queue: string[], minutes?: Duration): Plan {
  const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return { id, title, queue, index: 0, minutes, clock: emptyClock }
}

export function summarize(progress: Progress) {
  const completed = new Set(progress.entries.map((entry) => entry.exerciseId))
  const byLevel = levels.map((level) => forLevel(level.id).filter((item) => completed.has(item.id)).length)
  const current = levels.find((level) => byLevel[level.id - 1] < forLevel(level.id).length) ?? levels[4]
  const seconds = progress.entries.reduce((total, entry) => total + entry.seconds, 0)
  return { completed, byLevel, current, seconds, xp: completed.size * exerciseXp }
}

export const achievements = [
  { title: 'الخطوة الأولى', description: 'أكمل تمرينك الأول.', goal: (stats: Stats) => stats.completed.size >= 1 },
  { title: 'بداية الثبات', description: 'أكمل تمرينين مختلفين.', goal: (stats: Stats) => stats.completed.size >= 2 },
  { title: 'خطوات ثابتة', description: 'أكمل تمارين أساسيات التوازن.', goal: (stats: Stats) => levelDone(stats, 1) },
  { title: 'ثبات أقوى', description: 'أكمل تمارين المستوى الثاني.', goal: (stats: Stats) => levelDone(stats, 2) },
  { title: 'إنجازات صغيرة', description: 'أكمل ثلاث جلسات تدريب سريع.', goal: (_stats: Stats, progress: Progress) => progress.sessions.length >= 3 },
  { title: 'أساسيات الركوب', description: 'أكمل تمارين الاستعداد قبل الركوب.', goal: (stats: Stats) => levelDone(stats, 4) },
]
export type Stats = ReturnType<typeof summarize>
const levelDone = (stats: Stats, level: Level['id']) => stats.byLevel[level - 1] === forLevel(level).length

export function practiceTime(seconds: number) {
  if (seconds > 0 && seconds < 60) return 'أقل من دقيقة'
  const minutes = Math.floor(seconds / 60)
  return minutes < 60 ? minuteLabel(minutes) : `${num(Math.floor(minutes / 60))} س و${num(minutes % 60)} د`
}

const oldQuestTitles = ['Find Your Balance', 'Build Stability', 'Improve Coordination']

export function planTitle(plan: Plan) {
  if (!plan.minutes) return exerciseIndex.get(plan.queue[0])!.title
  const legacyLevel = oldQuestTitles.indexOf(plan.title)
  return levels[legacyLevel]?.title ?? levels.find((level) => level.title === plan.title)?.title ?? sessionInfo[plan.minutes].title
}
