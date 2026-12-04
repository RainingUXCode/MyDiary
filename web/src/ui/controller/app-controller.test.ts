import { describe, expect, it } from 'vitest'
import { AppCore } from '../../application/app-core'
import { SequenceIdGenerator, FixedClock } from '../../application/ports'
import { MemoryDatabase } from '../../persistence/database'
import { normalizePersistenceError } from '../../persistence/errors'
import { TextInput } from '../widget/text-input'
import { action, NEW_NOTE_ID } from '../widget/ui-action'
import { AppController, NOTICE_MILLIS } from './app-controller'

/* Casos portados de AppControllerIntegrationTest, TaskPaginationTest, HistoryScrollTest e EndToEndTest (sem áudio e efeitos). */

const CONFLICT = 'Dados alterados em outra aba. Recarregue a página.'

const ids = () => new SequenceIdGenerator(Array.from({ length: 200 }, (_v, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`))

async function start(database = new MemoryDatabase(), generator = ids()) {
  const app = await AppCore.open({ database, ids: generator, clock: new FixedClock('2026-11-13T21:40:00.000Z', 1000) })
  const input = new TextInput(), noteInput = new TextInput(), timers: { run: () => void; millis: number }[] = []
  let changes = 0
  const controller = new AppController(app, input, noteInput, () => { changes++ }, {
    scheduler: (run, millis) => timers.push({ run, millis }), time: () => '18:40',
  })
  const create = (title: string) => { input.setText(title); controller.handle(action('ADD')) }
  const settle = async () => { for (let i = 0; i < 5; i++) { await app.flush(); await new Promise(resolve => setTimeout(resolve, 0)) } }
  return { app, database, input, noteInput, controller, timers, create, settle, changes: () => changes }
}

describe('controlador', () => {
  it('começa vazio e honesto', async () => {
    const { controller } = await start()
    const m = controller.model()
    expect([m.mode, m.tasks.length, m.history.length, m.footerMessage, m.achievementState, m.achievementTier])
      .toEqual(['TASKS', 0, 0, '', 'nenhuma ainda', 'NONE'])
  })

  it('ADD cria, limpa o campo e atualiza rodapé; título vazio avisa e o aviso expira', async () => {
    const h = await start()
    h.controller.handle(action('SUBMIT'))
    expect(h.controller.model().feedback).toMatchObject({ notice: 'Escreva um título para a tarefa', warning: true, fieldHighlight: true })
    expect(h.timers[0]?.millis).toBe(NOTICE_MILLIS)
    h.create('Ler capítulo')
    expect(h.input.text).toBe('')
    expect(h.controller.model()).toMatchObject({ footerMessage: '18:40 · Criada: Ler capítulo', feedback: { notice: '' } })
    expect(h.controller.model().tasks.map(t => t.title)).toEqual(['Ler capítulo'])
  })

  it('um temporizador antigo não apaga um aviso novo', async () => {
    const h = await start()
    h.controller.handle(action('HINT', 'um'))
    h.controller.handle(action('HINT', 'dois'))
    h.timers[0]!.run()
    expect(h.controller.model().feedback).toMatchObject({ notice: 'dois', warning: false })
    h.timers[1]!.run()
    expect(h.controller.model().feedback.notice).toBe('')
  })

  it('a sétima tarefa abre a segunda página; excluir volta; setas respeitam os limites', async () => {
    const h = await start()
    for (let i = 1; i <= 7; i++) h.create(`Tarefa ${i}`)
    expect(h.controller.model().taskPages).toEqual({ current: 1, count: 2, totalTasks: 7 })
    h.controller.handle(action('TASK_PAGE_NEXT'))
    expect(h.controller.model().taskPages.current).toBe(1)
    h.controller.handle(action('DELETE_TASK', h.controller.model().tasks[0]!.id))
    expect(h.controller.model().taskPages).toEqual({ current: 0, count: 1, totalTasks: 6 })
  })

  it('concluir pontua uma vez só; desmarcar e remarcar não ganha outra estrela', async () => {
    const h = await start()
    h.create('Estrela')
    const id = h.controller.model().tasks[0]!.id
    h.controller.handle(action('TOGGLE_TASK', id))
    expect(h.controller.model()).toMatchObject({ achievementState: '1 de 16', achievementTier: 'STARS', views: { done: 1, total: 1 } })
    expect(h.controller.model().footerMessage).toBe('18:40 · Nova conquista: estrela (1 de 16)')
    h.controller.handle(action('TOGGLE_TASK', id))
    h.controller.handle(action('TOGGLE_TASK', id))
    expect(h.controller.model().achievementState).toBe('1 de 16')
  })

  it('chave inexistente não afeta nada', async () => {
    const h = await start()
    h.create('Fica')
    h.controller.handle(action('TOGGLE_TASK', 'nada'))
    h.controller.handle(action('DELETE_TASK', 'nada'))
    h.controller.handle(action('TOGGLE_OBSERVER', 'NADA'))
    expect(h.controller.model().tasks).toHaveLength(1)
  })

  it('desligar o contador mostra desligado e religar ressincroniza', async () => {
    const h = await start()
    h.controller.handle(action('TOGGLE_OBSERVER', 'COUNTER'))
    h.create('Depois')
    expect(h.controller.model().views.counterOn).toBe(false)
    h.controller.handle(action('TOGGLE_OBSERVER', 'COUNTER'))
    expect(h.controller.model().views).toMatchObject({ counterOn: true, total: 1 })
  })

  it('o histórico rola dentro dos limites e CLEAR limpa sem tocar nas tarefas', async () => {
    const h = await start()
    for (let i = 1; i <= 10; i++) h.create(`Tarefa ${i}`)
    h.controller.handle(action('SCROLL_HISTORY', '1'))
    expect(h.controller.model().historyOffset).toBe(0)
    h.controller.handle(action('NAV_RECORD'))
    h.controller.handle(action('SCROLL_HISTORY', 'end'))
    expect(h.controller.model().historyOffset).toBe(4)
    h.controller.handle(action('SCROLL_HISTORY', '-100'))
    expect(h.controller.model().historyOffset).toBe(0)
    h.controller.handle(action('CLEAR'))
    expect(h.controller.model()).toMatchObject({ history: [], taskPages: { totalTasks: 10 } })
  })

  it('bilhetes: adicionar, editar, vazio cancela e excluir; sem histórico nem pontos', async () => {
    const h = await start()
    h.controller.handle(action('NOTE_ADD'))
    expect(h.controller.model().littleNotes.editingId).toBe(NEW_NOTE_ID)
    expect(h.noteInput.focused).toBe(true)
    h.noteInput.setText('  Comprar pão  ')
    h.controller.handle(action('NOTE_SUBMIT'))
    h.controller.handle(action('NOTE_SUBMIT'))
    await h.settle()
    expect(h.controller.model().littleNotes).toMatchObject({ editingId: '', items: [{ text: 'Comprar pão' }] })
    const id = h.controller.model().littleNotes.items[0]!.id
    h.controller.handle(action('NOTE_EDIT', id))
    expect(h.noteInput.text).toBe('Comprar pão')
    h.noteInput.setText('Comprar leite')
    h.controller.handle(action('NOTE_SUBMIT'))
    await h.settle()
    h.controller.handle(action('NOTE_EDIT', id))
    h.noteInput.setText('   ')
    h.controller.handle(action('NOTE_SUBMIT'))
    expect(h.controller.model().littleNotes).toMatchObject({ editingId: '', items: [{ text: 'Comprar leite' }] })
    expect(h.controller.model().history).toEqual([])
    h.controller.handle(action('NOTE_DELETE', id))
    await h.settle()
    expect(h.controller.model().littleNotes.items).toEqual([])
  })

  it('navegar cancela a edição do bilhete', async () => {
    const h = await start()
    h.controller.handle(action('NOTE_ADD'))
    h.controller.handle(action('NAV_ALERTS'))
    expect(h.controller.model()).toMatchObject({ mode: 'OBSERVERS', littleNotes: { editingId: '' } })
  })

  it('tudo sobrevive a reabrir: tarefas, conclusão, observadores, página e bilhetes', async () => {
    const database = new MemoryDatabase(), generator = ids()
    const h = await start(database, generator)
    for (let i = 1; i <= 7; i++) h.create(`Tarefa ${i}`)
    h.controller.handle(action('TOGGLE_TASK', h.controller.model().tasks[0]!.id))
    h.controller.handle(action('TOGGLE_OBSERVER', 'HISTORY'))
    h.controller.handle(action('NOTE_ADD'))
    h.noteInput.setText('fica')
    h.controller.handle(action('NOTE_SUBMIT'))
    await h.settle()
    const again = (await start(database, generator)).controller.model()
    expect(again.taskPages).toEqual({ current: 1, count: 2, totalTasks: 7 })
    expect(again).toMatchObject({ achievementState: '1 de 16', littleNotes: { items: [{ text: 'fica' }] } })
    expect(again.observers[0]?.enabled).toBe(false)
    expect(again.footerMessage).toContain('Concluída: Tarefa 7')
  })

  it('conflito só nas tarefas também pede para recarregar', async () => {
    const database = new MemoryDatabase()
    const a = await start(database), b = await start(database, ids())
    a.create('Da primeira aba')
    await a.settle()
    b.create('Da segunda aba')
    await b.settle()
    expect(b.controller.model().feedback).toMatchObject({ notice: CONFLICT, warning: true })
  })

  it.each([
    ['cota cheia', new DOMException('cheio', 'QuotaExceededError')],
    ['banco indisponível', new Error('fechado')],
  ])('%s continua com o texto de falha ao salvar', async (_name, failure) => {
    const database = new MemoryDatabase()
    const h = await start(database)
    database.put = () => Promise.reject(normalizePersistenceError(failure))
    h.controller.handle(action('NOTE_ADD')); h.noteInput.setText('não grava'); h.controller.handle(action('NOTE_SUBMIT'))
    await h.settle()
    expect(h.controller.model().feedback.notice).toBe('Falha ao salvar os bilhetes: a mudança ainda não está no disco')
    h.create('Também não')
    await h.settle()
    expect(h.controller.model().feedback.notice).toBe('Falha ao salvar: as alterações ainda não estão no disco')
  })

  it('conflito entre abas: estado e bilhetes recusados aparecem no rodapé, sem sobrescrever', async () => {
    const database = new MemoryDatabase()
    const a = await start(database), b = await start(database, ids())
    a.create('Da primeira aba')
    a.controller.handle(action('NOTE_ADD')); a.noteInput.setText('da primeira'); a.controller.handle(action('NOTE_SUBMIT'))
    await a.settle()
    b.controller.handle(action('NOTE_ADD')); b.noteInput.setText('da segunda'); b.controller.handle(action('NOTE_SUBMIT'))
    await b.settle()
    expect(b.controller.model().feedback).toMatchObject({ notice: CONFLICT, warning: true })
    expect(b.controller.model().littleNotes.editingId).toBe(NEW_NOTE_ID)
    b.create('Da segunda aba')
    await b.settle()
    expect(b.controller.model().feedback.notice).toBe(CONFLICT)
    const saved = (await start(database)).controller.model()
    expect(saved.tasks.map(t => t.title)).toEqual(['Da primeira aba'])
    expect(saved.littleNotes.items.map(n => n.text)).toEqual(['da primeira'])
  })
})
