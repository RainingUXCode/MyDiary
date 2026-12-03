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

  it('botão “+” dos bilhetes como MainScene.noteAddRect', () => {
    const a = Layout.notesArea, cx = a.x + a.width / 2
    expect(Layout.noteAddRect(0)).toEqual({ x: cx - 14, y: a.y + 88 - 14, width: 28, height: 28 })
    // Um bilhete: 24 px abaixo dele (y + 6 + 34 + 24); com dois ou mais, o limite inferior da área.
    expect(Layout.noteAddRect(1).y).toBeCloseTo(a.y + 64 - 14, 9)
    expect(Layout.noteAddRect(2).y).toBeCloseTo(Math.min(a.y + a.height - 16, a.y + 102) - 14, 9)
  })

  it('usa DPR apenas no bitmap e conserva a geometria CSS', () => {
    const one = fitViewport(1920, 1080, 1), two = fitViewport(1920, 1080, 2)
    expect([two.offsetX, two.offsetY, two.scale]).toEqual([one.offsetX, one.offsetY, one.scale])
    expect([two.backingWidth, two.backingHeight]).toEqual([3840, 2160])
  })
})

describe('convite de bilhete vazio', () => {
  it('é centrado na área dos bilhetes com a largura dos cartões', () => {
    const empty = Layout.emptyNoteRect(), card = Layout.noteRect(0)
    expect(empty.x).toBe(card.x)
    expect(empty.width).toBe(card.width)
    expect(empty).toMatchObject({ y: Layout.notesArea.y + 8, height: 48 })
  })
})
