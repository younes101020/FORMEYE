import { POSE_LANDMARKS, confidenceOf } from '../pose/landmarks'
import { angleAt } from '../utils/angleCalculation'
import { hasReliableLandmarks } from '../utils/landmarkValidation'
import type { ExerciseEvaluation, NormalizedLandmark } from './types'

export type LungeAngles = {
  frontHip: number
  frontKnee: number
  frontAnkle: number
}

export type LungePhase =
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

function confidence(landmarks: NormalizedLandmark[], indices: readonly number[]) {
  return indices.reduce((total, index) => total + confidenceOf(landmarks[index]), 0)
}

function chooseFrontSide(landmarks: NormalizedLandmark[]) {
  const leftReliable = hasReliableLandmarks(landmarks, LEFT_SIDE)
  const rightReliable = hasReliableLandmarks(landmarks, RIGHT_SIDE)

  if (!leftReliable && !rightReliable) return undefined
  if (leftReliable && !rightReliable) return LEFT_SIDE
  if (rightReliable && !leftReliable) return RIGHT_SIDE

  return confidence(landmarks, LEFT_SIDE) >= confidence(landmarks, RIGHT_SIDE)
    ? LEFT_SIDE
    : RIGHT_SIDE
}

export function getLungeAngles(
  landmarks: NormalizedLandmark[] | undefined,
): LungeAngles | undefined {
  if (!landmarks) return undefined

  const indices = chooseFrontSide(landmarks)
  if (!indices) return undefined

  const [shoulderIndex, hipIndex, kneeIndex, ankleIndex] = indices
  const shoulder = landmarks[shoulderIndex]
  const hip = landmarks[hipIndex]
  const knee = landmarks[kneeIndex]
  const ankle = landmarks[ankleIndex]
  if (!shoulder || !hip || !knee || !ankle) return undefined

  return {
    frontHip: angleAt(shoulder, hip, knee),
    frontKnee: angleAt(hip, knee, ankle),
    frontAnkle: angleAt(knee, ankle, { x: ankle.x, y: ankle.y + 0.5 }),
  }
}

export function evaluateLunge(
  angles: LungeAngles | undefined,
  phase: LungePhase,
): ExerciseEvaluation {
  if (!angles) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  if (phase === 'unknown' || phase === 'standing') {
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Settle into a side-view lunge.',
      feedback: [],
    }
  }

  if (phase === 'lowering' || phase === 'rising') {
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Move through the lunge with control.',
      feedback: [],
    }
  }

  if (phase === 'bottom' && angles.frontKnee > 115) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'lunge-depth',
        message: 'Go a little lower if your range allows.',
        severity: 'info',
        priority: 30,
      }],
    }
  }

  if (phase === 'bottom') {
    return { isReliable: true, isCorrect: true, feedback: [] }
  }

  return {
    isReliable: true,
    isCorrect: false,
    isAssessed: false,
    neutralMessage: 'Keep your side view and lower leg in sight.',
    feedback: [],
  }
}
