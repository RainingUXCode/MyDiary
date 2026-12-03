import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FakeBackend } from './fake-backend'
import { PlayerEngine } from './player-engine'
import { trackOf } from './playlist'

let backend: FakeBackend, engine: PlayerEngine, changes: number
beforeEach(() => { backend = new FakeBackend(); changes = 0; engine = new PlayerEngine(backend, () => { changes++ }) })
const load = (...names: string[]) => { engine.add(names.map(name => `/m/${name}`)) }
const playing = () => backend.last().name
const state = () => engine.snapshot().state

describe('PlayerEngine (PlayerEngineTest)', () => {
  it('playlist vazia nunca começa e explica por quê', () => {
    engine.play(); engine.next(); engine.previous(); engine.toggle()
    expect([backend.opened.length, state()]).toEqual([0, 'STOPPED'])
    expect(engine.snapshot().message).toContain('Playlist vazia')
  })
  it('tocar, pausar e retomar usam a mesma reprodução', () => {
    load('a.wav', 'b.wav'); engine.play()
    expect([backend.last().started, state()]).toEqual([true, 'PLAYING'])
    engine.pause()
    expect([backend.last().paused, state()]).toEqual([true, 'PAUSED'])
    engine.toggle()
    expect([backend.last().paused, state(), backend.opened.length]).toEqual([false, 'PLAYING', 1])
    engine.toggle(); expect(state()).toBe('PAUSED')
  })
  it('próxima e anterior trocam de faixa e liberam a anterior', () => {
    load('a.wav', 'b.wav', 'c.wav'); engine.play()
    const first = backend.last()
    engine.next(); expect([first.closed, playing()]).toEqual([true, 'b.wav'])
    engine.next(); engine.next(); expect(playing()).toBe('a.wav')
    engine.previous(); expect([playing(), backend.openNow()]).toEqual(['c.wav', 1])
  })
  it('playIndex escolhe a faixa mesmo pausado ou parado', () => {
    load('a.wav', 'b.wav', 'c.wav')
    engine.playIndex(2); expect(playing()).toBe('c.wav')
    engine.pause(); engine.playIndex(1)
    expect([playing(), state()]).toEqual(['b.wav', 'PLAYING'])
    engine.playIndex(9); expect(playing()).toBe('b.wav')
  })
  it('a faixa terminada avança sozinha e para no fim', () => {
    load('a.wav', 'b.wav'); engine.play()
    backend.last().finish()
    expect([playing(), state()]).toEqual(['b.wav', 'PLAYING'])
    backend.last().finish()
    expect([state(), engine.snapshot().currentIndex, backend.openNow(), backend.opened.length]).toEqual(['STOPPED', 0, 0, 2])
  })
  it('repetir dá a volta na playlist inteira e numa faixa só', () => {
    load('a.wav', 'b.wav'); engine.setRepeat(true); engine.play()
    backend.last().finish(); backend.last().finish()
    expect([playing(), state()]).toEqual(['a.wav', 'PLAYING'])
    const solo = new PlayerEngine(backend, () => { })
    solo.add(['/m/solo.wav']); solo.setRepeat(true); solo.play()
    const before = backend.opened.length
    backend.last().finish()
    expect([backend.opened.length, solo.snapshot().state]).toEqual([before + 1, 'PLAYING'])
  })
  it('retorno atrasado de uma faixa trocada é ignorado', () => {
    load('a.wav', 'b.wav', 'c.wav'); engine.play()
    const old = backend.last()
    engine.next()
    old.events.finished(); old.events.failed('tarde'); old.events.blocked()
    expect([playing(), backend.opened.length, state()]).toEqual(['b.wav', 2, 'PLAYING'])
  })
  it('volume limitado, aplicado à atual e mantido na próxima', () => {
    load('a.wav', 'b.wav'); engine.play()
    engine.setVolume(0.25); expect(backend.last().volume).toBe(0.25)
    engine.setVolume(5); expect(engine.snapshot().volume).toBe(1)
    engine.setVolume(-1); expect(engine.snapshot().volume).toBe(0)
    engine.setVolume(0.4); engine.next(); expect(backend.last().volume).toBe(0.4)
  })
  it('faixa ausente é pulada, marcada e ganha nova chance', () => {
    load('a.wav', 'b.wav', 'c.wav'); backend.failing.add('a.wav'); engine.play()
    expect([playing(), state(), engine.snapshot().tracks[0]?.available]).toEqual(['b.wav', 'PLAYING', false])
    backend.failing.clear(); engine.playIndex(0); expect(playing()).toBe('a.wav')
  })
  it('quando nada toca, para sem laço infinito', () => {
    load('a.wav', 'b.wav'); backend.failing.add('a.wav'); backend.failing.add('b.wav'); engine.play()
    expect([state(), backend.opened.length]).toEqual(['STOPPED', 0])
    expect(engine.snapshot().message).toContain('Nenhuma música')
    engine.setRepeat(true); engine.next(); expect(state()).toBe('STOPPED')
  })
  it('falha que chega depois pula a faixa e também dá no máximo uma volta', () => {
    load('a.wav', 'b.wav', 'c.wav'); engine.play()
    backend.last().events.failed('formato inválido')
    expect([playing(), state(), engine.snapshot().tracks[0]?.available]).toEqual(['b.wav', 'PLAYING', false])
    backend.last().events.failed('formato inválido'); backend.last().events.failed('formato inválido')
    expect([state(), backend.opened.length, backend.openNow()]).toEqual(['STOPPED', 3, 0])
    expect(engine.snapshot().message).toBe('Nenhuma música pôde ser tocada (formato inválido)')
  })
  it('falha tardia com uma faixa só informa o motivo; pausado, não pula', () => {
    load('a.wav'); engine.play()
    backend.last().events.failed('arquivo não encontrado')
    expect([state(), engine.snapshot().message]).toEqual(['STOPPED', 'Não foi possível tocar "a": arquivo não encontrado'])
    load('b.wav'); engine.playIndex(0); engine.pause()
    backend.last().events.failed('x')
    expect([state(), backend.openNow()]).toEqual(['STOPPED', 0])
  })
  it('bloqueio do navegador deixa pausado e o mesmo botão retoma', () => {
    load('a.wav'); engine.play(); backend.last().events.blocked()
    expect([state(), engine.snapshot().tracks[0]?.available]).toEqual(['PAUSED', true])
    expect(engine.snapshot().message).toContain('bloqueou')
    engine.toggle(); expect([state(), backend.opened.length]).toEqual(['PLAYING', 1])
  })
  it('o avanço automático pula uma faixa quebrada no meio', () => {
    load('a.wav', 'b.wav', 'c.wav'); backend.failing.add('b.wav'); engine.play(); backend.last().finish()
    expect(playing()).toBe('c.wav')
  })
  it('remover a atual tocando segue em frente e libera o áudio', () => {
    load('a.wav', 'b.wav'); engine.play()
    const first = backend.last()
    engine.remove(0); expect([first.closed, playing(), state()]).toEqual([true, 'b.wav', 'PLAYING'])
    engine.remove(0); expect([state(), backend.openNow(), engine.snapshot().tracks.length]).toEqual(['STOPPED', 0, 0])
  })
  it('remover outra não interrompe', () => {
    load('a.wav', 'b.wav', 'c.wav'); engine.playIndex(1)
    const current = backend.last()
    engine.remove(0)
    expect([current.closed, engine.snapshot().currentIndex, engine.snapshot().currentTitle]).toEqual([false, 0, 'b'])
  })
  it('reordenar nunca reinicia a música', () => {
    load('a.wav', 'b.wav', 'c.wav'); engine.playIndex(0)
    const opened = backend.opened.length
    engine.move(0, 1); engine.move(1, 1)
    expect([backend.opened.length, engine.snapshot().currentTitle, engine.snapshot().currentIndex]).toEqual([opened, 'a', 2])
  })
  it('fechar libera tudo e comandos posteriores não fazem nada', () => {
    load('a.wav', 'b.wav'); engine.play()
    const current = backend.last()
    engine.close(); expect([current.closed, backend.openNow()]).toEqual([true, 0])
    engine.play(); engine.next(); current.events.finished()
    expect(backend.opened.length).toBe(1)
    engine.close()
  })
  it('restaurar não toca nada e para o que tocava', () => {
    load('a.wav'); engine.play()
    const current = backend.last()
    engine.restore({ tracks: [trackOf('/m/x.mp3'), trackOf('/m/y.mp3')], currentIndex: 1, volume: 0.3, repeat: true })
    const s = engine.snapshot()
    expect([current.closed, s.state, backend.opened.length, s.currentTitle, s.repeat, s.volume]).toEqual([true, 'STOPPED', 1, 'y', true, 0.3])
  })
  it('um ouvinte com defeito não quebra o player, e mudanças avisam', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => { })
    const broken = new PlayerEngine(backend, () => { throw new Error('ouvinte') })
    broken.add(['/m/a.wav']); broken.play()
    expect(broken.snapshot().state).toBe('PLAYING')
    warn.mockRestore()
    load('a.wav')
    const before = changes
    engine.play(); engine.pause()
    expect(changes).toBeGreaterThanOrEqual(before + 2)
  })
})
