import { describe, expect, it } from 'vitest'
import { EXERCISES, EXERCISE_DEFINITIONS } from './definitions'

describe('exercise definitions', () => {
  it('offers squat and push-up with individual camera guidance', () => {
    expect(EXERCISES.map((exercise) => exercise.id)).toEqual(['squat', 'push-up'])
    expect(EXERCISE_DEFINITIONS['push-up'].cameraAngle).toBe('Side view')
    expect(EXERCISE_DEFINITIONS['push-up'].setup).toContain('shoulders, hips, and ankles')
  })
})
