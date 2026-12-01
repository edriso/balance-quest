import { durations, exerciseIndex, forLevel, levels, type Duration, type Exercise, type LevelId } from './library'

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

export const achievementIds = ['first-step', 'finding-balance', 'steady-feet', 'stability-builder', 'small-wins', 'ready-to-roll'] as const
export type AchievementId = typeof achievementIds[number]
export type Stats = ReturnType<typeof summarize>
const levelDone = (stats: Stats, level: LevelId) => stats.byLevel[level - 1] === forLevel(level).length

const goals: Record<AchievementId, (stats: Stats, progress: Progress) => boolean> = {
  'first-step': (stats) => stats.completed.size >= 1,
  'finding-balance': (stats) => stats.completed.size >= 2,
  'steady-feet': (stats) => levelDone(stats, 1),
  'stability-builder': (stats) => levelDone(stats, 2),
  'small-wins': (_stats, progress) => progress.sessions.length >= 3,
  'ready-to-roll': (stats) => levelDone(stats, 4),
}

export const achievements = achievementIds.map((id) => ({ id, goal: goals[id] }))

// New plans store a stable key as their title ("level:1", "session:5", or an exercise id).
// Older saved plans stored display titles, so those are still recognized here.
const legacyLevelTitles = new Map<string, LevelId>([
  ['Find Your Balance', 1], ['Build Stability', 2], ['Improve Coordination', 3],
  ['أساسيات التوازن', 1], ['ثباتٌ أقوى', 2], ['تناسق الحركة', 3],
])

export type PlanTitleKey =
  | { kind: 'exercise'; exercise: Exercise }
  | { kind: 'level'; level: LevelId }
  | { kind: 'session'; minutes: Duration }

export function planTitleKey(plan: Plan): PlanTitleKey {
  if (!plan.minutes) return { kind: 'exercise', exercise: exerciseIndex.get(plan.queue[0])! }
  const match = /^level:([1-5])$/.exec(plan.title)
  const level = match ? Number(match[1]) as LevelId : legacyLevelTitles.get(plan.title)
  return level ? { kind: 'level', level } : { kind: 'session', minutes: plan.minutes }
}
