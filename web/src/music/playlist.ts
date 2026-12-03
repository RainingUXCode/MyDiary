/* Playlist e Track do Java. Na web o "caminho" é a URL da música do site ou a chave da cópia guardada. */

export interface Track { readonly path: string; readonly title: string }

/** SupportedFormats do Java, só com o que os navegadores tocam (decisão da Etapa 6: MP3 e WAV). */
export const EXTENSIONS: readonly string[] = ['mp3', 'wav', 'wave']

export function isSupported(name: string | undefined): boolean {
  if (!name) return false
  const file = name.slice(name.lastIndexOf('/') + 1).toLowerCase(), dot = file.lastIndexOf('.')
  return dot >= 0 && EXTENSIONS.includes(file.slice(dot + 1))
}

/** Título = nome do arquivo sem a extensão. */
export function trackOf(path: string): Track {
  const name = path.slice(path.lastIndexOf('/') + 1) || path
  const dot = name.lastIndexOf('.')
  const title = dot > 0 ? name.slice(0, dot) : name
  return Object.freeze({ path, title: title.trim() ? title : name })
}

/** Chave de comparação: o mesmo arquivo nunca entra duas vezes na playlist. */
export const trackKey = (path: string): string => path.toLowerCase()

/** Lista de faixas e posição atual. Estrutura pura, sem áudio e sem armazenamento. */
export class Playlist {
  private list: Track[] = []
  private current = -1

  size(): number { return this.list.length }
  isEmpty(): boolean { return this.list.length === 0 }
  tracks(): readonly Track[] { return Object.freeze([...this.list]) }
  /** Índice da faixa atual, ou -1 se a lista está vazia. */
  currentIndex(): number { return this.current }
  currentTrack(): Track | undefined { return this.list[this.current] }

  /** Acrescenta ao fim, ignorando repetidas. Devolve quantas entraram. */
  add(paths: readonly string[]): number {
    const known = new Set(this.list.map(track => trackKey(track.path)))
    let added = 0
    for (const path of paths) {
      if (known.has(trackKey(path))) continue
      known.add(trackKey(path))
      this.list.push(trackOf(path))
      added++
    }
    if (this.current < 0 && this.list.length) this.current = 0
    return added
  }

  /** Substitui tudo (restauração). O índice inválido vira 0. */
  restore(restored: readonly Track[], index: number): void {
    const known = new Set<string>()
    this.list = restored.filter(track => {
      if (known.has(trackKey(track.path))) return false
      known.add(trackKey(track.path))
      return true
    })
    this.current = !this.list.length ? -1 : index >= 0 && index < this.list.length ? index : 0
  }

  /** Devolve true se a faixa removida era a atual. */
  remove(index: number): boolean {
    if (index < 0 || index >= this.list.length) return false
    this.list.splice(index, 1)
    const wasCurrent = index === this.current
    if (!this.list.length) this.current = -1
    else if (index < this.current) this.current--
    else if (wasCurrent && this.current >= this.list.length) this.current = this.list.length - 1
    return wasCurrent
  }

  /** Move a faixa uma posição (-1 sobe, +1 desce). A faixa atual continua sendo a mesma música. */
  move(index: number, delta: number): boolean {
    const to = index + delta
    if (index < 0 || index >= this.list.length || to < 0 || to >= this.list.length || delta === 0) return false
    const [moved] = this.list.splice(index, 1)
    this.list.splice(to, 0, moved!)
    if (this.current === index) this.current = to
    else if (index < this.current && to >= this.current) this.current--
    else if (index > this.current && to <= this.current) this.current++
    return true
  }

  select(index: number): boolean {
    if (index < 0 || index >= this.list.length) return false
    this.current = index
    return true
  }

  hasNext(): boolean { return this.current >= 0 && this.current < this.list.length - 1 }

  /** Vai à seguinte (ou anterior) dando a volta nas pontas. */
  advance(forward: boolean): void {
    if (!this.list.length) return
    this.current = (this.current + (forward ? 1 : -1) + this.list.length) % this.list.length
  }
}
