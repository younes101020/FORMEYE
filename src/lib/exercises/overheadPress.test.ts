import { describe, expect, it } from 'vitest'
import { POSE_LANDMARKS } from '../pose/landmarks'
import type { NormalizedLandmark } from './types'
import { evaluateOverheadPress } from './overheadPress'

function armPose(wristX: number, wristY: number) {
  const landmarks: NormalizedLandmark[] = Array.from({ length: 33 }, () => ({
    x: 0,
    y: 0,
    visibility: 0,
  }))
  landmarks[POSE_LANDMARKS.LEFT_SHOULDER] = { x: 0.2, y: 0.5, visibility: 0.9 }
  landmarks[POSE_LANDMARKS.LEFT_ELBOW] = { x: 0.5, y: 0.5, visibility: 0.9 }
  landmarks[POSE_LANDMARKS.LEFT_WRIST] = {
    x: wristX,
    y: wristY,
    visibility: 0.9,
  }
  return landmarks
}

describe('evaluateOverheadPress', () => {
  it('accepts reliable arm extension at the press endpoint', () => {
    const result = evaluateOverheadPress(armPose(0.8, 0.5), 'top')
    expect(result.isReliable).toBe(true)
    expect(result.isCorrect).toBe(true)
    expect(result.feedback).toEqual([])
  })

  it('suggests comfortable extension for a bent arm at the endpoint', () => {
    const result = evaluateOverheadPress(armPose(0.65, 0.7), 'top')
    expect(result.feedback[0]?.code).toBe('overhead-press-extension')
    expect(result.feedback[0]?.message).toContain('comfortably')
  })

  it('does not correct expected arm bend before the press endpoint', () => {
    const result = evaluateOverheadPress(armPose(0.65, 0.7), 'lowering')
    expect(result.isReliable).toBe(true)
    expect(result.isAssessed).toBe(false)
    expect(result.feedback).toEqual([])
    expect(result.neutralMessage).toContain('Press upward')
  })

  it('returns unreliable when shoulder, elbow, or wrist confidence is insufficient', () => {
    const landmarks = armPose(0.8, 0.5)
    landmarks[POSE_LANDMARKS.LEFT_WRIST] = {
      x: 0.8,
      y: 0.5,
      visibility: 0.1,
    }

    const result = evaluateOverheadPress(landmarks, 'top')
    expect(result.isReliable).toBe(false)
    expect(result.feedback).toEqual([])
  })
})
