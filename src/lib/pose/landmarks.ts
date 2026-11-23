import type { NormalizedLandmark } from '../exercises/types'

export const POSE_LANDMARKS = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
} as const

export function confidenceOf(landmark: NormalizedLandmark | undefined): number {
  if (!landmark) return 0
  return Math.max(landmark.visibility ?? 0, landmark.presence ?? 0)
}
