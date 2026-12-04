import type { AddedFile, MusicPlayer } from '../../music/music-player'
import { ignoringFailure, noEffects, type EffectSink } from '../anim/effect-layer'
import { NO_PLAYER, PANEL_ROWS, type PlayerModel } from '../screen-model'
import type { UiAction } from '../widget/ui-action'

const VOLUME_STEP = 0.1

/** Abre o seletor de arquivos; vazio se a pessoa cancelar. */
export type MusicPicker = () => Promise<readonly AddedFile[]>

export const megabytes = (bytes: number): string => `${(bytes / 1048576).toFixed(1).replace('.', ',')} MB`

/**
 * PlayerUi do Java: traduz ações em comandos do player, guarda só o estado visual do painel
 * (aberto e rolagem) e transforma mensagens novas do player em avisos.
 */
export class PlayerUi {
  private readonly music: MusicPlayer
  private readonly picker: MusicPicker
  private readonly notify: (text: string, warning: boolean) => void
  private panelOpen = false
  private offset = 0
  private lastMessage = ''
  private wasPlaying = false
  private readonly effects: EffectSink

  constructor(music: MusicPlayer, picker: MusicPicker, notify: (text: string, warning: boolean) => void, effects: EffectSink = noEffects) {
    this.effects = effects
    this.music = music
    this.picker = picker
    this.notify = notify
  }

  model(): PlayerModel {
    const s = this.music.snapshot()
    this.clampOffset()
    return {
      ...NO_PLAYER, available: true, playing: s.state === 'PLAYING', paused: s.state === 'PAUSED', title: s.currentTitle,
      rows: s.tracks.map(({ path, title, available, current }) => ({ path, title, available, current })),
      volume: s.volume, repeat: s.repeat, panelOpen: this.panelOpen, panelOffset: this.offset,
    }
  }

  closePanel(): void { this.panelOpen = false }

  saveConflicted(): boolean { return this.music.saveConflicted() }

  /** Executa a ação e diz se algo mudou. Adicionar arquivos responde depois, quando o seletor fecha. */
  handle(action: UiAction): boolean | Promise<boolean> {
    if (action.type === 'PLAYER_ADD') return this.addFiles()
    const valid = this.apply(action)
    this.onMusicChanged()
    return valid
  }

  /** Avisa só mensagens novas e pede o anel só quando passa a tocar ou pausa. Seguro para chamar várias vezes. */
  onMusicChanged(): void {
    const { message, state } = this.music.snapshot()
    const playing = state === 'PLAYING'
    if (playing !== this.wasPlaying) {
      this.wasPlaying = playing
      ignoringFailure(() => this.effects.musicState(playing))
    }
    if (message !== this.lastMessage) {
      this.lastMessage = message
      if (message) this.notify(message, true)
    }
    this.clampOffset()
  }

  private apply({ type, key }: UiAction): boolean {
    switch (type) {
      case 'PLAYER_PREVIOUS': return this.withTracks(() => this.music.previous())
      case 'PLAYER_NEXT': return this.withTracks(() => this.music.next())
      case 'PLAYER_TOGGLE': return this.withTracks(() => this.music.toggle())
      case 'PLAYER_PANEL': this.panelOpen = !this.panelOpen; return true
      case 'PLAYER_PLAY': return this.withTrack(key, index => this.music.playIndex(index))
      case 'PLAYER_REMOVE': return this.withTrack(key, index => this.music.remove(index))
      case 'PLAYER_UP': return this.moveTrack(key, -1)
      case 'PLAYER_DOWN': return this.moveTrack(key, 1)
      case 'PLAYER_REPEAT': this.music.toggleRepeat(); return true
      case 'PLAYER_VOLUME': return this.volume(key)
      case 'PLAYER_SCROLL': return this.scroll(key)
      default: return false
    }
  }

  private async addFiles(): Promise<boolean> {
    let chosen: readonly AddedFile[]
    try { chosen = await this.picker() }
    catch { this.notify('Não foi possível abrir o seletor de arquivos', true); return false }
    if (!chosen.length) return false // cancelou
    const result = await this.music.addFiles(chosen)
    this.panelOpen = true
    this.clampOffset()
    if (result.failure) this.notify(result.failure, true)
    else if (result.added > 0) {
      let text = `${result.added} ${result.added === 1 ? 'música adicionada' : 'músicas adicionadas'}`
      if (result.unsupported > 0) text += ` (${result.unsupported} de formato não suportado ignorada${result.unsupported > 1 ? 's' : ''})`
      this.notify(`${text} · ${megabytes(result.bytes)} guardados neste navegador`, false)
    } else this.notify(result.unsupported > 0 ? 'Formato não suportado: use MP3 ou WAV' : 'Essas músicas já estão na playlist', true)
    return result.added > 0
  }

  private volume(key: string): boolean {
    const before = this.music.snapshot().volume
    if (key === '+') this.music.adjustVolume(VOLUME_STEP)
    else if (key === '-') this.music.adjustVolume(-VOLUME_STEP)
    else if (key.startsWith('set:')) {
      const value = Number.parseFloat(key.slice(4))
      if (!Number.isFinite(value)) return false
      this.music.setVolume(value)
    } else return false
    return this.music.snapshot().volume !== before
  }

  private maxOffset(): number { return Math.max(0, this.music.snapshot().tracks.length - PANEL_ROWS) }

  private scroll(key: string): boolean {
    const before = this.offset
    if (key === 'home') this.offset = 0
    else if (key === 'end') this.offset = this.maxOffset()
    else if (/^-?\d+$/.test(key)) this.offset += Number(key)
    this.clampOffset()
    return this.offset !== before
  }

  private clampOffset(): void { this.offset = Math.max(0, Math.min(this.offset, this.maxOffset())) }

  private indexOf(path: string): number { return this.music.snapshot().tracks.findIndex(track => track.path === path) }

  private withTrack(path: string, run: (index: number) => void): boolean {
    const index = this.indexOf(path)
    if (index < 0) return false
    run(index)
    return true
  }

  private moveTrack(path: string, delta: number): boolean {
    const index = this.indexOf(path), size = this.music.snapshot().tracks.length
    if (index < 0 || index + delta < 0 || index + delta >= size) return false
    this.music.move(index, delta)
    return true
  }

  private withTracks(run: () => void): boolean {
    if (!this.music.snapshot().tracks.length) return false
    run()
    return true
  }
}
