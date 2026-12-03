import type { RewardType } from './model'

export interface Milestone {
  readonly name: string
  readonly reward: RewardType
  readonly number: number
}

const rewards: readonly RewardType[] = Object.freeze([
  'STAR', 'STAR', 'STAR', 'BRONZE_MEDAL',
  'STAR', 'STAR', 'STAR', 'SILVER_MEDAL',
  'STAR', 'STAR', 'STAR', 'GOLD_MEDAL',
  'STAR', 'STAR', 'STAR', 'MAX_ACHIEVEMENT',
])

const names = Object.freeze([
  'STAR_1', 'STAR_2', 'STAR_3', 'BRONZE_MEDAL',
  'STAR_4', 'STAR_5', 'STAR_6', 'SILVER_MEDAL',
  'STAR_7', 'STAR_8', 'STAR_9', 'GOLD_MEDAL',
  'STAR_10', 'STAR_11', 'STAR_12', 'MAX_ACHIEVEMENT',
])

export const MILESTONES: readonly Milestone[] = Object.freeze(rewards.map((reward, index) =>
  Object.freeze({ name: names[index]!, reward, number: index + 1 }),
))

export function milestoneForNumber(number: number): Milestone | undefined {
  return Number.isInteger(number) && number >= 1 && number <= MILESTONES.length
    ? MILESTONES[number - 1]
    : undefined
}

export function isMedal(reward: RewardType): boolean {
  return reward !== 'STAR'
}
