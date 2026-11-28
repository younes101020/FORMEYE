export type PressPhase = 'unknown' | 'pressing' | 'lowering' | 'top'

const DIRECTION_CHANGE_DEGREES = 3
const ENDPOINT_STABLE_FRAMES = 4

export class PressPhaseTracker {
  private previousAngle: number | undefined
  private direction: 'pressing' | 'lowering' | undefined
  private stableFrames = 0
  private phase: PressPhase = 'unknown'

  update(angle: number | undefined): PressPhase {
    if (angle === undefined || !Number.isFinite(angle) || angle < 0 || angle > 180) {
      this.reset()
      return this.phase
    }

    if (this.previousAngle === undefined) {
      this.previousAngle = angle
      return this.phase
    }

    const difference = angle - this.previousAngle
    this.previousAngle = angle

    if (difference >= DIRECTION_CHANGE_DEGREES) {
      this.direction = 'pressing'
      this.stableFrames = 0
      this.phase = 'pressing'
      return this.phase
    }

    if (difference <= -DIRECTION_CHANGE_DEGREES) {
      this.direction = 'lowering'
      this.stableFrames = 0
      this.phase = 'lowering'
      return this.phase
    }

    this.stableFrames += 1
    if (this.direction === 'pressing') {
      if (this.stableFrames >= ENDPOINT_STABLE_FRAMES) {
        this.phase = 'top'
      }
    } else if (this.direction === 'lowering') {
      this.phase = 'lowering'
    }

    return this.phase
  }

  reset(): void {
    this.previousAngle = undefined
    this.direction = undefined
    this.stableFrames = 0
    this.phase = 'unknown'
  }
}
