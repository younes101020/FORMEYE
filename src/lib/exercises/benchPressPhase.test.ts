import { describe, expect, it } from 'vitest'
import { BenchPressPhaseTracker } from './benchPressPhase'

describe('BenchPressPhaseTracker', () => {
  it('recognizes a stable endpoint after a pressing movement', () => {
    const tracker = new BenchPressPhaseTracker()
    expect(tracker.update(90)).toBe('unknown')
    expect(tracker.update(110)).toBe('pressing')
    expect(tracker.update(130)).toBe('pressing')
    expect(tracker.update(150)).toBe('pressing')
    expect(tracker.update(150)).toBe('pressing')
    expect(tracker.update(150)).toBe('pressing')
    expect(tracker.update(150)).toBe('pressing')
    expect(tracker.update(150)).toBe('top')
  })

  it('treats a decreasing elbow angle as lowering rather than a failed extension', () => {
    const tracker = new BenchPressPhaseTracker()
    tracker.update(90)
    tracker.update(120)
    tracker.update(150)
    tracker.update(150)
    tracker.update(150)
    tracker.update(150)
    tracker.update(150)

    expect(tracker.update(145)).toBe('lowering')
    expect(tracker.update(135)).toBe('lowering')
  })

  it('resets phase when landmark measurements become unavailable', () => {
    const tracker = new BenchPressPhaseTracker()
    tracker.update(90)
    tracker.update(120)
    expect(tracker.update(undefined)).toBe('unknown')
    expect(tracker.update(140)).toBe('unknown')
  })
})
