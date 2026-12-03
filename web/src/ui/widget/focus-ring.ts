import type { ScreenModel } from '../screen-model'
import { action, NEW_NOTE_ID, sameAction, type UiAction } from './ui-action'

export const FIELD: UiAction = Object.freeze(action('FOCUS_FIELD'))
export const CONFIRM_MS = 4000

/** LittleNotesModel.canAdd(): menos de três bilhetes e nenhum sendo criado. */
export const canAddNote = (m: ScreenModel): boolean => m.littleNotes.items.length < 3 && m.littleNotes.editingId !== NEW_NOTE_ID

/** Ordem de Tab: navegação, campo, ADD, itens do painel atual e bilhetes (o player entra na etapa de áudio). */
export function focusOrder(m: ScreenModel): UiAction[] {
  const order: UiAction[] = [action('NAV_LIST'), action('NAV_ALERTS'), action('NAV_RECORD'), FIELD, action('ADD')]
  if (m.mode === 'TASKS') {
    if (m.taskPages.current > 0) order.push(action('TASK_PAGE_PREVIOUS'))
    if (m.taskPages.current + 1 < m.taskPages.count) order.push(action('TASK_PAGE_NEXT'))
    for (const task of m.tasks) order.push(action('TOGGLE_TASK', task.id), action('DELETE_TASK', task.id))
  } else if (m.mode === 'OBSERVERS') {
    for (const card of m.observers) order.push(action('TOGGLE_OBSERVER', card.key))
  } else order.push(action('CLEAR'))
  for (const note of m.littleNotes.items) order.push(action('NOTE_EDIT', note.id), action('NOTE_DELETE', note.id))
  if (canAddNote(m)) order.push(action('NOTE_ADD'))
  return order
}

/**
 * Foco por teclado e regra de ativação, como o FocusRing do Java. Enter só adiciona e aciona navegação e
 * interruptores; marcar exige Espaço; excluir tarefa e limpar o histórico exigem confirmação em CONFIRM_MS.
 */
export class FocusRing {
  current: UiAction | undefined
  private armed: UiAction | undefined
  private armedAt = 0
  private readonly clock: () => number

  constructor(clock: () => number) { this.clock = clock }

  isField(): boolean { return sameAction(this.current, FIELD) }

  /** Foco definido por clique (ou undefined para esconder o indicador). */
  set(target: UiAction | undefined): void { this.current = target; this.armed = undefined }
  clear(): void { this.set(undefined) }

  /** Sem foco, Tab vai ao primeiro e Shift+Tab ao último. */
  move(m: ScreenModel, forward: boolean): void {
    const order = focusOrder(m)
    const index = order.findIndex(item => sameAction(item, this.current))
    const next = index < 0 ? (forward ? 0 : order.length - 1) : (index + (forward ? 1 : -1) + order.length) % order.length
    this.set(order[next])
  }

  /** Se o item focado deixou de existir, tira o foco. */
  retain(m: ScreenModel): void {
    if (this.current && !focusOrder(m).some(item => sameAction(item, this.current))) this.clear()
  }

  cancelPending(): void { this.armed = undefined }
  hasPending(): boolean { return this.armed !== undefined }

  /** Espaço ou Enter no item focado: devolve a ação a executar, se houver. */
  activate(m: ScreenModel, space: boolean, hint: (text: string) => void): UiAction | undefined {
    const current = this.current
    if (!current || this.isField()) return undefined
    if (current.type === 'TOGGLE_TASK' || current.type === 'NOTE_DELETE') {
      this.armed = undefined
      return space ? current : undefined
    }
    if (current.type === 'DELETE_TASK') {
      if (!space) { this.armed = undefined; return undefined }
      const title = m.tasks.find(task => task.id === current.key)?.title ?? 'tarefa'
      return this.confirm(current, hint, `Pressione Espaço de novo para excluir "${title}"`)
    }
    if (current.type === 'CLEAR') return this.confirm(current, hint, 'Pressione Espaço (ou Enter) de novo para limpar o histórico')
    this.armed = undefined
    return current
  }

  private confirm(target: UiAction, hint: (text: string) => void, text: string): UiAction | undefined {
    const now = this.clock()
    if (sameAction(target, this.armed) && now - this.armedAt < CONFIRM_MS) { this.armed = undefined; return target }
    this.armed = target
    this.armedAt = now
    hint(text)
    return undefined
  }
}
