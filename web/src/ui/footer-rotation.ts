import { NO_PLAYER, type PlayerModel, type ScreenModel } from './screen-model'

/* FooterRotation do Java e o letreiro da área de informação do rodapé (MainScene). */

export const PERIOD_MS = 6000
export const SLIDE_MS = 400
export const EMPTY = 'Nenhum evento ainda'

export type FooterKind = 'EVENT' | 'WARNING' | 'PLACEHOLDER' | 'PLAYING'
export interface FooterLine { readonly text: string; readonly kind: FooterKind }
/** Linhas do elevador e o instante em que cada uma começou a ser exibida. */
export interface FooterView {
  readonly current: FooterLine
  readonly previous: FooterLine | undefined
  readonly mix: number
  readonly currentSince: number
  readonly previousSince: number
}

const placeholder: FooterLine = Object.freeze({ text: EMPTY, kind: 'PLACEHOLDER' })
const eventLine = (footer: string): FooterLine => footer ? Object.freeze({ text: footer, kind: 'EVENT' }) : placeholder
const noticeLine = (m: ScreenModel): FooterLine => Object.freeze({ text: m.feedback.notice, kind: m.feedback.warning ? 'WARNING' : 'EVENT' })

/** Sem alternância (pré-visualizações e testes): aviso ou última mensagem. */
export const staticFooter = (m: ScreenModel): FooterView => ({
  current: m.feedback.notice ? noticeLine(m) : eventLine(m.footerMessage), previous: undefined, mix: 1, currentSince: 0, previousSince: 0,
})

const same = (a: FooterLine, b: FooterLine) => a.text === b.text && a.kind === b.kind

/**
 * Área de informação única do rodapé: alterna a cada 6 s entre a última notificação e
 * "♪ Now Playing: Nome". É só estado visual; o relógio entra como parâmetro.
 */
export class FooterRotation {
  private lastNotice = ''
  private lastFooter: string | undefined
  private notification: FooterLine = placeholder
  private shown: FooterLine = placeholder
  private previous: FooterLine | undefined
  private fadeStart = Number.NEGATIVE_INFINITY
  private shownSince = 0
  private previousSince = 0
  private since = 0
  private hold = PERIOD_MS
  private showingMusic = false
  private wasPlaying = false
  private marqueeActive = false

  /** @param minimumVisibleMs duração necessária para o letreiro atual completar um ciclo legível */
  update(now: number, m: ScreenModel, player: PlayerModel = m.player ?? NO_PLAYER, minimumVisibleMs = PERIOD_MS): FooterView {
    this.hold = Math.max(PERIOD_MS, minimumVisibleMs)
    this.marqueeActive = minimumVisibleMs > PERIOD_MS
    const first = this.lastFooter === undefined
    let fresh = false
    if (m.footerMessage !== this.lastFooter) {
      fresh = !first
      this.lastFooter = m.footerMessage
      this.notification = eventLine(m.footerMessage)
    }
    const notice = m.feedback.notice
    if (notice && notice !== this.lastNotice) { fresh = true; this.notification = noticeLine(m) }
    this.lastNotice = notice
    if (first) { // primeira leitura: já nasce desenhado, sem transição
      this.shown = this.notification
      this.shownSince = now
      fresh = notice !== ''
      this.since = now - PERIOD_MS
    }
    const music = player.available && player.playing && player.rows.length > 0 && player.title !== ''
    if (fresh) {
      this.showingMusic = false
      this.since = now
      this.show(this.notification, now)
    } else if (!music) {
      if (this.showingMusic) {
        this.showingMusic = false
        this.since = now - PERIOD_MS // ao voltar a tocar, o nome da música entra na hora
      }
      this.show(this.notification, now)
    } else {
      if (now - this.since >= this.hold) {
        this.showingMusic = this.wasPlaying ? !this.showingMusic : true
        this.since = now
      }
      this.show(this.showingMusic ? { text: `♪ Now Playing: ${player.title}`, kind: 'PLAYING' } : this.notification, now)
    }
    this.wasPlaying = music
    const t = Math.max(0, Math.min(1, (now - this.fadeStart) / SLIDE_MS))
    return {
      current: this.shown, previous: t < 1 ? this.previous : undefined, mix: t >= 1 ? 1 : t * t * (3 - 2 * t),
      currentSince: this.shownSince, previousSince: this.previousSince,
    }
  }

  shownLine(): FooterLine { return this.shown }

  /** Há troca ou letreiro em andamento: o canvas precisa continuar redesenhando. */
  animating(now: number): boolean { return now - this.fadeStart < SLIDE_MS || this.marqueeActive }

  /** Com música tocando, quanto falta (ms) para a próxima alternância. */
  untilSwitch(now: number): number | undefined { return this.wasPlaying ? Math.max(0, this.since + this.hold - now) : undefined }

  private show(next: FooterLine, now: number): void {
    if (same(next, this.shown)) return
    this.previous = this.shown
    this.previousSince = this.shownSince
    this.shown = next
    this.shownSince = now
    this.fadeStart = now
  }
}

const DELAY_MS = 1000, END_PAUSE_MS = 650, RETURN_MS = 700, START_PAUSE_MS = 350
const SPEED = 0.05 // pixels lógicos por milissegundo
/** Largura reservada para a nota desenhada antes de "Now Playing". */
export const NOTE_SPACE = 23

export function footerDisplayText(line: FooterLine): string {
  const text = line.text.replaceAll('✓', '✔')
  return line.kind === 'PLAYING' && text.startsWith('♪ ') ? text.slice(2) : text
}

const travelMillis = (overflow: number) => Math.max(900, Math.round(overflow / SPEED))
const cycleMillis = (overflow: number) => DELAY_MS + travelMillis(overflow) + END_PAUSE_MS + RETURN_MS + START_PAUSE_MS

export function footerMarqueeOffset(elapsed: number, overflow: number): number {
  if (overflow <= .5) return 0
  const travel = travelMillis(overflow)
  let phase = elapsed % cycleMillis(overflow)
  if (phase < DELAY_MS) return 0
  phase -= DELAY_MS
  if (phase < travel) return overflow * phase / travel
  phase -= travel
  if (phase < END_PAUSE_MS) return overflow
  phase -= END_PAUSE_MS
  if (phase >= RETURN_MS) return 0
  const t = phase / RETURN_MS
  return overflow * (1 - t * t * (3 - 2 * t))
}

/** Duração que mantém a linha atual antes do próximo elevador (MainScene.footerMinimumVisibleMillis). */
export function minimumVisibleMillis(overflow: number): number {
  if (overflow <= .5) return PERIOD_MS
  const cycle = cycleMillis(overflow), afterElevator = PERIOD_MS - SLIDE_MS
  if (cycle >= afterElevator) return SLIDE_MS + cycle
  return afterElevator % cycle <= DELAY_MS ? PERIOD_MS : SLIDE_MS + (Math.floor(afterElevator / cycle) + 1) * cycle
}
