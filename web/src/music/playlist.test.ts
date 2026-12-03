import { describe, expect, it } from 'vitest'
import { isSupported, Playlist, trackOf } from './playlist'

const paths = (...names: string[]) => names.map(name => `/musicas/${name}`)
const three = () => { const p = new Playlist(); p.add(paths('a.mp3', 'b.wav', 'c.mp3')); return p }
const titles = (p: Playlist) => p.tracks().map(t => t.title).join('')

describe('Playlist (PlaylistTest)', () => {
  it('playlist vazia não tem faixa atual', () => {
    const p = new Playlist()
    expect([p.isEmpty(), p.currentIndex(), p.currentTrack(), p.hasNext()]).toEqual([true, -1, undefined, false])
    p.advance(true)
    expect([p.remove(0), p.move(0, 1), p.select(0)]).toEqual([false, false, false])
  })
  it('o título é o nome sem extensão e repetidas são ignoradas', () => {
    const p = new Playlist()
    expect(p.add(paths('Minha Musica.mp3', 'outra.v2.wav'))).toBe(2)
    expect(p.tracks().map(t => t.title)).toEqual(['Minha Musica', 'outra.v2'])
    expect(p.add(paths('Minha Musica.mp3'))).toBe(0)
    expect([p.size(), p.currentIndex()]).toEqual([2, 0])
  })
  it('avançar dá a volta nas duas pontas', () => {
    const p = three()
    p.advance(false); expect(p.currentIndex()).toBe(2)
    p.advance(true); expect(p.currentIndex()).toBe(0)
    expect(p.hasNext()).toBe(true)
    p.select(2); expect(p.hasNext()).toBe(false)
  })
  it('remover mantém a faixa atual coerente', () => {
    const p = three()
    p.select(1); p.remove(0)
    expect([p.currentIndex(), p.currentTrack()?.title]).toEqual([0, 'b'])
    expect(p.remove(0)).toBe(true)
    expect([p.currentIndex(), p.currentTrack()?.title]).toEqual([0, 'c'])
    p.remove(0)
    expect([p.isEmpty(), p.currentIndex()]).toEqual([true, -1])
  })
  it('remover a última, sendo a atual, vai para a nova última', () => {
    const p = three(); p.select(2); p.remove(2); expect(p.currentIndex()).toBe(1)
  })
  it('mover continua na mesma música', () => {
    const p = three()
    p.select(1)
    expect(p.move(1, -1)).toBe(true)
    expect([titles(p), p.currentIndex(), p.currentTrack()?.title]).toEqual(['bac', 0, 'b'])
    p.select(2); p.move(0, 1)
    expect([titles(p), p.currentTrack()?.title]).toEqual(['abc', 'c'])
    p.select(1); p.move(0, 2)
    expect([titles(p), p.currentTrack()?.title]).toEqual(['bca', 'b'])
    expect([p.move(0, -1), p.move(2, 1)]).toEqual([false, false])
  })
  it('restaurar corrige índice inválido e repetidas', () => {
    const p = new Playlist(), a = trackOf('/m/a.mp3')
    p.restore([a, a, trackOf('/m/b.mp3')], 99)
    expect([p.size(), p.currentIndex()]).toEqual([2, 0])
    p.restore([], 3)
    expect(p.currentIndex()).toBe(-1)
  })
  it('só MP3 e WAV, sem diferenciar maiúsculas', () => {
    expect(['x/Som.MP3', 'x.wav', 'x.txt', 'x.aiff', 'semextensao', undefined].map(isSupported)).toEqual([true, true, false, false, false, false])
  })
})
