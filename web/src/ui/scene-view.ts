import type { Effect } from './anim/effect-layer'
import type { FooterView } from './footer-rotation'
import { InteractionState } from './widget/interaction-state'
import { TextInput } from './widget/text-input'
import type { UiAction } from './widget/ui-action'

/** Efeitos em andamento e o instante deste quadro. */
export interface EffectFrame { readonly list: readonly Effect[]; readonly now: number }

/** Estado de interação de um quadro: tudo que a cena desenha e não faz parte do ScreenModel. */
export interface SceneView {
  readonly interaction: InteractionState
  readonly input: TextInput
  readonly noteInput: TextInput
  readonly caretVisible: boolean
  readonly focus: UiAction | undefined
  /** Única tarefa cujo título longo pode se mover, e há quanto tempo (ms). */
  readonly marquee: { readonly taskId: string; readonly elapsed: number } | undefined
  /** Alternância do rodapé neste instante; sem ela vale o aviso ou a última mensagem. */
  readonly footer?: { readonly view: FooterView; readonly now: number; readonly moving: boolean }
  /** Só existe enquanto há efeito em andamento. */
  readonly effects?: EffectFrame
}

/** Quadro em repouso: sem ponteiro, foco, texto ou letreiro. */
export const restingView = (): SceneView => ({
  interaction: new InteractionState(), input: new TextInput(), noteInput: new TextInput(),
  caretVisible: true, focus: undefined, marquee: undefined,
})

/** TASK_MARQUEE_START_PAUSE_MS. */
export const MARQUEE_DELAY_MS = 650
const END_PAUSE_MS = 700
const SPEED = 0.035 // pixels lógicos por milissegundo

const smoothStep = (t: number) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v) }

/** Durante o atraso inicial a linha conserva o estado normal com reticências. */
export const marqueeStarted = (elapsed: number): boolean => elapsed >= MARQUEE_DELAY_MS

/** MainScene.taskMarqueeOffset: pausa no início, ida lenta, pausa no fim e retorno lento. */
export function marqueeOffset(elapsed: number, overflow: number): number {
  if (overflow <= 0) return 0
  const travel = Math.max(1, Math.round(overflow / SPEED))
  let t = elapsed % (MARQUEE_DELAY_MS + travel + END_PAUSE_MS + travel)
  if (t < MARQUEE_DELAY_MS) return 0
  t -= MARQUEE_DELAY_MS
  if (t < travel) return overflow * smoothStep(t / travel)
  t -= travel
  if (t < END_PAUSE_MS) return overflow
  t -= END_PAUSE_MS
  return overflow * (1 - smoothStep(t / travel))
}
