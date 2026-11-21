import { describe, expect, it } from 'vitest'
import { angleAt } from './angleCalculation'

describe('angleAt', () => {
  it('returns 180 degrees for a straight line', () => {
    expect(angleAt(
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 1, y: 1 },
    )).toBeCloseTo(180)
  })

  it('returns 90 degrees for perpendicular vectors', () => {
    expect(angleAt(
      { x: 0, y: 0.5 },
      { x: 0.5, y: 0.5 },
      { x: 0.5, y: 1 },
    )).toBeCloseTo(90)
  })
})
