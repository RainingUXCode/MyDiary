/** Botões com hover e pressionado. */
export type ButtonId = 'NAV_LIST' | 'NAV_ALERTS' | 'NAV_RECORD' | 'ADD' | 'CLEAR' | 'TASK_PAGE_PREVIOUS' | 'TASK_PAGE_NEXT'
  | 'PLAYER_PREVIOUS' | 'PLAYER_TOGGLE' | 'PLAYER_NEXT' | 'PLAYER_PANEL' | 'PLAYER_ADD'

export type ActionType = ButtonId
  | 'TOGGLE_TASK' | 'DELETE_TASK' | 'TOGGLE_OBSERVER' | 'SUBMIT'
  | 'NOTE_ADD' | 'NOTE_EDIT' | 'NOTE_DELETE' | 'NOTE_SUBMIT' | 'NOTE_CANCEL'
  /** Só identifica o campo de texto na ordem de foco; não é um comando. */
  | 'FOCUS_FIELD'
  /** Dica ao usuário (a chave é o texto). */
  | 'HINT'
  /** Rola o histórico; a chave é o deslocamento em linhas, "home" ou "end". */
  | 'SCROLL_HISTORY'
  /** Player: a chave é o caminho da faixa (PLAY/REMOVE/UP/DOWN), "+"/"-"/"set:0.55" (VOLUME) ou o deslocamento (SCROLL). */
  | 'PLAYER_PLAY' | 'PLAYER_REMOVE' | 'PLAYER_UP' | 'PLAYER_DOWN' | 'PLAYER_REPEAT' | 'PLAYER_VOLUME' | 'PLAYER_SCROLL'
  /** Preferências independentes dos efeitos sonoros. */
  | 'SFX_TOGGLE' | 'SFX_VOLUME'

/** Pedido do usuário. `key` é a chave do modelo (nunca um índice de linha). */
export interface UiAction { readonly type: ActionType; readonly key: string }

export const NEW_NOTE_ID = '__new_note__'

export const action = (type: ActionType, key = ''): UiAction => ({ type, key })

export const sameAction = (a: UiAction | undefined, b: UiAction | undefined): boolean =>
  a === undefined || b === undefined ? a === b : a.type === b.type && a.key === b.key

const ITEMS: ReadonlySet<ActionType> = new Set(['TOGGLE_TASK', 'DELETE_TASK', 'TOGGLE_OBSERVER', 'NOTE_ADD', 'NOTE_EDIT', 'NOTE_DELETE',
  'PLAYER_PLAY', 'PLAYER_REMOVE', 'PLAYER_UP', 'PLAYER_DOWN', 'PLAYER_REPEAT', 'SFX_TOGGLE'])

/** Itens com hover e pressionado próprios (checkbox, X, interruptor, bilhetes). */
export const isItem = (value: UiAction): boolean => ITEMS.has(value.type)
  || ((value.type === 'PLAYER_VOLUME' || value.type === 'SFX_VOLUME') && (value.key === '+' || value.key === '-'))

export const isPlayerAction = (value: UiAction): boolean => value.type.startsWith('PLAYER_')
