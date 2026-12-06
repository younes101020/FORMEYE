import { describe, expect, it } from 'vitest'
import { EXERCISES, EXERCISE_DEFINITIONS } from './definitions'

describe('exercise definitions', () => {
  it('offers squat and push-up with individual camera guidance', () => {
    expect(EXERCISES.map((exercise) => exercise.id)).toEqual([
      'squat',
      'push-up',
      'bench-press',
      'deadlift',
      'overhead-press',
      'lunge',
      'kettlebell-swing',
      'goblet-squat',
      'romanian-deadlift',
    ])
    expect(EXERCISE_DEFINITIONS['push-up'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['push-up'].setup).toContain('shoulders, hips, and ankles')
  })

  it('limits bench-press claims to visible arm extension', () => {
    expect(EXERCISE_DEFINITIONS['bench-press'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['bench-press'].setup).toContain('shoulder, elbow, and wrist')
    expect(EXERCISE_DEFINITIONS['bench-press'].assessmentNote).toContain('bar path and grip are not detected')
  })

  it('limits deadlift assessment to visible hinge and movement timing', () => {
    expect(EXERCISE_DEFINITIONS.deadlift.cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS.deadlift.setup).toContain('shoulder, hip, knee, and ankle')
    expect(EXERCISE_DEFINITIONS.deadlift.assessmentNote).toContain('spinal alignment and barbell position are not detected')
  })

  it('limits lunge assessment to side-view knee bend and approximate depth', () => {
    expect(EXERCISE_DEFINITIONS.lunge.cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS.lunge.setup).toContain('front knee, hip, and ankle')
    expect(EXERCISE_DEFINITIONS.lunge.assessmentNote).toContain('frontal knee alignment and rear-leg stance are not detected')
  })

  it('limits overhead-press assessment to visible arm extension', () => {
    expect(EXERCISE_DEFINITIONS['overhead-press'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['overhead-press'].setup).toContain('shoulder, elbow, and wrist')
    expect(EXERCISE_DEFINITIONS['overhead-press'].assessmentNote).toContain('bar, grip, and load are not detected')
  })

  it('limits kettlebell swing assessment to visible hinge and movement timing', () => {
    expect(EXERCISE_DEFINITIONS['kettlebell-swing'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['kettlebell-swing'].setup).toContain('shoulder, hip, knee, and ankle')
    expect(EXERCISE_DEFINITIONS['kettlebell-swing'].assessmentNote).toContain('kettlebell path, grip, and spinal alignment are not detected')
  })

  it('limits goblet squat assessment to visible side knee depth and torso angle', () => {
    expect(EXERCISE_DEFINITIONS['goblet-squat'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['goblet-squat'].setup).toContain('shoulder, hip, knee, and ankle')
    expect(EXERCISE_DEFINITIONS['goblet-squat'].assessmentNote).toContain('frontal knee alignment and load position are not detected')
  })

  it('limits Romanian deadlift assessment to visible hinge and movement timing', () => {
    expect(EXERCISE_DEFINITIONS['romanian-deadlift'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['romanian-deadlift'].setup).toContain('shoulder, hip, knee, and ankle')
    expect(EXERCISE_DEFINITIONS['romanian-deadlift'].assessmentNote).toContain('spinal alignment and barbell/dumbbell position are not detected')
  })
})
