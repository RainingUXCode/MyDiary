import { describe, expect, it } from 'vitest'
import { AchievementLedger } from './achievement-ledger'

describe('AchievementLedger', () => {
  it('advances exactly one milestone for each new scored id', () => {
    const ledger = new AchievementLedger()
    expect(ledger.register('a')?.number).toBe(1)
    expect(ledger.register('b')?.number).toBe(2)
    expect(ledger.register('c')?.number).toBe(3)
    expect(ledger.register('d')?.name).toBe('BRONZE_MEDAL')
  })

  it('ignores an id that has already scored', () => {
    const ledger = new AchievementLedger()
    expect(ledger.register('same')?.number).toBe(1)
    expect(ledger.register('same')).toBeUndefined()
    expect(ledger.totalScored()).toBe(1)
  })

  it('grants nothing after maximum progress', () => {
    const ledger = AchievementLedger.restore(Array.from({ length: 16 }, (_, index) => `id-${index}`))
    expect(ledger.isComplete()).toBe(true)
    expect(ledger.register('extra')).toBeUndefined()
    expect(ledger.totalScored()).toBe(16)
  })

  it('derives the same progress from the ordered ledger', () => {
    const ledger = AchievementLedger.restore(['a', 'b', 'c'])
    expect(ledger.scoredTaskIds()).toEqual(['a', 'b', 'c'])
    expect(ledger.progress().totalScored).toBe(ledger.totalScored())
  })
})
