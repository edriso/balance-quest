// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { durations, exerciseIndex, exercises, forLevel, makeQueue, pickForDay, sessionInfo } from './library'
import { achievements, clockElapsed, createPlan, emptyClock, emptyProgress, loadProgress, logExercise, logSession, planTitleKey, saveProgress, storageKey, summarize } from './progress'

afterEach(() => localStorage.clear())

describe('training library', () => {
  it('provides unique exercises and complete guides for both vehicles', () => {
    expect(exerciseIndex.size).toBe(exercises.length)
    expect(forLevel(5).filter((item) => item.ride === 'Bicycle')).toHaveLength(6)
    expect(forLevel(5).filter((item) => item.ride === 'E-scooter')).toHaveLength(6)
  })

  it('keeps a daily pick the same all day and changes it the next day', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g']
    const morning = new Date(2026, 11, 1, 0, 5).getTime()
    const night = new Date(2026, 11, 1, 23, 55).getTime()
    const tomorrow = new Date(2026, 11, 2, 9, 0).getTime()
    expect(pickForDay(items, morning)).toBe(pickForDay(items, night))
    expect(pickForDay(items, tomorrow)).not.toBe(pickForDay(items, morning))
  })

  it('keeps quick practice close to the selected duration with safe beginner defaults', () => {
    for (const minutes of durations) {
      const queue = makeQueue(minutes, 1)
      const drills = queue.map((id) => exerciseIndex.get(id)!)
      const time = drills.reduce((total, item) => total + item.seconds, 0) + (drills.length - 1) * sessionInfo[minutes].restSeconds
      expect(Math.abs(minutes * 60 - time)).toBeLessThan(5)
      expect(drills.every((item) => item.level === 1)).toBe(true)
      expect(makeQueue(minutes, 5).every((id) => exerciseIndex.get(id)!.level <= 3)).toBe(true)
    }
  })
})

describe('exercise timer', () => {
  it('uses elapsed time across pause and resume and caps at the exercise duration', () => {
    expect(clockElapsed(emptyClock, 9_000, 60_000)).toBe(0)
    const pausedAt = clockElapsed({ elapsed: 0, startedAt: 1_000 }, 9_000, 60_000)
    expect(clockElapsed({ elapsed: pausedAt, startedAt: null }, 22_000, 60_000)).toBe(8_000)
    expect(clockElapsed({ elapsed: pausedAt, startedAt: 22_000 }, 26_000, 60_000)).toBe(12_000)
    expect(clockElapsed({ elapsed: pausedAt, startedAt: 22_000 }, 96_000, 60_000)).toBe(60_000)
  })
})

describe('progress and persistence', () => {
  it('deduplicates completion events, grants XP once per exercise, and counts repeat practice', () => {
    const entry = { id: 'plan:0', exerciseId: 'steady-stance', seconds: 60, at: 500 }
    const first = logExercise(emptyProgress, entry)
    expect(logExercise(first, entry)).toBe(first)
    const repeated = logExercise(first, { ...entry, id: 'new-plan:0' })
    const stats = summarize(repeated)
    expect(stats.xp).toBe(20)
    expect(stats.completed.size).toBe(1)
    expect(stats.seconds).toBe(120)
    expect(achievements[0].goal(stats, repeated)).toBe(true)
    expect(achievements[1].goal(stats, repeated)).toBe(false)
  })

  it('moves to the next level when all earlier exercises are complete', () => {
    const next = forLevel(1).reduce((progress, item, index) =>
      logExercise(progress, { id: `plan:${index}`, exerciseId: item.id, seconds: 60, at: 200 }), emptyProgress)
    expect(summarize(next).current.id).toBe(2)
    const levelTwo = forLevel(2)
    const earlierDrills = new Set(levelTwo.slice(0, 4).map((item) => item.id))
    expect(makeQueue(5, 2, 2, earlierDrills)[0]).toBe(levelTwo[4].id)
    expect(achievements[2].goal(summarize(next), next)).toBe(true)
  })

  it('round trips preferences, active sessions, and completed sessions', () => {
    const session = { id: 'session', at: 5000, minutes: 5 as const }
    const first = logSession(emptyProgress, session)
    expect(logSession(first, session)).toBe(first)
    const progress = { ...first, rest: false, draft: createPlan('Balance Boost', makeQueue(5, 1), 5) }
    saveProgress(progress)
    expect(loadProgress()).toEqual(progress)
  })

  it('names plans by stable keys and still reads older saved titles', () => {
    expect(planTitleKey(createPlan('level:2', ['mini-squats'], 5))).toEqual({ kind: 'level', level: 2 })
    expect(planTitleKey(createPlan('session:10', ['steady-stance'], 10))).toEqual({ kind: 'session', minutes: 10 })
    expect(planTitleKey(createPlan('Build Stability', ['mini-squats'], 5))).toEqual({ kind: 'level', level: 2 })
    expect(planTitleKey(createPlan('تناسق الحركة', ['tandem-walk'], 5))).toEqual({ kind: 'level', level: 3 })
    expect(planTitleKey(createPlan('بداية خفيفة', ['steady-stance'], 5))).toEqual({ kind: 'session', minutes: 5 })
    expect(planTitleKey(createPlan('constructor', ['steady-stance'], 5))).toEqual({ kind: 'session', minutes: 5 })
    expect(planTitleKey(createPlan('وقفة ثابتة', ['steady-stance']))).toMatchObject({ kind: 'exercise', exercise: { id: 'steady-stance' } })
  })

  it('recovers from invalid values and storage errors', () => {
    expect(loadProgress()).toEqual(emptyProgress)
    localStorage.setItem(storageKey, '{broken')
    expect(loadProgress()).toEqual(emptyProgress)
    localStorage.setItem(storageKey, JSON.stringify({
      entries: [{ exerciseId: 'missing' }, { id: 'good', exerciseId: 'steady-stance', seconds: 20, at: 10 }],
      sessions: [{ id: 'wrong-duration', at: 1, minutes: 100 }],
      draft: { id: 'bad', title: 'Bad', index: 19, queue: ['steady-stance'] },
      rest: 'false',
    }))
    expect(loadProgress()).toEqual({ ...emptyProgress, entries: [{ id: 'good', exerciseId: 'steady-stance', seconds: 20, at: 10 }] })
    expect(loadProgress({ getItem() { throw new Error('blocked') } })).toEqual(emptyProgress)
    expect(() => saveProgress(emptyProgress, { setItem() { throw new Error('full') } })).not.toThrow()
  })
})
