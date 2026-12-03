import { describe, expect, it } from 'vitest'
import { LittleNotesService } from './little-notes-service'
import { TestIds } from '../test-support'
import type { Note } from '../persistence/documents'

class NotesMemory {
  values: readonly Note[] = []
  async load() { return { notes: this.values, revision: 0 } }
  async save(notes: readonly Note[]) { this.values = notes; return 1 }
}

describe('LittleNotesService', () => {
  it('accepts at most three notes', async () => {
    const repo = new NotesMemory(); const service = await LittleNotesService.open(repo, new TestIds(['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000004']))
    await service.add('um'); await service.add('dois'); await service.add('três')
    expect(service.notes()).toHaveLength(3)
    await expect(service.add('quatro')).rejects.toThrow('máximo de 3')
  })
  it('accepts sixty characters but rejects sixty-one', async () => {
    const service = await LittleNotesService.open(new NotesMemory(), new TestIds(['00000000-0000-4000-8000-000000000001']))
    const note = await service.add('x'.repeat(60))
    expect(note.text).toHaveLength(60)
    await expect(service.update(note.id, 'x'.repeat(61))).rejects.toThrow('60 caracteres')
  })
  it('serializes rapid note operations so no bilhete is overwritten', async () => {
    let release: (() => void) | undefined
    let writes = 0
    const repo = {
      values: [] as readonly Note[],
      async load() { return { notes: this.values, revision: 0 } },
      async save(notes: readonly Note[]) {
        writes += 1
        if (writes === 1) await new Promise<void>((resolve) => { release = resolve })
        this.values = notes
        return writes
      },
    }
    const service = await LittleNotesService.open(repo, new TestIds(['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002']))
    const one = service.add('um'); const two = service.add('dois')
    await Promise.resolve(); release?.(); await Promise.all([one, two])
    expect(service.notes().map((note) => note.text)).toEqual(['um', 'dois'])
    expect(writes).toBe(2)
  })
})
