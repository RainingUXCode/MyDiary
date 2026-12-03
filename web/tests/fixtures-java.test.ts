import { describe, expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import { decodeNotes, decodeSettings, decodeState, encodeNotes, encodeSettings, encodeState } from '../src/persistence/documents'
import { BackupService } from '../src/persistence/backup'
import { MemoryDatabase } from '../src/persistence/database'

async function fixture(name: string): Promise<unknown> {
  return JSON.parse(await readFile(new URL(`./fixtures/java/${name}`, import.meta.url), 'utf8')) as unknown
}

describe('fixtures geradas pelos mappers Java', () => {
  it('lê o state.json Java sem mudar o formato versionado', async () => {
    const source = await fixture('state.json') as { savedAt: string }
    const state = decodeState(source)
    expect(state.domain.tasks).toHaveLength(2)
    expect(state.domain.scoredTaskIds).toHaveLength(1)
    expect(state.history[0]?.taskTitle).toBe('Ler capítulo')
    expect(state.taskPage).toBe(2)
    expect(encodeState(state, source.savedAt)).toEqual(source)
  })
  it('lê settings.json e ignora chaves obsoletas da Constelação', async () => {
    const source = await fixture('settings.json') as { formatVersion: number; observers: Record<string, unknown> }
    const preferences = decodeSettings({ ...source, observers: { ...source.observers, CONSTELLATION: false } })
    expect(preferences.isEnabled('COUNTER')).toBe(false)
    expect(preferences.isEnabled('HISTORY')).toBe(true)
    expect(encodeSettings(decodeSettings(source))).toEqual(source)
  })
  it('lê notes.json Java com os limites próprios do Little Notes', async () => {
    const source = await fixture('notes.json') as { notes: readonly { id: string; text: string }[] }
    const notes = decodeNotes(source)
    expect(notes).toHaveLength(2)
    expect(encodeNotes(notes)).toEqual(source)
  })
  it('importa o envelope de exemplo com os documentos completos gerados pelo Java', async () => {
    const source = await fixture('backup-envelope.example.json') as { documents: Record<string, unknown>; addedMusicNames: string[] }
    const database = new MemoryDatabase()
    await new BackupService(database, { instant: () => '2026-11-13T21:40:00Z' }).import(JSON.stringify(source), true)
    expect((await database.get('state'))?.document).toEqual(source.documents.state)
    expect((await database.get('settings'))?.document).toEqual(source.documents.settings)
    expect((await database.get('notes'))?.document).toEqual(source.documents.notes)
    expect(source.addedMusicNames).toEqual(['trilha-local.ogg'])
  })
})
