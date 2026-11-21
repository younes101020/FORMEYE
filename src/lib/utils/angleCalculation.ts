import type { NormalizedLandmark } from '../exercises/types'

export function angleAt(
  first: NormalizedLandmark,
  vertex: NormalizedLandmark,
  third: NormalizedLandmark,
): number {
  const firstVectorX = first.x - vertex.x
  const firstVectorY = first.y - vertex.y
  const thirdVectorX = third.x - vertex.x
  const thirdVectorY = third.y - vertex.y
  const dot = firstVectorX * thirdVectorX + firstVectorY * thirdVectorY
  const firstLength = Math.hypot(firstVectorX, firstVectorY)
  const thirdLength = Math.hypot(thirdVectorX, thirdVectorY)
  if (firstLength === 0 || thirdLength === 0) return 0
  const cosine = Math.max(-1, Math.min(1, dot / (firstLength * thirdLength)))
  return (Math.acos(cosine) * 180) / Math.PI
}
