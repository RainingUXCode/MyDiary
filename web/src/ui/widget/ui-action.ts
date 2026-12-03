/** Botões com hover e pressionado (os do player entram na etapa de áudio). */
export type ButtonId = 'NAV_LIST' | 'NAV_ALERTS' | 'NAV_RECORD' | 'ADD' | 'CLEAR' | 'TASK_PAGE_PREVIOUS' | 'TASK_PAGE_NEXT'

export type ActionType = ButtonId
  | 'TOGGLE_TASK' | 'DELETE_TASK' | 'TOGGLE_OBSERVER' | 'SUBMIT'
  | 'NOTE_ADD' | 'NOTE_EDIT' | 'NOTE_DELETE' | 'NOTE_SUBMIT' | 'NOTE_CANCEL'
  /** Só identifica o campo de texto na ordem de foco; não é um comando. */
  | 'FOCUS_FIELD'
  /** Dica ao usuário (a chave é o texto). */
  | 'HINT'
  /** Rola o histórico; a chave é o deslocamento em linhas, "home" ou "end". */
  | 'SCROLL_HISTORY'

/** Pedido do usuário. `key` é a chave do modelo (nunca um índice de linha). */
export interface UiAction { readonly type: ActionType; readonly key: string }

export const NEW_NOTE_ID = '__new_note__'

export const action = (type: ActionType, key = ''): UiAction => ({ type, key })

export const sameAction = (a: UiAction | undefined, b: UiAction | undefined): boolean =>
  a === undefined || b === undefined ? a === b : a.type === b.type && a.key === b.key

const ITEMS: ReadonlySet<ActionType> = new Set(['TOGGLE_TASK', 'DELETE_TASK', 'TOGGLE_OBSERVER', 'NOTE_ADD', 'NOTE_EDIT', 'NOTE_DELETE'])

/** Itens com hover e pressionado próprios (checkbox, X, interruptor, bilhetes). */
export const isItem = (value: UiAction): boolean => ITEMS.has(value.type)
