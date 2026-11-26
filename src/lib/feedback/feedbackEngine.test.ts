import { describe, expect, it } from 'vitest'
import { FeedbackEngine } from './feedbackEngine'
import type { ExerciseEvaluation } from '../exercises/types'

const correction: ExerciseEvaluation = {
  isReliable: true,
  isCorrect: false,
  feedback: [{
    code: 'insufficient-depth',
    message: 'Go a little lower.',
    severity: 'warning',
    priority: 30,
  }],
}

describe('FeedbackEngine', () => {
  it('requires repeated frames before changing feedback', () => {
    const engine = new FeedbackEngine()
    expect(engine.update(correction, 1000).kind).toBe('neutral')
    expect(engine.update(correction, 1100).kind).toBe('neutral')
    expect(engine.update(correction, 1200).kind).toBe('correction')
  })

  it('returns positive feedback after stable posture', () => {
    const engine = new FeedbackEngine()
    for (let index = 0; index < 5; index += 1) {
      engine.update({ isReliable: true, isCorrect: true, feedback: [] }, 1000 + index * 100)
    }
    expect(engine.update({ isReliable: true, isCorrect: true, feedback: [] }, 2000).message)
      .toBe('Good form, keep going!')
  })

  it('shows neutral feedback for unreliable poses', () => {
    const engine = new FeedbackEngine()
    for (let index = 0; index < 5; index += 1) {
      engine.update({ isReliable: false, isCorrect: false, feedback: [] }, 1000 + index * 100)
    }
    expect(engine.update({ isReliable: false, isCorrect: false, feedback: [] }, 2000).kind)
      .toBe('neutral')
  })

  it('does not show positive feedback before an exercise position is assessed', () => {
    const engine = new FeedbackEngine()
    const unassessed: ExerciseEvaluation = {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Move through a press to check arm extension.',
      feedback: [],
    }

    engine.update(unassessed, 1000)
    engine.update(unassessed, 1100)
    const result = engine.update(unassessed, 1200)

    expect(result.kind).toBe('neutral')
    expect(result.message).toBe('Move through a press to check arm extension.')
  })

  it('clears an endpoint correction when the pose becomes unassessed', () => {
    const engine = new FeedbackEngine()
    engine.update(correction, 1000)
    engine.update(correction, 1100)
    expect(engine.update(correction, 1200).kind).toBe('correction')

    const unassessed: ExerciseEvaluation = {
      isReliable: true,
      isCorrect: false,
      isAssessed: false,
      neutralMessage: 'Move through a press to check arm extension.',
      feedback: [],
    }
    engine.update(unassessed, 1300)
    engine.update(unassessed, 1400)
    const result = engine.update(unassessed, 1500)

    expect(result.kind).toBe('neutral')
    expect(result.message).toBe('Move through a press to check arm extension.')
  })
})
