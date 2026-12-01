import type { AchievementId } from '../training/progress'
import type { DiagramName, Difficulty, Duration, IndoorId, LevelId, LevelKind, Ride, RideDrillId } from '../training/library'

export const languages = ['ar', 'en'] as const
export type Lang = typeof languages[number]

export interface ExerciseText {
  title: string
  description: string
  steps: readonly string[]
  mistake: string
  easier: string
  reps?: string
}

// Text helpers take numbers that are already formatted for the language.
type N = string

export interface Copy {
  meta: { title: string; description: string; dir: 'rtl' | 'ltr'; listSeparator: string }
  switchTo: { lang: Lang; label: string }
  ui: {
    skip: string
    brand: string
    tagline: string
    nav: { label: string; home: string; progress: string }
    tip: { title: string; text: string }
    done: string
    of: (done: N, total: N) => string
    levelMeta: (level: N, kind: string) => string
    progressIn: (title: string) => string
    safetyTitle: string

    greetNew: string
    introNew: string
    greetBack: string
    questResume: string
    questToday: string
    backToBasics: string
    backToBasicsText: string
    exerciseOf: (index: N, total: N) => string
    singleExercise: string
    atHome: string
    level: (level: N) => string
    continueTraining: string
    startTraining: string
    readRideGuide: string
    quickTitle: string
    quickText: string
    restPreference: string
    journeyTitle: string
    journeyCount: (done: N, total: N) => string
    rideProgression: string
    rideGuide: string

    progressTitle: string
    progressText: string
    journeyMeter: string
    journeyLink: string
    statSessions: string
    statTime: string
    statXp: string
    recent: string
    emptyTitle: string
    emptyText: string
    emptyAction: string
    achievementsTitle: string
    earned: string
    locked: string

    backToQuick: string
    backToExercises: string
    sessionMeter: string
    outdoorEyebrow: (ride: string) => string
    levelEyebrow: (level: N, minutes: string) => string
    readBeforeRiding: string
    exerciseSteps: string
    easierAndAvoid: string
    avoid: string
    timerSection: string
    timeLeft: string
    timeUp: string
    defaultCaption: string
    timerMeter: string
    pause: string
    resume: string
    startTimer: string
    restartTimer: string
    logExercise: string
    logNow: string
    rideLogTitle: string
    rideLogText: string
    minutesLabel: string
    minutesPlaceholder: string
    logRide: string
    minutesError: string
    swap: string
    skipExercise: string
    pickAnother: string

    restTitle: string
    restReady: string
    restLeft: string
    nextUp: (title: string) => string
    nextExercise: string
    finishLater: string

    sessionDone: string
    exerciseDone: string
    sessionEnded: string
    doneText: string
    noneText: string
    resultStats: (total: N) => string
    resultXp: (xp: N) => string
    newAwards: (count: number) => string
    backToTraining: string
    viewProgress: string
    moreExercises: string

    underMinute: string
    hoursMinutes: (hours: N, minutes: N) => string
  }
  levels: Record<LevelId, { title: string; description: string }>
  levelKinds: Record<LevelKind, string>
  sessions: Record<Duration, string>
  difficulty: Record<Difficulty, string>
  rides: Record<Ride, string>
  achievements: Record<AchievementId, { title: string; description: string }>
  encouragements: readonly string[]
  indoorSafety: readonly string[]
  outdoorSafety: readonly string[]
  vehicleSafety: string
  diagrams: Record<DiagramName, string>
  exercises: Record<IndoorId, ExerciseText>
  ridingDrills: Record<RideDrillId, ExerciseText>
  rideCheck: Record<Ride, string>
  firstBikeRide: string
}
