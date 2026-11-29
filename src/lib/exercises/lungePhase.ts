import type { LungeAngles, LungePhase } from './lunge'

const KNEE_CHANGE_DEGREES = 4
const STABLE_FRAMES = 3

export type LungePhaseUpdate = {
  phase: LungePhase
  completedRep: boolean
}

export class LungePhaseTracker {
  private previous: LungeAngles | undefined
  private direction: 'lowering' | 'rising' | undefined
  private stableFrames = 0
  private phase: LungePhase = 'unknown'
  private completedRep = false
  private hasLowered = false

  update(angles: LungeAngles | undefined): LungePhaseUpdate {
    if (!angles || !Number.isFinite(angles.frontKnee) || !Number.isFinite(angles.frontHip)) {
      this.reset()
      return this.result()
    }

    if (
      angles.frontKnee < 0 ||
      angles.frontKnee > 180 ||
      angles.frontHip < 0 ||
      angles.frontHip > 180
    ) {
      this.reset()
      return this.result()
    }

    if (!this.previous) {
      this.previous = angles
      this.phase = 'standing'
      return this.result()
    }

    const kneeDifference = angles.frontKnee - this.previous.frontKnee
    this.previous = angles

    if (kneeDifference <= -KNEE_CHANGE_DEGREES) {
      this.direction = 'lowering'
      this.stableFrames = 0
      this.phase = 'lowering'
      this.hasLowered = true
      this.completedRep = false
      return this.result()
    }

    if (kneeDifference >= KNEE_CHANGE_DEGREES) {
      this.direction = 'rising'
      this.stableFrames = 0
      this.phase = 'rising'
      return this.result()
    }

    this.stableFrames += 1
    if (this.direction === 'lowering' && this.stableFrames >= STABLE_FRAMES) {
      this.phase = 'bottom'
    } else if (this.direction === 'rising' && this.stableFrames >= STABLE_FRAMES) {
      this.phase = 'standing'
      this.completedRep = this.hasLowered
    }

    return this.result()
  }

  reset(): void {
    this.previous = undefined
    this.direction = undefined
    this.stableFrames = 0
    this.phase = 'unknown'
    this.completedRep = false
    this.hasLowered = false
  }

  private result(): LungePhaseUpdate {
    return { phase: this.phase, completedRep: this.completedRep }
  }
}
