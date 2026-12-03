import { describe, expect, it } from 'vitest'
import { AchievementProgress } from './achievement-progress'

describe('AchievementProgress', () => {
  it('represents empty progress', () => {
    const value = new AchievementProgress(0)
    expect(value.unlocked()).toEqual([])
    expect(value.lastMilestone()).toBeUndefined()
    expect(value.nextMilestone()?.number).toBe(1)
    expect(value.isMax()).toBe(false)
  })

  it('resets the current star tier after bronze', () => {
    const value = new AchievementProgress(4)
    expect(value.starsEarned()).toBe(3)
    expect(value.starsInCurrentTier()).toBe(0)
    expect(value.highestMedal()).toBe('BRONZE_MEDAL')
  })

  it('reports progress within each tier', () => {
    expect(new AchievementProgress(2).starsInCurrentTier()).toBe(2)
    expect(new AchievementProgress(6).starsInCurrentTier()).toBe(2)
    expect(new AchievementProgress(9).starsInCurrentTier()).toBe(1)
  })

  it('represents maximum progress', () => {
    const value = new AchievementProgress(16)
    expect(value.isMax()).toBe(true)
    expect(value.nextMilestone()).toBeUndefined()
    expect(value.lastMilestone()?.name).toBe('MAX_ACHIEVEMENT')
    expect(value.highestMedal()).toBe('MAX_ACHIEVEMENT')
  })

  it('rejects totals outside the achievement range', () => {
    expect(() => new AchievementProgress(-1)).toThrow(RangeError)
    expect(() => new AchievementProgress(17)).toThrow(RangeError)
    expect(() => new AchievementProgress(2.5)).toThrow(RangeError)
  })
})
