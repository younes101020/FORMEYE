import { describe, expect, it } from 'vitest'
import { RomanianDeadliftPhaseTracker } from './romanianDeadliftPhase'

describe('RomanianDeadliftPhaseTracker', () => {
  it('tracks lowering, bottom, rising, and standing phases', () => {
    const tracker = new RomanianDeadliftPhaseTracker()
    const update = (hip: number, time: number) =>
      tracker.update({ hip, knee: 150 }, time)

    expect(update(170, 0).phase).toBe('unknown')
    expect(update(160, 80).phase).toBe('lowering')
    expect(update(150, 160).phase).toBe('lowering')
    expect(update(140, 240).phase).toBe('lowering')
    expect(update(130, 320).phase).toBe('lowering')
    expect(update(130, 400).phase).toBe('lowering')
    expect(update(130, 480).phase).toBe('lowering')
    expect(update(130, 560).phase).toBe('lowering')
    expect(update(130, 640).phase).toBe('bottom')

    expect(update(140, 720).phase).toBe('rising')
    expect(update(150, 800).phase).toBe('rising')
    expect(update(160, 880).phase).toBe('rising')
    expect(update(170, 960).phase).toBe('rising')
    expect(update(170, 1040).phase).toBe('rising')
    expect(update(170, 1120).phase).toBe('rising')
    expect(update(170, 1200).phase).toBe('rising')
    const standing = update(170, 1280)
    expect(standing.phase).toBe('standing')
    expect(standing.completedRep).toBe(true)
  })

  it('does not count shallow lowering as a completed repetition', () => {
    const tracker = new RomanianDeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 0)
    tracker.update({ hip: 166, knee: 150 }, 80)
    tracker.update({ hip: 163, knee: 150 }, 160)
    tracker.update({ hip: 163, knee: 150 }, 240)
    tracker.update({ hip: 163, knee: 150 }, 320)
    tracker.update({ hip: 163, knee: 150 }, 400)
    tracker.update({ hip: 163, knee: 150 }, 480)
    tracker.update({ hip: 170, knee: 150 }, 560)
    tracker.update({ hip: 170, knee: 150 }, 640)
    const standing = tracker.update({ hip: 170, knee: 150 }, 720)
    expect(standing.completedRep).toBe(false)
  })

  it('estimates hip angular velocity from elapsed frame time', () => {
    const tracker = new RomanianDeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 0)
    expect(tracker.update({ hip: 150, knee: 150 }, 80).hipAngleVelocity).toBe(250)
  })

  it('resets when landmarks become unreliable', () => {
    const tracker = new RomanianDeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 0)
    expect(tracker.update(undefined, 80).phase).toBe('unknown')
  })

  it('resets when timestamps stop increasing', () => {
    const tracker = new RomanianDeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 100)
    expect(tracker.update({ hip: 150, knee: 150 }, 180).phase).toBe('lowering')
    expect(tracker.update({ hip: 140, knee: 150 }, 180).phase).toBe('unknown')
  })
})
