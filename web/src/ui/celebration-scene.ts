import { easeOutBack, easeOutCubic, progressAt, type Effect } from './anim/effect-layer'
import type { AssetId } from './assets'
import { displayFont } from './fonts'
import { javaRoundRectPath } from './java-shapes'
import { Layout, LOGICAL_HEIGHT, LOGICAL_WIDTH, type Rect } from './layout'
import { quantize, scaled, sparkle, withAlpha } from './main-scene'
import type { EffectFrame } from './scene-view'
import type { AchievementTier, ScreenModel } from './screen-model'
import type { SpriteCache } from './sprite-cache'
import { Surface } from './surface'
import { centered, prepareTextContext } from './text-painter'

/* Comemorações e anel do player (MainScene.overlays e musicEffects), num canvas transparente sobre o caderno. */

const TITLE_FILL = '255,242,176', TITLE_OUTLINE = '184,32,95', BORDER = '142,42,92'
const CONFETTI: readonly AssetId[] = ['tinyStar', 'tinyHeart', 'heartDetail']
const MEDAL_NAMES: Partial<Record<AchievementTier, string>> = {
  BRONZE: 'Medalha de bronze!', SILVER: 'Medalha de prata!', GOLD: 'Medalha de ouro!',
}

export interface Confetto { readonly asset: AssetId; readonly x: number; readonly y: number }

/** Confete determinístico: a mesma comemoração sempre, sem aleatoriedade. */
export function confetti(count: number, seconds: number, cx: number, cy: number): readonly Confetto[] {
  let seed = 12345
  const next = () => seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff
  return Array.from({ length: count }, (_v, i) => {
    const angle = (next() % 3600) / 3600 * 2 * Math.PI
    const speed = 120 + (next() % 200)
    return { asset: CONFETTI[i % 3]!, x: cx + Math.cos(angle) * speed * seconds, y: cy + Math.sin(angle) * speed * seconds - 90 * seconds + 240 * seconds * seconds }
  })
}

interface Kit { readonly ctx: CanvasRenderingContext2D; readonly s: Surface; readonly sprites: SpriteCache }

async function spriteAlpha({ ctx, s }: Kit, id: AssetId, r: Rect, alpha: number): Promise<void> {
  if (alpha <= 0) return
  ctx.save(); ctx.globalAlpha = Math.min(1, alpha); await s.sprite(id, r); ctx.restore()
}

/** Surface.spriteByWidth: largura dada, altura pela proporção, centrado. */
async function spriteByWidth(kit: Kit, id: AssetId, cx: number, cy: number, width: number, alpha: number): Promise<void> {
  const image = await kit.sprites.image(id), height = width * image.naturalHeight / image.naturalWidth
  await spriteAlpha(kit, id, { x: cx - width / 2, y: cy - height / 2, width, height }, alpha)
}

/** Fundo claro atrás do título da comemoração. */
function banner(ctx: CanvasRenderingContext2D, r: Rect, widthShare: number, alpha: number): void {
  const width = r.width * (.55 + widthShare * .45)
  ctx.beginPath(); javaRoundRectPath(ctx, { x: r.x + r.width / 2 - width / 2, y: r.y - 2, width, height: r.height + 4 }, r.height + 4)
  ctx.fillStyle = withAlpha('255,247,251', .88 * alpha); ctx.fill()
  ctx.strokeStyle = withAlpha(BORDER, alpha); ctx.lineWidth = 2; ctx.stroke()
}

function title(ctx: CanvasRenderingContext2D, text: string, size: number, r: Rect, alpha: number, outline: number): void {
  if (alpha <= 0) return
  centered(ctx, text, displayFont(size), r, withAlpha(TITLE_FILL, alpha), withAlpha(TITLE_OUTLINE, alpha), outline)
}

