export type ExerciseId = 'squat' | 'push-up'

export type ExerciseDefinition = {
  id: ExerciseId
  name: string
  cameraAngle: string
  setup: string
}

export const EXERCISE_DEFINITIONS: Record<ExerciseId, ExerciseDefinition> = {
  squat: {
    id: 'squat',
    name: 'Squat',
    cameraAngle: 'Side view',
    setup: 'Place the camera level with your hips, 2–3 m away, and keep your full side visible.',
  },
  'push-up': {
    id: 'push-up',
    name: 'Push-up',
    cameraAngle: 'Side view',
    setup: 'Place the camera level with your body, 2–3 m away, and keep your shoulders, hips, and ankles visible.',
  },
}

export const EXERCISES: readonly ExerciseDefinition[] = Object.values(EXERCISE_DEFINITIONS)
