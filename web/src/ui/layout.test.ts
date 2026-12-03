import { describe, expect, it } from 'vitest'
import { fitViewport, Layout, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './layout'

describe('layout da cena Java', () => {
  it('preserva o espaço lógico 1397x742 sem deformar proporções', () => {
    expect([LOGICAL_WIDTH, LOGICAL_HEIGHT]).toEqual([1397, 742])
    expect(Layout.row(0).width).toBeCloseTo(Layout.row(5).width)
    expect(Layout.row(0).height).toBeGreaterThan(50)
  })

  it('centraliza em letterbox com arredondamento Java também para 1920x1080', () => {
    const fixed = fitViewport(1397, 742, 1)
    expect([fixed.scale, fixed.offsetX, fixed.offsetY, fixed.backingWidth, fixed.backingHeight]).toEqual([1, 0, 0, 1397, 742])
    const wide = fitViewport(1920, 1080, 1)
    expect(wide.scale).toBeCloseTo(1920 / 1397)
    expect(wide.offsetX).toBe(0) // Java int division truncates -1 / 2 toward zero.
    expect(wide.offsetY).toBe(30)
    expect([wide.backingWidth, wide.backingHeight]).toEqual([1920, 1080])
  })

  it('usa DPR apenas no bitmap e conserva a geometria CSS', () => {
    const one = fitViewport(1920, 1080, 1), two = fitViewport(1920, 1080, 2)
    expect([two.offsetX, two.offsetY, two.scale]).toEqual([one.offsetX, one.offsetY, one.scale])
    expect([two.backingWidth, two.backingHeight]).toEqual([3840, 2160])
  })
})
