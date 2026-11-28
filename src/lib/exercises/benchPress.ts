import type { ExerciseEvaluation, NormalizedLandmark } from './types'
import { getVisibleElbowAngle } from './armAngles'

export function getBenchPressElbowAngle(
  landmarks: NormalizedLandmark[] | undefined,
): number | undefined {
  return getVisibleElbowAngle(landmarks)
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
