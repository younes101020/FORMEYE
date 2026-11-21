import type { ExerciseEvaluation, NormalizedLandmark } from './types'
import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import { angleAt } from '../utils/angleCalculation'

export type SquatSide = 'left' | 'right'

export function chooseSquatSide(landmarks: NormalizedLandmark[]): SquatSide {
  const leftIndices = [POSE_LANDMARKS.LEFT_SHOULDER, POSE_LANDMARKS.LEFT_HIP, POSE_LANDMARKS.LEFT_KNEE, POSE_LANDMARKS.LEFT_ANKLE]
  const rightIndices = [POSE_LANDMARKS.RIGHT_SHOULDER, POSE_LANDMARKS.RIGHT_HIP, POSE_LANDMARKS.RIGHT_KNEE, POSE_LANDMARKS.RIGHT_ANKLE]
  const leftConfidence = leftIndices.reduce((total, index) => total + confidenceOf(landmarks[index]), 0)
  const rightConfidence = rightIndices.reduce((total, index) => total + confidenceOf(landmarks[index]), 0)
  return leftConfidence >= rightConfidence ? 'left' : 'right'
}

export function evaluateSquat(landmarks: NormalizedLandmark[] | undefined): ExerciseEvaluation {
  if (!landmarks) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  const side = chooseSquatSide(landmarks)
  const indices = side === 'left'
    ? [POSE_LANDMARKS.LEFT_SHOULDER, POSE_LANDMARKS.LEFT_HIP, POSE_LANDMARKS.LEFT_KNEE, POSE_LANDMARKS.LEFT_ANKLE]
    : [POSE_LANDMARKS.RIGHT_SHOULDER, POSE_LANDMARKS.RIGHT_HIP, POSE_LANDMARKS.RIGHT_KNEE, POSE_LANDMARKS.RIGHT_ANKLE]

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
  const torsoAngle = angleAt(shoulder, hip, { x: hip.x, y: hip.y + 0.5 })
  if (torsoAngle < 35) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'chest-too-low',
        message: 'Lift your chest a little.',
        severity: 'warning',
        priority: 10,
      }],
    }
  }

  if (kneeAngle < 85) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'stand-taller',
        message: 'Stand a little taller.',
        severity: 'info',
        priority: 20,
      }],
    }
  }

  if (kneeAngle > 170) {
    return {
      isReliable: true,
      isCorrect: true,
      feedback: [],
    }
  }

  if (kneeAngle > 115) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'insufficient-depth',
        message: 'Go a little lower.',
        severity: 'warning',
        priority: 30,
      }],
    }
  }

  return { isReliable: true, isCorrect: true, feedback: [] }
}
