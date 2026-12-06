import { describe, expect, it } from 'vitest'
import { POSE_LANDMARKS } from '../pose/landmarks'
import type { NormalizedLandmark } from './types'
import {
  evaluateRomanianDeadlift,
  getRomanianDeadliftAngles,
} from './romanianDeadlift'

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

describe('evaluateRomanianDeadlift', () => {
  it('calculates reliable side-view hip and knee angles', () => {
    const angles = getRomanianDeadliftAngles(pose(140, 175))
    expect(angles?.hip).toBeCloseTo(140)
    expect(angles?.knee).toBeCloseTo(175)
  })

  it('suggests a soft knee bend during a deep hinge', () => {
    const angles = getRomanianDeadliftAngles(pose(140, 175))
    const result = evaluateRomanianDeadlift(angles, 'lowering')
    expect(result.feedback[0]?.code).toBe('romanian-deadlift-knee-bend')
  })

  it('suggests a hip hinge instead of a squat-like position', () => {
    const angles = getRomanianDeadliftAngles(pose(140, 135))
    const result = evaluateRomanianDeadlift(angles, 'lowering')
    expect(result.feedback[0]?.code).toBe('romanian-deadlift-squat-like')
  })

  it('suggests control during abrupt hip movement', () => {
    const angles = getRomanianDeadliftAngles(pose(160, 160))
    const result = evaluateRomanianDeadlift(angles, 'lowering', 220)
    expect(result.feedback[0]?.code).toBe('romanian-deadlift-speed')
  })

  it('keeps setup and bottom states neutral', () => {
    const angles = getRomanianDeadliftAngles(pose(140, 155))
    expect(evaluateRomanianDeadlift(angles, 'unknown').isAssessed).toBe(false)
    expect(evaluateRomanianDeadlift(angles, 'bottom').isAssessed).toBe(false)
  })

  it('returns positive feedback after a completed controlled repetition', () => {
    const angles = getRomanianDeadliftAngles(pose(175, 175))
    const result = evaluateRomanianDeadlift(angles, 'standing', 0, true)
    expect(result.isCorrect).toBe(true)
  })

  it('does not assess poses with unreliable required landmarks', () => {
    const landmarks = pose(140, 175)
    landmarks[POSE_LANDMARKS.LEFT_ANKLE] = { x: 0.5, y: 0.9, visibility: 0.1 }
    landmarks[POSE_LANDMARKS.RIGHT_ANKLE] = { x: 0.5, y: 0.9, visibility: 0.1 }
    expect(getRomanianDeadliftAngles(landmarks)).toBeUndefined()
  })
})
