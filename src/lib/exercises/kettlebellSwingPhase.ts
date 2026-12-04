import type { KettlebellSwingAngles, KettlebellSwingPhase } from './kettlebellSwing'

const MIN_HIP_ANGLE_CHANGE = 4
const MIN_MEANINGFUL_LOWERING = 12
const STANDING_ANGLE_TOLERANCE = 8
const ENDPOINT_STABLE_FRAMES = 4

export type KettlebellSwingPhaseUpdate = {
  phase: KettlebellSwingPhase
  hipAngleVelocity: number
  completedRep: boolean
}

export class KettlebellSwingPhaseTracker {
  private previous: KettlebellSwingAngles | undefined
  private previousTimestamp: number | undefined
  private direction: 'lowering' | 'rising' | undefined
  private stableFrames = 0
  private phase: KettlebellSwingPhase = 'unknown'
  private baselineHip: number | undefined
  private hasLowered = false
  private completedRep = false

  update(
    angles: KettlebellSwingAngles | undefined,
    timestamp: number,
  ): KettlebellSwingPhaseUpdate {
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
      this.baselineHip = angles.hip
      this.phase = 'standing'
      return this.result(0)
    }

    if (timestamp <= this.previousTimestamp) {
      this.reset()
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
      if (
        this.baselineHip !== undefined &&
        this.baselineHip - angles.hip >= MIN_MEANINGFUL_LOWERING
      ) {
        this.hasLowered = true
      }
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
    if (
      this.direction === 'lowering' &&
      this.hasLowered &&
      this.stableFrames >= ENDPOINT_STABLE_FRAMES
    ) {
      this.phase = 'bottom'
    } else if (this.direction === 'rising' && this.stableFrames >= ENDPOINT_STABLE_FRAMES) {
      const isStanding = this.baselineHip !== undefined &&
        angles.hip >= this.baselineHip - STANDING_ANGLE_TOLERANCE
      this.phase = isStanding ? 'standing' : 'rising'
      this.completedRep = this.hasLowered && isStanding
    }

    return this.result(hipAngleVelocity)
  }

  reset(): void {
    this.previous = undefined
    this.previousTimestamp = undefined
    this.direction = undefined
    this.stableFrames = 0
    this.phase = 'unknown'
    this.baselineHip = undefined
    this.hasLowered = false
    this.completedRep = false
  }

  private result(hipAngleVelocity: number): KettlebellSwingPhaseUpdate {
    return {
      phase: this.phase,
      hipAngleVelocity,
      completedRep: this.completedRep,
    }
  }
}
