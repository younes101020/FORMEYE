import type { ExerciseEvaluation } from '../exercises/types'

export type FeedbackState = {
  kind: 'neutral' | 'correction' | 'positive'
  message: string
  code: string | null
}

const NEUTRAL: FeedbackState = {
  kind: 'neutral',
  message: 'Position yourself clearly in view.',
  code: null,
}

const POSITIVE: FeedbackState = {
  kind: 'positive',
  message: 'Good form, keep going!',
  code: 'good-form',
}

export class FeedbackEngine {
  private candidate: FeedbackState = NEUTRAL
  private candidateCount = 0
  private active: FeedbackState = NEUTRAL
  private lastChangeAt = 0

  update(evaluation: ExerciseEvaluation, now = Date.now(), cooldownMs = 1800): FeedbackState {
    let next: FeedbackState = NEUTRAL

    if (evaluation.isReliable) {
      if (evaluation.isAssessed === false) {
        next = {
          kind: 'neutral',
          message: evaluation.neutralMessage ?? NEUTRAL.message,
          code: null,
        }
      } else {
        const primary = evaluation.feedback
          .slice()
          .sort((a, b) => b.priority - a.priority)[0]
        next = primary
          ? { kind: 'correction', message: primary.message, code: primary.code }
          : POSITIVE
      }
    }

    if (
      next.kind === this.candidate.kind &&
      next.code === this.candidate.code &&
      next.message === this.candidate.message
    ) {
      this.candidateCount += 1
    } else {
      this.candidate = next
      this.candidateCount = 1
    }

    const requiredFrames = next.kind === 'positive' ? 5 : 3
    if (this.candidateCount < requiredFrames) return this.active
    if (
      next.kind === this.active.kind &&
      next.code === this.active.code &&
      next.message === this.active.message
    ) return this.active
    if (
      next.kind !== 'neutral' &&
      this.active.kind !== 'neutral' &&
      now - this.lastChangeAt < cooldownMs
    ) return this.active

    this.active = next
    this.lastChangeAt = now
    return this.active
  }

  reset(): void {
    this.candidate = NEUTRAL
    this.candidateCount = 0
    this.active = NEUTRAL
    this.lastChangeAt = 0
  }
}
