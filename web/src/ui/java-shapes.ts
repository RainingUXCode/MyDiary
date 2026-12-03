import type { Rect } from './layout'

/** (1 − κ) / 2: distância dos pontos de controle até o canto, em fração do arco (RoundRectIterator). */
const CONTROL = (1 - 4 / 3 * (Math.SQRT2 - 1)) / 2

/**
 * Caminho de java.awt.geom.RoundRectangle2D: `arc` é o diâmetro do canto; começa na borda esquerda,
 * logo abaixo do canto superior, e desce. A ordem importa para o tracejado: o traço começa nesse
 * ponto e segue nesse sentido (o roundRect do Canvas começa no topo e gira ao contrário).
 */
export function javaRoundRectPath(ctx: CanvasRenderingContext2D, r: Rect, arc: number): void {
  const aw = Math.min(r.width, Math.abs(arc)), ah = Math.min(r.height, Math.abs(arc))
  const x0 = r.x, y0 = r.y, x1 = r.x + r.width, y1 = r.y + r.height
  const rx = aw / 2, ry = ah / 2, cx = CONTROL * aw, cy = CONTROL * ah
  ctx.moveTo(x0, y0 + ry)
  ctx.lineTo(x0, y1 - ry); ctx.bezierCurveTo(x0, y1 - cy, x0 + cx, y1, x0 + rx, y1)
  ctx.lineTo(x1 - rx, y1); ctx.bezierCurveTo(x1 - cx, y1, x1, y1 - cy, x1, y1 - ry)
  ctx.lineTo(x1, y0 + ry); ctx.bezierCurveTo(x1, y0 + cy, x1 - cx, y0, x1 - rx, y0)
  ctx.lineTo(x0 + rx, y0); ctx.bezierCurveTo(x0 + cx, y0, x0, y0 + cy, x0, y0 + ry)
  ctx.closePath()
}
