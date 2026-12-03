/*
 * Resíduo da medição: erro nos pixels que nenhuma região do catálogo cobre, e agrupamentos de pixels
 * com |Δ| > HIGH que ali (ou só nas bases genéricas, que são recortes de fundo) podem esconder um
 * elemento não catalogado. Nada aqui é limite de aprovação: HIGH é a mesma faixa “>48” já relatada.
 */
export const HIGH = 48
/** Pixels de alto erro a até esta distância (px do dispositivo) entram no mesmo agrupamento. */
export const JOIN = 2
/** Regiões de fundo: recortes grandes que absorvem tudo o que não tem região própria. */
export const BASE_REGIONS = new Set(['main-panel', 'summary-panel', 'logo-sprite', 'footer-pill', 'player-pill', 'little-notes-area', 'input-field-sprite', 'frame-top-strip'])

const delta = (a, b, p) => Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2]))

export function outsideStats(java, web, owner, w, h) {
  let pixels = 0, sum = 0, totalSum = 0, different = 0, over16 = 0, over48 = 0, max = 0
  for (let i = 0; i < w * h; i++) {
    const d = delta(java, web, i * 4)
    totalSum += d
    if (owner[i] >= 0) continue
    pixels++; sum += d; if (d) different++; if (d > 16) over16++; if (d > HIGH) over48++; if (d > max) max = d
  }
  return { pixels, framePercent: 100 * pixels / (w * h), meanChannelError: pixels ? sum / pixels : 0, shareOfFrameError: totalSum ? 100 * sum / totalSum : 0,
    differentPercent: pixels ? 100 * different / pixels : 0, pixelsOver16: over16, pixelsOver48: over48, maxChannelDelta: max }
}

/** Agrupamentos (ligação a até JOIN px) dos pixels com |Δ| > HIGH aceitos por `include(i)`. */
export function clusters(java, web, w, h, include, labelOf) {
  const hot = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) if (include(i) && delta(java, web, i * 4) > HIGH) hot[i] = 1
  const found = [], stack = []
  for (let start = 0; start < w * h; start++) {
    if (hot[start] !== 1) continue
    hot[start] = 2; stack.push(start)
    let pixels = 0, sum = 0, max = 0, x0 = w, y0 = h, x1 = 0, y1 = 0
    const labels = new Map()
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i - x) / w, d = delta(java, web, i * 4)
      if (labelOf) { const l = labelOf(i); labels.set(l, (labels.get(l) ?? 0) + 1) }
      pixels++; sum += d; if (d > max) max = d; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
      for (let ny = Math.max(0, y - JOIN); ny <= Math.min(h - 1, y + JOIN); ny++) for (let nx = Math.max(0, x - JOIN); nx <= Math.min(w - 1, x + JOIN); nx++) {
        const j = ny * w + nx
        if (hot[j] === 1) { hot[j] = 2; stack.push(j) }
      }
    }
    const region = labelOf ? [...labels].sort((a, b) => b[1] - a[1])[0][0] : null
    found.push({ rect: { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }, pixels, meanDelta: sum / pixels, maxDelta: max, region })
  }
  return found.sort((a, b) => b.pixels - a.pixels || a.rect.y - b.rect.y || a.rect.x - b.rect.x)
}

/** Distância (lógica) de um ponto à borda de um retângulo arredondado de raio `radius`. */
export function distanceToRoundRect(px, py, r, radius) {
  const rr = Math.min(radius, r.width / 2, r.height / 2)
  const qx = Math.abs(px - (r.x + r.width / 2)) - (r.width / 2 - rr), qy = Math.abs(py - (r.y + r.height / 2)) - (r.height / 2 - rr)
  return Math.abs(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr)
}

/** Erro numa faixa de ±2 px lógicos em torno de um traçado arredondado. */
export function bandStats(java, before, web, w, h, g, r, radius) {
  let pixels = 0, b = 0, a = 0
  const x0 = Math.max(0, Math.floor(g.ox + (r.x - 3) * g.scale)), x1 = Math.min(w, Math.ceil(g.ox + (r.x + r.width + 3) * g.scale))
  const y0 = Math.max(0, Math.floor(g.oy + (r.y - 3) * g.scale)), y1 = Math.min(h, Math.ceil(g.oy + (r.y + r.height + 3) * g.scale))
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (distanceToRoundRect((x + 0.5 - g.ox) / g.scale, (y + 0.5 - g.oy) / g.scale, r, radius) > 2) continue
    const p = (y * w + x) * 4
    pixels++; b += delta(java, before, p); a += delta(java, web, p)
  }
  return { pixels, before: pixels ? b / pixels : 0, after: pixels ? a / pixels : 0 }
}
