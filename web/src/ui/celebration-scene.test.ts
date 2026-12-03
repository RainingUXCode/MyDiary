import { describe, expect, it } from 'vitest'
import { EffectLayer } from './anim/effect-layer'
import { confetti } from './celebration-scene'
import { medalBounce } from './main-scene'

describe('comemorações', () => {
  it('o confete segue o gerador do Java (multiplicação em 64 bits)', () => {
    let seed = 12345n
    const next = () => seed = (seed * 1103515245n + 12345n) & 0x7fffffffn
    const expected = Array.from({ length: 44 }, () => {
      const angle = Number(next() % 3600n) / 3600 * 2 * Math.PI, speed = 120 + Number(next() % 200n)
      return [100 + Math.cos(angle) * speed * 2, 200 + Math.sin(angle) * speed * 2 - 180 + 960]
    })
    expect(confetti(44, 2, 100, 200).map(piece => [piece.x, piece.y])).toEqual(expected)
    expect(confetti(4, 0, 0, 0).map(piece => piece.asset)).toEqual(['tinyStar', 'tinyHeart', 'heartDetail', 'tinyStar'])
  })
  it('o ícone dá o pulo só no começo da medalha', () => {
    let now = 0
    const fx = new EffectLayer(() => now)
    fx.medal('GOLD')
    const at = (t: number) => { now = t; return medalBounce({ list: fx.active(), now }) }
    expect(at(0)).toBeCloseTo(.55)
    expect(at(600)).toBeGreaterThan(1)
    expect(at(2000)).toBe(1)
    expect(medalBounce(undefined)).toBe(1)
  })
})
