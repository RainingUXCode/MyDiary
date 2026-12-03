import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import outlines from 'virtual:glyph-outlines'
import { readGlyphOutlines } from '../../scripts/glyph-outlines.ts'
import java from '../../tests/fixtures/java/glyph-outlines.json'

const font = readFileSync('public/assets/fonts/CloudSoft-Bold.otf')
const sha256 = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex')

describe('contornos dos glifos gerados em tempo de build', () => {
  it('lê a mesma fonte medida no Java, sem alterá-la', () => {
    expect(sha256(font)).toBe(java.fontSha256)
    expect(sha256(readFileSync('../src/main/resources/assets/fonts/CloudSoft-Bold.otf'))).toBe(java.fontSha256)
  })

  it('coincide, glifo a glifo, com o GlyphVector.getOutline do Java', () => {
    const parsed = readGlyphOutlines(font)
    const expected = Object.entries(java.glyphs as Record<string, string>)
    const different = expected.filter(([code, hash]) => {
      const data = parsed.glyphs[Number(code)]
      // O Java "exibe" caracteres de controle invisíveis que não estão no cmap: sem tinta nos dois lados.
      return data === undefined || data === '' ? hash !== '' : sha256(data).slice(0, 16) !== hash
    })
    expect(expected.length).toBeGreaterThan(500)
    expect(different.map(([code]) => code)).toEqual([])
    expect(Object.keys(parsed.glyphs).filter(code => !(code in java.glyphs))).toEqual([])
  })

  it('entrega o mesmo conteúdo pelo módulo virtual do Vite', () => {
    expect(outlines).toEqual(readGlyphOutlines(font))
    expect(outlines.unitsPerEm).toBe(1000)
  })
})
