import { describe, expect, it } from 'vitest'
import { javaRoundRectPath } from './java-shapes'

function recorder() {
  const calls: (string | number)[][] = []
  const ctx = {
    moveTo: (...a: number[]) => calls.push(['M', ...a]), lineTo: (...a: number[]) => calls.push(['L', ...a]),
    bezierCurveTo: (...a: number[]) => calls.push(['C', ...a]), closePath: () => calls.push(['Z']),
  }
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls }
}
const rounded = (calls: (string | number)[][]) => calls.map(c => c.map(v => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))

describe('javaRoundRectPath', () => {
  // Saída de RoundRectangle2D.Double(0, 0, 100, 40, 22, 22).getPathIterator no JDK 17.
  it('percorre o retângulo arredondado na ordem e com os controles do Java', () => {
    const { ctx, calls } = recorder()
    javaRoundRectPath(ctx, { x: 0, y: 0, width: 100, height: 40 }, 22)
    expect(rounded(calls)).toEqual([
      ['M', 0, 11], ['L', 0, 29], ['C', 0, 35.075132, 4.924868, 40, 11, 40],
      ['L', 89, 40], ['C', 95.075132, 40, 100, 35.075132, 100, 29],
      ['L', 100, 11], ['C', 100, 4.924868, 95.075132, 0, 89, 0],
      ['L', 11, 0], ['C', 4.924868, 0, 0, 4.924868, 0, 11], ['Z'],
    ])
  })

  it('limita o arco ao tamanho do retângulo, como o Java', () => {
    const { ctx, calls } = recorder()
    javaRoundRectPath(ctx, { x: 2, y: 3, width: 100, height: 20 }, 50)
    expect(calls[0]).toEqual(['M', 2, 13])
    expect(calls[1]).toEqual(['L', 2, 13])
  })
})
