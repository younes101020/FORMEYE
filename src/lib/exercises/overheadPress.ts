import { getVisibleElbowAngle } from './armAngles'
import type { PressPhase } from './pressPhase'
import type { ExerciseEvaluation, NormalizedLandmark } from './types'

export function evaluateOverheadPress(
  landmarks: NormalizedLandmark[] | undefined,
  phase: PressPhase,
): ExerciseEvaluation {
  const elbowAngle = getVisibleElbowAngle(landmarks)
  if (elbowAngle === undefined) {
    return { isReliable: false, isCorrect: false, feedback: [] }
  }

  if (phase !== 'top') {
    return {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Press upward to check arm extension.',
      feedback: [],
    }
  }

  if (elbowAngle < 155) {
    return {
      isReliable: true,
      isCorrect: false,
      feedback: [{
        code: 'overhead-press-extension',
        message: 'Finish extending your arms comfortably.',
        severity: 'info',
        priority: 30,
      }],
    }
  }

  return { isReliable: true, isCorrect: true, feedback: [] }
}
