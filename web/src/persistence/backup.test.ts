import { describe, expect, it } from 'vitest'
import { BackupService } from './backup'
import { MemoryDatabase } from './database'
import { DatabaseUnavailableError, QuotaExceededPersistenceError, normalizePersistenceError } from './errors'
import { TestClock } from '../test-support'
import { DocumentRepository, decodeState } from './documents'
import { domainState } from '../domain/model'

describe('BackupService', () => {
  it('requires explicit confirmation and refuses truncated or future envelopes without writes', async () => {
    const database = new MemoryDatabase()
    const service = new BackupService(database, new TestClock())
    const valid = await service.export(['local.ogg'])
    await expect(service.import(valid, false)).rejects.toThrow('confirmação explícita')
    await expect(service.import(valid.slice(0, -3), true)).rejects.toThrow('inválido ou truncado')
    await expect(service.import(JSON.stringify({ ...JSON.parse(valid), formatVersion: 99 }), true)).rejects.toThrow('versão futura')
    expect((await database.getAll()).length).toBe(0)
  })

  it('keeps the last complete pre-import snapshot until a successful subsequent import', async () => {
    const database = new MemoryDatabase()
    const backup = new BackupService(database, new TestClock())
    const envelope = JSON.parse(await backup.export())
    await database.put('state', envelope.documents.state, null)
    await database.put('settings', envelope.documents.settings, null)
    await database.put('notes', envelope.documents.notes, null)
    const snapshotBeforeImport = await Promise.all(['state', 'settings', 'notes'].map((key) => database.get(key)))
    await backup.import(JSON.stringify(envelope), true)
    const full = await database.get<{ documents: Record<string, unknown> }>('import:backup')
    expect(full?.document.documents).toEqual({
      state: { revision: snapshotBeforeImport[0]?.revision, document: snapshotBeforeImport[0]?.document },
      settings: { revision: snapshotBeforeImport[1]?.revision, document: snapshotBeforeImport[1]?.document },
      notes: { revision: snapshotBeforeImport[2]?.revision, document: snapshotBeforeImport[2]?.document },
    })
  })
  it('limits preserved corrupt documents to the three newest copies', async () => {
    const database = new MemoryDatabase()
    const repository = new DocumentRepository(database, () => '2026-12-02T10:00:00.000Z')
    for (let revision = 1; revision <= 4; revision += 1) {
      await database.transaction(async (tx) => tx.put('state', { revision, document: `{invalid-${revision}` }))
      await repository.load('state', decodeState, { domain: domainState([], []), history: [], taskPage: 0 })
    }
    expect(await database.getAll('state:corrupt:')).toHaveLength(3)
  })
})

describe('erros de persistência', () => {
  it('separa cota cheia de banco inacessível', () => {
    expect(normalizePersistenceError(new DOMException('full', 'QuotaExceededError'))).toBeInstanceOf(QuotaExceededPersistenceError)
    expect(normalizePersistenceError(new Error('locked'))).toBeInstanceOf(DatabaseUnavailableError)
    expect(normalizePersistenceError(new DOMException('full', 'QuotaExceededError')).message).not.toBe(new DatabaseUnavailableError().message)
  })
})
