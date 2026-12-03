export const FONT_FAMILY = 'Cloud Soft Bold'
let fontReady: Promise<void> | undefined

export function loadFonts(): Promise<void> {
  fontReady ??= (async () => {
    const face = new FontFace(FONT_FAMILY, 'url(/assets/fonts/CloudSoft-Bold.otf)', { weight: '700', style: 'normal' })
    await face.load()
    document.fonts.add(face)
    await document.fonts.load(`700 24px "${FONT_FAMILY}"`, 'Observer Notas ãõç')
  })()
  return fontReady
}

export function displayFont(size: number) { return `700 ${size}px "${FONT_FAMILY}"` }
export function bodyFont(size: number) { return displayFont(size * 0.92) }
export function secondaryFont(size: number) { return displayFont(size * 0.9) }
