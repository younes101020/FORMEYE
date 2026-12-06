import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { angleAt } from '../utils/angleCalculation'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import type { ExerciseEvaluation, NormalizedLandmark } from './types'

export type RomanianDeadliftAngles = {
  hip: number
  knee: number
}

export type RomanianDeadliftPhase =
  | 'unknown'
  | 'lowering'
  | 'bottom'
  | 'rising'
  | 'standing'

const LEFT_SIDE = [
  POSE_LANDMARKS.LEFT_SHOULDER,
  POSE_LANDMARKS.LEFT_HIP,
  POSE_LANDMARKS.LEFT_KNEE,
  POSE_LANDMARKS.LEFT_ANKLE,
] as const

const RIGHT_SIDE = [
  POSE_LANDMARKS.RIGHT_SHOULDER,
  POSE_LANDMARKS.RIGHT_HIP,
  POSE_LANDMARKS.RIGHT_KNEE,
  POSE_LANDMARKS.RIGHT_ANKLE,
] as const

const RAPID_HIP_ANGLE_VELOCITY = 180

function confidence(landmarks: NormalizedLandmark[], indices: readonly number[]) {
  return indices.reduce((total, index) => total + confidenceOf(landmarks[index]), 0)
}

function chooseSide(landmarks: NormalizedLandmark[]) {
  const leftReliable = hasReliableLandmarks(landmarks, LEFT_SIDE)
  const rightReliable = hasReliableLandmarks(landmarks, RIGHT_SIDE)
  if (!leftReliable && !rightReliable) return undefined
  if (leftReliable && !rightReliable) return LEFT_SIDE
  if (rightReliable && !leftReliable) return RIGHT_SIDE
  return confidence(landmarks, LEFT_SIDE) >= confidence(landmarks, RIGHT_SIDE)
    ? LEFT_SIDE
    : RIGHT_SIDE
}

export function getRomanianDeadliftAngles(
  landmarks: NormalizedLandmark[] | undefined,
): RomanianDeadliftAngles | undefined {
  if (!landmarks) return undefined
  const indices = chooseSide(landmarks)
  if (!indices) return undefined

  const [shoulderIndex, hipIndex, kneeIndex, ankleIndex] = indices
  const shoulder = landmarks[shoulderIndex]
  const hip = landmarks[hipIndex]
  const knee = landmarks[kneeIndex]
  const ankle = landmarks[ankleIndex]
  if (!shoulder || !hip || !knee || !ankle) return undefined

  return {
    hip: angleAt(shoulder, hip, knee),
    knee: angleAt(hip, knee, ankle),
  }
}

export function evaluateRomanianDeadlift(
  angles: RomanianDeadliftAngles | undefined,
  phase: RomanianDeadliftPhase,
  hipAngleVelocity = 0,
  completedRep = false,
): ExerciseEvaluation {
  if (!angles) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  if (phase === 'unknown') {
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Stand sideways with your full body in view.',
      feedback: [],
    }
  }

  if (phase === 'bottom') {
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Reverse the hinge smoothly.',
      feedback: [],
    }
  }

  if (angles.hip < 150 && angles.knee > 168) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'romanian-deadlift-knee-bend',
        message: 'Keep a soft bend in your knees.',
        severity: 'info',
        priority: 30,
      }],
    }
  }

  if (
    (phase === 'lowering' || phase === 'rising') &&
    angles.hip < 170 &&
    angles.knee < 145
  ) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'romanian-deadlift-squat-like',
        message: 'Use more of a hip hinge.',
        severity: 'info',
        priority: 35,
      }],
    }
  }

  if (hipAngleVelocity > RAPID_HIP_ANGLE_VELOCITY) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'romanian-deadlift-speed',
        message: 'Slow down and control the hinge.',
        severity: 'info',
        priority: 20,
      }],
    }
  }

  if (phase === 'standing' && completedRep) {
    return { isReliable: true, isCorrect: true, feedback: [] }
  }

  return {
    isReliable: true,
    isCorrect: false,
    isAssessed: false,
    neutralMessage: 'Keep your hips, knees, and ankles in view.',
    feedback: [],
  }
}
