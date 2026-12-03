import { describe, expect, it, vi } from 'vitest'
import { MemoryDatabase } from '../persistence/database'
import { BrowserMusicBackend } from './browser-music'
import { BrowserSfx } from './browser-sfx'
import { gain } from './volume'

const element = () => ({ preload: '', volume: 1, src: '', onended: null, onerror: null, play: vi.fn(async () => { }), pause: vi.fn(), load: vi.fn(), removeAttribute: vi.fn() })
const events = () => ({ finished: vi.fn(), failed: vi.fn(), blocked: vi.fn() })
const tick = () => new Promise(resolve => setTimeout(resolve, 0))

describe('áudio do navegador', () => {
  it('ganho é o quadrado do controle, limitado (VolumeScalerTest)', () => {
    expect([gain(1), gain(0), gain(0.5), gain(-3), gain(7)]).toEqual([1, 0, 0.25, 0, 1])
    expect(gain(0.3)).toBeLessThan(gain(0.6))
  })
  it('música do site toca pela URL, com o ganho; nada toca só por abrir', async () => {
    const audio = element()
    const backend = await BrowserMusicBackend.open(new MemoryDatabase(), () => audio as unknown as HTMLAudioElement)
    const playback = backend.open('/assets/music/a.mp3', 0.5, events())
    expect(audio.play).not.toHaveBeenCalled()
    playback.start()
    expect([audio.src, audio.volume, audio.play.mock.calls.length]).toEqual(['/assets/music/a.mp3', 0.25, 1])
    playback.setVolume(1); expect(audio.volume).toBe(1)
  })
  it('cópia ausente é recusada; bloqueio e erro chegam como eventos', async () => {
    const audio = element(), seen = events()
    const backend = await BrowserMusicBackend.open(new MemoryDatabase(), () => audio as unknown as HTMLAudioElement)
    expect(() => backend.open('local:x/a.mp3', 1, seen)).toThrow('arquivo não encontrado')
    audio.play = vi.fn(async () => { throw Object.assign(new Error('x'), { name: 'NotAllowedError' }) })
    backend.open('/assets/music/a.mp3', 1, seen).start()
    await tick()
    expect(seen.blocked).toHaveBeenCalledOnce()
    await backend.files.put('local:x/a.mp3', new Blob(['1']))
    expect(backend.isReadable('local:x/a.mp3')).toBe(true)
  })
  it('efeitos: contexto só no primeiro som, o último pedido vence e um por vez', async () => {
    const started: string[] = [], stopped = vi.fn()
    const context = {
      state: 'running', destination: {},
      decodeAudioData: async (data: ArrayBuffer) => ({ name: new TextDecoder().decode(data) }),
      createGain: () => ({ gain: { value: 0 }, connect: () => { } }),
      createBufferSource: () => { const node = { buffer: undefined as { name: string } | undefined, connect: () => { }, stop: stopped, start: () => { started.push(node.buffer!.name) } }; return node },
    }
    const create = vi.fn(() => context as unknown as AudioContext)
    const sfx = new BrowserSfx({ context: create, bytes: async url => new TextEncoder().encode(url).buffer as ArrayBuffer })
    await tick()
    expect(create).not.toHaveBeenCalled()
    sfx.play('CLICK', 0.3); sfx.play('PAGE', 0.3)
    await tick()
    expect(started).toEqual(['/assets/sfx/page.mp3'])
    sfx.play('MEDAL', 0.3)
    expect([started.length, stopped.mock.calls.length, create.mock.calls.length]).toEqual([2, 1, 1])
  })
})
