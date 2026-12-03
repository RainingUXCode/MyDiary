import { readFileSync } from 'node:fs'
import outlines from 'virtual:glyph-outlines'
import metrics from '../../tests/fixtures/java/text-metrics.json'
import { displayFont, secondaryFont } from './fonts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { advances, centerBaseline, centered, deviceScale, draw, ellipsize, fit, fitEllipsis, javaFontMetrics, right, splitAlpha, visualBounds, width } from './text-painter'

type FakeContext = CanvasRenderingContext2D & { readonly calls: string[]; readonly starts: number[]; readonly fonts: string[] }

const S_1920 = Math.min(1920 / 1397, 1080 / 742)

/**
 * Contexto falso: o avanço linear de cada glifo vale `advances[glyph]` em 10px e escala com o tamanho.
 * A transformação imita setTransform(S·cosθ, S·sinθ, ...). Ascent/descent seguem as razões da
 * Cloud Soft Bold (0,92 e 0,41 do tamanho), as mesmas que o Java mede.
 */
function fakeContext(linear: Readonly<Record<string, number>>, scale = 1, rotationDegrees = 0): FakeContext {
  const calls: string[] = [], starts: number[] = [], fonts: string[] = []
  const angle = rotationDegrees * Math.PI / 180
  const context = {
    calls, starts, fonts, font: '10px test', textAlign: 'left', textBaseline: 'alphabetic', lineJoin: 'miter', lineCap: 'butt',
    strokeStyle: '', fillStyle: '', lineWidth: 1, fontKerning: 'auto',
    getTransform() { return { a: scale * Math.cos(angle), b: scale * Math.sin(angle), c: -scale * Math.sin(angle), d: scale * Math.cos(angle), e: 0, f: 0 } },
    measureText(text: string) {
      fonts.push(this.font)
      const size = Number(/([\d.e+-]+)px/.exec(this.font)?.[1] ?? 10)
      const advance = [...text].reduce((sum, glyph) => sum + (linear[glyph] ?? 0) * size / 10, 0)
      return { width: advance, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2, actualBoundingBoxLeft: 0, actualBoundingBoxRight: advance,
        fontBoundingBoxAscent: 0.92 * size, fontBoundingBoxDescent: 0.41 * size } as TextMetrics
    },
    strokeText(text: string, x: number) { calls.push(`stroke:${text}`); starts.push(x) },
    fillText(text: string, x: number) { calls.push(`fill:${text}`); starts.push(x) },
  }
  return context as unknown as FakeContext
}

