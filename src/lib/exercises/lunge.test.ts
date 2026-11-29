import { describe, expect, it } from 'vitest'
import { POSE_LANDMARKS } from '../pose/landmarks'
import type { NormalizedLandmark } from './types'
import { evaluateLunge, getLungeAngles } from './lunge'

function sidePose(frontKnee: number) {
  const landmarks: NormalizedLandmark[] = Array.from({ length: 33 }, () => ({
    x: 0,
    y: 0,
    visibility: 0,
  }))

  const setSide = (
    shoulderIndex: number,
    hipIndex: number,
    kneeIndex: number,
    ankleIndex: number,
  ) => {
    landmarks[shoulderIndex] = { x: 0.45, y: 0.25, visibility: 0.9 }
    landmarks[hipIndex] = { x: 0.45, y: 0.5, visibility: 0.9 }
    landmarks[kneeIndex] = { x: 0.55, y: 0.68, visibility: 0.9 }
    const kneeRadians = (frontKnee * Math.PI) / 180
    const ankleX = 0.55 - Math.cos(kneeRadians) * 0.2
    landmarks[ankleIndex] = { x: ankleX, y: 0.88, visibility: 0.9 }
  }

  setSide(
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.LEFT_KNEE,
    POSE_LANDMARKS.LEFT_ANKLE,
  )
  setSide(
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.RIGHT_HIP,
    POSE_LANDMARKS.RIGHT_KNEE,
    POSE_LANDMARKS.RIGHT_ANKLE,
  )

  return landmarks
}

describe('evaluateLunge', () => {
  it('returns unreliable when lower-body landmarks are not visible', () => {
    const landmarks = sidePose(90)
    landmarks[POSE_LANDMARKS.LEFT_ANKLE] = { x: 0.55, y: 0.88, visibility: 0.1 }
    landmarks[POSE_LANDMARKS.RIGHT_ANKLE] = { x: 0.55, y: 0.88, visibility: 0.1 }

    expect(getLungeAngles(landmarks)).toBeUndefined()
    expect(evaluateLunge(undefined, 'bottom').isReliable).toBe(false)
  })

  it('remains neutral while lowering', () => {
    const angles = getLungeAngles(sidePose(100))
    const result = evaluateLunge(angles, 'lowering')
    expect(result.isReliable).toBe(true)
    expect(result.isAssessed).toBe(false)
    expect(result.feedback).toEqual([])
  })

  it('suggests more depth only at a stable bottom phase', () => {
    const result = evaluateLunge({
      frontHip: 150,
      frontKnee: 150,
      frontAnkle: 90,
    }, 'bottom')
    expect(result.feedback[0]?.code).toBe('lunge-depth')
    expect(result.feedback[0]?.message).toContain('if your range allows')
  })

  it('returns positive only for a sufficiently bent stable bottom position', () => {
    const result = evaluateLunge({
      frontHip: 150,
      frontKnee: 70,
      frontAnkle: 90,
    }, 'bottom')
    expect(result.isReliable).toBe(true)
    expect(result.isCorrect).toBe(true)
  })

  it('does not make frontal alignment claims', () => {
    const result = evaluateLunge(getLungeAngles(sidePose(100)), 'bottom')
    expect(result.feedback.flatMap((item) => item.message).join(' ').toLowerCase())
      .not.toContain('aligned')
  })
})
