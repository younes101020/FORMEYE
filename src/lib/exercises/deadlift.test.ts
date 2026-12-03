import { describe, expect, it } from 'vitest'
import { POSE_LANDMARKS } from '../pose/landmarks'
import type { NormalizedLandmark } from './types'
import { evaluateDeadlift, getDeadliftAngles } from './deadlift'

function pose(hipAngle: number, kneeAngle: number) {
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
    const hip = { x: 0.5, y: 0.5, visibility: 0.9 }
    const knee = { x: 0.5, y: 0.7, visibility: 0.9 }
    const shoulderOffset = Math.PI - (hipAngle * Math.PI) / 180
    const kneeOffset = Math.PI - (kneeAngle * Math.PI) / 180
    landmarks[shoulderIndex] = {
      x: hip.x - Math.sin(shoulderOffset) * 0.3,
      y: hip.y - Math.cos(shoulderOffset) * 0.3,
      visibility: 0.9,
    }
    landmarks[hipIndex] = hip
    landmarks[kneeIndex] = knee
    landmarks[ankleIndex] = {
      x: knee.x + Math.sin(kneeOffset) * 0.2,
      y: knee.y + Math.cos(kneeOffset) * 0.2,
      visibility: 0.9,
    }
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

describe('evaluateDeadlift', () => {
  it('calculates reliable side-view hip and knee angles', () => {
    const angles = getDeadliftAngles(pose(140, 175))
    expect(angles?.hip).toBeCloseTo(140)
    expect(angles?.knee).toBeCloseTo(175)
  })

  it('suggests a slight knee bend during a hinge without diagnosing spinal alignment', () => {
    const angles = getDeadliftAngles(pose(140, 175))
    const result = evaluateDeadlift(angles, 'lowering')

    expect(result.feedback[0]?.code).toBe('deadlift-knee-hinge')
    expect(result.feedback[0]?.message).toContain('Soften your knees')
    expect(result.feedback[0]?.message.toLowerCase()).not.toContain('back')
  })

  it('does not mistake a squat-like hinge for a speed correction', () => {
    const angles = getDeadliftAngles(pose(160, 140))
    const result = evaluateDeadlift(angles, 'lowering', 220)
    expect(result.feedback.map((item) => item.code)).toContain('deadlift-excessive-squat')
  })

  it('suggests a hip hinge when the lower position becomes squat-like', () => {
    const angles = getDeadliftAngles(pose(140, 135))
    const result = evaluateDeadlift(angles, 'lowering')

    expect(result.feedback[0]?.code).toBe('deadlift-excessive-squat')
    expect(result.feedback[0]?.message).toContain('hip hinge')
  })

  it('prioritizes excessive speed as a separate movement correction', () => {
    const angles = getDeadliftAngles(pose(160, 160))
    const result = evaluateDeadlift(angles, 'lowering', 220)
    expect(result.feedback[0]?.code).toBe('deadlift-movement-speed')
  })

  it('keeps the initial pose neutral until movement is observed', () => {
    const result = evaluateDeadlift(getDeadliftAngles(pose(175, 175)), 'unknown')
    expect(result.isAssessed).toBe(false)
    expect(result.feedback).toEqual([])
    expect(result.neutralMessage).toContain('Stand sideways')
  })

  it('does not assess poses with unreliable required landmarks', () => {
    const landmarks = pose(140, 175)
    landmarks[POSE_LANDMARKS.LEFT_ANKLE] = { x: 0.5, y: 0.9, visibility: 0.1 }
    landmarks[POSE_LANDMARKS.RIGHT_ANKLE] = { x: 0.5, y: 0.9, visibility: 0.1 }

    expect(getDeadliftAngles(landmarks)).toBeUndefined()
    expect(evaluateDeadlift(undefined, 'lowering').isReliable).toBe(false)
  })

  it('keeps a completed controlled repetition eligible for positive feedback', () => {
    const angles = getDeadliftAngles(pose(175, 175))
    const result = evaluateDeadlift(angles, 'standing', 0, true)
    expect(result.isCorrect).toBe(true)
    expect(result.feedback).toEqual([])
  })
})
