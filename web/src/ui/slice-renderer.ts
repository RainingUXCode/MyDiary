import type { SliceSpec } from './slice-spec'
import { ImageScaler } from './image-scaler'
import { newCanvas } from './new-canvas'

export interface SliceGeometry { readonly left: number; readonly right: number; readonly middle: number }

/** Equivalente ao SliceRenderer Java: preserva duas pontas e estica ou repete o miolo horizontal. */
export class SliceRenderer {
  private readonly scaler: ImageScaler
  constructor(scaler: ImageScaler) { this.scaler = scaler }

  geometry(_sourceWidth: number, sourceHeight: number, spec: SliceSpec, targetWidth: number, targetHeight: number): SliceGeometry {
    const scale = targetHeight / sourceHeight
    let left = Math.round(spec.capLeft * scale), right = Math.round(spec.capRight * scale)
    if (left + right > targetWidth) {
      const factor = targetWidth / (left + right)
      left = Math.floor(left * factor)
      right = Math.floor(right * factor)
    }
    return { left, right, middle: Math.max(0, targetWidth - left - right) }
  }

  async render(source: CanvasImageSource & { width: number; height: number }, spec: SliceSpec,
    targetWidth: number, targetHeight: number): Promise<OffscreenCanvas> {
    const { left, right, middle } = this.geometry(source.width, source.height, spec, targetWidth, targetHeight)
    const result = newCanvas(targetWidth, targetHeight), ctx = result.getContext('2d')!
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'
    if (left > 0) ctx.drawImage(await this.scaler.crop(source, 0, 0, spec.capLeft, source.height, left, targetHeight), 0, 0)
    if (right > 0) ctx.drawImage(await this.scaler.crop(source, source.width - spec.capRight, 0, spec.capRight, source.height, right, targetHeight), targetWidth - right, 0)
    const sourceMiddle = source.width - spec.capLeft - spec.capRight
    if (middle > 0 && sourceMiddle > 0) {
      if (spec.tileWidth > 0 && spec.tileWidth <= sourceMiddle) {
        const scale = targetHeight / source.height
        const count = Math.max(1, Math.round(middle / (spec.tileWidth * scale)))
        let x = left
        for (let i = 0; i < count; i++) {
          const next = left + Math.round(middle * (i + 1) / count), width = Math.max(1, next - x)
          const tile = await this.scaler.crop(source, spec.capLeft, 0, spec.tileWidth, source.height, width, targetHeight)
          ctx.drawImage(tile, x, 0); x = next
        }
      } else {
        ctx.drawImage(await this.scaler.crop(source, spec.capLeft, 0, sourceMiddle, source.height, middle, targetHeight), left, 0)
      }
    }
    return result
  }
}
