// Ícones do app (192 e 512) derivados do logotipo: o mesmo MainScene.logo (heart-stars.png mais o texto),
// ampliado num canvas transparente. Gera arquivos novos em public/icons; os assets originais não mudam.
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const root = process.cwd(), out = path.join(root, 'public/icons')
await mkdir(out, { recursive: true })
const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 4192, strictPort: true } })
let browser
try {
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage()
  await page.goto('http://127.0.0.1:4192/tests/browser/index.html')
  for (const size of [192, 512]) {
    const url = await page.evaluate(async size => {
      const [{ MainScene }, { SpriteCache }, { Surface }, { Layout }, { loadFonts }, { prepareTextContext }] = await Promise.all([
        import('/src/ui/main-scene.ts'), import('/src/ui/sprite-cache.ts'), import('/src/ui/surface.ts'), import('/src/ui/layout.ts'),
        import('/src/ui/fonts.ts'), import('/src/ui/text-painter.ts'),
      ])
      await loadFonts()
      const sprites = new SpriteCache(), scene = new MainScene(sprites)
      const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
      const ctx = canvas.getContext('2d'), r = Layout.logo
      const k = size * .94 / Math.max(r.width, r.height)
      const x = Math.round((size - r.width * k) / 2 - r.x * k), y = Math.round((size - r.height * k) / 2 - r.y * k)
      ctx.setTransform(k, 0, 0, k, x, y)
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; prepareTextContext(ctx)
      await scene.logo(ctx, new Surface(ctx, k, x, y, 1, sprites))
      return canvas.toDataURL('image/png')
    }, size)
    await writeFile(path.join(out, `icon-${size}.png`), Buffer.from(url.split(',')[1], 'base64'))
  }
  console.log('public/icons/icon-192.png e icon-512.png')
} finally {
  await browser?.close()
  await server.close()
}