describe('TextPainter com avanço arredondado em pixels do dispositivo', () => {
  it('S=1: soma dos avanços arredondados por glifo', () => {
    const ctx = fakeContext({ A: 2.4, B: 2.6 })
    expect(width(ctx, 'AB', '10px test')).toBe(5)
    expect(ctx.fontKerning).toBe('none')
  })

  it('S=1920/1397: mede em tamanho×S, arredonda e divide por S', () => {
    const ctx = fakeContext({ A: 2.4, B: 2.6 }, S_1920)
    expect(deviceScale(ctx)).toBeCloseTo(S_1920, 12)
    // 2,4·S = 3,298… → 3; 2,6·S = 3,573… → 4
    expect(advances(ctx, 'AB', '10px test')).toEqual([3 / S_1920, 4 / S_1920])
    expect(width(ctx, 'AB', '10px test')).toBeCloseTo(7 / S_1920, 12)
    expect(ctx.fonts).toContain(`${10 * S_1920}px test`)
    expect(ctx.font).toBe('10px test')
  })

  it('a largura em S não é proporcional à largura em S=1', () => {
    const glyphs = { a: 1.15, b: 1.15, c: 1.15, d: 1.15 }
    const one = width(fakeContext(glyphs), 'abcd', '10px test')
    const big = width(fakeContext(glyphs, S_1920), 'abcd', '10px test')
    expect(one).toBe(4)
    expect(big * S_1920).toBeCloseTo(8, 9)
    expect(big).not.toBeCloseTo(one, 3)
  })

  it('terceira escala (0,75) e escala 2 (DPR) usam a mesma regra', () => {
    expect(width(fakeContext({ A: 2.4, B: 2.6 }, 0.75), 'AB', '10px test')).toBeCloseTo((2 + 2) / 0.75, 12)
    expect(width(fakeContext({ A: 2.4, B: 2.6 }, 2), 'AB', '10px test')).toBeCloseTo((5 + 5) / 2, 12)
  })

  it('com rotação, S é o módulo do eixo x da transformação', () => {
    const ctx = fakeContext({ A: 2.4 }, S_1920, 2.2)
    expect(deviceScale(ctx)).toBeCloseTo(S_1920, 12)
    expect(width(ctx, 'A', '10px test')).toBeCloseTo(3 / S_1920, 12)
  })

  it('faz todos os contornos antes de qualquer preenchimento, nas posições arredondadas em S', () => {
    const ctx = fakeContext({ A: 4.4, B: 3.6 }, S_1920)
    draw(ctx, 'AB', '10px test', 20, 12, '#000', '#fff', 2)
    expect(ctx.calls).toEqual(['stroke:A', 'stroke:B', 'fill:A', 'fill:B'])
    const second = 20 + Math.round(4.4 * S_1920) / S_1920
    expect(ctx.starts).toEqual([20, second, 20, second])
  })

  it('alinha ao centro e à direita com a largura arredondada em S', () => {
    const centeredContext = fakeContext({ A: 2.4, B: 2.6 }, S_1920)
    centered(centeredContext, 'AB', '10px test', { x: 10, y: 0, width: 20, height: 20 }, '#000')
    expect(centeredContext.starts[0]).toBeCloseTo(20 - 7 / S_1920 / 2, 12)

    const rightContext = fakeContext({ A: 2.4, B: 2.6 }, S_1920)
    right(rightContext, 'AB', '10px test', 40, 12, '#000')
    expect(rightContext.starts[0]).toBeCloseTo(40 - 7 / S_1920, 12)
  })

  it('centered ajusta a 94% da caixa, como TextPainter.centered', () => {
    const ctx = fakeContext({ A: 5, B: 5 })
    centered(ctx, 'AB', '10px test', { x: 0, y: 0, width: 10, height: 20 }, '#000')
    expect(ctx.font).toBe(`${10 * 0.94}px test`)
  })

  it('aplica ajuste proporcional e reticências com a largura arredondada em S', () => {
    const fitted = fit(fakeContext({ A: 2.4, B: 2.6 }), 'AB', '10px test', 2.5)
    expect(fitted.scale).toBe(0.5)
    expect(fitted.font).toBe('5px test')

    const scaledFit = fit(fakeContext({ A: 2.4, B: 2.6 }, S_1920), 'AB', '10px test', 3.5)
    expect(scaledFit.scale).toBeCloseTo(3.5 / (7 / S_1920), 12)

    expect(ellipsize(fakeContext({ A: 4.4, B: 4.4, C: 4.4, '…': 4.4 }), 'ABC', '10px test', 10)).toBe('A…')
    // Em S: A=4,4·S→6, …→6 ⇒ "A…" mede 12/S ≈ 8,73 e cabe em 9; "AB…" mede 18/S ≈ 13,1.
    expect(ellipsize(fakeContext({ A: 4.4, B: 4.4, C: 4.4, '…': 4.4 }, S_1920), 'ABC', '10px test', 9)).toBe('A…')
    expect(ellipsize(fakeContext({ A: 4.4, '…': 4.4 }), 'AAAA', '10px test', 1)).toBe('…')
  })

  it('fitEllipsis reduz até minScale e só então corta', () => {
    const result = fitEllipsis(fakeContext({ A: 5, '…': 5 }), 'AAAA', '10px test', 10, 0.94)
    expect(result.font).toBe(`${10 * 0.94}px test`)
    expect(result.truncated).toBe(true)
  })

  it('trata um par surrogate como um único glifo', () => {
    const ctx = fakeContext({ '😀': 6.4 })
    expect(width(ctx, '😀', '10px test')).toBe(6)
    draw(ctx, '😀', '10px test', 0, 10, '#000')
    expect(ctx.calls).toEqual(['fill:😀'])
  })
})

