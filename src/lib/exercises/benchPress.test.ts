import { describe, expect, it } from 'vitest'
import { POSE_LANDMARKS } from '../pose/landmarks'
import type { NormalizedLandmark } from './types'
import { evaluateBenchPress, getBenchPressElbowAngle } from './benchPress'

function armPose(wristX: number, wristY: number) {
  const landmarks: NormalizedLandmark[] = Array.from({ length: 33 }, () => ({
    x: 0,
    y: 0,
    visibility: 0,
  }))
  landmarks[POSE_LANDMARKS.LEFT_SHOULDER] = { x: 0.25, y: 0.5, visibility: 0.9 }
  landmarks[POSE_LANDMARKS.LEFT_ELBOW] = { x: 0.5, y: 0.5, visibility: 0.9 }
  landmarks[POSE_LANDMARKS.LEFT_WRIST] = { x: wristX, y: wristY, visibility: 0.9 }
  return landmarks
}

describe('evaluateBenchPress', () => {
  it('assesses extended arms at a press endpoint positively', () => {
    const result = evaluateBenchPress(armPose(0.75, 0.5), true)
    expect(result.isReliable).toBe(true)
    expect(result.isCorrect).toBe(true)
    expect(result.feedback).toEqual([])
  })

  it('suggests comfortable extension when arms remain bent at the endpoint', () => {
    const result = evaluateBenchPress(armPose(0.65, 0.7), true)
    expect(result.feedback[0]?.code).toBe('bench-press-extension')
    expect(result.feedback[0]?.message).toContain('comfortably')
  })

  it('does not classify expected elbow flexion outside the press endpoint', () => {
    const result = evaluateBenchPress(armPose(0.65, 0.7), false)
    expect(result.isReliable).toBe(true)
    expect(result.isAssessed).toBe(false)
    expect(result.feedback).toEqual([])
  })

  it('does not assess when arm landmarks are unreliable', () => {
    const landmarks = armPose(0.75, 0.5)
    landmarks[POSE_LANDMARKS.LEFT_WRIST] = { x: 0.75, y: 0.5, visibility: 0.1 }
    expect(getBenchPressElbowAngle(landmarks)).toBeUndefined()
    expect(evaluateBenchPress(landmarks, true).isReliable).toBe(false)
  })

  it('uses the visible right arm when the left arm is occluded', () => {
    const landmarks = armPose(0.75, 0.5)
    landmarks[POSE_LANDMARKS.LEFT_WRIST] = { x: 0.75, y: 0.5, visibility: 0.1 }
    landmarks[POSE_LANDMARKS.RIGHT_SHOULDER] = { x: 0.25, y: 0.5, visibility: 0.9 }
    landmarks[POSE_LANDMARKS.RIGHT_ELBOW] = { x: 0.5, y: 0.5, visibility: 0.9 }
    landmarks[POSE_LANDMARKS.RIGHT_WRIST] = { x: 0.75, y: 0.5, visibility: 0.9 }

    expect(evaluateBenchPress(landmarks, true).isCorrect).toBe(true)
  })
})
