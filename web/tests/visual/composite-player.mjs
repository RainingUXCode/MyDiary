// Etapa 6: compostos Java | Web | diff (|Δ| × 4 por canal) do player e da playlist, quadro inteiro.
// A web pinta pelo mesmo caminho do app (NotebookInteraction + MainScene), com as operações de
// tests/reference-java/etapa6-states.json. Nenhuma medição ou limite: só as imagens.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { decodePng, encodePng } from './png.mjs'

const root = process.cwd()
const W = 1397, H = 742, GAP = 6
const states = JSON.parse(await readFile(path.join(root, 'tests/reference-java/etapa6-states.json'), 'utf8'))
const references = path.join(root, 'tests/references/java/stage6')
const out = path.join(root, 'tests/visual/reports/etapa6')
await mkdir(out, { recursive: true })

const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), server: { host: '127.0.0.1', port: 4186, strictPort: true } })
let browser
try {
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  await page.goto('http://127.0.0.1:4186/tests/browser/index.html')
  const capture = async (state) => {
    const fixture = JSON.parse(await readFile(path.join(root, 'tests/fixtures/java/screens', `${state.fixture}.json`), 'utf8'))
    fixture.player = state.player
    const url = await page.evaluate(async ([model, ops, advance]) => {
      const [{ MainScene }, { SpriteCache }, { NotebookInteraction }, { TextInput }, { FooterRotation, minimumVisibleMillis }, { footerOverflow }, { loadFonts }] = await Promise.all([
        import('/src/ui/main-scene.ts'), import('/src/ui/sprite-cache.ts'), import('/src/ui/notebook-interaction.ts'), import('/src/ui/widget/text-input.ts'),
        import('/src/ui/footer-rotation.ts'), import('/src/ui/player-scene.ts'), import('/src/ui/fonts.ts'),
      ])
      const input = new TextInput(), noteInput = new TextInput()
      const notebook = new NotebookInteraction({ model: () => model, dispatch: () => {}, input, noteInput, clock: () => 1000 })
      const type = (target, text) => target.sync(text, text.length, text.length)
      for (const [name, a, b] of ops) {
        if (name === 'move') notebook.pointerMove({ x: a, y: b })
        else if (name === 'press') { notebook.pointerMove({ x: a, y: b }); notebook.pointerDown({ x: a, y: b }) }
        else if (name === 'release') notebook.pointerUp({ x: a, y: b })
        else if (name === 'tab') for (let i = 0; i < a; i++) notebook.keyDown({ key: 'Tab', shift: false, command: false })
        else if (name === 'type') type(input, a)
        else if (name === 'noteType') { noteInput.focused = true; type(noteInput, a) }
        else throw new Error(`operação desconhecida: ${name}`)
      }
      document.body.replaceChildren()
      document.body.style.margin = '0'
      const canvas = document.createElement('canvas')
      canvas.style.cssText = 'display:block;width:1397px;height:742px'
      document.body.append(canvas)
      // Mesma sequência do renderer Java: relógio em 1000 e, se pedido, um segundo quadro depois.
      await loadFonts()
      const measure = document.createElement('canvas').getContext('2d'), rotation = new FooterRotation()
      const rotate = now => {
        const view = rotation.update(now, model, undefined, minimumVisibleMillis(footerOverflow(measure, rotation.shownLine())))
        return { view, now, moving: false }
      }
      let footer = rotate(1000)
      if (advance) footer = rotate(1000 + advance)
      await new MainScene(new SpriteCache()).paint(canvas, model, { ...notebook.view(), footer }, 1)
      return canvas.toDataURL()
    }, [fixture, state.ops, state.advance ?? 0])
    return decodePng(Buffer.from(url.split(',')[1], 'base64')).data
  }
  await capture(states[0]) // aquecimento descartado, como em measure-visual.mjs
  for (const state of states) {
    const web = await capture(state)
    const java = decodePng(await readFile(path.join(references, `${state.id}-${W}x${H}.png`))).data
    const diff = new Uint8Array(W * H * 4)
    for (let i = 0; i < diff.length; i++) diff[i] = i % 4 === 3 ? 255 : Math.min(255, Math.abs(java[i] - web[i]) * 4)
    const width = W * 3 + GAP * 2, sheet = new Uint8Array(width * H * 4).fill(255)
    ;[java, web, diff].forEach((image, k) => {
      for (let y = 0; y < H; y++) sheet.set(image.subarray(y * W * 4, (y + 1) * W * 4), (y * width + k * (W + GAP)) * 4)
    })
    await writeFile(path.join(out, `${state.id}-java-web-diff.png`), encodePng(width, H, sheet))
  }
  const list = states.map(s => `- [${s.id}](${s.id}-java-web-diff.png)`).join('\n')
  await writeFile(path.join(out, 'README.md'), `# Etapa 6 — player e playlist\n\nCada imagem: Java | Web | diff (|Δ| × 4), 1397x742, Chromium ${browser.version()}.\n\n${list}\n`)
  console.log(`${states.length} compostos em tests/visual/reports/etapa6`)
} finally {
  await browser?.close()
  await server.close()
}
