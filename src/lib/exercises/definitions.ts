export type ExerciseId =
  | 'squat'
  | 'push-up'
  | 'bench-press'
  | 'deadlift'
  | 'overhead-press'
  | 'lunge'
  | 'kettlebell-swing'
  | 'goblet-squat'
  | 'romanian-deadlift'

export type ExerciseDefinition = {
  id: ExerciseId
  name: string
  cameraAngle: string
  setup: string
  assessmentNote?: string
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
  'bench-press': {
    id: 'bench-press',
    name: 'Bench Press',
    cameraAngle: 'Side view',
    setup: 'Place the camera level with the bench, 2–3 m away, and keep your shoulder, elbow, and wrist visible.',
    assessmentNote: 'Only arm extension is assessed; bar path and grip are not detected.',
  },
  deadlift: {
    id: 'deadlift',
    name: 'Deadlift',
    cameraAngle: 'Side view',
    setup: 'Place the camera 2–3 m away and keep your shoulder, hip, knee, and ankle visible.',
    assessmentNote: 'Only visible hip/knee hinge and movement timing are assessed; spinal alignment and barbell position are not detected.',
  },
  'overhead-press': {
    id: 'overhead-press',
    name: 'Overhead Press',
    cameraAngle: 'Side view',
    setup: 'Place the camera around shoulder height, 2–3 m away, and keep your shoulder, elbow, and wrist visible.',
    assessmentNote: 'Only arm extension is assessed; bar, grip, and load are not detected.',
  },
  lunge: {
    id: 'lunge',
    name: 'Lunge',
    cameraAngle: 'Side view',
    setup: 'Place the camera 2–3 m away and keep the front knee, hip, and ankle visible through the full movement.',
    assessmentNote: 'Only side-view knee bend and approximate depth are assessed; frontal knee alignment and rear-leg stance are not detected.',
  },
  'kettlebell-swing': {
    id: 'kettlebell-swing',
    name: 'Kettlebell Swing',
    cameraAngle: 'Side view',
    setup: 'Place the camera at hip height 2–3 m away and keep your shoulder, hip, knee, and ankle visible.',
    assessmentNote: 'Only visible hip hinge and movement timing are assessed; kettlebell path, grip, and spinal alignment are not detected.',
  },
  'goblet-squat': {
    id: 'goblet-squat',
    name: 'Goblet Squat',
    cameraAngle: 'Side view',
    setup: 'Place the camera level with your hips 2–3 m away and keep your shoulder, hip, knee, and ankle visible.',
    assessmentNote: 'Only visible side-view knee depth and torso angle are assessed; frontal knee alignment and load position are not detected.',
  },
  'romanian-deadlift': {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    cameraAngle: 'Side view',
    setup: 'Place the camera 2–3 m away and keep your shoulder, hip, knee, and ankle visible.',
    assessmentNote: 'Only visible hip hinge and movement timing are assessed; spinal alignment and barbell/dumbbell position are not detected.',
  },
}

export const EXERCISES: readonly ExerciseDefinition[] = Object.values(EXERCISE_DEFINITIONS)
