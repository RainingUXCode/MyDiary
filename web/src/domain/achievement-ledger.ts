import { AchievementProgress } from './achievement-progress'
import { InvalidStateError, type TaskId } from './model'
import { MILESTONES, type Milestone } from './milestone'

export class AchievementLedger {
  private readonly scored = new Set<TaskId>()

  static restore(ids: readonly TaskId[]): AchievementLedger {
    if (ids.length > MILESTONES.length) throw new InvalidStateError(`Mais de ${MILESTONES.length} pontuações`)
    const ledger = new AchievementLedger()
    for (const id of ids) {
      if (!id) throw new InvalidStateError('Identificador nulo no ledger')
      if (ledger.scored.has(id)) throw new InvalidStateError(`Pontuação duplicada no ledger: ${id}`)
      ledger.scored.add(id)
    }
    return ledger
  }

  scoredTaskIds(): readonly TaskId[] { return Object.freeze([...this.scored]) }
  register(id: TaskId): Milestone | undefined {
    if (!id) throw new TypeError('taskId é obrigatório')
    if (this.isComplete() || this.scored.has(id)) return undefined
    this.scored.add(id)
    return MILESTONES[this.scored.size - 1]
  }
  hasScored(id: TaskId): boolean { return this.scored.has(id) }
  totalScored(): number { return this.scored.size }
  isComplete(): boolean { return this.scored.size >= MILESTONES.length }
  progress(): AchievementProgress { return new AchievementProgress(this.scored.size) }
}
