import { AchievementProgress } from '../domain/achievement-progress'
import type { DomainEvent } from '../domain/events'
import type { Milestone } from '../domain/milestone'

export class AchievementObserver {
  private current: AchievementProgress
  private recent?: Milestone

  constructor(initial = new AchievementProgress(0)) { this.current = initial }
  resync(progress: AchievementProgress): void { this.current = progress; this.recent = undefined }

  onEvent(event: DomainEvent): void {
    if (event.type === 'MilestoneUnlocked') {
      this.current = new AchievementProgress(event.totalScored)
      this.recent = event.milestone
    }
  }

  progress(): AchievementProgress { return this.current }
  lastUnlocked(): Milestone | undefined { return this.recent }
}
