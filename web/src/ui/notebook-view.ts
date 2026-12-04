import type { AppCore } from '../application/app-core'
import { pickMusicFiles } from '../audio/file-picker'
import type { AppAudio } from '../audio/open-audio'
import { EffectLayer } from './anim/effect-layer'
import { CelebrationScene } from './celebration-scene'
import { AppController } from './controller/app-controller'
import { PlayerUi } from './controller/player-ui'
import { loadFonts } from './fonts'
import { FooterRotation, minimumVisibleMillis } from './footer-rotation'
import { fitViewport, Layout, type Rect } from './layout'
import { MainScene } from './main-scene'
import { NotebookInteraction } from './notebook-interaction'
import { createPaintCoalescer } from './paint-coalescer'
import { footerOverflow } from './player-scene'
import { taskTitleFit, truncatedTextAt, type Point } from './scene-hit'
import { MARQUEE_DELAY_MS, marqueeStarted } from './scene-view'
import type { ScreenModel } from './screen-model'
import { SpriteCache } from './sprite-cache'
import { prepareTextContext } from './text-painter'
import { MAX_LENGTH, TextInput } from './widget/text-input'
import { NEW_NOTE_ID } from './widget/ui-action'

const CARET_MILLIS = 530
/** Pausa depois da última mudança para refazer o quadro inteiro. */
const SETTLE_MILLIS = 200

export interface NotebookElements {
  readonly root: HTMLElement
  readonly canvas: HTMLCanvasElement
  /** Canvas transparente das comemorações, sobre o do caderno. */
  readonly overlay: HTMLCanvasElement
  readonly taskField: HTMLInputElement
  readonly noteField: HTMLInputElement
  readonly announcer: HTMLElement
}

/** Liga o canvas, os dois <input> transparentes e o controlador: a parte DOM do NotebookCanvas. */
export function mountNotebook(elements: NotebookElements, app: AppCore, onError: (error: unknown) => void, audio?: AppAudio,
  /** Chamado uma vez, depois do primeiro desenho; recebe como avisar de uma versão nova. */
  afterFirstPaint?: (announceUpdate: () => void) => void): () => void {
  const { root, canvas, overlay, taskField, noteField, announcer } = elements
  const input = new TextInput(), noteInput = new TextInput()
  const sprites = new SpriteCache()
  const scene = new MainScene(sprites), celebrations = new CelebrationScene(sprites)
  const effects = new EffectLayer(() => performance.now())
  let effectFrame = 0, effectsShown = false
  const painter = createPaintCoalescer(onError)
  const listeners = new AbortController(), { signal } = listeners
  const measure = document.createElement('canvas').getContext('2d')!
  let frame = 0, animation = 0, disposed = false, blurring = false
  let caretTimer: ReturnType<typeof setInterval> | undefined
  let settleTimer: ReturnType<typeof setTimeout> | undefined, settling = false
  const rotation = new FooterRotation()
  let footerFrame = 0, footerMoving = false, footerSliding = false
  let footerTimer: ReturnType<typeof setTimeout> | undefined

  let model: ScreenModel
  const controller = new AppController(app, input, noteInput, () => changed(), { sfx: audio?.sfx, effects })
  const player = audio && new PlayerUi(audio.music, pickMusicFiles, (text, warning) => controller.notifyUser(text, warning), effects)
  if (player) controller.attachPlayer(player)
  // O player avisa no meio das próprias mudanças: a tela reage logo depois.
  const unsubscribe = audio?.music.onChange(() => queueMicrotask(() => {
    if (disposed) return
    player!.onMusicChanged()
    changed()
  }))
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
      await loadFonts()
      const footer = rotate(performance.now())
      const now = effects.now(), list = effects.active()
      const frameEffects = list.length ? { list, now } : undefined
      await scene.paint(canvas, model, { ...interaction.view(), footer, effects: frameEffects }, undefined, settle)
      await celebrations.paint(overlay, model, frameEffects)
      // No meio da troca ou de um efeito ainda não é o repouso.
      if (settle && !footer.view.previous && !frameEffects) canvas.dataset.settled = 'true'
      if (!painter.hasPending()) canvas.dataset.ready = 'true'
      animateEffects(frameEffects !== undefined)
      const first = afterFirstPaint
      afterFirstPaint = undefined
      first?.(() => { if (!disposed) controller.announceUpdate() })
      animate()
      scheduleFooter(footer.moving)
    })
  }

  /** Um quadro por vez enquanto o que está na tela tem efeito; depois, o quadro volta a ser refeito sem recortes. */
  function animateEffects(shown: boolean): void {
    cancelAnimationFrame(effectFrame)
    if (disposed) return
    if (shown) effectFrame = requestAnimationFrame(render)
    else if (effectsShown) scheduleSettle()
    effectsShown = shown
    canvas.dataset.effects = String(shown)
  }

  /** Alternância do rodapé neste instante; uma linha longa fica o bastante para o letreiro completar. */
  function rotate(now: number) {
    measure.setTransform(1, 0, 0, 1, 0, 0)
    prepareTextContext(measure)
    const update = () => rotation.update(now, model, undefined, minimumVisibleMillis(footerOverflow(measure, rotation.shownLine())))
    update()
    const view = update() // a linha pode ter acabado de mudar: a duração é a dela
    const moving = rotation.animating(now)
    const sliding = view.previous !== undefined
    // Terminada a troca ou o letreiro, o quadro volta a ser refeito sem recortes.
    if ((footerSliding && !sliding) || (footerMoving && !moving)) scheduleSettle()
    footerMoving = moving; footerSliding = sliding
    return { view, now, moving }
  }

  /** Quadros contínuos durante a troca ou o letreiro; tocando, acorda na próxima alternância. */
  function scheduleFooter(moving: boolean): void {
    cancelAnimationFrame(footerFrame)
    clearTimeout(footerTimer)
    if (disposed) return
    const wait = rotation.untilSwitch(performance.now())
    if (moving) footerFrame = requestAnimationFrame(render)
    else if (wait !== undefined) footerTimer = setTimeout(paint, wait)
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
    canvas.setAttribute('aria-label', `My Sweet Diary ${model.mode}`)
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
    if (app.lastSaveError() || app.lastSettingsSaveError() || app.notes.lastSaveError() || audio?.music.saveFailed()) event.preventDefault()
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
  // Depois da abertura, sem pressa: prepara a primeira comemoração.
  const warming = setTimeout(() => { void celebrations.warm(overlay).catch(() => { /* só adiantamento: o desenho carrega o que precisar */ }) }, 1500)
  effects.setOnActivate(() => { if (!disposed) paint() })
  changed()

  return () => {
    disposed = true
    unsubscribe?.()
    listeners.abort()
    observer.disconnect()
    clearInterval(caretTimer)
    clearTimeout(settleTimer)
    cancelAnimationFrame(frame)
    cancelAnimationFrame(animation)
    clearTimeout(animation)
    cancelAnimationFrame(footerFrame)
    clearTimeout(footerTimer)
    cancelAnimationFrame(effectFrame)
    clearTimeout(warming)
    effects.clear()
  }
}
