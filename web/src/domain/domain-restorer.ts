import { AchievementLedger } from './achievement-ledger'
import { InvalidStateError, domainState, type DomainState, type IdGenerator } from './model'
import { TaskBoard } from './task-board'

export interface RestoredDomain {
  readonly board: TaskBoard
  readonly ledger: AchievementLedger
}

export function restoreDomain(state: DomainState, ids: IdGenerator): RestoredDomain {
  const ledger = AchievementLedger.restore(state.scoredTaskIds)
  const board = TaskBoard.restore(state.tasks, ledger.scoredTaskIds(), ids)
  const ledgerFull = ledger.isComplete()
  for (const task of state.tasks) {
    const inLedger = ledger.hasScored(task.id)
    if (inLedger && !task.scored) throw new InvalidStateError(`O ledger diz que a tarefa pontuou, mas ela não está marcada como pontuada: ${task.id}`)
    if (!ledgerFull && task.scored && !inLedger) throw new InvalidStateError(`Tarefa marcada como pontuada, mas ausente do ledger (ponto perdido): ${task.id}`)
  }
  return Object.freeze({ board, ledger })
}

export function emptyDomainState(): DomainState { return domainState([], []) }
