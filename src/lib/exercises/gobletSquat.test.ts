import { describe, expect, it } from 'vitest'
import type { NormalizedLandmark } from './types'
import { evaluateGobletSquat } from './gobletSquat'
import { POSE_LANDMARKS } from '../pose/landmarks'

function landmarkMap(
  overrides: Partial<Record<number, Partial<NormalizedLandmark>>> = {},
) {
  const landmarks = Array.from({ length: 33 }, () => ({
    x: 0,
    y: 0,
    z: 0,
    visibility: 0.9,
  }))
  const set = (index: number, x: number, y: number) => {
    landmarks[index] = {
      x,
      y,
      z: 0,
      visibility: 0.9,
      ...overrides[index],
    }
  }

  set(POSE_LANDMARKS.LEFT_SHOULDER, 0.35, 0.25)
  set(POSE_LANDMARKS.LEFT_HIP, 0.45, 0.5)
  set(POSE_LANDMARKS.LEFT_KNEE, 0.45, 0.68)
  set(POSE_LANDMARKS.LEFT_ANKLE, 0.45, 0.88)
  set(POSE_LANDMARKS.RIGHT_SHOULDER, 0.75, 0.25)
  set(POSE_LANDMARKS.RIGHT_HIP, 0.75, 0.5)
  set(POSE_LANDMARKS.RIGHT_KNEE, 0.75, 0.68)
  set(POSE_LANDMARKS.RIGHT_ANKLE, 0.75, 0.88)
  return landmarks
}

describe('evaluateGobletSquat', () => {
  it('returns unreliable for partially visible landmarks', () => {
    const landmarks = landmarkMap({
      [POSE_LANDMARKS.LEFT_ANKLE]: { visibility: 0.2 },
      [POSE_LANDMARKS.RIGHT_ANKLE]: { visibility: 0.2 },
    })
    expect(evaluateGobletSquat(landmarks).isReliable).toBe(false)
  })

  it('accepts an upright standing pose', () => {
    const result = evaluateGobletSquat(landmarkMap())
    expect(result.isReliable).toBe(true)
    expect(result.isCorrect).toBe(true)
  })

  it('asks for more depth when the knee angle is shallow', () => {
    const landmarks = landmarkMap({
      [POSE_LANDMARKS.LEFT_HIP]: { x: 0.45, y: 0.62 },
      [POSE_LANDMARKS.LEFT_KNEE]: { x: 0.58, y: 0.72 },
      [POSE_LANDMARKS.LEFT_ANKLE]: { x: 0.68, y: 0.88 },
    })
    const result = evaluateGobletSquat(landmarks)
    expect(result.feedback.map((item) => item.code)).toContain(
      'goblet-squat-depth',
    )
  })

  it('asks for a lifted chest when the torso angle is too forward', () => {
    const landmarks = landmarkMap({
      [POSE_LANDMARKS.LEFT_SHOULDER]: { x: 0.05, y: 0.25 },
      [POSE_LANDMARKS.RIGHT_SHOULDER]: { x: 0.45, y: 0.25 },
    })
    const result = evaluateGobletSquat(landmarks)
    expect(result.feedback[0]?.code).toBe('goblet-squat-torso')
  })

  it('does not evaluate when landmarks are absent', () => {
    expect(evaluateGobletSquat(undefined).isReliable).toBe(false)
  })
})
