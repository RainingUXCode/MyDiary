import type { AchievementTier, TaskRowModel } from '../screen-model'

/* EffectLayer e EffectSink do Java (ui/anim). Sem desenho e sem relógio próprio. */

export type EffectKind = 'TASK_CREATED' | 'TASK_COMPLETED' | 'TASK_DELETED' | 'STAR' | 'MEDAL' | 'MUSIC_PLAY' | 'MUSIC_PAUSE'

export interface Effect {
  readonly kind: EffectKind
  /** Id da tarefa (efeitos de linha). */
  readonly key: string
  /** Cópia da linha excluída. */
  readonly ghost: TaskRowModel | undefined
  /** Posição da linha excluída. */
  readonly slot: number
  /** Estrela (1 a 3) para STAR. */
  readonly number: number
  /** Medalha para MEDAL. */
  readonly tier: AchievementTier | undefined
  readonly start: number
  readonly duration: number
}

export const CREATE_MS = 320
export const COMPLETE_MS = 650
export const DELETE_MS = 300
export const STAR_MS = 1500
export const MEDAL_MS = 2800
export const MAX_MS = 3600
export const MUSIC_STATE_MS = 480
/** Teto de efeitos simultâneos (rajadas de cliques não acumulam trabalho). */
export const LIMIT = 24

/** Porta pela qual o controlador pede efeitos. Efeitos são só aparência: falhas deles são ignoradas. */
export interface EffectSink {
  musicState(playing: boolean): void
  taskCreated(taskId: string): void
  taskCompleted(taskId: string): void
  /** `snapshot` é a linha como estava antes de sumir; `slot`, a posição em que estava. */
  taskDeleted(snapshot: TaskRowModel, slot: number): void
  /** Nova estrela (1 a 3 dentro do ciclo atual). */
  star(starInTier: number): void
  /** Nova medalha (BRONZE, SILVER, GOLD) ou a conquista máxima (MAX). */
  medal(tier: AchievementTier): void
}

export const noEffects: EffectSink = Object.freeze({
  musicState() { }, taskCreated() { }, taskCompleted() { }, taskDeleted() { }, star() { }, medal() { },
})

/** Executa um pedido de efeito sem deixar a falha dele alcançar tarefas, pontuação ou gravação. */
export function ignoringFailure(effect: () => void): void {
  try { effect() } catch { /* animação com defeito */ }
}

export class EffectLayer implements EffectSink {
  private effects: Effect[] = []
  private readonly clock: () => number
  private onActivate: () => void = () => { }

  constructor(clock: () => number) { this.clock = clock }

  /** Chamado quando entra um efeito (a tela liga os seus quadros). */
  setOnActivate(run: () => void): void { this.onActivate = run }

  now(): number { return this.clock() }

  musicState(playing: boolean): void { this.add(playing ? 'MUSIC_PLAY' : 'MUSIC_PAUSE', MUSIC_STATE_MS) }
  taskCreated(taskId: string): void { this.add('TASK_CREATED', CREATE_MS, { key: taskId }) }
  taskCompleted(taskId: string): void { this.add('TASK_COMPLETED', COMPLETE_MS, { key: taskId }) }
  taskDeleted(snapshot: TaskRowModel, slot: number): void { this.add('TASK_DELETED', DELETE_MS, { key: snapshot.id, ghost: snapshot, slot }) }
  star(starInTier: number): void { this.add('STAR', STAR_MS, { number: starInTier }) }
  medal(tier: AchievementTier): void { this.add('MEDAL', tier === 'MAX' ? MAX_MS : MEDAL_MS, { tier }) }

  /** Efeitos ainda em andamento (descarta os terminados). */
  active(): readonly Effect[] { this.prune(); return [...this.effects] }

  isActive(): boolean { this.prune(); return this.effects.length > 0 }

  /** Progresso de 0 a 1 de um efeito, no instante atual. */
  progress(effect: Effect): number { return progressAt(effect, this.now()) }

  /** O efeito mais recente deste tipo para a tarefa, se houver. */
  rowEffect(taskId: string, kind: EffectKind): Effect | undefined {
    this.prune()
    return this.effects.findLast(effect => effect.kind === kind && effect.key === taskId)
  }

  clear(): void { this.effects = [] }

  private add(kind: EffectKind, duration: number, data: Partial<Pick<Effect, 'key' | 'ghost' | 'slot' | 'number' | 'tier'>> = {}): void {
    this.prune()
    if (this.effects.length >= LIMIT) this.effects.shift()
    this.effects.push(Object.freeze({ kind, key: '', ghost: undefined, slot: 0, number: 0, tier: undefined, ...data, start: this.now(), duration }))
    this.onActivate()
  }

  private prune(): void {
    const now = this.now()
    this.effects = this.effects.filter(effect => now - effect.start < effect.duration)
  }
}

export const progressAt = (effect: Effect, now: number): number => Math.max(0, Math.min(1, (now - effect.start) / effect.duration))

/** Sai de 0 e passa de 1 um pouco antes de assentar em 1 (efeito de "pulinho"). */
export function easeOutBack(t: number): number {
  const c1 = 1.70158, c3 = c1 + 1, u = t - 1
  return 1 + c3 * u * u * u + c1 * u * u
}

export const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3
