import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { angleAt } from '../utils/angleCalculation'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import type { ExerciseEvaluation, NormalizedLandmark } from './types'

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

export type BenchPressPhase = 'unknown' | 'pressing' | 'lowering' | 'top'

function confidence(landmarks: NormalizedLandmark[], indices: readonly number[]) {
  return indices.reduce((total, index) => total + confidenceOf(landmarks[index]), 0)
}

function chooseArm(landmarks: NormalizedLandmark[]) {
  const leftReliable = hasReliableLandmarks(landmarks, LEFT_ARM)
  const rightReliable = hasReliableLandmarks(landmarks, RIGHT_ARM)

  if (!leftReliable && !rightReliable) return undefined
  if (leftReliable && !rightReliable) return LEFT_ARM
  if (rightReliable && !leftReliable) return RIGHT_ARM

  const leftConfidence = confidence(landmarks, LEFT_ARM)
  const rightConfidence = confidence(landmarks, RIGHT_ARM)
  return leftConfidence >= rightConfidence ? LEFT_ARM : RIGHT_ARM
}

export function getBenchPressElbowAngle(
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

export function evaluateBenchPress(
  landmarks: NormalizedLandmark[] | undefined,
  atPressEndpoint: boolean,
): ExerciseEvaluation {
  const elbowAngle = getBenchPressElbowAngle(landmarks)
  if (elbowAngle === undefined) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  if (!atPressEndpoint) {
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Move through a press to check arm extension.',
      feedback: [],
    }
  }

  if (elbowAngle < 155) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'bench-press-extension',
        message: 'Finish extending your arms comfortably.',
        severity: 'info',
        priority: 30,
      }],
    }
  }

  return { isReliable: true, isCorrect: true, feedback: [] }
}
