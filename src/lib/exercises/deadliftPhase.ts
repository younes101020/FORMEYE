import type { DeadliftAngles, DeadliftPhase } from './deadlift'

const MIN_HIP_ANGLE_CHANGE = 4
const ENDPOINT_STABLE_FRAMES = 4

export type DeadliftPhaseUpdate = {
  phase: DeadliftPhase
  hipAngleVelocity: number
  completedRep: boolean
}

export class DeadliftPhaseTracker {
  private previous: DeadliftAngles | undefined
  private previousTimestamp: number | undefined
  private direction: 'lowering' | 'rising' | undefined
  private stableFrames = 0
  private phase: DeadliftPhase = 'unknown'
  private hasLowered = false
  private completedRep = false

  update(angles: DeadliftAngles | undefined, timestamp: number): DeadliftPhaseUpdate {
    if (
      !angles ||
      !Number.isFinite(angles.hip) ||
      !Number.isFinite(angles.knee) ||
      !Number.isFinite(timestamp) ||
      angles.hip < 0 ||
      angles.hip > 180 ||
      angles.knee < 0 ||
      angles.knee > 180
    ) {
      this.reset()
      return this.result(0)
    }

    if (!this.previous || this.previousTimestamp === undefined) {
      this.previous = angles
      this.previousTimestamp = timestamp
      return this.result(0)
    }

    if (timestamp <= this.previousTimestamp) {
      this.reset()
      this.previous = angles
      this.previousTimestamp = timestamp
      return this.result(0)
    }

    const elapsed = timestamp - this.previousTimestamp
    const hipDifference = angles.hip - this.previous.hip
    const hipAngleVelocity = Math.abs(hipDifference) / elapsed * 1000
    this.previous = angles
    this.previousTimestamp = timestamp

    if (hipDifference <= -MIN_HIP_ANGLE_CHANGE) {
      this.direction = 'lowering'
      this.stableFrames = 0
      this.phase = 'lowering'
      this.hasLowered = true
      this.completedRep = false
      return this.result(hipAngleVelocity)
    }

    if (hipDifference >= MIN_HIP_ANGLE_CHANGE) {
      this.direction = 'rising'
      this.stableFrames = 0
      this.phase = 'rising'
      return this.result(hipAngleVelocity)
    }

    this.stableFrames += 1
    if (this.direction === 'lowering' && this.stableFrames >= ENDPOINT_STABLE_FRAMES) {
      this.phase = 'bottom'
    } else if (this.direction === 'rising' && this.stableFrames >= ENDPOINT_STABLE_FRAMES) {
      this.phase = 'standing'
      this.completedRep = this.hasLowered
    }

    return this.result(hipAngleVelocity)
  }

  reset(): void {
    this.previous = undefined
    this.previousTimestamp = undefined
    this.direction = undefined
    this.stableFrames = 0
    this.phase = 'unknown'
    this.hasLowered = false
    this.completedRep = false
  }

  private result(hipAngleVelocity: number): DeadliftPhaseUpdate {
    return {
      phase: this.phase,
      hipAngleVelocity,
      completedRep: this.completedRep,
    }
  }
}
