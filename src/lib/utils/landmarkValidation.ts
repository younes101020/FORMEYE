import type { NormalizedLandmark } from '../exercises/types'
import { confidenceOf } from '../pose/landmarks'

export const MIN_LANDMARK_CONFIDENCE = 0.55

export function hasReliableLandmarks(
  landmarks: NormalizedLandmark[] | undefined,
  indices: readonly number[],
  minimumConfidence = MIN_LANDMARK_CONFIDENCE,
): boolean {
  if (!landmarks) return false
  return indices.every((index) => {
    const landmark = landmarks[index]
    return Boolean(landmark && confidenceOf(landmark) >= minimumConfidence)
  })
}