describe('FontMetrics do Java para a baseline centralizada', () => {
  const probe = JSON.parse(readFileSync(new URL('../../tests/fixtures/java/text-metrics.json', import.meta.url), 'utf8')) as {
    fontMetrics: { size: number; scale: number; ascent: number; descent: number }[]
  }

  it('reproduz ascent/descent inteiros da sonda Java em todos os tamanhos e escalas', () => {
    expect(probe.fontMetrics.length).toBeGreaterThan(1000)
    const mismatches = probe.fontMetrics.filter(m => {
      const web = javaFontMetrics(fakeContext({}, m.scale), `${m.size}px test`)
      return web.ascent !== m.ascent || web.descent !== m.descent
    })
    expect(mismatches).toEqual([])
  })

  it('centerBaseline = centerY + (ascent − descent) / 2', () => {
    // 23px: ascent (int)(0,95+21,16)=22, descent (int)(0,95+9,43)=10
    expect(centerBaseline(fakeContext({}), '23px test', 100)).toBe(106)
  })
})

describe('contorno semitransparente (MainScene.ribbon: branco α=200)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  /** Camada falsa: registra traços; o contexto principal registra a composição da camada. */
  function withLayer(ctx: FakeContext) {
    const layerCalls: string[] = []
    const layerContext = {
      font: '', strokeStyle: '', lineWidth: 0, fontKerning: 'auto', textAlign: '', textBaseline: '', lineJoin: '', lineCap: '',
      setTransform() {}, strokeText(text: string) { layerCalls.push(`stroke:${text}:${this.strokeStyle}`) },
    }
    vi.stubGlobal('OffscreenCanvas', class { width: number; height: number; constructor(w: number, h: number) { this.width = w; this.height = h } getContext() { return layerContext } })
    const composite: { alpha: number; count: number } = { alpha: 1, count: 0 }
    Object.assign(ctx, {
      canvas: { width: 100, height: 50 }, globalAlpha: 1,
      save() {}, restore() { (ctx as unknown as { globalAlpha: number }).globalAlpha = 1 }, setTransform() {},
      drawImage() { composite.alpha = (ctx as unknown as { globalAlpha: number }).globalAlpha; composite.count++; ctx.calls.push('layer') },
    })
    return { layerCalls, composite }
  }

  it('separa a cor opaca do alfa só quando o alfa é menor que 1', () => {
    expect(splitAlpha(`rgba(255,255,255,${200 / 255})`)).toEqual({ opaque: 'rgb(255,255,255)', alpha: 200 / 255 })
    expect(splitAlpha('#fff')).toEqual({ opaque: '#fff', alpha: 1 })
    expect(splitAlpha('rgba(1,2,3,1)')).toEqual({ opaque: 'rgba(1,2,3,1)', alpha: 1 })
  })

  it('traça todos os contornos opacos numa camada e a compõe uma vez com o alfa, antes dos preenchimentos', () => {
    const ctx = fakeContext({ A: 2, B: 2 })
    const { layerCalls, composite } = withLayer(ctx)
    draw(ctx, 'AB', '10px test', 0, 10, '#5a2d8e', `rgba(255,255,255,${200 / 255})`, 5)
    expect(layerCalls).toEqual(['stroke:A:rgb(255,255,255)', 'stroke:B:rgb(255,255,255)'])
    expect(composite).toEqual({ alpha: 200 / 255, count: 1 })
    expect(ctx.calls).toEqual(['layer', 'fill:A', 'fill:B'])
  })

  it('contorno opaco continua direto no contexto, sem camada', () => {
    const ctx = fakeContext({ A: 2 })
    const { composite } = withLayer(ctx)
    draw(ctx, 'A', '10px test', 0, 10, '#000', '#fff', 4)
    expect(composite.count).toBe(0)
    expect(ctx.calls).toEqual(['stroke:A', 'fill:A'])
  })
})

