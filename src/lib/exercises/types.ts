export type NormalizedLandmark = {
  x: number
  y: number
  z?: number
  visibility?: number
  presence?: number
}

export type PostureFeedback = {
  message: string
  severity: 'info' | 'warning' | 'error'
  priority: number
  code: string
}

export type ExerciseEvaluation = {
  isReliable: boolean
  isCorrect: boolean
  feedback: PostureFeedback[]
  isAssessed?: boolean
  neutralMessage?: string
}
