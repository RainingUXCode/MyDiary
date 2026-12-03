/*
 * Contornos vetoriais da fonte OpenType/CFF, lidos em tempo de build (nada é gravado e o OTF não muda).
 * Equivale ao GlyphVector.getOutline do Java: curvas do charstring Type 2, em unidades da fonte com y
 * para baixo. Conferido glifo a glifo contra o Java em src/ui/glyph-outlines.test.ts.
 */
export interface GlyphOutlines {
  readonly unitsPerEm: number
  /** Code point → dados de caminho SVG ("" para glifos sem tinta, como o espaço). */
  readonly glyphs: Record<number, string>
  /** Code point → avanço horizontal em unidades da fonte (tabela hmtx). */
  readonly advances: Record<number, number>
}

type Range = readonly [start: number, end: number]

export function readGlyphOutlines(font: Uint8Array): GlyphOutlines {
  const view = new DataView(font.buffer, font.byteOffset, font.byteLength)
  const u8 = (o: number) => view.getUint8(o), u16 = (o: number) => view.getUint16(o), u32 = (o: number) => view.getUint32(o)
  const tables = new Map<string, number>()
  for (let i = 0; i < u16(4); i++) {
    const record = 12 + 16 * i
    tables.set(String.fromCharCode(...font.subarray(record, record + 4)), u32(record + 8))
  }
  const table = (tag: string) => {
    const offset = tables.get(tag)
    if (offset === undefined) throw new Error(`Fonte sem tabela ${tag}`)
    return offset
  }
  const unitsPerEm = u16(table('head') + 18)

  const offsetOf = (at: number, size: number) => { let v = 0; for (let i = 0; i < size; i++) v = v * 256 + u8(at + i); return v }
  const index = (at: number): { items: Range[]; end: number } => {
    const count = u16(at)
    if (count === 0) return { items: [], end: at + 2 }
    const size = u8(at + 2), data = at + 3 + size * (count + 1) - 1
    const items: Range[] = []
    for (let i = 0; i < count; i++) items.push([data + offsetOf(at + 3 + size * i, size), data + offsetOf(at + 3 + size * (i + 1), size)])
    return { items, end: data + offsetOf(at + 3 + size * count, size) }
  }
  /** DICT do CFF: operador → operandos. Reais só aparecem em chaves que não usamos (viram NaN). */
  const dict = ([start, end]: Range) => {
    const entries = new Map<number, number[]>()
    let operands: number[] = []
    for (let p = start; p < end;) {
      const b = u8(p++)
      if (b <= 21) { entries.set(b === 12 ? 1200 + u8(p++) : b, operands); operands = [] }
      else if (b === 28) { operands.push(view.getInt16(p)); p += 2 }
      else if (b === 29) { operands.push(view.getInt32(p)); p += 4 }
      else if (b === 30) { while (p < end) { const n = u8(p++); if ((n & 15) === 15 || n >> 4 === 15) break } operands.push(Number.NaN) }
      else if (b <= 246) operands.push(b - 139)
      else if (b <= 250) operands.push((b - 247) * 256 + u8(p++) + 108)
      else operands.push(-(b - 251) * 256 - u8(p++) - 108)
    }
    return entries
  }

  const cff = table('CFF ')
  const names = index(cff + u8(cff + 2)), tops = index(names.end), strings = index(tops.end), globalSubrs = index(strings.end).items
  const top = dict(tops.items[0])
  if (top.has(1230)) throw new Error('CFF com chaves CID não é suportado')
  if (top.has(1207) && unitsPerEm !== 1000) throw new Error('FontMatrix própria não é suportada')
  const charStrings = index(cff + top.get(17)![0]).items
  const [privateSize, privateOffset] = top.get(18)!
  const privateDict = dict([cff + privateOffset, cff + privateOffset + privateSize])
  const localSubrs = privateDict.has(19) ? index(cff + privateOffset + privateDict.get(19)![0]).items : []
  const bias = (subrs: readonly Range[]) => subrs.length < 1240 ? 107 : subrs.length < 33900 ? 1131 : 32768

  function outline(glyph: number): string {
    const stack: number[] = []
    let d = '', x = 0, y = 0, startX = 0, startY = 0, open = false, hints = 0, widthSeen = false, done = false
    const number = (v: number) => String(Math.round(v * 1000) / 1000 || 0)
    const point = (px: number, py: number) => `${number(px)} ${number(-py)}`
    const close = () => {
      if (!open) return
      // Como o FreeType/Java: o contorno volta explicitamente ao início antes do Z.
      if (x !== startX || y !== startY) d += `L${point(startX, startY)}`
      d += 'Z'; open = false
    }
    const move = (dx: number, dy: number) => { close(); x += dx; y += dy; startX = x; startY = y; d += `M${point(x, y)}`; open = true }
    const line = (dx: number, dy: number) => { if (!dx && !dy) return; x += dx; y += dy; d += `L${point(x, y)}` }
    const curve = (dx1: number, dy1: number, dx2: number, dy2: number, dx3: number, dy3: number) => {
      const x1 = x + dx1, y1 = y + dy1, x2 = x1 + dx2, y2 = y1 + dy2
      x = x2 + dx3; y = y2 + dy3
      d += `C${point(x1, y1)} ${point(x2, y2)} ${point(x, y)}`
    }
    /** O primeiro operador que esvazia a pilha pode trazer a largura do glifo como operando extra. */
    const dropWidth = (present: boolean) => { if (!widthSeen && present) stack.shift(); widthSeen = true }
    const stems = () => { dropWidth(stack.length % 2 === 1); hints += stack.length >> 1; stack.length = 0 }

    function run([start, end]: Range, depth: number): void {
      if (depth > 10) throw new Error('Sub-rotinas CFF profundas demais')
      for (let p = start; p < end && !done;) {
        const b = u8(p++)
        if (b === 28) { stack.push(view.getInt16(p)); p += 2; continue }
        if (b >= 32) {
          if (b <= 246) stack.push(b - 139)
          else if (b <= 250) stack.push((b - 247) * 256 + u8(p++) + 108)
          else if (b <= 254) stack.push(-(b - 251) * 256 - u8(p++) - 108)
          else { stack.push(view.getInt32(p) / 65536); p += 4 }
          continue
        }
        const a = stack
        switch (b) {
          case 1: case 3: case 18: case 23: stems(); break
          case 19: case 20: stems(); p += (hints + 7) >> 3; break
          case 21: dropWidth(a.length > 2); move(a[0], a[1]); a.length = 0; break
          case 22: dropWidth(a.length > 1); move(a[0], 0); a.length = 0; break
          case 4: dropWidth(a.length > 1); move(0, a[0]); a.length = 0; break
          case 5: for (let i = 0; i + 1 < a.length; i += 2) line(a[i], a[i + 1]); a.length = 0; break
          case 6: case 7: for (let i = 0; i < a.length; i++) { if ((i % 2 === 0) === (b === 6)) line(a[i], 0); else line(0, a[i]) } a.length = 0; break
          case 8: for (let i = 0; i + 5 < a.length; i += 6) curve(a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4], a[i + 5]); a.length = 0; break
          case 24: { let i = 0; for (; i + 7 < a.length; i += 6) curve(a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4], a[i + 5]); line(a[i], a[i + 1]); a.length = 0; break }
          case 25: { let i = 0; for (; i + 7 < a.length; i += 2) line(a[i], a[i + 1]); curve(a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4], a[i + 5]); a.length = 0; break }
          case 26: { let i = 0, dx = a.length % 4 === 1 ? a[i++] : 0; for (; i + 3 < a.length; i += 4) { curve(dx, a[i], a[i + 1], a[i + 2], 0, a[i + 3]); dx = 0 } a.length = 0; break }
          case 27: { let i = 0, dy = a.length % 4 === 1 ? a[i++] : 0; for (; i + 3 < a.length; i += 4) { curve(a[i], dy, a[i + 1], a[i + 2], a[i + 3], 0); dy = 0 } a.length = 0; break }
          case 30: case 31: {
            let horizontal = b === 31
            for (let i = 0; i + 3 < a.length; i += 4) {
              const last = a.length - i === 5 ? a[i + 4] : 0
              if (horizontal) curve(a[i], 0, a[i + 1], a[i + 2], last, a[i + 3])
              else curve(0, a[i], a[i + 1], a[i + 2], a[i + 3], last)
              horizontal = !horizontal
            }
            a.length = 0; break
          }
          case 10: case 29: {
            const subrs = b === 10 ? localSubrs : globalSubrs, subr = subrs[a.pop()! + bias(subrs)]
            if (!subr) throw new Error('Sub-rotina CFF inexistente')
            run(subr, depth + 1); break
          }
          case 11: return
          case 14:
            dropWidth(a.length === 1 || a.length === 5)
            if (a.length >= 4) throw new Error('Glifo composto (seac) não é suportado')
            close(); done = true; break
          case 12: {
            const flex = u8(p++)
            if (flex === 35) { curve(a[0], a[1], a[2], a[3], a[4], a[5]); curve(a[6], a[7], a[8], a[9], a[10], a[11]) }
            else if (flex === 34) { curve(a[0], 0, a[1], a[2], a[3], 0); curve(a[4], 0, a[5], -a[2], a[6], 0) }
            else if (flex === 36) { curve(a[0], a[1], a[2], a[3], a[4], 0); curve(a[5], 0, a[6], a[7], a[8], -(a[1] + a[3] + a[7])) }
            else if (flex === 37) {
              const dx = a[0] + a[2] + a[4] + a[6] + a[8], dy = a[1] + a[3] + a[5] + a[7] + a[9]
              const horizontal = Math.abs(dx) > Math.abs(dy)
              curve(a[0], a[1], a[2], a[3], a[4], a[5]); curve(a[6], a[7], a[8], a[9], horizontal ? a[10] : -dx, horizontal ? -dy : a[10])
            } else throw new Error(`Operador CFF 12 ${flex} não suportado`)
            a.length = 0; break
          }
          default: throw new Error(`Operador CFF ${b} não suportado`)
        }
      }
    }
    run(charStrings[glyph], 0)
    close()
    return d
  }

  /** cmap: subtabela Unicode do Windows, formato 12 (preferido) ou 4. */
  const cmap = table('cmap')
  const subtables = Array.from({ length: u16(cmap + 2) }, (_v, i) => {
    const record = cmap + 4 + 8 * i
    return { platform: u16(record), encoding: u16(record + 2), at: cmap + u32(record + 4) }
  }).filter(s => s.platform === 3 && (s.encoding === 1 || s.encoding === 10) || s.platform === 0)
  const chosen = subtables.find(s => u16(s.at) === 12) ?? subtables.find(s => u16(s.at) === 4)
  if (!chosen) throw new Error('Fonte sem cmap Unicode suportado')
  const mapping = new Map<number, number>()
  const at = chosen.at
  if (u16(at) === 12) {
    for (let i = 0; i < u32(at + 12); i++) {
      const group = at + 16 + 12 * i
      for (let code = u32(group); code <= u32(group + 4); code++) mapping.set(code, u32(group + 8) + code - u32(group))
    }
  } else {
    const segments = u16(at + 6) / 2
    for (let i = 0; i < segments; i++) {
      const last = u16(at + 14 + 2 * i), first = u16(at + 16 + 2 * segments + 2 * i)
      const delta = u16(at + 16 + 4 * segments + 2 * i), rangeAt = at + 16 + 6 * segments + 2 * i, range = u16(rangeAt)
      for (let code = first; code <= last && code !== 0xffff; code++) {
        const raw = range === 0 ? code : u16(rangeAt + range + 2 * (code - first))
        mapping.set(code, range !== 0 && raw === 0 ? 0 : (raw + delta) & 0xffff)
      }
    }
  }

  const glyphs: Record<number, string> = {}, advances: Record<number, number> = {}
  const metrics = table('hmtx'), longMetrics = u16(table('hhea') + 34)
  for (const [code, glyph] of [...mapping].sort((a, b) => a[0] - b[0])) {
    if (code < 32 || glyph <= 0) continue
    glyphs[code] = outline(glyph)
    advances[code] = u16(metrics + 4 * Math.min(glyph, longMetrics - 1))
  }
  return { unitsPerEm, glyphs, advances }
}
