import type { AppCore } from '../../application/app-core'
import { LittleNotesService } from '../../application/little-notes-service'
import { OBSERVER_KINDS, type ObserverKind } from '../../application/observer-preferences'
import { AchievementProgress } from '../../domain/achievement-progress'
import type { MilestoneUnlocked } from '../../domain/events'
import { BoardFullError } from '../../domain/model'
import { MAX_TASKS } from '../../domain/task-board'
import { CONFLICT_NOTICE, PersistenceError, RevisionConflictError } from '../../persistence/errors'
import { silentEffects, type SfxEffect, type SoundEffects } from '../../sfx/sfx-service'
import { ignoringFailure, noEffects, type EffectSink } from '../anim/effect-layer'
import { NO_PLAYER, type PanelMode, type ScreenModel } from '../screen-model'
import type { TextInput } from '../widget/text-input'
import { isPlayerAction, NEW_NOTE_ID, type UiAction } from '../widget/ui-action'
import { FooterMessages, hourOf } from './footer-messages'
import type { PlayerUi } from './player-ui'
import { assembleScreen, pageCount, TASKS_PER_PAGE } from './screen-assembler'

/** Tempo que um aviso fica no rodapé. */
export const NOTICE_MILLIS = 4000
const HISTORY_ROWS = 6
export const NEW_VERSION_MESSAGE = 'Nova versão pronta: feche e abra o My Sweet Diary'

export interface ControllerOptions {
  readonly scheduler?: (task: () => void, millis: number) => void
  readonly time?: (instant: string) => string
  readonly sfx?: SoundEffects
  readonly effects?: EffectSink
}

/**
 * Traduz ações do usuário em chamadas ao AppCore e devolve o modelo da tela (AppController do Java).
 * Validação, limite e pontuação são do domínio; aqui só navegação, campo, avisos e efeitos sonoros.
 * As ações do player nunca passam pelo núcleo das tarefas. Efeitos são só aparência.
 */
export class AppController {
  private readonly app: AppCore
  private readonly input: TextInput
  private readonly noteInput: TextInput
  private readonly onChange: () => void
  private readonly scheduler: (task: () => void, millis: number) => void
  private readonly time: (instant: string) => string
  private readonly footer: FooterMessages
  private mode: PanelMode = 'TASKS'
  private notice = ''
  private noticeWarning = true
  private noticeSerial = 0
  private stateSaveFailing: boolean
  private settingsSaveFailing: boolean
  private notesSaveFailing: boolean
  private historyOffset = 0
  private taskPage: number
  private editingNoteId = ''
  private submittingNote = false
  private sfxSaveFailing = false
  private sfxSaveError: PersistenceError | undefined
  private readonly sfx: SoundEffects
  private player: PlayerUi | undefined
  private readonly effects: EffectSink
  /** Marcos que o domínio acabou de publicar (CelebrationCollector): restaurar não publica, então nada se repete. */
  private unlocked: MilestoneUnlocked[] = []

  constructor(app: AppCore, input: TextInput, noteInput: TextInput, onChange: () => void, options: ControllerOptions = {}) {
    this.app = app
    this.input = input
    this.noteInput = noteInput
    this.onChange = onChange
    this.scheduler = options.scheduler ?? ((task, millis) => { setTimeout(task, millis) })
    this.time = options.time ?? hourOf
    this.footer = new FooterMessages(this.time)
    this.footer.startFrom(app.history.entries()[0])
    this.sfx = options.sfx ?? silentEffects
    app.bus.subscribe(event => this.footer.onEvent(event))
    this.effects = options.effects ?? noEffects
    app.bus.subscribe(event => { if (event.type === 'MilestoneUnlocked') this.unlocked.push(event) })
    this.stateSaveFailing = app.lastSaveError() !== undefined
    this.settingsSaveFailing = app.lastSettingsSaveError() !== undefined
    this.notesSaveFailing = app.notes.lastSaveError() !== undefined
    // A gravação é assíncrona: o resultado chega depois da ação.
    app.onSaveResult((kind, error) => {
      const failing = error !== undefined
      if (kind === 'state' ? failing === this.stateSaveFailing : failing === this.settingsSaveFailing) return
      if (kind === 'state') this.stateSaveFailing = failing
      else this.settingsSaveFailing = failing
      this.onChange()
    })
    this.taskPage = this.clampPage(app.taskPage)
    if (this.taskPage !== app.taskPage) app.setTaskPage(this.taskPage)
  }

