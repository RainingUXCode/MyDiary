import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppCore } from './app-core'
import { TestClock, TestIds } from '../test-support'
import { MemoryDatabase, type DatabasePort, type DatabaseTransaction } from '../persistence/database'
import { ObserverPreferences } from './observer-preferences'
import { BackupService } from '../persistence/backup'

let nextTestId = 1
const testIds = () => new TestIds(Array.from({ length: 300 }, () => `00000000-0000-4000-8000-${String(nextTestId++).padStart(12, '0')}`))
const options = (database: DatabasePort) => ({ database, ids: testIds(), clock: new TestClock() })
const open = (database: DatabasePort) => AppCore.open(options(database))

class FailingDatabase implements DatabasePort {
  failPut = false
  failTransaction = false
  private readonly delegate = new MemoryDatabase()
  get<T>(key: string) { return this.delegate.get<T>(key) }
  getAll(prefix?: string) { return this.delegate.getAll(prefix) }
  put(key: string, document: unknown, expectedRevision: number | null) {
    if (this.failPut) return Promise.reject(new DOMException('quota', 'QuotaExceededError'))
    return this.delegate.put(key, document, expectedRevision)
  }
  transaction<T>(operation: (tx: DatabaseTransaction) => T | Promise<T>) {
    if (this.failTransaction) return this.delegate.transaction(async (tx) => {
      const wrapped: DatabaseTransaction = { ...tx, put(key, record) { tx.put(key, record); throw new Error('abort injected') } }
      return operation(wrapped)
    })
    return this.delegate.transaction(operation)
  }
}

