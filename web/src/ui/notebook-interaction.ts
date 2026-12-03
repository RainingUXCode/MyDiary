import { contains, actionAt, hitTest, overTextField, taskIdAt, type Point } from './scene-hit'
import { Layout } from './layout'
import { playerOf, playlistOpen, type ScreenModel } from './screen-model'
import type { SceneView } from './scene-view'
import { FIELD, FocusRing } from './widget/focus-ring'
import { InteractionState } from './widget/interaction-state'
import type { TextInput } from './widget/text-input'
import { action, isItem, sameAction, type UiAction } from './widget/ui-action'

export type Cursor = 'text' | 'pointer' | 'default'
export interface Key { readonly key: string; readonly shift: boolean; readonly command: boolean }

export interface InteractionHost {
  model(): ScreenModel
  /** Executa a ação; o modelo devolvido por model() já reflete o resultado. */
  dispatch(action: UiAction): void
  readonly input: TextInput
  readonly noteInput: TextInput
  clock(): number
}

const HISTORY_ROWS = 6

/**
 * Ponteiro, roda, teclado e foco do NotebookCanvas do Java, sem DOM. O campo de texto em si é um
 * <input> real: aqui só se decide qual está em foco; edição, cursor e seleção são dele.
 */
export class NotebookInteraction {
  readonly interaction = new InteractionState()
  readonly focus: FocusRing
  caretVisible = true
  private pressedItem: UiAction | undefined
  private hoveredTaskId: string | undefined
  private marquee: { taskId: string; since: number } | undefined
  private readonly host: InteractionHost

  constructor(host: InteractionHost) {
    this.host = host
    this.focus = new FocusRing(() => host.clock())
  }

  pointerDown(p: Point): void {
    this.hoveredTaskId = taskIdAt(p, this.host.model())
    let model = this.host.model()
    const pointed = actionAt(p, model)
    const noteField = pointed?.type === 'NOTE_EDIT' || pointed?.type === 'NOTE_ADD'
    if (model.littleNotes.editingId && !noteField && pointed?.type !== 'NOTE_DELETE') this.host.dispatch(action('NOTE_CANCEL'))
    const field = overTextField(p)
    this.focus.set(field ? FIELD : undefined) // o clique esconde o foco de teclado
    this.setInputFocus(field, noteField)
    model = this.host.model()
    const id = hitTest(p, model)
    this.interaction.setHover(id)
    if (id) {
      this.interaction.press(id)
      this.pressedItem = undefined
      return
    }
    this.pressedItem = actionAt(p, model)
    if (this.pressedItem && isItem(this.pressedItem)) {
      this.interaction.setHoverItem(this.pressedItem)
      this.interaction.pressItem(this.pressedItem)
    }
  }

  /** Botões e itens agem ao soltar sobre o mesmo alvo pressionado. */
  pointerUp(p: Point): void {
    const model = this.host.model(), over = hitTest(p, model), was = this.interaction.release()
    this.interaction.releaseItem()
    const pressed = this.pressedItem
    this.pressedItem = undefined
    if (was) {
      if (was === over) this.host.dispatch(action(was))
      return
    }
    const item = actionAt(p, model)
    if (item && pressed && sameAction(item, pressed)) this.host.dispatch(item)
  }

  /** Devolve o cursor que o ponto pede. */
  pointerMove(p: Point): Cursor {
    const model = this.host.model()
    this.hoveredTaskId = taskIdAt(p, model)
    const target = actionAt(p, model)
    this.interaction.setHover(hitTest(p, model))
    this.interaction.setHoverItem(target && isItem(target) ? target : undefined)
    return target?.type === 'NOTE_EDIT' || overTextField(p) ? 'text' : target ? 'pointer' : 'default'
  }

  pointerLeave(): void {
    this.hoveredTaskId = undefined
    this.interaction.setHover(undefined)
    this.interaction.setHoverItem(undefined)
  }

  /** Gesto interrompido pelo navegador (rolagem por toque): nada age. */
  pointerCancel(): void {
    this.interaction.release()
    this.interaction.releaseItem()
    this.pressedItem = undefined
    this.pointerLeave()
  }

