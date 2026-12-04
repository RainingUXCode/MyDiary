import { assetPaths, type AssetId } from './assets'
import type { SliceSpec } from './slice-spec'
import { ImageScaler } from './image-scaler'
import { newCanvas } from './new-canvas'
import { SliceRenderer } from './slice-renderer'

/** SpriteCache.Tint do Java: véu branco (hover) ou vinho (pressionado) só sobre os pixels opacos. */
export type Tint = 'hover' | 'pressed'

export class SpriteCache {
  private readonly originals = new Map<AssetId, Promise<HTMLImageElement>>()
  private readonly scaled = new Map<string, OffscreenCanvas>()
  private readonly tints = new WeakMap<OffscreenCanvas, Partial<Record<Tint, OffscreenCanvas>>>()
  private readonly scaler = new ImageScaler()
  private readonly sliceRenderer = new SliceRenderer(this.scaler)

  image(id: AssetId): Promise<HTMLImageElement> {
    let value = this.originals.get(id)
    if (!value) {
      value = new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = () => reject(new Error(`Não foi possível carregar /assets/${assetPaths[id]}`))
        image.src = `/assets/${assetPaths[id]}`
      })
      this.originals.set(id, value)
    }
    return value
  }

  async loadAll(): Promise<void> { await Promise.all(Object.keys(assetPaths).map(k => this.image(k as AssetId))) }

  async fit(id: AssetId, w: number, h: number): Promise<OffscreenCanvas> {
    const key = `${id}:${w}x${h}`
    const cached = this.scaled.get(key)
    if (cached) return cached
    const source = await this.image(id)
    const result = await this.scaler.scale(source, w, h)
    this.scaled.set(key, result)
    return result
  }

  /** Cópia tingida de um bitmap já escalado. */
  tinted(source: OffscreenCanvas, tint: Tint): OffscreenCanvas {
    let variants = this.tints.get(source)
    if (!variants) this.tints.set(source, variants = {})
    let out = variants[tint]
    if (!out) {
      out = newCanvas(source.width, source.height)
      const ctx = out.getContext('2d')!
      ctx.drawImage(source, 0, 0)
      ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = tint === 'hover' ? .2 : .18
      ctx.fillStyle = tint === 'hover' ? '#fff' : '#7a1848'; ctx.fillRect(0, 0, out.width, out.height)
      variants[tint] = out
    }
    return out
  }

  async sliced(id: AssetId, spec: SliceSpec, w: number, h: number): Promise<OffscreenCanvas> {
    const key = `${id}:${spec.capLeft}:${spec.capRight}:${spec.tileWidth}:${w}x${h}`
    const cached = this.scaled.get(key)
    if (cached) return cached
    const src = await this.image(id)
    const out = await this.sliceRenderer.render(src, spec, w, h)
    this.scaled.set(key, out)
    return out
  }

}