describe('AppCorePersistence', () => {
  describe('armazenamento persistente', () => {
    afterEach(() => { vi.unstubAllGlobals() })
    const stub = (answer: () => Promise<boolean>) => {
      const persist = vi.fn(answer)
      vi.stubGlobal('navigator', { storage: { persist } })
      return persist
    }

    it('não é pedido na abertura, só depois da primeira gravação, e uma vez', async () => {
      const persist = stub(async () => true)
      const app = await open(new MemoryDatabase())
      await app.flush()
      expect(persist).not.toHaveBeenCalled()
      app.service.createTask('Primeira'); await app.flush()
      app.service.createTask('Segunda'); await app.flush()
      expect(persist).toHaveBeenCalledTimes(1)
      await vi.waitFor(() => { expect(app.storagePersisted).toBe(true) })
      expect(app.shouldRemindBackup).toBe(false)
    })

    it.each<[string, (app: AppCore) => unknown]>([
      ['bilhete', app => app.notes.add('Bilhete')],
      ['preferência de observador', app => app.setObserverEnabled('COUNTER', false)],
    ])('a primeira gravação pode ser de %s', async (_name, write) => {
      const persist = stub(async () => false)
      const app = await open(new MemoryDatabase())
      await write(app); await app.flush()
      expect(persist).toHaveBeenCalledTimes(1)
      await vi.waitFor(() => { expect(app.shouldRemindBackup).toBe(true) })
    })

    it('gravação recusada por conflito não pede', async () => {
      const database = new MemoryDatabase()
      const stale = await open(database), other = await open(database)
      other.service.createTask('Na frente'); await other.flush()
      const persist = stub(async () => true)
      stale.service.createTask('Atrasada'); await stale.flush()
      expect(stale.lastSaveError()?.message).toBe('dados alterados em outra aba')
      expect(persist).not.toHaveBeenCalled()
    })

    it('a regravação da recuperação na abertura não conta como gravação da pessoa', async () => {
      const database = new MemoryDatabase()
      const first = await open(database)
      first.service.createTask('Um'); await first.flush()
      first.service.createTask('Dois'); await first.flush()
      await database.transaction(async tx => { tx.put('state', { revision: (await tx.get('state'))!.revision, document: 'lixo' }) })
      const persist = stub(async () => true)
      const app = await open(database)
      await app.flush(); await new Promise(resolve => setTimeout(resolve, 0))
      expect(persist).not.toHaveBeenCalled()
      app.service.createTask('Três'); await app.flush()
      expect(persist).toHaveBeenCalledTimes(1)
    })

    it('sem resposta (Firefox) não segura a gravação e fica indefinido', async () => {
      const persist = stub(() => new Promise<boolean>(() => {}))
      const app = await open(new MemoryDatabase())
      app.service.createTask('Gravada'); await app.flush()
      expect(persist).toHaveBeenCalledTimes(1)
      await new Promise(resolve => setTimeout(resolve, 600))
      expect(app.storagePersisted).toBeUndefined()
      expect(app.shouldRemindBackup).toBe(false)
    })
  })
  it('starts fresh without creating a state record', async () => {
    const db = new MemoryDatabase(); const app = await open(db)
    expect(app.service.tasks()).toEqual([])
    expect(await db.get('state')).toBeUndefined()
  })
  it('autosaves each task transition and keeps historical score after deletion', async () => {
    const db = new MemoryDatabase(); const app = await open(db); const task = app.service.createTask('a'); await app.flush()
    app.service.complete(task.id); await app.flush(); app.service.uncomplete(task.id); await app.flush(); app.service.delete(task.id); await app.flush()
    const state = await db.get<{ achievements: { scoredTaskIds: string[] }; tasks: unknown[] }>('state')
    expect(state?.document).toMatchObject({ tasks: [], achievements: { scoredTaskIds: [task.id] } })
  })
  it('writes a completion once and does not save again for its milestone event', async () => {
    const db = new MemoryDatabase(); const app = await open(db); const task = app.service.createTask('a'); await app.flush()
    const revision = (await db.get('state'))?.revision
    app.service.complete(task.id); await app.flush()
    expect((await db.get('state'))?.revision).toBe((revision ?? 0) + 1)
  })
  it('backs up the last valid state before each subsequent state write', async () => {
    const db = new MemoryDatabase(); const app = await open(db); const task = app.service.createTask('a'); await app.flush()
    app.service.complete(task.id); await app.flush()
    expect((await db.get('state:backup'))?.document).toMatchObject({ tasks: [expect.objectContaining({ completed: false })] })
  })
  it('restores tasks and identifiers after reopening', async () => {
    const db = new MemoryDatabase(); const first = await open(db); const task = first.service.createTask('Estudar'); await first.flush()
    const second = await open(db)
    expect(second.service.tasks()).toEqual([task])
  })
  it('restores score, history and observer projections', async () => {
    const db = new MemoryDatabase(); const first = await open(db)
    for (let index = 0; index < 3; index += 1) first.service.complete(first.service.createTask(`t${index}`).id)
    await first.flush(); const second = await open(db)
    expect(second.service.achievements().totalScored).toBe(3)
    expect(second.counter.label()).toBe('3 de 3')
    expect(second.history.entries()).toHaveLength(6)
  })
  it('does not score a restored task a second time', async () => {
    const db = new MemoryDatabase(); const first = await open(db); const task = first.service.createTask('x'); first.service.complete(task.id); await first.flush()
    const second = await open(db); second.service.uncomplete(task.id); second.service.complete(task.id); await second.flush()
    expect(second.service.achievements().totalScored).toBe(1)
  })
  it('continues milestone progress after deleting and reopening', async () => {
    const db = new MemoryDatabase(); const first = await open(db)
    for (let i = 0; i < 3; i += 1) { const task = first.service.createTask('x'); first.service.complete(task.id); first.service.delete(task.id) }
    await first.flush(); const second = await open(db); const task = second.service.createTask('next')
    second.service.complete(task.id); await second.flush()
    expect(second.service.achievements().totalScored).toBe(4)
  })
  it('restores maximum achievement without awarding a seventeenth point', async () => {
    const db = new MemoryDatabase(); const app = await open(db)
    for (let i = 0; i < 16; i += 1) { const task = app.service.createTask(`t${i}`); app.service.complete(task.id); app.service.delete(task.id) }
    await app.flush(); const second = await open(db); const task = second.service.createTask('extra'); second.service.complete(task.id); await second.flush()
    expect(second.service.achievements().totalScored).toBe(16)
  })
  it('restores without emitting events or rewriting a valid snapshot', async () => {
    const db = new MemoryDatabase(); const first = await open(db); first.service.createTask('x'); await first.flush()
    const revision = (await db.get('state'))?.revision; const second = await open(db)
    expect(second.bus.observerCount()).toBe(3)
    expect((await db.get('state'))?.revision).toBe(revision)
  })
  it('keeps repeated restarts stable', async () => {
    const db = new MemoryDatabase(); let app = await open(db); app.service.complete(app.service.createTask('x').id); await app.flush()
    for (let index = 0; index < 4; index += 1) { app = await open(db); await app.flush() }
    expect(app.service.achievements().totalScored).toBe(1)
  })
  it('persists observer preferences and restores them', async () => {
    const db = new MemoryDatabase(); const app = await open(db); app.setObserverEnabled('COUNTER', false); await app.flush()
    const second = await open(db)
    expect(second.observers.isEnabled('COUNTER')).toBe(false)
    expect(second.observers.isEnabled('HISTORY')).toBe(true)
  })
  it('keeps scoring independent from disabled observers', async () => {
    const db = new MemoryDatabase(); const app = await open(db)
    for (const kind of ['HISTORY', 'COUNTER', 'ACHIEVEMENTS'] as const) app.setObserverEnabled(kind, false)
    for (let i = 0; i < 3; i += 1) { const task = app.service.createTask('x'); app.service.complete(task.id) }
    await app.flush(); expect(app.service.achievements().totalScored).toBe(3)
  })
  it('resynchronizes a re-enabled observer before receiving future events', async () => {
    const db = new MemoryDatabase(); const app = await open(db); app.setObserverEnabled('HISTORY', false); app.setObserverEnabled('HISTORY', true)
    app.service.createTask('x'); await app.flush()
    expect(app.history.entries()).toHaveLength(1)
    expect((await open(db)).history.entries()).toHaveLength(1)
  })
  it('persists clearing history without clearing achievements', async () => {
    const db = new MemoryDatabase(); const app = await open(db); const task = app.service.createTask('x'); app.service.complete(task.id); await app.flush()
    app.clearHistory(); await app.flush(); const next = await open(db)
    expect(next.history.entries()).toEqual([]); expect(next.service.achievements().totalScored).toBe(1)
  })
  it('keeps the domain in memory after a quota failure and reports a retryable save error', async () => {
    const db = new FailingDatabase(); const app = await open(db); db.failPut = true
    const task = app.service.createTask('x'); await app.flush()
    expect(app.service.tasks()).toHaveLength(1); expect(app.lastSaveError()?.message).toContain('cheio')
    db.failPut = false; app.service.createTask('y'); await app.flush()
    expect(app.lastSaveError()).toBeUndefined(); expect((await db.get('state'))?.document).toMatchObject({ tasks: expect.arrayContaining([expect.objectContaining({ id: task.id })]) })
  })
  it('reports a settings write failure without reverting the in-memory preference', async () => {
    const db = new FailingDatabase(); const app = await open(db); db.failPut = true
    app.setObserverEnabled('COUNTER', false); await app.flush()
    expect(app.observers.isEnabled('COUNTER')).toBe(false); expect(app.lastSettingsSaveError()?.message).toContain('cheio')
  })
  it('does not start from empty data when the database cannot be reached', async () => {
    const inaccessible: DatabasePort = {
      get: async () => { throw new Error('denied') }, getAll: async () => { throw new Error('denied') },
      put: async () => { throw new Error('denied') }, transaction: async () => { throw new Error('denied') },
    }
    await expect(open(inaccessible)).rejects.toThrow('denied')
  })
  it('preserves corrupt state and recovers the last valid state backup', async () => {
    const db = new MemoryDatabase(); const app = await open(db); app.service.createTask('x'); await app.flush(); app.service.createTask('y'); await app.flush()
    const corrupt = await db.get('state'); await db.transaction(async (tx) => { tx.put('state', { revision: corrupt!.revision, document: '{broken' }) })
    const recovered = await open(db); await recovered.flush()
    expect(recovered.service.tasks()).toHaveLength(1)
    expect((await db.getAll('state:corrupt:')).length).toBe(1)
  })
  it('starts from a preserved empty state when no valid state backup exists', async () => {
    const db = new MemoryDatabase()
    await db.transaction(async (tx) => tx.put('state', { revision: 1, document: '{broken-json' }))
    const app = await open(db)
    expect(app.service.tasks()).toEqual([])
    expect(app.startupMessages[0]).toContain('state inválido preservado')
    expect(await db.getAll('state:corrupt:')).toHaveLength(1)
  })
  it('preserves corrupt settings and falls back to enabled defaults', async () => {
    const db = new MemoryDatabase(); const first = await open(db); first.service.createTask('mantida'); await first.flush()
    await db.transaction(async (tx) => tx.put('settings', { revision: 1, document: '{bad' }))
    const app = await open(db)
    expect(app.observers.isEnabled('COUNTER')).toBe(true); expect((await db.getAll('state:corrupt:')).length).toBe(1)
    expect(app.service.tasks()).toHaveLength(1)
  })
  it('never applies domain data that violates the score ledger invariants', async () => {
    const db = new MemoryDatabase(); await db.transaction(async (tx) => tx.put('state', { revision: 1, document: { formatVersion: 1, savedAt: '2026-01-01T00:00:00Z', tasks: [{ id: '00000000-0000-4000-8000-000000000001', title: 'invalid', completed: false, scored: true }], achievements: { scoredTaskIds: [] }, history: [], taskPage: 0 } }))
    const app = await open(db)
    expect(app.service.achievements().totalScored).toBe(0); expect((await db.getAll('state:corrupt:')).length).toBe(1)
  })
  it('heals the main state after recovering from its backup', async () => {
    const db = new MemoryDatabase(); const app = await open(db); app.service.createTask('x'); await app.flush(); app.service.createTask('y'); await app.flush()
    const current = await db.get('state'); await db.transaction(async (tx) => tx.put('state', { revision: current!.revision, document: 'broken' }))
    const restored = await open(db); await restored.flush()
    expect((await db.get('state'))?.document).toMatchObject({ tasks: [expect.objectContaining({ title: 'x' })] })
  })
  it('exports and imports all documents while excluding audio bytes', async () => {
    const db = new MemoryDatabase(); const app = await open(db); const task = app.service.createTask('x'); app.service.complete(task.id); await app.flush()
    app.setObserverEnabled('COUNTER', false); await app.flush(); await app.notes.add('bilhete')
    const backup = new BackupService(db, new TestClock()); const json = await backup.export(['trilha.ogg'])
    await db.transaction(async (tx) => { for (const key of ['state', 'settings', 'notes']) tx.delete(key) })
    await backup.import(json, true)
    expect(await db.get('state')).toBeDefined(); expect(await db.get('notes')).toMatchObject({ document: { notes: [{ text: 'bilhete' }] } })
    expect(JSON.parse(json).addedMusicNames).toEqual(['trilha.ogg'])
  })
})

void ObserverPreferences
