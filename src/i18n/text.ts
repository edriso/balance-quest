import type { Exercise } from '../training/library'
import { planTitleKey, type Plan } from '../training/progress'
import type { Copy, ExerciseText } from './types'

export function exerciseText(copy: Copy, exercise: Exercise): ExerciseText {
  if (!exercise.ride) return copy.exercises[exercise.id]
  const drill = copy.ridingDrills[exercise.drill]
  const firstRide = exercise.ride === 'Bicycle' && exercise.drill === 'straight' ? [copy.firstBikeRide] : []
  return { ...drill, steps: [copy.rideCheck[exercise.ride], ...firstRide, ...drill.steps] }
}

export function planTitle(copy: Copy, plan: Plan) {
  const key = planTitleKey(plan)
  if (key.kind === 'level') return copy.levels[key.level].title
  if (key.kind === 'session') return copy.sessions[key.minutes]
  return exerciseText(copy, key.exercise).title
}
