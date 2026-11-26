import { describe, expect, it } from 'vitest'
import { EXERCISES, EXERCISE_DEFINITIONS } from './definitions'

describe('exercise definitions', () => {
  it('offers squat and push-up with individual camera guidance', () => {
    expect(EXERCISES.map((exercise) => exercise.id)).toEqual(['squat', 'push-up', 'bench-press'])
    expect(EXERCISE_DEFINITIONS['push-up'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['push-up'].setup).toContain('shoulders, hips, and ankles')
  })

  it('limits bench-press claims to visible arm extension', () => {
    expect(EXERCISE_DEFINITIONS['bench-press'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['bench-press'].setup).toContain('shoulder, elbow, and wrist')
    expect(EXERCISE_DEFINITIONS['bench-press'].assessmentNote).toContain('bar path and grip are not detected')
  })
})
