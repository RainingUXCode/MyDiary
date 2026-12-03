/**
 * Coalescência de pinturas: no máximo uma pintura em andamento. Pedidos feitos durante ela não
 * enfileiram; só o último é guardado e roda quando a atual termina, e os intermediários são descartados.
 */
export interface PaintCoalescer {
  /** Pede uma pintura; substitui qualquer pedido que ainda não começou. */
  request(job: () => Promise<void>): void
  /** Há um pedido esperando a pintura atual terminar. */
  hasPending(): boolean
  /** Resolve quando não há pintura em andamento nem pedido pendente. */
  idle(): Promise<void>
}

export function createPaintCoalescer(onError: (error: unknown) => void): PaintCoalescer {
  let running = false
  let next: (() => Promise<void>) | null = null
  const waiters: (() => void)[] = []
  const pump = async (): Promise<void> => {
    running = true
    while (next) {
      const job = next
      next = null
      try { await job() } catch (error) { onError(error) }
    }
    running = false
    for (const resolve of waiters.splice(0)) resolve()
  }
  return {
    request(job) {
      next = job
      if (!running) void pump()
    },
    hasPending: () => next !== null,
    idle: () => running ? new Promise(resolve => waiters.push(resolve)) : Promise.resolve(),
  }
}
