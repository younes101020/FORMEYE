import type { ExerciseEvaluation, NormalizedLandmark } from './types'
import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import { angleAt } from '../utils/angleCalculation'

export type GobletSquatSide = 'left' | 'right'

export function chooseGobletSquatSide(
  landmarks: NormalizedLandmark[],
): GobletSquatSide {
  const leftIndices = [
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.LEFT_KNEE,
    POSE_LANDMARKS.LEFT_ANKLE,
  ]
  const rightIndices = [
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.RIGHT_HIP,
    POSE_LANDMARKS.RIGHT_KNEE,
    POSE_LANDMARKS.RIGHT_ANKLE,
  ]
  const leftConfidence = leftIndices.reduce(
    (total, index) => total + confidenceOf(landmarks[index]),
    0,
  )
  const rightConfidence = rightIndices.reduce(
    (total, index) => total + confidenceOf(landmarks[index]),
    0,
  )
  return leftConfidence >= rightConfidence ? 'left' : 'right'
}

export function evaluateGobletSquat(
  landmarks: NormalizedLandmark[] | undefined,
): ExerciseEvaluation {
  if (!landmarks) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  const side = chooseGobletSquatSide(landmarks)
  const indices = side === 'left'
    ? [
        POSE_LANDMARKS.LEFT_SHOULDER,
        POSE_LANDMARKS.LEFT_HIP,
        POSE_LANDMARKS.LEFT_KNEE,
        POSE_LANDMARKS.LEFT_ANKLE,
      ]
    : [
        POSE_LANDMARKS.RIGHT_SHOULDER,
        POSE_LANDMARKS.RIGHT_HIP,
        POSE_LANDMARKS.RIGHT_KNEE,
        POSE_LANDMARKS.RIGHT_ANKLE,
      ]

  if (!hasReliableLandmarks(landmarks, indices)) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  const [shoulderIndex, hipIndex, kneeIndex, ankleIndex] = indices
  const shoulder = landmarks[shoulderIndex]
  const hip = landmarks[hipIndex]
  const knee = landmarks[kneeIndex]
  const ankle = landmarks[ankleIndex]
  if (!shoulder || !hip || !knee || !ankle) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  const kneeAngle = angleAt(hip, knee, ankle)
  const torsoHeight = Math.abs(shoulder.y - hip.y)
  const torsoLean = Math.abs(shoulder.x - hip.x) /
    (torsoHeight + 0.05)

  if (torsoLean > 0.75) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'goblet-squat-torso',
        message: 'Keep your chest lifted as you squat.',
        severity: 'warning',
        priority: 40,
      }],
    }
  }

  if (kneeAngle < 85) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'goblet-squat-stand-taller',
        message: 'Stand a little taller.',
        severity: 'info',
        priority: 20,
      }],
    }
  }

  if (kneeAngle > 115) {
    if (kneeAngle > 170) {
      return { isReliable: true, isCorrect: true, feedback: [] }
    }
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'goblet-squat-depth',
        message: 'Go a little lower if comfortable.',
        severity: 'warning',
        priority: 30,
      }],
    }
  }

  return { isReliable: true, isCorrect: true, feedback: [] }
}
