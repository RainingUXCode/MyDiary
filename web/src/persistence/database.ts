import { DatabaseUnavailableError, normalizePersistenceError, RevisionConflictError } from './errors'

export interface StoredRecord<T> { readonly key: string; readonly revision: number; readonly document: T }
export type RecordValue = { readonly revision: number; readonly document: unknown; readonly valid?: boolean }

export interface DatabasePort {
  get<T>(key: string): Promise<StoredRecord<T> | undefined>
  getAll(prefix?: string): Promise<readonly StoredRecord<unknown>[]>
  put(key: string, document: unknown, expectedRevision: number | null): Promise<number>
  transaction<T>(operation: (tx: DatabaseTransaction) => T): Promise<T>
}

/** Cópias das músicas adicionadas (banco versão 2), por caminho da faixa. */
export interface TrackStorePort {
  putTrack(path: string, file: Blob): Promise<void>
  getTrack(path: string): Promise<Blob | undefined>
  deleteTrack(path: string): Promise<void>
  trackPaths(): Promise<readonly string[]>
}

export interface DatabaseTransaction {
  get(key: string): Promise<RecordValue | undefined>
  put(key: string, value: RecordValue): void
  delete(key: string): void
  keys(prefix?: string): Promise<readonly string[]>
}

const DB_NAME = 'mydiary'
const STORE_NAME = 'documents'
const TRACK_STORE = 'tracks'
const DB_VERSION = 2

export class IndexedDbDatabase implements DatabasePort, TrackStorePort {
  private opening?: Promise<IDBDatabase>

  async close(): Promise<void> {
    const db = await this.opening?.catch(() => undefined)
    db?.close()
    this.opening = undefined
  }

  private open(): Promise<IDBDatabase> {
    if (this.opening) return this.opening
    if (!globalThis.indexedDB) return Promise.reject(new DatabaseUnavailableError())
    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        // Só cria o que falta: os dados da versão 1 ficam como estão.
        for (const name of [STORE_NAME, TRACK_STORE]) {
          if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name)
        }
      }
      request.onsuccess = () => {
        const db = request.result
        db.onversionchange = () => { db.close(); this.opening = undefined }
        resolve(db)
      }
      request.onerror = () => reject(normalizePersistenceError(request.error))
      request.onblocked = () => reject(new DatabaseUnavailableError())
    }).catch((error: unknown) => { this.opening = undefined; throw normalizePersistenceError(error) })
    this.opening = opening
    return opening
  }

  private async tracks<T>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(TRACK_STORE, mode)
      const pending = request(tx.objectStore(TRACK_STORE))
      tx.oncomplete = () => resolve(pending.result)
      tx.onerror = () => reject(normalizePersistenceError(tx.error))
      tx.onabort = () => reject(normalizePersistenceError(tx.error))
    })
  }

  async putTrack(path: string, file: Blob): Promise<void> { await this.tracks('readwrite', store => store.put(file, path)) }
  getTrack(path: string): Promise<Blob | undefined> { return this.tracks('readonly', store => store.get(path) as IDBRequest<Blob | undefined>) }
  async deleteTrack(path: string): Promise<void> { await this.tracks('readwrite', store => store.delete(path)) }
  async trackPaths(): Promise<readonly string[]> { return (await this.tracks('readonly', store => store.getAllKeys())).map(String) }

  async get<T>(key: string): Promise<StoredRecord<T> | undefined> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const request = tx.objectStore(STORE_NAME).get(key)
      request.onsuccess = () => resolve(request.result ? { key, ...request.result as RecordValue } as StoredRecord<T> : undefined)
      request.onerror = () => reject(normalizePersistenceError(request.error))
      tx.onabort = () => reject(normalizePersistenceError(tx.error))
    })
  }

  async getAll(prefix = ''): Promise<readonly StoredRecord<unknown>[]> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const keys = store.getAllKeys()
      const values = store.getAll()
      tx.oncomplete = () => resolve(keys.result.flatMap((rawKey, index) => {
        const key = String(rawKey)
        return key.startsWith(prefix) ? [{ key, ...values.result[index] as RecordValue }] : []
      }))
      tx.onerror = () => reject(normalizePersistenceError(tx.error))
      tx.onabort = () => reject(normalizePersistenceError(tx.error))
    })
  }

  async put(key: string, document: unknown, expectedRevision: number | null): Promise<number> {
    return this.transaction(async (tx) => {
      const current = await tx.get(key)
      const revision = current?.revision ?? null
      if (revision !== expectedRevision) throw new RevisionConflictError()
      const nextRevision = (revision ?? 0) + 1
      if (current && current.valid !== false && key === 'state') tx.put('state:backup', { revision: current.revision, document: current.document })
      tx.put(key, { revision: nextRevision, document })
      return nextRevision
    })
  }

  async transaction<T>(operation: (tx: DatabaseTransaction) => T | Promise<T>): Promise<T> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      let value: T
      let operationError: unknown
      const adapter: DatabaseTransaction = {
        get(key) { return new Promise((resolve, reject) => {
          const request = store.get(key)
          request.onsuccess = () => resolve(request.result as RecordValue | undefined)
          request.onerror = () => reject(request.error)
        }) },
        put(key, record) { store.put(record, key) },
        delete(key) { store.delete(key) },
        keys(prefix = '') { return new Promise((resolve, reject) => {
          const request = store.getAllKeys()
          request.onsuccess = () => resolve((request.result as IDBValidKey[]).map(String).filter((key) => key.startsWith(prefix)))
          request.onerror = () => reject(request.error)
        }) },
      }
      Promise.resolve().then(() => operation(adapter)).then((result) => { value = result }, (error: unknown) => {
        operationError = error
        try { tx.abort() } catch { /* transaction already ended */ }
      })
      tx.oncomplete = () => resolve(value!)
      tx.onerror = () => reject(normalizePersistenceError(operationError ?? tx.error))
      tx.onabort = () => reject(operationError ?? normalizePersistenceError(tx.error))
    })
  }
}