describe('texto com Path2D (contornos gerados em tempo de build)', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  function withPaths(ctx: FakeContext) {
    const added: number[][] = []
    vi.stubGlobal('Path2D', class { addPath(_path: unknown, matrix: { values: number[] }) { added.push(matrix.values) } })
    vi.stubGlobal('DOMMatrix', class { values: number[]; constructor(values: number[]) { this.values = values } })
    Object.assign(ctx, { stroke() { ctx.calls.push(`stroke-path:${ctx.strokeStyle}:${ctx.lineWidth}`) }, fill() { ctx.calls.push('fill-path') } })
    return added
  }

  it('um traço e um preenchimento da forma combinada, sem fillText, mesmo com contorno semitransparente', () => {
    const ctx = fakeContext({ A: 4.4, ' ': 2, B: 3.6 }, S_1920)
    const added = withPaths(ctx)
    draw(ctx, 'A B', '700 10px "Cloud Soft Bold"', 20, 12, '#000', 'rgba(255,255,255,0.5)', 2)
    expect(ctx.calls).toEqual(['stroke-path:rgba(255,255,255,0.5):2', 'fill-path'])
    // O espaço não tem tinta; A e B entram no tamanho de dispositivo truncado em 26.6, nas posições de advances.
    const unit = Math.floor(10 * S_1920 * 64) / (64 * S_1920) / 1000
    // Avanços da própria fonte (A e espaço), já arredondados em S.
    const second = advances(ctx, 'A ', '700 10px "Cloud Soft Bold"').reduce((x, step) => x + step, 20)
    expect(added).toEqual([[unit, 0, 0, unit, 20, 12], [unit, 0, 0, unit, second, 12]])
  })

  it('caractere fora da fonte continua no fillText, depois da forma', () => {
    const ctx = fakeContext({ A: 4, '✓': 4 })
    withPaths(ctx)
    draw(ctx, 'A✓', '700 10px "Cloud Soft Bold"', 0, 10, '#000')
    expect(ctx.calls).toEqual(['fill-path', 'fill:✓'])
  })

  it('outra família não usa os contornos da Cloud Soft', () => {
    const ctx = fakeContext({ A: 4 })
    withPaths(ctx)
    draw(ctx, 'A', '10px test', 0, 10, '#000')
    expect(ctx.calls).toEqual(['fill:A'])
  })
})

describe('limites visuais (GlyphVector.getVisualBounds)', () => {
  it('escala os limites medidos em 1000 px e posiciona os glifos pelos avanços arredondados em S', () => {
    // Contexto falso: contorno = avanço linear; ascent 8 e descent 2 em qualquer tamanho.
    const ctx = fakeContext({ A: 2.4, B: 2.6 }, 2)
    const bounds = visualBounds(ctx, 'AB', '10px bounds')
    expect(ctx.fonts).toContain('1000px bounds')
    // A em x=0 (direita 2,4); B em x = round(2,4·2)/2 = 2,5 (direita 2,5 + 2,6). Bordas em 1/64 px de
    // dispositivo (S=2 → passo 1/128): 2,6 → 333/128; ascent 0,08 → 10/128; descent 0,02 → 3/128.
    expect(bounds?.x).toBeCloseTo(0, 12)
    expect(bounds?.width).toBeCloseTo(2.5 + 333 / 128, 12)
    expect(bounds?.y).toBeCloseTo(-10 / 128, 12)
    expect(bounds?.height).toBeCloseTo(13 / 128, 12)
    expect(ctx.font).toBe('10px bounds')
  })
})

describe('avanço dos glifos da Cloud Soft como o FreeType do Java', () => {
  /** Sem measureText: os avanços vêm da própria fonte (tabela hmtx, lida em tempo de build). */
  const context = (scale: number) => ({ font: '', textAlign: 'left', textBaseline: 'alphabetic', lineJoin: 'miter', lineCap: 'butt',
    getTransform: () => ({ a: scale, b: 0 }), measureText: () => { throw new Error('não deveria medir no canvas') } }) as unknown as CanvasRenderingContext2D

  it('“espaço livre” a 21,6 pt: o s avança 11 px, e não 10', () => {
    expect(advances(context(1), 'espaço livre', secondaryFont(24))).toEqual([12, 11, 12, 11, 11, 13, 7, 7, 6, 11, 8, 12])
  })

  it('coincide com todas as posições sem rotação da sonda Java', () => {
    let compared = 0
    const different: string[] = []
    for (const probe of metrics.strings.filter(s => !s.rotation && [...s.text].every(c => outlines.advances[c.codePointAt(0)!] !== undefined))) {
      const steps = advances(context(probe.scale), probe.text, displayFont(probe.size))
      steps.forEach((step, i) => { compared++; if (Math.round(step * probe.scale) !== Math.round((probe.positions[i + 1]! - probe.positions[i]!) * probe.scale)) different.push(`${probe.text}@${probe.size}×${probe.scale}:${i}`) })
    }
    expect(compared).toBeGreaterThan(3000)
    expect(different).toEqual([])
  })
})