  model(): ScreenModel {
    const full = this.app.service.tasks().length >= MAX_TASKS
    const placeholder = full ? `Limite de ${MAX_TASKS} tarefas: conclua ou exclua uma` : ''
    const conflicted = this.saveConflicted()
    const failing = conflicted || this.stateSaveFailing || this.settingsSaveFailing || this.sfxSaveFailing || this.notesSaveFailing
    const feedback = this.notice ? { notice: this.notice, warning: this.noticeWarning, fieldHighlight: this.noticeWarning, placeholder }
      : failing ? { notice: conflicted ? CONFLICT_NOTICE : this.saveFailureText(), warning: true, fieldHighlight: false, placeholder }
        : { notice: '', warning: false, fieldHighlight: false, placeholder }
    this.historyOffset = Math.max(0, Math.min(this.historyOffset, this.app.history.entries().length - HISTORY_ROWS))
    this.taskPage = this.clampPage(this.taskPage)
    const preferences = this.sfx.preferences()
    const player = { ...(this.player?.model() ?? NO_PLAYER), sfxEnabled: preferences.enabled, sfxVolume: preferences.volume }
    return assembleScreen(this.app, {
      player,
      mode: this.mode, feedback, footer: this.footer.last, historyOffset: this.historyOffset, taskPage: this.taskPage, time: this.time,
      littleNotes: { items: this.app.notes.notes().map(note => ({ id: note.id, text: note.text })), editingId: this.editingNoteId },
    })
  }

  /** Liga o player musical (opcional). */
  attachPlayer(player: PlayerUi): void { this.player = player }

  /** Aviso vindo do player (arquivos adicionados, faixa que não abriu...). */
  notifyUser(text: string, warning: boolean): void {
    this.setNotice(text, warning)
    this.onChange()
  }

  /** Uma versão nova está baixada e esperando: o rodapé diz como trocar, sem forçar nada. */
  announceUpdate(): void {
    this.footer.announce(NEW_VERSION_MESSAGE)
    this.notifyUser(NEW_VERSION_MESSAGE, false)
  }

  handle(action: UiAction): void {
    if (action.type === 'SFX_TOGGLE' || action.type === 'SFX_VOLUME') this.handleSfxSetting(action)
    else if (isPlayerAction(action)) this.handlePlayer(action)
    else this.handleApp(action)
    this.onChange()
  }

  private handlePlayer(action: UiAction): void {
    if (!this.player) return
    const audible = action.type !== 'PLAYER_SCROLL' && !(action.type === 'PLAYER_VOLUME' && action.key.startsWith('set:'))
    const click = (changed: boolean) => { if (changed && audible) this.sfx.play('CLICK') }
    const result = this.player.handle(action)
    if (typeof result === 'boolean') click(result)
    else void result.then(changed => { click(changed); this.onChange() })
  }

  private handleApp(action: UiAction): void {
    // Navegar fecha a playlist; a música continua.
    if (action.type === 'NAV_LIST' || action.type === 'NAV_ALERTS' || action.type === 'NAV_RECORD') this.player?.closePanel()
    this.unlocked = []
    let sound: SfxEffect | undefined
    switch (action.type) {
      case 'NAV_LIST': this.navigate('TASKS'); sound = 'CLICK'; break
      case 'NAV_ALERTS': this.navigate('OBSERVERS'); sound = 'CLICK'; break
      case 'NAV_RECORD': this.navigate('HISTORY'); sound = 'CLICK'; break
      case 'TASK_PAGE_PREVIOUS': if (this.changePage(-1)) sound = 'PAGE'; break
      case 'TASK_PAGE_NEXT': if (this.changePage(1)) sound = 'PAGE'; break
      case 'ADD': case 'SUBMIT': if (this.submit()) sound = 'CREATE'; break
      case 'TOGGLE_TASK': sound = this.toggleTask(action.key); break
      case 'DELETE_TASK': if (this.deleteTask(action.key)) sound = 'CLICK'; break
      case 'TOGGLE_OBSERVER': if (this.toggleObserver(action.key)) sound = 'CLICK'; break
      case 'CLEAR': this.app.clearHistory(); this.historyOffset = 0; sound = 'CLICK'; break
      case 'SCROLL_HISTORY': this.scrollHistory(action.key); break
      case 'HINT': this.setNotice(action.key, false); break
      case 'NOTE_ADD': this.startNoteEditing(NEW_NOTE_ID, ''); break
      case 'NOTE_EDIT': {
        const note = this.app.notes.notes().find(item => item.id === action.key)
        if (note) this.startNoteEditing(note.id, note.text)
        break
      }
      case 'NOTE_DELETE': void this.deleteNote(action.key); break
      case 'NOTE_SUBMIT': void this.submitNote(); break
      case 'NOTE_CANCEL': this.cancelNoteEditing(); break
    }
    // Medalha ou conquista máxima vence conclusão e estrela.
    if (this.celebrate()) sound = 'MEDAL'
    if (sound) this.sfx.play(sound)
  }

