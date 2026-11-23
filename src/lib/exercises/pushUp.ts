import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { angleAt } from '../utils/angleCalculation'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import type { ExerciseEvaluation, NormalizedLandmark } from './types'

const LEFT_LANDMARKS = [
  POSE_LANDMARKS.LEFT_SHOULDER,
  POSE_LANDMARKS.LEFT_ELBOW,
  POSE_LANDMARKS.LEFT_WRIST,
  POSE_LANDMARKS.LEFT_HIP,
  POSE_LANDMARKS.LEFT_ANKLE,
] as const

const RIGHT_LANDMARKS = [
  POSE_LANDMARKS.RIGHT_SHOULDER,
  POSE_LANDMARKS.RIGHT_ELBOW,
  POSE_LANDMARKS.RIGHT_WRIST,
  POSE_LANDMARKS.RIGHT_HIP,
  POSE_LANDMARKS.RIGHT_ANKLE,
] as const

function chooseSide(landmarks: NormalizedLandmark[]) {
  const confidence = (indices: readonly number[]) =>
    indices.reduce((total, index) => total + confidenceOf(landmarks[index]), 0)

  return confidence(LEFT_LANDMARKS) >= confidence(RIGHT_LANDMARKS)
    ? LEFT_LANDMARKS
    : RIGHT_LANDMARKS
}

function unreliable(): ExerciseEvaluation {
  return { isReliable: false, isCorrect: false, feedback: [] }
}

export function evaluatePushUp(
  landmarks: NormalizedLandmark[] | undefined,
): ExerciseEvaluation {
  if (!landmarks) return unreliable()

  const indices = chooseSide(landmarks)
  if (!hasReliableLandmarks(landmarks, indices)) return unreliable()

  const [shoulderIndex, elbowIndex, wristIndex, hipIndex, ankleIndex] = indices
  const shoulder = landmarks[shoulderIndex]
  const elbow = landmarks[elbowIndex]
  const wrist = landmarks[wristIndex]
  const hip = landmarks[hipIndex]
  const ankle = landmarks[ankleIndex]
  if (!shoulder || !elbow || !wrist || !hip || !ankle) return unreliable()

  const bodyWidth = Math.abs(ankle.x - shoulder.x)
  const bodyHeight = Math.abs(ankle.y - shoulder.y)
  if (bodyWidth <= bodyHeight) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'push-up-setup',
        message: 'Set up in a straight high-plank position.',
        severity: 'info',
        priority: 40,
      }],
    }
  }

  const bodyLineAngle = angleAt(shoulder, hip, ankle)
  if (bodyLineAngle < 155) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'push-up-body-line',
        message: 'Keep your body in a straighter line.',
        severity: 'warning',
        priority: 40,
      }],
    }
  }

  const elbowAngle = angleAt(shoulder, elbow, wrist)
  if (elbowAngle >= 140 && elbowAngle < 165) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'push-up-extension',
        message: 'Extend your arms a little more.',
        severity: 'info',
        priority: 30,
      }],
    }
  }

  return { isReliable: true, isCorrect: true, feedback: [] }
}
