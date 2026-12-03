import { useCallback, useEffect, useRef, useState } from 'react'
import defaultScreen from '../tests/fixtures/java/screens/default-empty.json'
import type { ScreenModel } from './ui/screen-model'
import { MainScene } from './ui/main-scene'
import { SpriteCache } from './ui/sprite-cache'

const visualIds = new Set(['tasks-notes-max', 'observers-notes-max', 'history-notes-max', 'tasks-six', 'observers-one-off', 'notes-partial'])

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef(new MainScene(new SpriteCache()))
  const paintVersion = useRef(0)
  const paintQueue = useRef<Promise<void>>(Promise.resolve())
  const requestedVisualState = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('state') : null
  const [model, setModel] = useState<ScreenModel>(defaultScreen as ScreenModel)
  const [loadedVisualState, setLoadedVisualState] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!import.meta.env.DEV) return
    const stateId = new URLSearchParams(window.location.search).get('state')
    if (!stateId || !visualIds.has(stateId)) return
    void fetch(`/__visual_state/${stateId}.json`).then(async response => {
      if (!response.ok) throw new Error(`Estado visual indisponível: ${stateId}`)
      setModel(await response.json() as ScreenModel)
      setLoadedVisualState(stateId)
    }).catch(e => setError(e instanceof Error ? e.message : String(e)))
  }, [])

  const paint = useCallback(() => {
    const node = canvas.current
    if (!node) return
    if (requestedVisualState && loadedVisualState !== requestedVisualState) return
    const version = ++paintVersion.current
    node.dataset.ready = 'false'
    // MainScene.paint é assíncrono; pinturas sobrepostas compunham o quadro duas ou três vezes no
    // mesmo canvas. A fila garante uma pintura completa por vez; versões já superadas são puladas.
    paintQueue.current = paintQueue.current.then(async () => {
      if (paintVersion.current !== version) return
      await scene.current.paint(node, model)
      if (paintVersion.current === version) node.dataset.ready = 'true'
    }).catch(e => setError(e instanceof Error ? e.message : String(e)))
  }, [model, requestedVisualState, loadedVisualState])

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

  return <main className="canvas-viewport" data-render-state={model.mode} {...(import.meta.env.DEV ? { 'data-visual-state': loadedVisualState ?? '' } : {})}>
    <canvas ref={canvas} aria-label={`MyDiary ${model.mode}`} />
    {error && <output className="render-error">{error}</output>}
  </main>
}