  private toggleTask(id: string): SfxEffect | undefined {
    const done = () => this.app.service.tasks().find(task => task.id === id)?.completed
    const before = done()
    if (before === undefined) return undefined
    this.app.service.toggle(id)
    if (before || !done()) return 'CLICK'
    ignoringFailure(() => this.effects.taskCompleted(id))
    return 'COMPLETE'
  }

  /** O fantasma da linha só aparece se a página continuar a mesma. */
  private deleteTask(id: string): boolean {
    const rows = this.model().tasks, slot = rows.findIndex(row => row.id === id), page = this.taskPage
    if (!this.app.service.delete(id)) return false
    this.setPage(this.taskPage)
    if (slot >= 0 && this.taskPage === page) ignoringFailure(() => this.effects.taskDeleted(rows[slot]!, slot))
    return true
  }

  /** Comemora só marcos recém-publicados e só com o observador de Conquistas ligado; diz se houve medalha. */
  private celebrate(): boolean {
    const unlocked = this.unlocked.splice(0)
    const show = this.app.observers.isEnabled('ACHIEVEMENTS')
    let medal = false
    for (const { milestone: { reward }, totalScored } of unlocked) {
      if (reward !== 'STAR') medal = true
      if (!show) continue // o desbloqueio continua real e sonoro; só a animação depende do observador
      ignoringFailure(() => {
        if (reward === 'STAR') this.effects.star(new AchievementProgress(totalScored).starsInCurrentTier())
        else this.effects.medal(reward === 'BRONZE_MEDAL' ? 'BRONZE' : reward === 'SILVER_MEDAL' ? 'SILVER' : reward === 'GOLD_MEDAL' ? 'GOLD' : 'MAX')
      })
    }
    return medal
  }

  /** Ligar toca um clique; desligar e ajustar o volume são silenciosos. */
  private handleSfxSetting({ type, key }: UiAction): void {
    const preferences = this.sfx.preferences()
    if (type === 'SFX_TOGGLE') {
      this.saveSfx(this.sfx.setEnabled(!preferences.enabled))
      if (!preferences.enabled) this.sfx.play('CLICK')
      return
    }
    if (!preferences.enabled) return
    const value = key === '+' ? preferences.volume + .1 : key === '-' ? preferences.volume - .1
      : key.startsWith('set:') ? Number.parseFloat(key.slice(4)) : Number.NaN
    if (Number.isFinite(value)) this.saveSfx(this.sfx.setVolume(Math.round(Math.max(0, Math.min(1, value)) * 100) / 100))
  }

  private saveSfx(saving: Promise<void>): void {
    saving.then(() => {
      if (this.sfxSaveFailing) { this.sfxSaveFailing = false; this.onChange() }
    }, (error: unknown) => {
      if (!(error instanceof PersistenceError)) throw error
      this.sfxSaveFailing = true
      this.sfxSaveError = error
      this.notifyUser(error instanceof RevisionConflictError ? CONFLICT_NOTICE : 'Não foi possível salvar as preferências de efeitos sonoros', true)
    })
  }

  /** Alguma gravação que ainda falha foi recusada porque outra aba gravou antes. */
  private saveConflicted(): boolean {
    const failures = [
      this.stateSaveFailing && this.app.lastSaveError(),
      this.settingsSaveFailing && this.app.lastSettingsSaveError(),
      this.notesSaveFailing && this.app.notes.lastSaveError(),
      this.sfxSaveFailing && this.sfxSaveError,
    ]
    return failures.some(error => error instanceof RevisionConflictError) || this.player?.saveConflicted() === true
  }

