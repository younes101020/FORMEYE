import { describe, expect, it } from 'vitest'
import { POSE_LANDMARKS } from '../pose/landmarks'
import type { NormalizedLandmark } from './types'
import { evaluatePushUp } from './pushUp'

function sideViewPose() {
  const landmarks: NormalizedLandmark[] = Array.from({ length: 33 }, () => ({
    x: 0,
    y: 0,
    visibility: 0,
  }))

  const setSide = (
    shoulderIndex: number,
    elbowIndex: number,
    wristIndex: number,
    hipIndex: number,
    ankleIndex: number,
    bentArm = false,
    sagging = false,
  ) => {
    landmarks[shoulderIndex] = { x: 0.25, y: 0.48, visibility: 0.9 }
    landmarks[elbowIndex] = bentArm
      ? { x: 0.38, y: 0.53, visibility: 0.9 }
      : { x: 0.35, y: 0.49, visibility: 0.9 }
    landmarks[wristIndex] = bentArm
      ? { x: 0.58, y: 0.5, visibility: 0.9 }
      : { x: 0.45, y: 0.5, visibility: 0.9 }
    landmarks[hipIndex] = {
      x: 0.55,
      y: sagging ? 0.68 : 0.5,
      visibility: 0.9,
    }
    landmarks[ankleIndex] = { x: 0.85, y: 0.51, visibility: 0.9 }
  }

  setSide(
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.LEFT_ELBOW,
    POSE_LANDMARKS.LEFT_WRIST,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.LEFT_ANKLE,
  )
  setSide(
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.RIGHT_ELBOW,
    POSE_LANDMARKS.RIGHT_WRIST,
    POSE_LANDMARKS.RIGHT_HIP,
    POSE_LANDMARKS.RIGHT_ANKLE,
  )
  return landmarks
}

describe('evaluatePushUp', () => {
  it('accepts a reliable straight-arm side-view plank', () => {
    const result = evaluatePushUp(sideViewPose())
    expect(result.isReliable).toBe(true)
    expect(result.isCorrect).toBe(true)
  })

  it('asks for more arm extension near the top position', () => {
    const result = evaluatePushUp(sideViewPose().map((landmark, index) => {
      if (
        index === POSE_LANDMARKS.LEFT_ELBOW ||
        index === POSE_LANDMARKS.RIGHT_ELBOW
      ) return { x: 0.38, y: 0.53, visibility: 0.9 }
      if (
        index === POSE_LANDMARKS.LEFT_WRIST ||
        index === POSE_LANDMARKS.RIGHT_WRIST
      ) return { x: 0.58, y: 0.5, visibility: 0.9 }
      return landmark
    }))
    expect(result.feedback.map((item) => item.code)).toContain('push-up-extension')
  })

  it('prioritizes body-line correction over arm feedback', () => {
    const landmarks = sideViewPose()
    landmarks[POSE_LANDMARKS.LEFT_HIP] = { x: 0.55, y: 0.68, visibility: 0.9 }
    landmarks[POSE_LANDMARKS.RIGHT_HIP] = { x: 0.55, y: 0.68, visibility: 0.9 }
    const result = evaluatePushUp(landmarks)
    expect(result.feedback[0]?.code).toBe('push-up-body-line')
  })

  it('asks the user to set up in a plank rather than assessing a vertical stance', () => {
    const landmarks = sideViewPose()
    for (const index of [
      POSE_LANDMARKS.LEFT_SHOULDER,
      POSE_LANDMARKS.RIGHT_SHOULDER,
    ]) landmarks[index] = { x: 0.5, y: 0.2, visibility: 0.9 }
    for (const index of [
      POSE_LANDMARKS.LEFT_HIP,
      POSE_LANDMARKS.RIGHT_HIP,
    ]) landmarks[index] = { x: 0.5, y: 0.5, visibility: 0.9 }
    for (const index of [
      POSE_LANDMARKS.LEFT_ANKLE,
      POSE_LANDMARKS.RIGHT_ANKLE,
    ]) landmarks[index] = { x: 0.5, y: 0.85, visibility: 0.9 }

    expect(evaluatePushUp(landmarks).feedback[0]?.code).toBe('push-up-setup')
  })

  it('returns unreliable when the arm landmarks are not confident', () => {
    const landmarks = sideViewPose()
    landmarks[POSE_LANDMARKS.LEFT_WRIST] = { x: 0.45, y: 0.5, visibility: 0.1 }
    landmarks[POSE_LANDMARKS.RIGHT_WRIST] = { x: 0.45, y: 0.5, visibility: 0.1 }

    expect(evaluatePushUp(landmarks).isReliable).toBe(false)
  })
})
