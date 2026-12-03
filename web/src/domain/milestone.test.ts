import { describe, expect, it } from 'vitest'
import { milestoneForNumber, MILESTONES } from './milestone'

describe('Milestone', () => {
  it('has the exact sequence of sixteen rewards', () => {
    expect(MILESTONES).toHaveLength(16)
    expect(MILESTONES.map((item) => item.reward)).toEqual([
      'STAR', 'STAR', 'STAR', 'BRONZE_MEDAL', 'STAR', 'STAR', 'STAR', 'SILVER_MEDAL',
      'STAR', 'STAR', 'STAR', 'GOLD_MEDAL', 'STAR', 'STAR', 'STAR', 'MAX_ACHIEVEMENT',
    ])
    expect(MILESTONES.map((item) => item.number)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1))
  })

  it('returns no milestone outside the range', () => {
    expect(milestoneForNumber(0)).toBeUndefined()
    expect(milestoneForNumber(17)).toBeUndefined()
    expect(milestoneForNumber(1.5)).toBeUndefined()
  })

  it('counts stars and medals as in the Java reward table', () => {
    expect(MILESTONES.filter((item) => item.reward === 'STAR')).toHaveLength(12)
    expect(MILESTONES.filter((item) => item.reward.endsWith('MEDAL'))).toHaveLength(3)
  })
})
