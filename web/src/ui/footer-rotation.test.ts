import { describe, expect, it } from 'vitest'
import { FooterRotation, footerDisplayText, footerMarqueeOffset, minimumVisibleMillis, PERIOD_MS as P, SLIDE_MS as F } from './footer-rotation'
import { NO_PLAYER, type PlayerModel, type ScreenModel } from './screen-model'

const screen = (footerMessage: string, notice = '') => ({ footerMessage, feedback: { notice, warning: false, fieldHighlight: false, placeholder: '' } }) as ScreenModel
const player = (playing: boolean): PlayerModel => ({ ...NO_PLAYER, available: true, playing, paused: !playing, title: 'Sweet Morning', rows: [{ path: '/m/a.mp3', title: 'Sweet Morning', available: true, current: true }] })
const NOW = '♪ Now Playing: Sweet Morning'

describe('alternância do rodapé (FooterRotationTest)', () => {
  it('sem música só a notificação, para sempre', () => {
    const r = new FooterRotation(), m = screen('Tarefa concluída!')
    expect(r.update(0, m, NO_PLAYER).current.text).toBe('Tarefa concluída!')
    expect(r.update(60 * P, m, player(false)).current.text).toBe('Tarefa concluída!')
    expect(new FooterRotation().update(0, screen(''), NO_PLAYER).current).toEqual({ text: 'Nenhum evento ainda', kind: 'PLACEHOLDER' })
  })
  it('tocando alterna a cada seis segundos; pausar volta à notificação', () => {
    const r = new FooterRotation(), m = screen('Tarefa concluída!'), t = 20 * P
    r.update(0, m, NO_PLAYER)
    expect(r.update(t, m, player(true)).current.text).toBe(NOW)
    expect(r.update(t + P - 1, m, player(true)).current.text).toBe(NOW)
    expect(r.untilSwitch(t + P - 1)).toBe(1)
    expect(r.update(t + P, m, player(true)).current.text).toBe('Tarefa concluída!')
    expect(r.update(t + 2 * P, m, player(true)).current.text).toBe(NOW)
    expect(r.update(t + 2 * P + 10, m, player(false)).current.text).toBe('Tarefa concluída!')
    expect(r.untilSwitch(t + 2 * P + 10)).toBeUndefined()
  })
  it('notificação nova aparece na hora e fica pelo menos seis segundos', () => {
    const r = new FooterRotation(), t = 30 * P, n = t + 100
    r.update(0, screen('Antiga'), player(true)); r.update(t, screen('Antiga'), player(true))
    expect(r.update(n, screen('Nova!'), player(true)).current.text).toBe('Nova!')
    expect(r.update(n + P - 1, screen('Nova!'), player(true)).current.text).toBe('Nova!')
    expect(r.update(n + P, screen('Nova!'), player(true)).current.text).toBe(NOW)
  })
  it('aviso passageiro fica preso por seis segundos mesmo depois de expirar', () => {
    const r = new FooterRotation(), t = 30 * P
    r.update(0, screen('Evento'), player(true)); r.update(t, screen('Evento'), player(true))
    expect(r.update(t + 10, screen('Evento', 'Aviso'), player(true)).current.text).toBe('Aviso')
    expect(r.update(t + 4010, screen('Evento'), player(true)).current.text).toBe('Aviso')
  })
  it('a troca é suave e a rotação diz quando está animando', () => {
    const r = new FooterRotation(), m = screen('Evento'), t = 30 * P
    r.update(0, m, NO_PLAYER)
    expect(r.update(t, m, player(true)).previous?.text).toBe('Evento')
    expect(r.animating(t + F - 1)).toBe(true)
    expect(r.update(t + F + 1, m, player(true)).previous).toBeUndefined()
    expect(r.animating(t + F + 1)).toBe(false)
  })
  it('letreiro: pausa, ida linear, pausa e volta; a linha dura um ciclo inteiro', () => {
    expect([footerMarqueeOffset(999, 100), footerMarqueeOffset(2000, 100), footerMarqueeOffset(3000, 100), footerMarqueeOffset(3600, 100)]).toEqual([0, 50, 100, 100])
    expect(footerMarqueeOffset(3000 + 650 + 350, 100)).toBeCloseTo(50)
    expect([footerMarqueeOffset(4400, 100), footerMarqueeOffset(5000, 0)]).toEqual([0, 0])
    // ciclo de 4700 ms < 5600: a sobra (900) cai na pausa inicial
    expect([minimumVisibleMillis(0), minimumVisibleMillis(100), minimumVisibleMillis(400)]).toEqual([6000, 6000, 11100])
    expect(minimumVisibleMillis(60)).toBe(8200)
    expect(footerDisplayText({ text: '♪ Now Playing: x ✓', kind: 'PLAYING' })).toBe('Now Playing: x ✔')
  })
})
