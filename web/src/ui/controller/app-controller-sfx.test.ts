import { beforeEach, describe, expect, it } from 'vitest'
import { AppCore } from '../../application/app-core'
import { FixedClock, SequenceIdGenerator } from '../../application/ports'
import { FakeBackend } from '../../music/fake-backend'
import { MusicPlayer } from '../../music/music-player'
import { emptyPlayer } from '../../music/player-engine'
import { MemoryDatabase } from '../../persistence/database'
import { PersistenceError } from '../../persistence/errors'
import { defaultSfxPreferences, SfxService, type SfxEffect } from '../../sfx/sfx-service'
import { TextInput } from '../widget/text-input'
import { action } from '../widget/ui-action'
import { AppController } from './app-controller'
import { PlayerUi } from './player-ui'

let log: SfxEffect[], broken: boolean, sfx: SfxService, controller: AppController, input: TextInput

beforeEach(async () => {
  log = []; broken = false
  const ids = new SequenceIdGenerator(Array.from({ length: 100 }, (_v, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`))
  const app = await AppCore.open({ database: new MemoryDatabase(), ids, clock: new FixedClock('2026-11-13T21:40:00.000Z', 1000) })
  sfx = new SfxService({ play: effect => { log.push(effect) } }, { save: async () => { if (broken) throw new PersistenceError('cheio') } }, defaultSfxPreferences())
  input = new TextInput()
  controller = new AppController(app, input, new TextInput(), () => { }, { scheduler: () => { }, time: () => '18:40', sfx })
})
const add = (title: string) => { input.setText(title); controller.handle(action('ADD')) }
const taskId = (i: number) => controller.model().tasks[i]!.id
const tick = () => new Promise(resolve => setTimeout(resolve, 0))

describe('efeitos sonoros do controlador (AppControllerSfxTest)', () => {
  it('criar e paginar têm seu som; ação inválida é silenciosa', () => {
    for (let i = 1; i <= 7; i++) add(`t${i}`)
    expect(log.filter(e => e === 'CREATE').length).toBe(7)
    log.length = 0
    controller.handle(action('TASK_PAGE_PREVIOUS')); controller.handle(action('TASK_PAGE_PREVIOUS')); add('   ')
    expect(log).toEqual(['PAGE'])
  })
  it('concluir toca complete e a medalha vence no quarto marco', () => {
    for (let i = 1; i <= 4; i++) add(`t${i}`)
    log.length = 0
    for (let i = 0; i < 4; i++) controller.handle(action('TOGGLE_TASK', taskId(i)))
    expect(log).toEqual(['COMPLETE', 'COMPLETE', 'COMPLETE', 'MEDAL'])
  })
  it('desmarcar, interruptor e excluir clicam; desligar é silencioso e ligar clica', () => {
    add('a'); controller.handle(action('TOGGLE_TASK', taskId(0))); log.length = 0
    controller.handle(action('TOGGLE_TASK', taskId(0)))
    controller.handle(action('TOGGLE_OBSERVER', 'COUNTER'))
    controller.handle(action('DELETE_TASK', taskId(0)))
    expect(log).toEqual(['CLICK', 'CLICK', 'CLICK'])
    log.length = 0
    controller.handle(action('SFX_TOGGLE'))
    expect([sfx.preferences().enabled, log]).toEqual([false, []])
    controller.handle(action('SFX_TOGGLE'))
    expect(log).toEqual(['CLICK'])
  })
  it('o volume dos efeitos é independente, silencioso e bloqueado quando desligado', () => {
    controller.handle(action('SFX_VOLUME', 'set:0.75'))
    controller.handle(action('SFX_VOLUME', '+'))
    expect([sfx.preferences().volume, log, controller.model().player?.sfxVolume]).toEqual([0.85, [], 0.85])
    controller.handle(action('SFX_TOGGLE'))
    controller.handle(action('SFX_VOLUME', 'set:0.10'))
    expect(sfx.preferences()).toEqual({ enabled: false, volume: 0.85 })
  })
  it('falha ao salvar os efeitos avisa no rodapé', async () => {
    broken = true
    controller.handle(action('SFX_VOLUME', '+'))
    await tick()
    expect(controller.model().feedback.notice).toBe('Não foi possível salvar as preferências de efeitos sonoros')
    expect(sfx.preferences().volume).toBe(0.3)
  })
  it('player: botões clicam quando algo muda; rolagem e slider não; navegar fecha o painel', async () => {
    const music = new MusicPlayer(new FakeBackend(), { save: async () => { } }, { put: async () => { }, delete: async () => { } }, emptyPlayer())
    const ui = new PlayerUi(music, async () => [{ name: 'a.mp3', blob: new Blob(['a']) }], (t, w) => controller.notifyUser(t, w))
    controller.attachPlayer(ui)
    controller.handle(action('PLAYER_TOGGLE'))
    expect(log).toEqual([])
    log.length = 0
    controller.handle(action('PLAYER_ADD'))
    await music.flush(); await tick(); await tick()
    expect([log, controller.model().player?.panelOpen]).toEqual([['CLICK'], true])
    log.length = 0
    controller.handle(action('PLAYER_VOLUME', 'set:0.20')); controller.handle(action('PLAYER_SCROLL', '1'))
    expect(log).toEqual([])
    controller.handle(action('PLAYER_TOGGLE'))
    controller.handle(action('NAV_ALERTS'))
    expect([log, controller.model().player?.panelOpen, controller.model().player?.playing]).toEqual([['CLICK', 'CLICK'], false, true])
  })
})
