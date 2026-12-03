import { describe, expect, it } from 'vitest'
import { AppCore } from '../../application/app-core'
import { FixedClock, SequenceIdGenerator } from '../../application/ports'
import { FakeBackend } from '../../music/fake-backend'
import { MusicPlayer } from '../../music/music-player'
import { emptyPlayer } from '../../music/player-engine'
import { MemoryDatabase } from '../../persistence/database'
import { noEffects, type EffectSink } from '../anim/effect-layer'
import { TextInput } from '../widget/text-input'
import { action } from '../widget/ui-action'
import { AppController } from './app-controller'
import { PlayerUi } from './player-ui'

/* AppControllerEffectsTest: efeitos só para fatos reais, nunca repetidos, e sem interferir na pontuação ou na gravação. */

function recorder() {
  const log: string[] = []
  const state = { failing: false }
  const rec = (entry: string) => { log.push(entry); if (state.failing) throw new Error('animação com defeito') }
  const sink: EffectSink = {
    musicState: playing => rec(playing ? 'play' : 'pause'),
    taskCreated: () => rec('created'),
    taskCompleted: () => rec('completed'),
    taskDeleted: (snapshot, slot) => rec(`deleted:${snapshot.title}@${slot}`),
    star: n => rec(`star${n}`),
    medal: tier => rec(`medal:${tier}`),
  }
  return { log, state, sink }
}

class FailingDatabase extends MemoryDatabase {
  failing = false
  override put(...args: Parameters<MemoryDatabase['put']>): Promise<number> {
    return this.failing ? Promise.reject(new DOMException('quota', 'QuotaExceededError')) : super.put(...args)
  }
}

