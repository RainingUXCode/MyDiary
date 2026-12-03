import type { AppCore } from '../../application/app-core'
import type { ObserverKind } from '../../application/observer-preferences'
import type { AchievementProgress } from '../../domain/achievement-progress'
import { MILESTONES } from '../../domain/milestone'
import type { AchievementTier, ObserverCardModel, PanelMode, PlayerModel, ScreenModel } from '../screen-model'
import { hourOf } from './footer-messages'

export const TASKS_PER_PAGE = 6

/** ScreenModel.defaultObservers(). */
const CARDS: readonly (Omit<ObserverCardModel, 'enabled' | 'key'> & { readonly key: ObserverKind })[] = [
  { key: 'HISTORY', icon: 'ICON_HISTORY', title: 'Histórico', description: 'Registra cada evento' },
  { key: 'COUNTER', icon: 'ICON_COUNTER', title: 'Contador', description: 'Conta tarefas concluídas' },
  { key: 'ACHIEVEMENTS', icon: 'ACH_STAR_ON', title: 'Conquistas', description: 'Premia marcos de progresso' },
]

export const pageCount = (tasks: number): number => Math.max(1, Math.ceil(tasks / TASKS_PER_PAGE))

/** Roseta vazia só com 0 conquistas; depois, a maior recompensa já obtida. */
export function tierOf(progress: AchievementProgress): AchievementTier {
  if (progress.totalScored === 0) return 'NONE'
  if (progress.isMax()) return 'MAX'
  const medal = progress.highestMedal()
  return medal === 'BRONZE_MEDAL' ? 'BRONZE' : medal === 'SILVER_MEDAL' ? 'SILVER' : medal === 'GOLD_MEDAL' ? 'GOLD' : 'STARS'
}

export const achievementText = (progress: AchievementProgress): string =>
  progress.totalScored === 0 ? 'nenhuma ainda' : `${progress.totalScored} de ${MILESTONES.length}`

export interface AssemblerInput {
  readonly mode: PanelMode
  readonly littleNotes: ScreenModel['littleNotes']
  readonly feedback: ScreenModel['feedback']
  readonly footer: string
  readonly historyOffset: number
  readonly taskPage: number
  readonly player?: PlayerModel
  readonly time?: (instant: string) => string
}

/** Traduz o estado do AppCore para o ScreenModel. Só lê. */
export function assembleScreen(app: AppCore, input: AssemblerInput): ScreenModel {
  const registry = app.observers, time = input.time ?? hourOf
  const all = app.service.tasks(), count = pageCount(all.length)
  const current = Math.max(0, Math.min(input.taskPage, count - 1))
  const tasks = all.slice(current * TASKS_PER_PAGE, (current + 1) * TASKS_PER_PAGE)
    .map(task => ({ id: task.id, title: task.title, done: task.completed }))
  const history = app.history.entries().map(entry => ({
    time: time(entry.at),
    text: (entry.kind === 'CREATED' ? 'Criada: ' : entry.kind === 'COMPLETED' ? 'Concluída: ' : 'Excluída: ') + entry.taskTitle,
  }))
  const progress = app.achievements.progress()
  return {
    mode: input.mode, tasks,
    observers: CARDS.map(card => ({ ...card, enabled: registry.isEnabled(card.key) })),
    history, littleNotes: input.littleNotes, achievementLabel: 'Conquistas', achievementState: achievementText(progress),
    achievementTier: tierOf(progress), footerMessage: input.footer, newAchievement: false,
    views: {
      historyOn: registry.isEnabled('HISTORY'), counterOn: registry.isEnabled('COUNTER'),
      done: app.counter.completedCount(), total: app.counter.taskCount(), achievementsOn: registry.isEnabled('ACHIEVEMENTS'),
    },
    feedback: input.feedback, historyOffset: input.historyOffset,
    taskPages: { current, count, totalTasks: all.length },
    player: input.player,
  }
}