  /** Roda: volume sobre o player, rolagem da playlist aberta ou do Histórico; `rows` já em linhas. */
  wheel(p: Point, rows: number): boolean {
    if (!rows) return false
    const model = this.host.model()
    if (playerOf(model).available && contains(Layout.playerPill, p)) this.host.dispatch(action('PLAYER_VOLUME', rows < 0 ? '+' : '-'))
    else if (!contains(Layout.mainPanel, p)) return false
    else if (playlistOpen(model)) this.host.dispatch(action('PLAYER_SCROLL', String(Math.sign(rows))))
    else if (model.mode === 'HISTORY') this.host.dispatch(action('SCROLL_HISTORY', String(rows)))
    else return false
    return true
  }

  /** NotebookCanvas.handleKey. Devolve true se a tecla foi consumida (preventDefault). */
  keyDown({ key, shift, command }: Key): boolean {
    const { input, noteInput } = this.host
    if (key === 'Tab') {
      if (command) return false
      if (this.host.model().littleNotes.editingId) this.host.dispatch(action('NOTE_CANCEL'))
      this.focus.move(this.host.model(), !shift)
      this.setInputFocus(this.focus.isField(), false)
      return true
    }
    if (input.focused || noteInput.focused) {
      const noteEditing = noteInput.focused && this.host.model().littleNotes.editingId !== ''
      if (key === 'Escape') {
        if (noteEditing) this.host.dispatch(action('NOTE_CANCEL'))
        this.focus.clear()
        this.setInputFocus(false, false)
        return true
      }
      if (key === 'Enter') {
        this.host.dispatch(action(noteEditing ? 'NOTE_SUBMIT' : 'SUBMIT'))
        if (noteEditing) this.setInputFocus(false, false)
        return true
      }
      return false // as demais teclas são do <input>
    }
    if (command) return false
    switch (key) {
      case ' ': case 'Enter': {
        const result = this.focus.activate(this.host.model(), key === ' ', text => this.host.dispatch(action('HINT', text)))
        if (result) {
          this.host.dispatch(result)
          if (result.type === 'NOTE_EDIT' || result.type === 'NOTE_ADD') this.setInputFocus(false, true)
        }
        return true
      }
      case 'Escape':
        if (!this.focus.current && playlistOpen(this.host.model())) this.host.dispatch(action('PLAYER_PANEL')) // Esc fecha a playlist
        this.focus.clear()
        return true
      case 'ArrowUp': return this.scrollHistory('-1')
      case 'ArrowDown': return this.scrollHistory('1')
      case 'PageUp': return this.scrollHistory(`-${HISTORY_ROWS}`)
      case 'PageDown': return this.scrollHistory(String(HISTORY_ROWS))
      case 'Home': return this.scrollHistory('home')
      case 'End': return this.scrollHistory('end')
      default: this.focus.cancelPending(); return false
    }
  }

  private scrollHistory(delta: string): boolean {
    this.focus.cancelPending()
    const model = this.host.model(), list = playlistOpen(model) // com a playlist aberta, as setas rolam a playlist
    if (!list && model.mode !== 'HISTORY') return false
    this.host.dispatch(action(list ? 'PLAYER_SCROLL' : 'SCROLL_HISTORY', delta))
    return true
  }

  /** O modelo mudou: o foco some se o item deixou de existir. */
  modelChanged(): void { this.focus.retain(this.host.model()) }

  setInputFocus(task: boolean, note: boolean): void {
    this.host.input.focused = task
    this.host.noteInput.focused = note
    this.caretVisible = true
  }

  /** Hover tem prioridade; o foco em marcar ou excluir ativa a mesma linha pelo teclado. */
  marqueeTarget(): string | undefined {
    const model = this.host.model()
    if (model.mode !== 'TASKS' || playlistOpen(model)) return undefined
    if (this.hoveredTaskId && model.tasks.some(task => task.id === this.hoveredTaskId)) return this.hoveredTaskId
    const current = this.focus.current
    return current?.type === 'TOGGLE_TASK' || current?.type === 'DELETE_TASK' ? current.key : undefined
  }

  view(): SceneView {
    const target = this.marqueeTarget(), now = this.host.clock()
    if (target !== this.marquee?.taskId) this.marquee = target === undefined ? undefined : { taskId: target, since: now }
    return {
      interaction: this.interaction, input: this.host.input, noteInput: this.host.noteInput,
      caretVisible: this.caretVisible, focus: this.focus.current,
      marquee: this.marquee && { taskId: this.marquee.taskId, elapsed: Math.max(0, now - this.marquee.since) },
    }
  }
}
