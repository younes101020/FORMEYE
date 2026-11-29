import { describe, expect, it } from 'vitest'
import { LungePhaseTracker } from './lungePhase'

const angles = (frontKnee: number) => ({
  frontHip: 150,
  frontKnee,
  frontAnkle: 90,
})

describe('LungePhaseTracker', () => {
  it('tracks standing, lowering, bottom, rising, and standing', () => {
    const tracker = new LungePhaseTracker()
    expect(tracker.update(angles(170)).phase).toBe('standing')
    expect(tracker.update(angles(160)).phase).toBe('lowering')
    expect(tracker.update(angles(130)).phase).toBe('lowering')
    expect(tracker.update(angles(100)).phase).toBe('lowering')
    expect(tracker.update(angles(100)).phase).toBe('lowering')
    expect(tracker.update(angles(100)).phase).toBe('lowering')
    expect(tracker.update(angles(100)).phase).toBe('bottom')

    expect(tracker.update(angles(110)).phase).toBe('rising')
    expect(tracker.update(angles(140)).phase).toBe('rising')
    expect(tracker.update(angles(170)).phase).toBe('rising')
    expect(tracker.update(angles(170)).phase).toBe('rising')
    expect(tracker.update(angles(170)).phase).toBe('rising')
    const standing = tracker.update(angles(170))
    expect(standing.phase).toBe('standing')
    expect(standing.completedRep).toBe(true)
  })

  it('resets to unknown when landmarks disappear', () => {
    const tracker = new LungePhaseTracker()
    tracker.update(angles(170))
    tracker.update(angles(100))
    expect(tracker.update(undefined).phase).toBe('unknown')
    expect(tracker.update(angles(170)).phase).toBe('standing')
  })

  it('does not count a partial return as a completed rep', () => {
    const tracker = new LungePhaseTracker()
    tracker.update(angles(170))
    tracker.update(angles(140))
    tracker.update(angles(110))
    const result = tracker.update(angles(120))
    expect(result.completedRep).toBe(false)
  })
})
