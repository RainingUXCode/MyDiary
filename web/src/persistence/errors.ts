export class PersistenceError extends Error {
  constructor(message: string, options?: ErrorOptions) { super(message, options); this.name = 'PersistenceError' }
}

/** Texto do rodapé quando outra aba gravou antes: tentar de novo nesta não adianta. */
export const CONFLICT_NOTICE = 'Dados alterados em outra aba. Recarregue a página.'

export class RevisionConflictError extends PersistenceError {
  constructor() { super('dados alterados em outra aba'); this.name = 'RevisionConflictError' }
}

export class QuotaExceededPersistenceError extends PersistenceError {
  constructor(options?: ErrorOptions) { super('armazenamento do navegador cheio', options); this.name = 'QuotaExceededPersistenceError' }
}

export class DatabaseUnavailableError extends PersistenceError {
  constructor(options?: ErrorOptions) { super('banco de dados inacessível', options); this.name = 'DatabaseUnavailableError' }
}

export function normalizePersistenceError(error: unknown): PersistenceError {
  if (error instanceof PersistenceError) return error
  if (error instanceof DOMException && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
    return new QuotaExceededPersistenceError({ cause: error })
  }
  return new DatabaseUnavailableError({ cause: error instanceof Error ? error : undefined })
}