async function world(effects: EffectSink = noEffects, database: MemoryDatabase = new MemoryDatabase()) {
  const ids = new SequenceIdGenerator(Array.from({ length: 300 }, (_v, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`))
  const open = async () => {
    const app = await AppCore.open({ database, ids, clock: new FixedClock('2026-11-13T21:40:00.000Z', 1000) })
    const input = new TextInput()
    const controller = new AppController(app, input, new TextInput(), () => { }, { scheduler: () => { }, time: () => '18:40', effects })
    return { app, input, controller }
  }
  let current = await open()
  const settle = async () => { for (let i = 0; i < 5; i++) { await current.app.flush(); await new Promise(resolve => setTimeout(resolve, 0)) } }
  const w = {
    get app() { return current.app },
    get controller() { return current.controller },
    model: () => current.controller.model(),
    add: (title: string) => { current.input.setText(title); current.controller.handle(action('ADD')) },
    toggle: (i: number) => current.controller.handle(action('TOGGLE_TASK', current.controller.model().tasks[i]!.id)),
    remove: (i: number) => current.controller.handle(action('DELETE_TASK', current.controller.model().tasks[i]!.id)),
    settle,
    restart: async () => { await settle(); current = await open() },
  }
  return w
}
type World = Awaited<ReturnType<typeof world>>

/** Cria, conclui e exclui uma tarefa nova: cada uma vale um marco inédito. */
const earnOne = (w: World, title: string) => {
  w.add(title)
  w.toggle(w.model().tasks.length - 1)
  w.remove(w.model().tasks.length - 1)
}
const marks = (log: readonly string[]) => log.filter(e => e.startsWith('star') || e.startsWith('medal'))

describe('efeitos do controlador (AppControllerEffectsTest)', () => {
  it('criar, concluir e excluir pedem cada um o seu efeito', async () => {
    const r = recorder(), w = await world(r.sink)
    w.add('a'); w.add('b')
    expect(r.log).toEqual(['created', 'created'])
    r.log.length = 0
    w.toggle(1)
    expect(r.log).toContain('completed')
    r.log.length = 0
    w.remove(0)
    expect(r.log).toEqual(['deleted:a@0'])
  })
  it('desmarcar e ações recusadas não produzem efeito', async () => {
    const r = recorder(), w = await world(r.sink)
    w.add('a'); w.toggle(0); r.log.length = 0
    w.toggle(0)
    w.add('   ')
    w.controller.handle(action('DELETE_TASK', 'inexistente'))
    w.controller.handle(action('TOGGLE_TASK', '11111111-1111-4111-8111-111111111111'))
    expect(r.log).toEqual([])
  })
  it('a sétima tarefa, em página nova, tem o efeito de criação', async () => {
    const r = recorder(), w = await world(r.sink)
    for (let i = 1; i <= 6; i++) w.add(`t${i}`)
    r.log.length = 0
    w.add('sétima')
    expect(r.log).toEqual(['created'])
  })
  it('excluir a última linha de uma página não anima um fantasma em outra', async () => {
    const r = recorder(), w = await world(r.sink)
    for (let i = 1; i <= 7; i++) w.add(`t${i}`)
    r.log.length = 0
    w.remove(0)
    expect(r.log).toEqual([])
  })
  it('estrelas são comemoradas uma vez cada, com o número, e depois o bronze', async () => {
    const r = recorder(), w = await world(r.sink)
    for (const t of 'abcd') w.add(t)
    r.log.length = 0
    for (let i = 0; i < 4; i++) w.toggle(i)
    expect(marks(r.log)).toEqual(['star1', 'star2', 'star3', 'medal:BRONZE'])
  })
  it('desmarcar e remarcar nunca comemora de novo', async () => {
    const r = recorder(), w = await world(r.sink)
    w.add('a'); w.toggle(0); r.log.length = 0
    for (let i = 0; i < 6; i++) w.toggle(0)
    expect([marks(r.log), w.app.service.achievements().totalScored]).toEqual([[], 1])
  })
  it('medalhas e conquista máxima têm comemoração própria', async () => {
    const r = recorder(), w = await world(r.sink)
    for (let i = 1; i <= 16; i++) earnOne(w, `t${i}`)
    expect(r.log.filter(e => e.startsWith('medal'))).toEqual(['medal:BRONZE', 'medal:SILVER', 'medal:GOLD', 'medal:MAX'])
    expect(r.log.filter(e => e.startsWith('star')).length).toBe(12)
  })
  it('reabrir nunca repete comemorações antigas', async () => {
    const r = recorder(), w = await world(r.sink)
    for (let i = 1; i <= 5; i++) earnOne(w, `t${i}`)
    expect(r.log.length).toBeGreaterThan(0)
    r.log.length = 0
    await w.restart()
    w.model()
    w.controller.handle(action('NAV_ALERTS')); w.controller.handle(action('NAV_LIST'))
    expect(r.log).toEqual([])
    w.add('novo'); w.toggle(0)
    expect(r.log.slice(0, 3)).toEqual(['created', 'completed', 'star2'])
  })
  it('com o observador de Conquistas desligado não há show, mas pontua', async () => {
    const r = recorder(), w = await world(r.sink)
    w.controller.handle(action('TOGGLE_OBSERVER', 'ACHIEVEMENTS'))
    w.add('a'); r.log.length = 0
    w.toggle(0)
    expect([marks(r.log), w.app.service.achievements().totalScored]).toEqual([[], 1])
  })
  it('efeito com defeito não afeta pontuação, estado nem gravação', async () => {
    const r = recorder(), w = await world(r.sink)
    r.state.failing = true
    w.add('a'); w.toggle(0); w.add('b'); w.remove(1)
    const check = () => expect([w.model().tasks.length, w.model().tasks[0]!.done, w.app.service.achievements().totalScored]).toEqual([1, true, 1])
    check()
    await w.settle()
    expect(w.model().feedback.warning).toBe(false)
    await w.restart()
    check()
  })
  it('efeitos não mudam o que é salvo e restaurado', async () => {
    const play = async (effects: EffectSink) => {
      const w = await world(effects)
      w.add('a'); w.toggle(0); w.add('b'); w.remove(1)
      await w.restart()
      return [w.model().tasks.map(t => [t.title, t.done]), w.app.service.achievements().totalScored, w.model().history.map(h => h.text)]
    }
    expect(await play(recorder().sink)).toEqual(await play(noEffects))
  })
  it('falha ao salvar ainda anima, mas não finge que gravou', async () => {
    const r = recorder(), database = new FailingDatabase(), w = await world(r.sink, database)
    database.failing = true
    w.add('a')
    expect(r.log).toEqual(['created'])
    await w.settle()
    expect(w.model().feedback.warning).toBe(true)
  })
  it('o player pede o anel só quando passa a tocar ou pausa, e a falha dele é ignorada', async () => {
    const r = recorder()
    const music = new MusicPlayer(new FakeBackend(), { save: async () => { } }, { put: async () => { }, delete: async () => { } }, emptyPlayer())
    const ui = new PlayerUi(music, async () => [{ name: 'a.wav', blob: new Blob(['a']) }], () => { }, r.sink)
    await ui.handle(action('PLAYER_ADD'))
    ui.handle(action('PLAYER_TOGGLE')); ui.onMusicChanged(); ui.handle(action('PLAYER_VOLUME', '+'))
    ui.handle(action('PLAYER_TOGGLE'))
    expect(r.log).toEqual(['play', 'pause'])
    r.state.failing = true
    expect(ui.handle(action('PLAYER_TOGGLE'))).toBe(true)
    expect(ui.model().playing).toBe(true)
  })
})
