import type { AppCore } from '../application/app-core'
import { AppController } from './controller/app-controller'
import { fitViewport, Layout, type Rect } from './layout'
import { MainScene } from './main-scene'
import { NotebookInteraction } from './notebook-interaction'
import { createPaintCoalescer } from './paint-coalescer'
import { taskTitleFit, truncatedTextAt, type Point } from './scene-hit'
import { MARQUEE_DELAY_MS, marqueeStarted } from './scene-view'
import type { ScreenModel } from './screen-model'
import { SpriteCache } from './sprite-cache'
import { MAX_LENGTH, TextInput } from './widget/text-input'
import { NEW_NOTE_ID } from './widget/ui-action'

const CARET_MILLIS = 530
/** Pausa depois da última mudança para refazer o quadro inteiro. */
const SETTLE_MILLIS = 200

export interface NotebookElements {
  readonly root: HTMLElement
  readonly canvas: HTMLCanvasElement
  readonly taskField: HTMLInputElement
  readonly noteField: HTMLInputElement
  readonly announcer: HTMLElement
}

/** Liga o canvas, os dois <input> transparentes e o controlador: a parte DOM do NotebookCanvas. */
export function mountNotebook(elements: NotebookElements, app: AppCore, onError: (error: unknown) => void): () => void {
  const { root, canvas, taskField, noteField, announcer } = elements
  const input = new TextInput(), noteInput = new TextInput()
  const scene = new MainScene(new SpriteCache())
  const painter = createPaintCoalescer(onError)
  const listeners = new AbortController(), { signal } = listeners
  const measure = document.createElement('canvas').getContext('2d')!
  let frame = 0, animation = 0, disposed = false, blurring = false
  let caretTimer: ReturnType<typeof setInterval> | undefined
  let settleTimer: ReturnType<typeof setTimeout> | undefined, settling = false

  let model: ScreenModel
  const controller = new AppController(app, input, noteInput, () => changed())
  model = controller.model()
  const interaction = new NotebookInteraction({
    model: () => model,
    dispatch: value => controller.handle(value),
    input, noteInput, clock: () => performance.now(),
  })

  const geometry = () => fitViewport(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio || 1)

  function paint(): void {
    if (disposed) return
    scheduleSettle()
    requestFrame()
  }

  function requestFrame(): void {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(render)
  }

  /** Parada a interação, o quadro é refeito sem recortes (o cursor e o letreiro não passam por aqui). */
  function scheduleSettle(): void {
    settling = false
    clearTimeout(settleTimer)
    canvas.dataset.settled = 'false'
    settleTimer = setTimeout(() => { settling = true; requestFrame() }, SETTLE_MILLIS)
  }

  /** MainScene.paint é assíncrono: pedidos feitos durante um quadro são coalescidos no último. */
  function render(): void {
    if (disposed) return
    canvas.dataset.ready = 'false'
    painter.request(async () => {
      const settle = settling
      settling = false
      await scene.paint(canvas, model, interaction.view(), undefined, settle)
      if (settle) canvas.dataset.settled = 'true'
      if (!painter.hasPending()) canvas.dataset.ready = 'true'
      animate()
    })
  }

  /** Quadros contínuos só enquanto há um título cortado em movimento. */
  function animate(): void {
    if (disposed || animation) return
    const target = interaction.marqueeTarget()
    const index = model.tasks.findIndex(task => task.id === target)
    if (index < 0) return
    const { scale } = geometry(), k = scale * (window.devicePixelRatio || 1)
    measure.setTransform(k, 0, 0, k, 0, 0)
    if (!taskTitleFit(measure, model.tasks[index]!.title, Layout.row(index)).truncated) return
    const elapsed = interaction.view().marquee?.elapsed ?? 0
    const step = () => { animation = 0; render() }
    animation = marqueeStarted(elapsed) ? requestAnimationFrame(step) : window.setTimeout(step, MARQUEE_DELAY_MS - elapsed)
  }

  function restartCaret(): void {
    interaction.caretVisible = true
    clearInterval(caretTimer)
    caretTimer = input.focused || noteInput.focused
      ? setInterval(() => { interaction.caretVisible = !interaction.caretVisible; requestFrame() }, CARET_MILLIS) : undefined
  }

  function place(element: HTMLInputElement, r: Rect): void {
    const { scale, offsetX, offsetY } = geometry()
    Object.assign(element.style, {
      left: `${offsetX + r.x * scale}px`, top: `${offsetY + r.y * scale}px`, width: `${r.width * scale}px`, height: `${r.height * scale}px`,
    })
  }

  /** Leva o estado dos campos para os <input>: texto, seleção, posição e foco. */
  function syncFields(): void {
    const editing = model.littleNotes.editingId
    const noteIndex = editing === NEW_NOTE_ID ? model.littleNotes.items.length : model.littleNotes.items.findIndex(note => note.id === editing)
    place(taskField, Layout.textField)
    if (noteIndex >= 0) place(noteField, Layout.noteRect(noteIndex))
    for (const [element, state] of [[taskField, input], [noteField, noteInput]] as const) {
      if (element.value !== state.text) {
        element.value = state.text
        element.setSelectionRange(state.selectionStart, state.selectionEnd)
      }
      if (state.focused && document.activeElement !== element) {
        element.focus({ preventScroll: true })
        element.setSelectionRange(state.selectionStart, state.selectionEnd)
      }
    }
    for (const [element, state] of [[taskField, input], [noteField, noteInput]] as const) {
      if (!state.focused && document.activeElement === element) {
        blurring = true; element.blur(); blurring = false
        canvas.focus({ preventScroll: true })
      }
    }
  }

  /** Depois de uma ação ou resultado de gravação: novo modelo, foco, campos e quadro. */
  function changed(): void {
    if (disposed) return
    model = controller.model()
    interaction.modelChanged()
    root.dataset.renderState = model.mode
    canvas.setAttribute('aria-label', `MyDiary ${model.mode}`)
    if (announcer.textContent !== model.feedback.notice) announcer.textContent = model.feedback.notice
    refresh()
  }

  function refresh(): void {
    syncFields()
    restartCaret()
    paint()
  }

  const point = (event: MouseEvent): Point => {
    const bounds = canvas.getBoundingClientRect(), { scale, offsetX, offsetY } = geometry()
    return { x: (event.clientX - bounds.left - offsetX) / scale, y: (event.clientY - bounds.top - offsetY) / scale }
  }

  /** Estado visual que decide se o ponteiro parado pede um quadro novo. */
  const pointerState = () => {
    const ui = interaction.interaction
    return JSON.stringify([ui.hover, ui.pressed, ui.hoverItem, ui.pressedItem, interaction.marqueeTarget()])
  }

  function hover(p: Point): void {
    const before = pointerState()
    canvas.style.cursor = interaction.pointerMove(p)
    measure.setTransform(1, 0, 0, 1, 0, 0)
    // O tooltip nativo faz o papel do ToolTipManager do Swing: só quando o texto aparece cortado.
    const tooltip = truncatedTextAt(measure, p, model) ?? ''
    if (canvas.title !== tooltip) canvas.title = tooltip
    if (pointerState() !== before) paint()
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    event.preventDefault() // o foco é decidido por nós, não pelo canvas
    canvas.setPointerCapture(event.pointerId)
    canvas.focus({ preventScroll: true })
    interaction.pointerDown(point(event))
    refresh()
  }, { signal })
  canvas.addEventListener('pointermove', event => { if (event.isPrimary) hover(point(event)) }, { signal })
  canvas.addEventListener('pointerup', event => {
    if (!event.isPrimary || event.button !== 0) return
    const p = point(event)
    interaction.pointerUp(p)
    if (event.pointerType === 'mouse') hover(p)
    else interaction.pointerLeave() // no toque não há ponteiro parado sobre o alvo
    refresh()
  }, { signal })
  canvas.addEventListener('pointercancel', () => { interaction.pointerCancel(); paint() }, { signal })
  canvas.addEventListener('pointerleave', () => { interaction.pointerLeave(); canvas.title = ''; paint() }, { signal })

  let notches = 0
  canvas.addEventListener('wheel', event => {
    if (event.ctrlKey) return
    // Um dente da roda = uma linha; deslocamentos pequenos (touchpad) se acumulam.
    const delta = event.deltaMode === 1 ? event.deltaY / 3 : event.deltaY / 100
    notches += Math.abs(delta) >= .5 ? Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta))) : delta
    const rows = Math.trunc(notches)
    notches -= rows
    if (interaction.wheel(point(event), rows)) event.preventDefault()
  }, { signal, passive: false })

  window.addEventListener('keydown', event => {
    if (event.isComposing || event.key === 'Dead' || event.key === 'Process' || event.altKey) return
    if (!interaction.keyDown({ key: event.key, shift: event.shiftKey, command: event.ctrlKey || event.metaKey })) return
    event.preventDefault()
    refresh()
  }, { signal })

  for (const [element, state] of [[taskField, input], [noteField, noteInput]] as const) {
    element.maxLength = MAX_LENGTH
    const read = () => state.sync(element.value, element.selectionStart ?? 0, element.selectionEnd ?? 0, element.selectionDirection === 'backward')
    const edited = () => { read(); refresh() }
    element.addEventListener('input', edited, { signal })
    element.addEventListener('paste', event => {
      event.preventDefault()
      read()
      if (state.paste(event.clipboardData?.getData('text/plain') ?? '')) {
        element.value = state.text
        element.setSelectionRange(state.selectionStart, state.selectionEnd)
        refresh()
      }
    }, { signal })
    // Cursor e seleção movidos por teclado.
    document.addEventListener('selectionchange', () => {
      if (document.activeElement !== element || element.value !== state.text) return
      const before = [state.caret, state.selectionStart, state.selectionEnd].join()
      read()
      if ([state.caret, state.selectionStart, state.selectionEnd].join() !== before) { restartCaret(); paint() }
    }, { signal })
    // O navegador tirou o foco (teclado do celular fechado, outro elemento): o canvas acompanha.
    element.addEventListener('blur', () => {
      if (blurring || !document.hasFocus() || !state.focused) return
      state.focused = false
      restartCaret(); paint()
    }, { signal })
  }

  window.addEventListener('beforeunload', event => {
    if (app.lastSaveError() || app.lastSettingsSaveError() || app.notes.lastSaveError()) event.preventDefault()
  }, { signal })

  const resized = () => { syncFields(); paint() }
  const observer = new ResizeObserver(resized)
  observer.observe(canvas)
  window.addEventListener('resize', resized, { signal })
  let density: MediaQueryList | undefined
  const watchDensity = () => {
    density = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
    density.addEventListener('change', () => { watchDensity(); resized() }, { signal, once: true })
  }
  watchDensity()
  changed()

  return () => {
    disposed = true
    listeners.abort()
    observer.disconnect()
    clearInterval(caretTimer)
    clearTimeout(settleTimer)
    cancelAnimationFrame(frame)
    cancelAnimationFrame(animation)
    clearTimeout(animation)
  }
}
