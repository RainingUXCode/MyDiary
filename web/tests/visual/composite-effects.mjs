// Etapa 7: compostos Java | Web | diff (|Δ| × 4 por canal) das conquistas e dos efeitos, no recorte de cada estado.
// A web pinta como o app: MainScene mais o canvas sobreposto (CelebrationScene), com o relógio injetado de
// tests/reference-java/etapa7-states.json. Nenhuma medição ou limite: só as imagens.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { decodePng, encodePng } from './png.mjs'

const root = process.cwd()
const W = 1397, H = 742, GAP = 6
const states = JSON.parse(await readFile(path.join(root, 'tests/reference-java/etapa7-states.json'), 'utf8'))
const references = path.join(root, 'tests/references/java/stage7')
const out = path.join(root, 'tests/visual/reports/etapa7')
await mkdir(out, { recursive: true })

const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), server: { host: '127.0.0.1', port: 4190, strictPort: true } })
let browser
try {
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  await page.goto('http://127.0.0.1:4190/tests/browser/index.html')
  const capture = async (state) => {
    const model = JSON.parse(await readFile(path.join(root, 'tests/fixtures/java/screens', `${state.fixture}.json`), 'utf8'))
    if (state.tier) { model.achievementTier = state.tier; model.achievementState = state.state }
    if (state.achievementsOn === false) model.views.achievementsOn = false
    if (state.player) model.player = state.player
    const effect = state.effect
    let ghost
    if (effect?.type === 'completed') model.tasks[effect.task] = { ...model.tasks[effect.task], done: true }
    if (effect?.type === 'deleted') [ghost] = model.tasks.splice(effect.slot, 1)
    const url = await page.evaluate(async ([model, effect, ghost, at, crop]) => {
      const [{ MainScene }, { SpriteCache }, { CelebrationScene }, { EffectLayer }, { restingView }, { FooterRotation, minimumVisibleMillis }, { footerOverflow }, { loadFonts }] = await Promise.all([
        import('/src/ui/main-scene.ts'), import('/src/ui/sprite-cache.ts'), import('/src/ui/celebration-scene.ts'), import('/src/ui/anim/effect-layer.ts'),
        import('/src/ui/scene-view.ts'), import('/src/ui/footer-rotation.ts'), import('/src/ui/player-scene.ts'), import('/src/ui/fonts.ts'),
      ])
      document.body.replaceChildren()
      document.body.style.margin = '0'
      const canvas = document.createElement('canvas'), overlay = document.createElement('canvas')
      for (const node of [canvas, overlay]) node.style.cssText = 'position:absolute;left:0;top:0;width:1397px;height:742px'
      document.body.append(canvas, overlay)
      await loadFonts()
      const measure = document.createElement('canvas').getContext('2d'), rotation = new FooterRotation()
      const rotate = now => ({ view: rotation.update(now, model, undefined, minimumVisibleMillis(footerOverflow(measure, rotation.shownLine()))), now, moving: false })
      let footer = rotate(1000)
      let clock = 1000
      const layer = new EffectLayer(() => clock)
      if (effect) {
        if (effect.type === 'star') layer.star(effect.n)
        else if (effect.type === 'medal') layer.medal(effect.tier)
        else if (effect.type === 'created') layer.taskCreated(model.tasks[effect.task].id)
        else if (effect.type === 'completed') layer.taskCompleted(model.tasks[effect.task].id)
        else if (effect.type === 'deleted') layer.taskDeleted(ghost, effect.slot)
        else if (effect.type === 'music') layer.musicState(effect.playing)
        else throw new Error(`efeito desconhecido: ${effect.type}`)
        clock += at
        footer = rotate(clock)
      }
      const list = layer.active(), effects = list.length ? { list, now: clock } : undefined
      const sprites = new SpriteCache()
      await new MainScene(sprites).paint(canvas, model, { ...restingView(), footer, effects }, 1)
      await new CelebrationScene(sprites).paint(overlay, model, effects, 1)
      const [x, y, w, h] = crop
      const result = Object.assign(document.createElement('canvas'), { width: w, height: h })
      const ctx = result.getContext('2d')
      for (const node of [canvas, overlay]) ctx.drawImage(node, x, y, w, h, 0, 0, w, h)
      return result.toDataURL()
    }, [model, effect ?? null, ghost ?? null, state.at ?? 0, state.crop])
    return decodePng(Buffer.from(url.split(',')[1], 'base64')).data
  }
  await capture(states[0]) // aquecimento descartado, como em measure-visual.mjs
  for (const state of states) {
    const web = await capture(state)
    const [, , w, h] = state.crop
    const java = decodePng(await readFile(path.join(references, `${state.id}.png`))).data
    const diff = new Uint8Array(w * h * 4)
    for (let i = 0; i < diff.length; i++) diff[i] = i % 4 === 3 ? 255 : Math.min(255, Math.abs(java[i] - web[i]) * 4)
    const width = w * 3 + GAP * 2, sheet = new Uint8Array(width * h * 4).fill(255)
    ;[java, web, diff].forEach((image, k) => {
      for (let y = 0; y < h; y++) sheet.set(image.subarray(y * w * 4, (y + 1) * w * 4), (y * width + k * (w + GAP)) * 4)
    })
    await writeFile(path.join(out, `${state.id}-java-web-diff.png`), encodePng(width, h, sheet))
  }
  const list = states.map(s => `- [${s.id}](${s.id}-java-web-diff.png)`).join('\n')
  await writeFile(path.join(out, 'README.md'), `# Etapa 7 — conquistas e efeitos\n\nCada imagem: Java | Web | diff (|Δ| × 4) no recorte do estado (quadro 1397x742), Chromium ${browser.version()}.\n\n${list}\n`)
  console.log(`${states.length} compostos em tests/visual/reports/etapa7`)
} finally {
  await browser?.close()
  await server.close()
}
