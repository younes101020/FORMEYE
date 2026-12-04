import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { angleAt } from '../utils/angleCalculation'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import type { ExerciseEvaluation, NormalizedLandmark } from './types'

export type KettlebellSwingAngles = {
  hip: number
  knee: number
}

export type KettlebellSwingPhase =
  | 'unknown'
  | 'standing'
  | 'lowering'
  | 'bottom'
  | 'rising'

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

const RAPID_HIP_ANGLE_VELOCITY = 220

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

export function getKettlebellSwingAngles(
  landmarks: NormalizedLandmark[] | undefined,
): KettlebellSwingAngles | undefined {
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

export function evaluateKettlebellSwing(
  angles: KettlebellSwingAngles | undefined,
  phase: KettlebellSwingPhase,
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
      neutralMessage: 'Set up sideways with your full body in view.',
      feedback: [],
    }
  }

  if (phase === 'standing') {
    if (completedRep) {
      return { isReliable: true, isCorrect: true, feedback: [] }
    }
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Set up sideways with your full body in view.',
      feedback: [],
    }
  }

  if (phase === 'bottom') {
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Drive your hips forward smoothly.',
      feedback: [],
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
        code: 'kettlebell-swing-squat',
        message: 'Use more of a hip hinge, not a squat.',
        severity: 'warning',
        priority: 40,
      }],
    }
  }

  if (hipAngleVelocity > RAPID_HIP_ANGLE_VELOCITY) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'kettlebell-swing-speed',
        message: 'Slow down and control the hinge.',
        severity: 'warning',
        priority: 30,
      }],
    }
  }

  return {
    isReliable: true,
    isCorrect: false,
    isAssessed: false,
    neutralMessage: 'Keep your hips and legs clearly in view.',
    feedback: [],
  }
}
