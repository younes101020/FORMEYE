export type ExerciseId = 'squat'

export type ExerciseDefinition = {
  id: ExerciseId
  name: string
  cameraAngle: string
  setup: string
}

export const EXERCISES: readonly ExerciseDefinition[] = [
  {
    id: 'squat',
    name: 'Squat',
    cameraAngle: 'Side view',
    setup: 'Place the camera level with your hips, 2–3 m away, and keep your full side visible.',
  },
]
