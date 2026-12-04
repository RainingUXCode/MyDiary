import { useCallback, useEffect, useRef, useState } from 'react'
import { AppCore } from './application/app-core'
import { BrowserIdGenerator, SystemClock } from './application/ports'
import { openAudio, type AppAudio } from './audio/open-audio'
import { IndexedDbDatabase } from './persistence/database'
import { registerServiceWorker } from './pwa/register'
import type { ScreenModel } from './ui/screen-model'
import { MainScene } from './ui/main-scene'
import { mountNotebook } from './ui/notebook-view'
import { SpriteCache } from './ui/sprite-cache'
import { createPaintCoalescer } from './ui/paint-coalescer'

const visualIds = new Set(['tasks-notes-max', 'observers-notes-max', 'history-notes-max', 'tasks-six', 'observers-one-off', 'notes-partial'])

const describe = (error: unknown) => error instanceof Error ? error.message : String(error)

interface Opened { readonly app: AppCore; readonly audio: AppAudio | undefined }

let opened: Promise<Opened> | undefined
/** Um único núcleo por página (o StrictMode monta os efeitos duas vezes). */
function openApp(): Promise<Opened> {
  opened ??= (async () => {
    const database = new IndexedDbDatabase(), clock = new SystemClock()
    const app = await AppCore.open({ database, ids: new BrowserIdGenerator(), clock })
    // O player é opcional: se falhar, o caderno funciona sem som.
    const audio = await openAudio(database, () => clock.instant(), () => app.userSaved()).catch((error: unknown) => { console.warn('áudio indisponível', error); return undefined })
    // MainWindow.showStartupMessages: avisos da partida num diálogo.
    const messages = [...app.startupMessages, ...audio?.startupMessages ?? []]
    if (messages.length) window.alert(messages.join('\n\n'))
    return { app, audio }
  })()
  return opened
}

/** O app: canvas, os campos transparentes e o aviso para leitores de tela. */
function Notebook() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const taskField = useRef<HTMLInputElement>(null)
  const noteField = useRef<HTMLInputElement>(null)
  const announcer = useRef<HTMLParagraphElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let unmount: (() => void) | undefined, cancelled = false
    openApp().then(({ app, audio }) => {
      if (cancelled) return
      unmount = mountNotebook({
        root: root.current!, canvas: canvas.current!, overlay: overlay.current!, taskField: taskField.current!, noteField: noteField.current!, announcer: announcer.current!,
      }, app, e => setError(describe(e)), audio,
        import.meta.env.PROD ? registerServiceWorker : undefined)
    }).catch(e => setError(describe(e)))
    return () => { cancelled = true; unmount?.() }
  }, [])

  const field = { type: 'text', className: 'canvas-field', autoComplete: 'off', spellCheck: false, tabIndex: -1 } as const
  return <main ref={root} className="canvas-viewport">
    <canvas ref={canvas} tabIndex={0} aria-label="My Sweet Diary" />
    <canvas ref={overlay} className="canvas-overlay" aria-hidden="true" />
    <input ref={taskField} {...field} aria-label="Nova tarefa" data-field="task" />
    <input ref={noteField} {...field} aria-label="Texto do bilhete" data-field="note" />
    <p ref={announcer} className="visually-hidden" aria-live="polite" />
    {error && <output className="render-error">{error}</output>}
  </main>
}

/** Só em desenvolvimento: tela estática de um estado das referências visuais, sem interação. */
function VisualState({ id }: { id: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef(new MainScene(new SpriteCache()))
  const [model, setModel] = useState<ScreenModel | null>(null)
  const [error, setError] = useState<string | null>(null)
  const painter = useRef(createPaintCoalescer(e => setError(describe(e))))

  useEffect(() => {
    if (!visualIds.has(id)) return
    void fetch(`/__visual_state/${id}.json`).then(async response => {
      if (!response.ok) throw new Error(`Estado visual indisponível: ${id}`)
      setModel(await response.json() as ScreenModel)
    }).catch(e => setError(describe(e)))
  }, [id])

  const paint = useCallback(() => {
    const node = canvas.current
    if (!node || !model) return
    node.dataset.ready = 'false'
    const coalescer = painter.current
    coalescer.request(async () => {
      await scene.current.paint(node, model)
      if (!coalescer.hasPending()) node.dataset.ready = 'true'
    })
  }, [model])

  useEffect(() => {
    const node = canvas.current
    if (!node) return
    let frame = 0
    const redraw = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(paint) }
    const observer = new ResizeObserver(redraw)
    observer.observe(node)
    window.addEventListener('resize', redraw)
    const dprQuery = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
    dprQuery.addEventListener('change', redraw)
    redraw()
    return () => {
      observer.disconnect(); window.removeEventListener('resize', redraw); dprQuery.removeEventListener('change', redraw); cancelAnimationFrame(frame)
    }
  }, [paint])

  return <main className="canvas-viewport" data-render-state={model?.mode} data-visual-state={model ? id : ''}>
    <canvas ref={canvas} aria-label={`My Sweet Diary ${model?.mode ?? ''}`} />
    {error && <output className="render-error">{error}</output>}
  </main>
}

export default function App() {
  const visualState = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('state') : null
  return visualState ? <VisualState id={visualState} /> : <Notebook />
}
