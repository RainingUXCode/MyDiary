export type PanelMode = 'TASKS' | 'OBSERVERS' | 'HISTORY'
export type AchievementTier = 'NONE' | 'STARS' | 'BRONZE' | 'SILVER' | 'GOLD' | 'MAX'

export interface TaskRowModel { readonly id: string; readonly title: string; readonly done: boolean }
export interface ObserverCardModel {
  readonly key: string; readonly icon: string; readonly title: string; readonly description: string; readonly enabled: boolean
}
export interface HistoryRowModel { readonly time: string; readonly text: string }
export interface LittleNoteItem { readonly id: string; readonly text: string }
/** Faixas visíveis ao mesmo tempo no painel da playlist. */
export const PANEL_ROWS = 4
export interface PlayerRow { readonly path: string; readonly title: string; readonly available: boolean; readonly current: boolean }
/** PlayerModel do Java: o que a interface desenha do player e dos efeitos sonoros. */
export interface PlayerModel {
  readonly available: boolean; readonly playing: boolean; readonly paused: boolean; readonly title: string
  readonly rows: readonly PlayerRow[]; readonly volume: number; readonly repeat: boolean
  readonly panelOpen: boolean; readonly panelOffset: number
  readonly sfxEnabled: boolean; readonly sfxVolume: number
}
/** Sem player: o rodapé fica só visual. */
export const NO_PLAYER: PlayerModel = Object.freeze({
  available: false, playing: false, paused: false, title: '', rows: Object.freeze([]), volume: .7, repeat: false,
  panelOpen: false, panelOffset: 0, sfxEnabled: true, sfxVolume: .3,
})
export const playerOf = (model: ScreenModel): PlayerModel => model.player ?? NO_PLAYER
/** A playlist cobre o painel central. */
export const playlistOpen = (model: ScreenModel): boolean => { const player = playerOf(model); return player.available && player.panelOpen }

export interface ScreenModel {
  readonly player?: PlayerModel
  readonly mode: PanelMode
  readonly tasks: readonly TaskRowModel[]
  readonly observers: readonly ObserverCardModel[]
  readonly history: readonly HistoryRowModel[]
  readonly littleNotes: { readonly items: readonly LittleNoteItem[]; readonly editingId: string }
  readonly achievementLabel: string
  readonly achievementState: string
  readonly achievementTier: AchievementTier
  readonly footerMessage: string
  readonly newAchievement: boolean
  readonly views: { readonly historyOn: boolean; readonly counterOn: boolean; readonly done: number; readonly total: number; readonly achievementsOn: boolean }
  readonly feedback: { readonly notice: string; readonly warning: boolean; readonly fieldHighlight: boolean; readonly placeholder: string }
  readonly historyOffset: number
  readonly taskPages: { readonly current: number; readonly count: number; readonly totalTasks: number }
}
