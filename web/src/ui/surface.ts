import type { AssetId } from './assets'
import type { Rect } from './layout'
import { SpriteCache, type Tint } from './sprite-cache'
import type { SliceSpec } from './slice-spec'

export class Surface {
  readonly ctx: CanvasRenderingContext2D
  readonly scale: number
  readonly offsetX: number
  readonly offsetY: number
  readonly dpr: number
  readonly sprites: SpriteCache
  constructor(ctx: CanvasRenderingContext2D, scale: number, offsetX: number,
    offsetY: number, dpr: number, sprites: SpriteCache) {
    this.ctx = ctx; this.scale = scale; this.offsetX = offsetX; this.offsetY = offsetY; this.dpr = dpr; this.sprites = sprites
  }

  async sprite(id: AssetId, r: Rect, slice?: SliceSpec, tint?: Tint): Promise<void> {
    const x0 = this.offsetX + Math.round(r.x * this.scale), y0 = this.offsetY + Math.round(r.y * this.scale)
    const w = Math.max(1, this.offsetX + Math.round((r.x + r.width) * this.scale) - x0)
    const h = Math.max(1, this.offsetY + Math.round((r.y + r.height) * this.scale) - y0)
    const plain = slice ? await this.sprites.sliced(id, slice, Math.round(w * this.dpr), Math.round(h * this.dpr))
      : await this.sprites.fit(id, Math.round(w * this.dpr), Math.round(h * this.dpr))
    const bitmap = tint ? this.sprites.tinted(plain, tint) : plain
    const ctx = this.ctx
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(bitmap, Math.round(x0 * this.dpr), Math.round(y0 * this.dpr), Math.round(w * this.dpr), Math.round(h * this.dpr))
    ctx.restore()
  }
}
