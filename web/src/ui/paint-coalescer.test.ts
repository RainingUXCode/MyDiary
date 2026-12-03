import { describe, expect, it } from 'vitest'
import { createPaintCoalescer } from './paint-coalescer'

/** Pintura falsa que só termina quando o teste manda. */
function controllablePaints() {
  const started: number[] = [], finished: number[] = []
  const releases: (() => void)[] = []
  const job = (id: number) => async () => {
    started.push(id)
    await new Promise<void>(resolve => releases.push(resolve))
    finished.push(id)
  }
  const releaseNext = async () => { releases.shift()?.(); await new Promise(resolve => setTimeout(resolve, 0)) }
  return { started, finished, job, releaseNext }
}

describe('coalescência de pinturas', () => {
  it('rajada durante uma pintura: só a primeira e a última rodam, uma de cada vez', async () => {
    const paints = controllablePaints()
    const coalescer = createPaintCoalescer(error => { throw error })
    for (let id = 0; id < 20; id++) coalescer.request(paints.job(id))
    expect(paints.started).toEqual([0])
    expect(coalescer.hasPending()).toBe(true)
    await paints.releaseNext()
    expect(paints.started).toEqual([0, 19])
    expect(coalescer.hasPending()).toBe(false)
    await paints.releaseNext()
    await coalescer.idle()
    expect(paints.finished).toEqual([0, 19])
  })

  it('várias rajadas seguidas nunca sobrepõem pinturas e sempre terminam na mais recente', async () => {
    const paints = controllablePaints()
    let active = 0, maxActive = 0
    const coalescer = createPaintCoalescer(error => { throw error })
    const tracked = (id: number) => async () => {
      active++; maxActive = Math.max(maxActive, active)
      try { await paints.job(id)() } finally { active-- }
    }
    let id = 0
    for (let burst = 0; burst < 5; burst++) {
      for (let k = 0; k < 7; k++) coalescer.request(tracked(id++))
      await paints.releaseNext()
    }
    while (paints.started.length > paints.finished.length) await paints.releaseNext()
    await coalescer.idle()
    expect(maxActive).toBe(1)
    expect(paints.finished.at(-1)).toBe(id - 1)
    expect(paints.started.length).toBeLessThanOrEqual(6)
  })

  it('uma falha não trava os pedidos seguintes', async () => {
    const errors: unknown[] = []
    const ran: string[] = []
    const coalescer = createPaintCoalescer(error => errors.push(error))
    coalescer.request(async () => { ran.push('falha'); throw new Error('x') })
    coalescer.request(async () => { ran.push('ok') })
    await coalescer.idle()
    expect(ran).toEqual(['falha', 'ok'])
    expect(errors).toHaveLength(1)
  })

  it('sem pintura em andamento, idle resolve imediatamente', async () => {
    await expect(createPaintCoalescer(() => {}).idle()).resolves.toBeUndefined()
  })
})
