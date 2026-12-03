export type PanelMode = 'TASKS' | 'OBSERVERS' | 'HISTORY'
export type AchievementTier = 'NONE' | 'STARS' | 'BRONZE' | 'SILVER' | 'GOLD' | 'MAX'

export interface TaskRowModel { readonly id: string; readonly title: string; readonly done: boolean }
export interface ObserverCardModel {
  readonly key: string; readonly icon: string; readonly title: string; readonly description: string; readonly enabled: boolean
}
export interface HistoryRowModel { readonly time: string; readonly text: string }
export interface LittleNoteItem { readonly id: string; readonly text: string }
export interface ScreenModel {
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