  private saveFailureText(): string {
    if (this.sfxSaveFailing && !this.stateSaveFailing && !this.settingsSaveFailing) {
      return 'Falha ao salvar os efeitos sonoros: a mudança ainda não está no disco'
    }
    if (this.notesSaveFailing && !this.stateSaveFailing && !this.settingsSaveFailing && !this.sfxSaveFailing) {
      return 'Falha ao salvar os bilhetes: a mudança ainda não está no disco'
    }
    return this.settingsSaveFailing && !this.stateSaveFailing
      ? 'Falha ao salvar as preferências: a mudança ainda não está no disco'
      : 'Falha ao salvar: as alterações ainda não estão no disco'
  }

  private navigate(mode: PanelMode): void {
    this.cancelNoteEditing()
    this.mode = mode
  }

  private submit(): boolean {
    const text = this.input.text
    if (!text.trim()) { this.setNotice('Escreva um título para a tarefa'); return false }
    let created: string
    try {
      created = this.app.service.createTask(text).id
    } catch (error) {
      if (error instanceof BoardFullError) this.setNotice(`Limite de ${MAX_TASKS} tarefas: conclua ou exclua uma para criar outra`)
      else if (error instanceof RangeError || error instanceof TypeError) this.setNotice(error.message)
      else throw error
      return false
    }
    this.input.clear()
    this.notice = ''
    this.setPage(Math.floor((this.app.service.tasks().length - 1) / TASKS_PER_PAGE))
    ignoringFailure(() => this.effects.taskCreated(created))
    return true
  }

  private clampPage(page: number): number { return Math.max(0, Math.min(page, pageCount(this.app.service.tasks().length) - 1)) }

  private changePage(delta: number): boolean {
    if (this.mode !== 'TASKS') return false
    const before = this.taskPage
    this.setPage(this.taskPage + delta)
    return this.taskPage !== before
  }

  private setPage(page: number): void {
    this.taskPage = this.clampPage(page)
    this.app.setTaskPage(this.taskPage)
  }

  private toggleObserver(key: string): boolean {
    if (!(OBSERVER_KINDS as readonly string[]).includes(key)) return false
    const kind = key as ObserverKind
    this.app.setObserverEnabled(kind, !this.app.observers.isEnabled(kind))
    return true
  }

  private scrollHistory(key: string): void {
    if (this.mode !== 'HISTORY') return
    const max = Math.max(0, this.app.history.entries().length - HISTORY_ROWS)
    const target = key === 'home' ? 0 : key === 'end' ? max : this.historyOffset + Number.parseInt(key, 10)
    if (Number.isFinite(target)) this.historyOffset = Math.max(0, Math.min(max, target))
  }

  private setNotice(text: string, warning = true): void {
    this.notice = text
    this.noticeWarning = warning
    const serial = ++this.noticeSerial
    this.scheduler(() => {
      if (serial === this.noticeSerial && this.notice) { this.notice = ''; this.onChange() }
    }, NOTICE_MILLIS)
  }

  private startNoteEditing(id: string, text: string): void {
    this.editingNoteId = id
    this.input.focused = false
    this.noteInput.setText(text)
    this.noteInput.focused = true
  }

  private async deleteNote(id: string): Promise<void> {
    if (id === NEW_NOTE_ID) { this.cancelNoteEditing(); this.onChange(); return }
    try {
      if (!await this.app.notes.remove(id)) return
      this.notesSaveFailing = false
      if (id === this.editingNoteId) this.finishNoteEditing()
    } catch (error) {
      if (!(error instanceof PersistenceError)) throw error
      this.notesSaveFailing = true
    }
    this.onChange()
  }

  /** A edição só termina quando a gravação confirma; se falhar, o bilhete continua em edição. */
  private async submitNote(): Promise<void> {
    const id = this.editingNoteId
    if (!id || this.submittingNote) return
    const text = this.noteInput.text.trim()
    if (!text) { this.cancelNoteEditing(); this.onChange(); return }
    if (id === NEW_NOTE_ID && this.app.notes.notes().length >= LittleNotesService.MAX_NOTES) return
    this.submittingNote = true
    try {
      if (id === NEW_NOTE_ID) await this.app.notes.add(text)
      else await this.app.notes.update(id, text)
      this.notesSaveFailing = false
      if (this.editingNoteId === id) this.finishNoteEditing()
    } catch (error) {
      if (!(error instanceof PersistenceError)) throw error
      this.notesSaveFailing = true
    } finally {
      this.submittingNote = false
    }
    this.onChange()
  }

  private cancelNoteEditing(): void { if (this.editingNoteId) this.finishNoteEditing() }

  private finishNoteEditing(): void {
    this.editingNoteId = ''
    this.noteInput.clear()
    this.noteInput.focused = false
  }
}
