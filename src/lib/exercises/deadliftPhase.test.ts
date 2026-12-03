import { describe, expect, it } from 'vitest'
import { DeadliftPhaseTracker } from './deadliftPhase'

describe('DeadliftPhaseTracker', () => {
  it('tracks a lowering hinge through the bottom and return to standing', () => {
    const tracker = new DeadliftPhaseTracker()
    const update = (hip: number, time: number) => tracker.update({ hip, knee: 150 }, time)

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

  it('estimates hip angular velocity from elapsed frame time', () => {
    const tracker = new DeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 0)
    expect(tracker.update({ hip: 150, knee: 150 }, 80).hipAngleVelocity).toBe(250)
  })

  it('does not count a partial lift as a completed rep', () => {
    const tracker = new DeadliftPhaseTracker()
    tracker.update({ hip: 120, knee: 150 }, 0)
    tracker.update({ hip: 130, knee: 150 }, 80)
    tracker.update({ hip: 140, knee: 150 }, 160)
    tracker.update({ hip: 150, knee: 150 }, 240)
    tracker.update({ hip: 160, knee: 150 }, 320)
    tracker.update({ hip: 160, knee: 150 }, 400)
    tracker.update({ hip: 160, knee: 150 }, 480)
    tracker.update({ hip: 160, knee: 150 }, 560)
    const standing = tracker.update({ hip: 160, knee: 150 }, 640)

    expect(standing.phase).toBe('standing')
    expect(standing.completedRep).toBe(false)
  })

  it('does not count a shallow or noisy hip change as a bottom position', () => {
    const tracker = new DeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 0)
    tracker.update({ hip: 166, knee: 150 }, 80)
    tracker.update({ hip: 163, knee: 150 }, 160)
    tracker.update({ hip: 163, knee: 150 }, 240)
    tracker.update({ hip: 163, knee: 150 }, 320)
    tracker.update({ hip: 163, knee: 150 }, 400)
    const bottomCheck = tracker.update({ hip: 163, knee: 150 }, 480)

    expect(bottomCheck.phase).not.toBe('bottom')
  })

  it('does not mark standing before the lifter returns near the starting angle', () => {
    const tracker = new DeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 0)
    tracker.update({ hip: 155, knee: 150 }, 80)
    tracker.update({ hip: 140, knee: 150 }, 160)
    tracker.update({ hip: 130, knee: 150 }, 240)
    tracker.update({ hip: 130, knee: 150 }, 320)
    tracker.update({ hip: 130, knee: 150 }, 400)
    tracker.update({ hip: 130, knee: 150 }, 480)
    tracker.update({ hip: 140, knee: 150 }, 560)
    tracker.update({ hip: 150, knee: 150 }, 640)
    tracker.update({ hip: 150, knee: 150 }, 720)
    tracker.update({ hip: 150, knee: 150 }, 800)
    const rising = tracker.update({ hip: 150, knee: 150 }, 880)

    expect(rising.phase).toBe('rising')
    expect(rising.completedRep).toBe(false)
  })

  it('resets to unknown when landmarks become unreliable', () => {
    const tracker = new DeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 0)
    expect(tracker.update({ hip: 150, knee: 150 }, 80).phase).toBe('lowering')
    expect(tracker.update(undefined, 160).phase).toBe('unknown')
    expect(tracker.update({ hip: 140, knee: 150 }, 240).phase).toBe('unknown')
  })

  it('resets phase when timestamps stop increasing', () => {
    const tracker = new DeadliftPhaseTracker()
    tracker.update({ hip: 170, knee: 150 }, 100)
    expect(tracker.update({ hip: 150, knee: 150 }, 180).phase).toBe('lowering')
    expect(tracker.update({ hip: 140, knee: 150 }, 180).phase).toBe('unknown')
  })
})
