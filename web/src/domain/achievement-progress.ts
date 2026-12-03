import { isMedal, MILESTONES, milestoneForNumber, type Milestone } from './milestone'
import type { RewardType } from './model'

export class AchievementProgress {
  readonly totalScored: number

  constructor(totalScored: number) {
    if (!Number.isInteger(totalScored) || totalScored < 0 || totalScored > MILESTONES.length) {
      throw new RangeError(`Total fora de 0..${MILESTONES.length}: ${totalScored}`)
    }
    this.totalScored = totalScored
    Object.freeze(this)
  }

  unlocked(): readonly Milestone[] { return MILESTONES.slice(0, this.totalScored) }
  lastMilestone(): Milestone | undefined { return milestoneForNumber(this.totalScored) }
  nextMilestone(): Milestone | undefined { return milestoneForNumber(this.totalScored + 1) }
  isMax(): boolean { return this.totalScored === MILESTONES.length }
  starsEarned(): number { return this.unlocked().filter((item) => item.reward === 'STAR').length }
  highestMedal(): RewardType | undefined {
    return this.unlocked().map((item) => item.reward).filter(isMedal).at(-1)
  }
  starsInCurrentTier(): number {
    return this.unlocked().reduce((count, item) => item.reward === 'STAR' ? count + 1 : 0, 0)
  }
}