export class MemoryDatabase implements DatabasePort, TrackStorePort {
  private readonly values = new Map<string, RecordValue>()
  private readonly files = new Map<string, Blob>()
  async putTrack(path: string, file: Blob): Promise<void> { this.files.set(path, file) }
  async getTrack(path: string): Promise<Blob | undefined> { return this.files.get(path) }
  async deleteTrack(path: string): Promise<void> { this.files.delete(path) }
  async trackPaths(): Promise<readonly string[]> { return [...this.files.keys()] }
  private queue: Promise<unknown> = Promise.resolve()
  async get<T>(key: string): Promise<StoredRecord<T> | undefined> {
    const value = this.values.get(key)
    return value ? { key, ...structuredClone(value) as RecordValue } as StoredRecord<T> : undefined
  }
  async getAll(prefix = ''): Promise<readonly StoredRecord<unknown>[]> {
    return [...this.values].filter(([key]) => key.startsWith(prefix)).map(([key, value]) => ({ key, ...structuredClone(value) }))
  }
  async put(key: string, document: unknown, expectedRevision: number | null): Promise<number> {
    return this.transaction(async (tx) => {
      const current = await tx.get(key)
      if ((current?.revision ?? null) !== expectedRevision) throw new RevisionConflictError()
      const next = (current?.revision ?? 0) + 1
      if (current && current.valid !== false && key === 'state') tx.put('state:backup', current)
      tx.put(key, { revision: next, document: structuredClone(document) })
      return next
    })
  }
  /** Uma transação de escrita por vez, como no IndexedDB: sem isso, gravações simultâneas se apagam. */
  transaction<T>(operation: (tx: DatabaseTransaction) => T | Promise<T>): Promise<T> {
    const result = this.queue.then(() => this.run(operation))
    this.queue = result.catch(() => undefined)
    return result
  }
  private async run<T>(operation: (tx: DatabaseTransaction) => T | Promise<T>): Promise<T> {
    const draft = new Map([...this.values].map(([key, value]) => [key, structuredClone(value)]))
    const tx: DatabaseTransaction = {
      get: async (key) => draft.get(key),
      put: (key, value) => { draft.set(key, structuredClone(value)) },
      delete: (key) => { draft.delete(key) },
      keys: async (prefix = '') => [...draft.keys()].filter((key) => key.startsWith(prefix)),
    }
    const result = await operation(tx)
    this.values.clear()
    for (const [key, value] of draft) this.values.set(key, value)
    return result
  }
}