/** ProceduralArt.rays. */
function rays(ctx: CanvasRenderingContext2D, cx: number, cy: number, inner: number, outer: number, count: number, rotation: number, color: string): void {
  ctx.fillStyle = color
  const half = Math.PI / count * .55
  for (let i = 0; i < count; i++) {
    const a = rotation + i * 2 * Math.PI / count
    const at = (angle: number, radius: number) => [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as const
    ctx.beginPath(); ctx.moveTo(...at(a - half * .35, inner)); ctx.lineTo(...at(a - half, outer))
    ctx.lineTo(...at(a + half, outer)); ctx.lineTo(...at(a + half * .35, inner)); ctx.closePath(); ctx.fill()
  }
}

async function starCelebration(kit: Kit, cx: number, cy: number, p: number, number: number): Promise<void> {
  const { ctx } = kit
  const size = quantize(.25 + .95 * easeOutBack(Math.min(1, p / .4))) * 62
  const fade = p < .7 ? 1 : 1 - (p - .7) / .3
  await spriteAlpha(kit, 'achStars', { x: cx - size / 2, y: cy - size / 2 - 10 * p, width: size, height: size }, fade)
  const ease = easeOutCubic(p)
  for (let k = 0; k < 8; k++) {
    const angle = k * Math.PI / 4 + p * 1.6, distance = 30 + 42 * ease
    sparkle(ctx, cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance, Math.max(1.5, 8 * (1 - p * .6)),
      withAlpha(k % 2 === 0 ? '255,214,77' : '255,170,205', fade))
  }
  const blink = Math.sin(Math.PI * p)
  await spriteAlpha(kit, 'achGlintLeft', { x: cx - 80, y: cy - 52, width: 28, height: 28 }, blink)
  await spriteAlpha(kit, 'achGlintRight', { x: cx + 52, y: cy - 52, width: 28, height: 28 }, blink)
  const label = { x: cx - 110, y: cy - 96 - 8 * ease, width: 220, height: 30 }
  banner(ctx, label, .55, fade)
  title(ctx, `Estrela ${number} de 3!`, 22, label, fade, 5)
}

async function medalCelebration(kit: Kit, cx: number, cy: number, p: number, effect: Effect): Promise<void> {
  const { ctx } = kit, max = effect.tier === 'MAX', bell = Math.sin(Math.PI * p)
  await spriteByWidth(kit, 'achSparkles', cx, cy, 250, bell * 1.1)
  rays(ctx, cx, cy, 20, max ? 170 : 140, max ? 18 : 12, p * 1.3, `rgba(255,214,77,${Math.trunc(110 * bell) / 255})`)
  const wave = Math.min(1, p / .55)
  if (wave < 1) {
    ctx.beginPath(); ctx.arc(cx, cy, 24 + 130 * easeOutCubic(wave), 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,143,184,${Math.trunc(220 * (1 - wave)) / 255})`; ctx.lineWidth = 7 * (1 - wave) + 1; ctx.stroke()
  }
  if (max) await spriteByWidth(kit, 'achMax', cx, cy - 10, quantize(easeOutBack(Math.min(1, p / .25))) * 170, p < .75 ? 1 : 1 - (p - .75) / .25)
  const alpha = p < .7 ? 1 : 1 - (p - .7) / .3
  for (const piece of confetti(max ? 44 : 26, p * effect.duration / 1000, cx, cy)) {
    await spriteAlpha(kit, piece.asset, { x: piece.x - 11, y: piece.y - 11, width: 22, height: 22 }, alpha)
  }
  const titleAlpha = p < .75 ? 1 : 1 - (p - .75) / .25
  const label = { x: cx - 160, y: cy - 150 - 14 * easeOutCubic(Math.min(1, p / .3)), width: 320, height: 40 }
  banner(ctx, label, .62, titleAlpha)
  title(ctx, MEDAL_NAMES[effect.tier!] ?? 'Conquista máxima!', max ? 34 : 30, label, titleAlpha, 7)
}

/** Pulso no botão de tocar/pausar; o nome da faixa aparece somente no rodapé. */
function musicRing(ctx: CanvasRenderingContext2D, effect: Effect, p: number): void {
  const r = scaled(Layout.playerPause, 1 + .9 * easeOutCubic(p))
  ctx.beginPath(); ctx.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2, 0, 0, Math.PI * 2)
  ctx.strokeStyle = withAlpha(effect.kind === 'MUSIC_PLAY' ? '255,105,160' : '155,120,220', .85 * (1 - p))
  ctx.lineWidth = 3.2; ctx.stroke()
}

export class CelebrationScene {
  private readonly sprites: SpriteCache
  private dirty = false
  constructor(sprites: SpriteCache) { this.sprites = sprites }

  /**
   * Escala de antemão os bitmaps de tamanho fixo da primeira comemoração (e com isso decodifica os PNG),
   * para o primeiro quadro dela não pagar essa conta. Não desenha nada.
   */
  async warm(canvas: HTMLCanvasElement, dpr = window.devicePixelRatio || 1): Promise<void> {
    const scale = Math.min(canvas.clientWidth / LOGICAL_WIDTH, canvas.clientHeight / LOGICAL_HEIGHT)
    const device = (logical: number) => Math.max(1, Math.round(Math.round(logical * scale) * dpr))
    const fixed: readonly (readonly [AssetId, number])[] = [
      ...CONFETTI.map(id => [id, 22] as const), ['achGlintLeft', 28], ['achGlintRight', 28], ['achSparkles', 250],
    ]
    for (const [id, width] of fixed) {
      const image = await this.sprites.image(id)
      await this.sprites.fit(id, device(width), device(id === 'achSparkles' ? width * image.naturalHeight / image.naturalWidth : width))
    }
  }

  /** Limpa e redesenha só o canvas de cima; sem efeito (e já limpo) não faz nada. */
  async paint(canvas: HTMLCanvasElement, model: ScreenModel, effects: EffectFrame | undefined, dpr = window.devicePixelRatio || 1): Promise<void> {
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight
    const width = Math.round(cssW * dpr), height = Math.round(cssH * dpr)
    const resized = canvas.width !== width || canvas.height !== height
    const celebrations = model.views.achievementsOn ? effects?.list.filter(e => e.kind === 'STAR' || e.kind === 'MEDAL') ?? [] : []
    const rings = effects?.list.filter(e => e.kind === 'MUSIC_PLAY' || e.kind === 'MUSIC_PAUSE') ?? []
    const empty = !celebrations.length && !rings.length
    if (empty && !this.dirty && !resized) return
    if (resized) { canvas.width = width; canvas.height = height }
    if (!empty) await this.sprites.loadAll()
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height)
    this.dirty = !empty
    if (empty) return
    const scale = Math.min(cssW / LOGICAL_WIDTH, cssH / LOGICAL_HEIGHT)
    const offX = Math.trunc((cssW - Math.round(LOGICAL_WIDTH * scale)) / 2), offY = Math.trunc((cssH - Math.round(LOGICAL_HEIGHT * scale)) / 2)
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, dpr * offY)
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; prepareTextContext(ctx)
    const kit: Kit = { ctx, s: new Surface(ctx, scale, offX, offY, dpr, this.sprites), sprites: this.sprites }
    const tile = Layout.achievementTile, cx = tile.x + tile.width / 2, cy = tile.y + tile.height / 2
    for (const effect of celebrations) {
      const p = progressAt(effect, effects!.now)
      if (effect.kind === 'STAR') await starCelebration(kit, cx, cy, p, effect.number)
      else await medalCelebration(kit, cx, cy, p, effect)
    }
    for (const effect of rings) musicRing(ctx, effect, progressAt(effect, effects!.now))
  }
}
