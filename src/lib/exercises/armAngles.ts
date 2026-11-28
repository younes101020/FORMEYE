import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { angleAt } from '../utils/angleCalculation'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import type { NormalizedLandmark } from './types'

const LEFT_ARM = [
  POSE_LANDMARKS.LEFT_SHOULDER,
  POSE_LANDMARKS.LEFT_ELBOW,
  POSE_LANDMARKS.LEFT_WRIST,
] as const

const RIGHT_ARM = [
  POSE_LANDMARKS.RIGHT_SHOULDER,
  POSE_LANDMARKS.RIGHT_ELBOW,
  POSE_LANDMARKS.RIGHT_WRIST,
] as const

function confidence(landmarks: NormalizedLandmark[], indices: readonly number[]) {
  return indices.reduce((total, index) => total + confidenceOf(landmarks[index]), 0)
}

function chooseArm(landmarks: NormalizedLandmark[]) {
  const leftReliable = hasReliableLandmarks(landmarks, LEFT_ARM)
  const rightReliable = hasReliableLandmarks(landmarks, RIGHT_ARM)

  if (!leftReliable && !rightReliable) return undefined
  if (leftReliable && !rightReliable) return LEFT_ARM
  if (rightReliable && !leftReliable) return RIGHT_ARM

  return confidence(landmarks, LEFT_ARM) >= confidence(landmarks, RIGHT_ARM)
    ? LEFT_ARM
    : RIGHT_ARM
}

export function getVisibleElbowAngle(
  landmarks: NormalizedLandmark[] | undefined,
): number | undefined {
  if (!landmarks) return undefined

  const indices = chooseArm(landmarks)
  if (!indices) return undefined

  const [shoulderIndex, elbowIndex, wristIndex] = indices
  const shoulder = landmarks[shoulderIndex]
  const elbow = landmarks[elbowIndex]
  const wrist = landmarks[wristIndex]
  if (!shoulder || !elbow || !wrist) return undefined

  return angleAt(shoulder, elbow, wrist)
}
