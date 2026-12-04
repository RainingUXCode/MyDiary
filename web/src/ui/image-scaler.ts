import { newCanvas } from './new-canvas'

/** Redução em etapas de metade, seguida pelo filtro final do Canvas. */
export class ImageScaler {
  async scale(source: CanvasImageSource & { width: number; height: number }, targetWidth: number, targetHeight: number): Promise<OffscreenCanvas> {
    let width = source.width, height = source.height
    let current: CanvasImageSource = source
    while (targetWidth <= Math.floor(width / 2) && targetHeight <= Math.floor(height / 2)) {
      width = Math.max(targetWidth, Math.floor(width / 2)); height = Math.max(targetHeight, Math.floor(height / 2))
      const step = newCanvas(width, height), ctx = step.getContext('2d')!
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(current, 0, 0, width, height); current = step
    }
    const result = newCanvas(targetWidth, targetHeight), ctx = result.getContext('2d')!
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(current, 0, 0, targetWidth, targetHeight)
    return result
  }

  async crop(source: CanvasImageSource & { width: number; height: number }, sx: number, sy: number, sw: number, sh: number,
    targetWidth: number, targetHeight: number): Promise<OffscreenCanvas> {
    const cropped = newCanvas(sw, sh), ctx = cropped.getContext('2d')!
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh)
    return this.scale(cropped, targetWidth, targetHeight)
  }
}
