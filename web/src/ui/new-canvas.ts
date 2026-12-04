/** OffscreenCanvas onde existir; senão (Safari antes do 16.4, WebKit do Playwright no Windows), um canvas fora da página. */
export function newCanvas(width: number, height: number): OffscreenCanvas {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height)
  return Object.assign(document.createElement('canvas'), { width, height }) as unknown as OffscreenCanvas
}
