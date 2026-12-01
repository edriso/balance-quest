// Structure of the training library. All wording lives in src/i18n/ar.ts and src/i18n/en.ts,
// keyed by the stable ids below, so both languages share the same exercises and saved progress.

export const levels = [
  { id: 1, color: 'green', kind: 'home' },
  { id: 2, color: 'yellow', kind: 'home' },
  { id: 3, color: 'peach', kind: 'home' },
  { id: 4, color: 'blue', kind: 'prep' },
  { id: 5, color: 'green', kind: 'outdoor' },
] as const

export type Level = typeof levels[number]
export type LevelId = Level['id']
export type LevelKind = Level['kind']

export const rides = ['Bicycle', 'E-scooter'] as const
export type Ride = typeof rides[number]

export type DiagramName = 'stance' | 'single' | 'tandem' | 'straight' | 'squat' | 'forward' | 'side' | 'stagger' | 'heel' | 'steps' | 'turn' | 'taps' | 'deck' | 'mount' | 'bike' | 'stop' | 'wide' | 'circle' | 'slalom' | 'eight'

const indoorPlan = [
  ['steady-stance', 1, 'stance'],
  ['single-leg', 1, 'single'],
  ['heel-to-toe-stand', 1, 'tandem'],
  ['walk-the-line', 1, 'straight'],
  ['mini-squats', 2, 'squat'],
  ['forward-shifts', 2, 'forward'],
  ['side-shifts', 2, 'side'],
  ['staggered-stance', 2, 'stagger'],
  ['heel-raises', 2, 'heel'],
  ['tandem-walk', 3, 'tandem'],
  ['line-steps', 3, 'steps'],
  ['side-steps', 3, 'side'],
  ['direction-change', 3, 'turn'],
  ['foot-taps', 3, 'taps'],
  ['scooter-stance', 4, 'deck'],
  ['relaxed-riding', 4, 'stagger'],
  ['gentle-steering', 4, 'turn'],
  ['mount-and-dismount', 4, 'mount'],
  ['ride-basics', 4, 'bike'],
] as const satisfies ReadonlyArray<readonly [string, LevelId, DiagramName]>

const ridePlan = [
  ['straight', 'straight'],
  ['stops', 'stop'],
  ['wide-turns', 'wide'],
  ['circles', 'circle'],
  ['slalom', 'slalom'],
  ['figure-eight', 'eight'],
] as const satisfies ReadonlyArray<readonly [string, DiagramName]>

export type IndoorId = typeof indoorPlan[number][0]
export type RideDrillId = typeof ridePlan[number][0]

interface ExerciseBase {
  id: string
  level: LevelId
  /** Timer length. Outdoor guides have no timer. */
  seconds: number
  diagram: DiagramName
}

export interface IndoorExercise extends ExerciseBase {
  id: IndoorId
  ride?: undefined
}

export interface RideExercise extends ExerciseBase {
  ride: Ride
  drill: RideDrillId
}

export type Exercise = IndoorExercise | RideExercise

const indoor: IndoorExercise[] = indoorPlan.map(([id, level, diagram]) => ({ id, level, diagram, seconds: 60 }))

const outdoor: RideExercise[] = rides.flatMap((ride) => ridePlan.map(([drill, diagram]): RideExercise => ({
  id: `${ride === 'Bicycle' ? 'bike' : 'scooter'}-${drill}`,
  level: 5,
  seconds: 0,
  diagram,
  ride,
  drill,
})))

export const indoorIds = indoorPlan.map(([id]) => id)
export const rideDrillIds = ridePlan.map(([id]) => id)
export const exercises: Exercise[] = [...indoor, ...outdoor]
export const exerciseIndex = new Map(exercises.map((exercise) => [exercise.id, exercise]))
export const forLevel = (level: LevelId) => exercises.filter((exercise) => exercise.level === level)

export type Difficulty = 'start' | 'next' | 'prep'
export const difficulty = (exercise: Exercise): Difficulty => exercise.level === 1 ? 'start' : exercise.level < 4 ? 'next' : 'prep'

export const durations = [5, 10, 15] as const
export type Duration = typeof durations[number]
export const sessionInfo = {
  5: { color: 'green', restSeconds: 20 },
  10: { color: 'yellow', restSeconds: 17 },
  15: { color: 'peach', restSeconds: 16 },
} as const

export function makeQueue(minutes: Duration, latestLevel: number, focus?: 1 | 2 | 3, completed: ReadonlySet<string> = new Set()) {
  const eligible = focus ? forLevel(focus) : indoor.filter((item) => item.level <= latestLevel && item.level <= 3)
  const ordered = [...eligible.filter((item) => !completed.has(item.id)), ...eligible.filter((item) => completed.has(item.id))]
  const count = minutes * 4 / 5
  return Array.from({ length: count }, (_, index) => ordered[index % ordered.length].id)
}

/** Picks one item per local calendar day, so a daily message stays the same all day. */
export function pickForDay<T>(items: readonly T[], time: number): T {
  const date = new Date(time)
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
  return items[day % items.length]
}
