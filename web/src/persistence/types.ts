import type { DomainState } from '../domain/model'
import type { HistoryEntry } from '../observer/history-observer'

export interface AppSnapshot { readonly domain: DomainState; readonly history: readonly HistoryEntry[]; readonly taskPage: number }
