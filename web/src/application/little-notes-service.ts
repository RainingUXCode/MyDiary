import type { IdGenerator } from '../domain/model'
import { PersistenceError } from '../persistence/errors'
import { decodeNotes, encodeNotes, type Note } from '../persistence/documents'

export interface NotesRepositoryPort {
  load(): Promise<{ readonly notes: readonly Note[]; readonly revision: number; readonly warning?: string }>
  save(notes: readonly Note[]): Promise<number>
}

export class LittleNotesService {
  static readonly MAX_NOTES = 3
  private values: readonly Note[] = []
  private error?: PersistenceError
  private mutations: Promise<void> = Promise.resolve()
  private messages: readonly string[] = Object.freeze([])

  private readonly repository: NotesRepositoryPort
  private readonly ids: IdGenerator
  private constructor(repository: NotesRepositoryPort, ids: IdGenerator) { this.repository = repository; this.ids = ids }

  static async open(repository: NotesRepositoryPort, ids: IdGenerator): Promise<LittleNotesService> {
    const service = new LittleNotesService(repository, ids)
    const loaded = await repository.load()
    service.values = decodeNotes(encodeNotes(loaded.notes))
    service.messages = Object.freeze(loaded.warning ? [loaded.warning] : [])
    return service
  }

  notes(): readonly Note[] { return this.values }
  lastSaveError(): PersistenceError | undefined { return this.error }
  startupMessages(): readonly string[] { return this.messages }
  async flush(): Promise<void> { await this.mutations }

  add(text: string): Promise<Note> {
    return this.serialize(async () => {
      if (this.values.length >= LittleNotesService.MAX_NOTES) throw new RangeError('máximo de 3 bilhetes')
      const note = validate({ id: this.ids.next(), text })
      await this.commit([...this.values, note])
      return note
    })
  }

  update(id: string, text: string): Promise<void> {
    return this.serialize(async () => {
      const index = this.values.findIndex((note) => note.id === id)
      if (index < 0) return
      const next = [...this.values]
      next[index] = validate({ id, text })
      await this.commit(next)
    })
  }

  remove(id: string): Promise<boolean> {
    return this.serialize(async () => {
      const next = this.values.filter((note) => note.id !== id)
      if (next.length === this.values.length) return false
      await this.commit(next)
      return true
    })
  }

  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.mutations.then(operation)
    this.mutations = result.then(() => undefined, () => undefined)
    return result
  }

  private async commit(next: readonly Note[]): Promise<void> {
    try {
      await this.repository.save(Object.freeze([...next]))
      this.values = Object.freeze([...next])
      this.error = undefined
    } catch (error) {
      this.error = error as PersistenceError
      throw error
    }
  }
}

function validate(note: Note): Note {
  if (!note.id.trim() || !note.text.trim()) throw new TypeError('bilhete vazio')
  if (note.text.length > 60) throw new RangeError('bilhete excede 60 caracteres')
  return Object.freeze({ id: note.id, text: note.text })
}
