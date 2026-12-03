import { beforeEach, describe, expect, it } from 'vitest'
import {
  COMPLETE_MS, CREATE_MS, easeOutBack, easeOutCubic, EffectLayer, LIMIT, MAX_MS, MEDAL_MS, progressAt, STAR_MS,
} from './effect-layer'

let now: number, fx: EffectLayer

beforeEach(() => { now = 1000; fx = new EffectLayer(() => now) })

describe('EffectLayer (EffectLayerTest)', () => {
  it('começa parado', () => {
    expect([fx.isActive(), fx.active().length]).toEqual([false, 0])
  })
  it('o efeito dura o seu tempo e some', () => {
    fx.taskCreated('a')
    now += CREATE_MS - 1
    expect(fx.isActive()).toBe(true)
    now += 1
    expect(fx.isActive()).toBe(false)
  })
  it('o progresso vai de 0 a 1 e não passa disso', () => {
    fx.taskCompleted('a')
    const effect = fx.active()[0]!
    expect(fx.progress(effect)).toBe(0)
    now += COMPLETE_MS / 2
    expect(fx.progress(effect)).toBeCloseTo(.5)
    now += 10_000
    expect([fx.progress(effect), progressAt(effect, 0)]).toEqual([1, 0])
  })
  it('as durações acompanham a comemoração', () => {
    fx.star(1); fx.medal('BRONZE'); fx.medal('MAX')
    expect(fx.active().map(e => e.duration)).toEqual([STAR_MS, MEDAL_MS, MAX_MS])
    expect([CREATE_MS, COMPLETE_MS, STAR_MS, MEDAL_MS, MAX_MS]).toEqual([320, 650, 1500, 2800, 3600])
  })
  it('a linha excluída guarda a cópia e a posição', () => {
    fx.taskDeleted({ id: 'id1', title: 'título', done: true }, 3)
    expect(fx.active()[0]).toMatchObject({ kind: 'TASK_DELETED', slot: 3, ghost: { title: 'título' } })
  })
  it('o efeito de linha é o mais recente daquela tarefa e tipo', () => {
    fx.taskCreated('a'); now += 100; fx.taskCreated('b'); fx.taskCreated('a')
    expect(fx.rowEffect('a', 'TASK_CREATED')?.start).toBe(1100)
    expect([fx.rowEffect('a', 'TASK_COMPLETED'), fx.rowEffect('zzz', 'TASK_CREATED')]).toEqual([undefined, undefined])
  })
  it('rajadas têm teto', () => {
    for (let i = 0; i < 200; i++) fx.taskCompleted(`t${i}`)
    expect([fx.active().length, LIMIT, fx.active()[0]!.key]).toEqual([24, 24, 't176'])
  })
  it('cada efeito novo avisa a tela, e limpar remove tudo', () => {
    let calls = 0
    fx.setOnActivate(() => { calls++ })
    fx.star(2); fx.taskCreated('a'); fx.musicState(false)
    expect(calls).toBe(3)
    fx.clear()
    expect(fx.isActive()).toBe(false)
  })
  it('as curvas chegam às pontas', () => {
    expect(easeOutBack(0)).toBeCloseTo(0)
    expect(easeOutBack(1)).toBeCloseTo(1)
    expect(easeOutBack(.7)).toBeGreaterThan(1)
    expect([easeOutCubic(0), easeOutCubic(1)]).toEqual([0, 1])
  })
})
