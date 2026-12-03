import { describe, expect, it } from 'vitest'
import screen from '../../tests/fixtures/java/screens/tasks-notes-max.json'
import { Layout, type Rect } from './layout'
import { NotebookInteraction } from './notebook-interaction'
import { checkRect, noteCloseRect, toggleRect, type Point } from './scene-hit'
import type { PanelMode, ScreenModel } from './screen-model'
import { marqueeOffset } from './scene-view'
import { CONFIRM_MS, FIELD, FocusRing, focusOrder } from './widget/focus-ring'
import { InteractionState } from './widget/interaction-state'
import { MAX_LENGTH, TextInput } from './widget/text-input'
import { action, type UiAction } from './widget/ui-action'

/* Casos portados de FocusRingTest, InteractionStateTest, TextInputTest e NotebookCanvas*Test do Java. */

const sample = (mode: PanelMode = 'TASKS', extra: Partial<ScreenModel> = {}): ScreenModel => ({ ...(screen as ScreenModel), mode, ...extra })
const center = (r: Rect): Point => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 })
const first = () => sample().tasks[0]!

function harness(model: ScreenModel = sample()) {
  const actions: UiAction[] = []
  const input = new TextInput(), noteInput = new TextInput()
  const state = { model, now: 0 }
  const notebook = new NotebookInteraction({ model: () => state.model, dispatch: a => actions.push(a), input, noteInput, clock: () => state.now })
  const press = (key: string, shift = false) => notebook.keyDown({ key, shift, command: false })
  const click = (r: Rect, release: Rect = r) => { notebook.pointerDown(center(r)); notebook.pointerUp(center(release)) }
  return { notebook, actions, input, noteInput, state, press, click }
}

describe('ordem de Tab (FocusRing.order)', () => {
  it('navegação, campo, ADD, itens do painel e bilhetes', () => {
    const model = sample()
    const types = focusOrder(model).map(a => a.type)
    expect(types.slice(0, 5)).toEqual(['NAV_LIST', 'NAV_ALERTS', 'NAV_RECORD', 'FOCUS_FIELD', 'ADD'])
    expect(types.filter(t => t === 'TOGGLE_TASK')).toHaveLength(model.tasks.length)
    expect(types.filter(t => t === 'NOTE_EDIT')).toHaveLength(model.littleNotes.items.length)
  })

  it('muda com o painel', () => {
    expect(focusOrder(sample('OBSERVERS')).map(a => a.type)).toContain('TOGGLE_OBSERVER')
    expect(focusOrder(sample('HISTORY')).map(a => a.type)).toContain('CLEAR')
    expect(focusOrder(sample('HISTORY')).map(a => a.type)).not.toContain('TOGGLE_TASK')
  })

  it('Tab percorre tudo, dá a volta, Shift+Tab volta; nada é acionado', () => {
    const h = harness(), order = focusOrder(h.state.model)
    for (const expected of order) { h.press('Tab'); expect(h.notebook.focus.current).toEqual(expected) }
    h.press('Tab')
    expect(h.notebook.focus.current).toEqual(order[0])
    h.press('Tab', true)
    expect(h.notebook.focus.current).toEqual(order.at(-1))
    expect(h.actions).toEqual([])
  })

  it('Shift+Tab sem foco começa no último; o foco some com o item', () => {
    const ring = new FocusRing(() => 0), model = sample()
    ring.move(model, false)
    expect(ring.current).toEqual(focusOrder(model).at(-1))
    ring.set(action('TOGGLE_TASK', first().id))
    ring.retain(sample('HISTORY'))
    expect(ring.current).toBeUndefined()
  })
})

describe('ativação por teclado', () => {
  it('Espaço marca; Enter nunca', () => {
    const h = harness(), toggle = action('TOGGLE_TASK', first().id)
    h.notebook.focus.set(toggle)
    h.press('Enter')
    expect(h.actions).toEqual([])
    h.press(' ')
    expect(h.actions).toEqual([toggle])
  })

  it('excluir exige Espaço duas vezes, com aviso; a confirmação é consumida', () => {
    const h = harness(), remove = action('DELETE_TASK', first().id)
    h.notebook.focus.set(remove)
    h.press('Enter')
    h.press(' ')
    expect(h.actions).toEqual([action('HINT', `Pressione Espaço de novo para excluir "${first().title}"`)])
    h.press(' ')
    expect(h.actions[1]).toEqual(remove)
    h.press(' ')
    expect(h.actions[2]?.type).toBe('HINT')
  })

  it('a confirmação expira e outra tecla a cancela', () => {
    const h = harness()
    h.notebook.focus.set(action('DELETE_TASK', first().id))
    h.press(' ')
    h.state.now += CONFIRM_MS + 1
    h.press(' ')
    h.press('a')
    h.press(' ')
    expect(h.actions.every(a => a.type === 'HINT')).toBe(true)
  })

  it('a confirmação vale por item e o CLEAR também confirma', () => {
    const ring = new FocusRing(() => 0), model = sample(), hints: string[] = []
    ring.set(action('DELETE_TASK', model.tasks[0]!.id))
    ring.activate(model, true, t => hints.push(t))
    ring.set(action('DELETE_TASK', model.tasks[1]!.id))
    expect(ring.activate(model, true, t => hints.push(t))).toBeUndefined()
    ring.set(action('CLEAR'))
    expect(ring.activate(sample('HISTORY'), false, t => hints.push(t))).toBeUndefined()
    expect(ring.activate(sample('HISTORY'), false, t => hints.push(t))).toEqual(action('CLEAR'))
    expect(hints.at(-1)).toBe('Pressione Espaço (ou Enter) de novo para limpar o histórico')
  })

  it('navegação e ADD aceitam Espaço ou Enter; sem foco nada age', () => {
    const h = harness()
    h.press(' '); h.press('Enter')
    expect(h.actions).toEqual([])
    h.notebook.focus.set(action('NAV_ALERTS')); h.press('Enter')
    h.notebook.focus.set(action('ADD')); h.press(' ')
    expect(h.actions).toEqual([action('NAV_ALERTS'), action('ADD')])
  })

  it('no campo, as teclas são do <input>; Enter envia e Esc sai', () => {
    const h = harness()
    for (let i = 0; i < 4; i++) h.press('Tab')
    expect(h.notebook.focus.current).toEqual(FIELD)
    expect(h.input.focused).toBe(true)
    expect(h.press(' ')).toBe(false)
    expect(h.press('a')).toBe(false)
    expect(h.actions).toEqual([])
    h.press('Enter')
    expect(h.actions).toEqual([action('SUBMIT')])
    h.press('Escape')
    expect(h.input.focused).toBe(false)
    expect(h.notebook.focus.current).toBeUndefined()
  })

  it('setas, Home e End rolam só no Histórico', () => {
    const h = harness()
    h.press('ArrowDown'); h.press('End')
    expect(h.actions).toEqual([])
    h.state.model = sample('HISTORY')
    for (const key of ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End']) h.press(key)
    expect(h.actions.map(a => a.key)).toEqual(['1', '-1', '6', '-6', 'home', 'end'])
    expect(h.notebook.wheel(center(Layout.mainPanel), 1)).toBe(true)
    expect(h.notebook.wheel(center(Layout.summaryPanel), 1)).toBe(false)
  })
})

describe('ponteiro', () => {
  it('item age só ao soltar sobre o mesmo alvo, e o clique esconde o foco', () => {
    const h = harness()
    h.notebook.focus.set(action('NAV_LIST'))
    h.notebook.pointerDown(center(checkRect(Layout.row(2))))
    expect(h.notebook.focus.current).toBeUndefined()
    expect(h.actions).toEqual([])
    h.notebook.pointerUp(center(checkRect(Layout.row(2))))
    expect(h.actions).toEqual([action('TOGGLE_TASK', h.state.model.tasks[2]!.id)])
    h.click(checkRect(Layout.row(2)), checkRect(Layout.row(3)))
    expect(h.actions).toHaveLength(1)
  })

  it('botão age uma vez no clique completo e é cancelado ao soltar fora', () => {
    const h = harness()
    h.click(Layout.add)
    expect(h.actions).toEqual([action('ADD')])
    h.click(Layout.add, Layout.logo)
    expect(h.actions).toHaveLength(1)
  })

  it('o campo ganha foco no clique e perde ao clicar fora; cursores como no Java', () => {
    const h = harness()
    h.click(Layout.textField)
    expect(h.input.focused).toBe(true)
    h.click(Layout.logo)
    expect(h.input.focused).toBe(false)
    expect(h.notebook.pointerMove(center(Layout.textField))).toBe('text')
    expect(h.notebook.pointerMove(center(Layout.noteRect(0)))).toBe('text')
    expect(h.notebook.pointerMove(center(Layout.add))).toBe('pointer')
    expect(h.notebook.pointerMove(center(Layout.logo))).toBe('default')
    const notes = h.state.model.littleNotes
    h.state.model = { ...h.state.model, littleNotes: { ...notes, items: notes.items.slice(0, 1) } }
    expect(h.notebook.pointerMove(center(Layout.noteAddRect(1)))).toBe('pointer')
  })

  it('clicar fora do bilhete em edição cancela; no X, exclui', () => {
    const model = sample()
    const note = model.littleNotes.items[0]!
    const h = harness({ ...model, littleNotes: { ...model.littleNotes, editingId: note.id } })
    h.click(Layout.logo)
    expect(h.actions).toEqual([action('NOTE_CANCEL')])
    h.actions.length = 0
    h.click(noteCloseRect(Layout.noteRect(0)))
    expect(h.actions).toEqual([action('NOTE_DELETE', note.id)])
  })

  it('interruptor do painel de observadores age como item', () => {
    const h = harness(sample('OBSERVERS'))
    h.click(toggleRect(Layout.card(1)))
    expect(h.actions).toEqual([action('TOGGLE_OBSERVER', h.state.model.observers[1]!.key)])
  })

  it('o letreiro segue o ponteiro, ou o foco em marcar e excluir', () => {
    const h = harness(), task = h.state.model.tasks[1]!
    h.notebook.focus.set(action('DELETE_TASK', task.id))
    expect(h.notebook.marqueeTarget()).toBe(task.id)
    h.notebook.pointerMove(center(Layout.row(0)))
    expect(h.notebook.marqueeTarget()).toBe(first().id)
    h.notebook.view()
    h.state.now += 900
    expect(h.notebook.view().marquee).toEqual({ taskId: first().id, elapsed: 900 })
  })
})

describe('InteractionState', () => {
  it('hover informa só mudanças e pressionado vale enquanto o ponteiro fica no botão', () => {
    const ui = new InteractionState()
    expect(ui.setHover('ADD')).toBe(true)
    expect(ui.setHover('ADD')).toBe(false)
    ui.press('ADD')
    expect(ui.isPressed('ADD')).toBe(true)
    expect(ui.isHover('ADD')).toBe(false)
    ui.setHover(undefined)
    expect(ui.isPressed('ADD')).toBe(false)
    expect(ui.release()).toBe('ADD')
    expect(ui.pressed).toBeUndefined()
  })
})

describe('TextInput', () => {
  it('ignora controles, aceita acentos e respeita o limite', () => {
    const t = new TextInput()
    t.sync('a\u0008ção ✓\n', 99, 99)
    expect(t.text).toBe('ação ✓')
    expect(t.caret).toBe(6)
    t.setText('x'.repeat(MAX_LENGTH))
    expect(t.paste('y')).toBe(false)
    expect(() => t.setText('x'.repeat(MAX_LENGTH + 1))).toThrow(RangeError)
  })

  it('colar troca quebras por espaço, substitui a seleção e é truncado', () => {
    const t = new TextInput()
    t.paste('a\nb\tc')
    expect(t.text).toBe('a b c')
    t.sync(t.text, 2, 3)
    t.paste('XY')
    expect([t.text, t.caret]).toEqual(['a XY c', 4])
    t.clear()
    t.paste('z'.repeat(500))
    expect(t.text).toHaveLength(MAX_LENGTH)
  })

  it('o foco independe do texto; seleção para trás deixa o cursor no começo', () => {
    const t = new TextInput()
    t.focused = true
    t.sync('abc', 1, 3, true)
    expect(t.caret).toBe(1)
    t.clear()
    expect([t.focused, t.caret]).toEqual([true, 0])
  })
})

describe('letreiro (taskMarqueeOffset)', () => {
  it('pausa, vai, pausa e volta', () => {
    const overflow = 35, travel = 1000
    expect(marqueeOffset(0, overflow)).toBe(0)
    expect(marqueeOffset(650 + travel / 2, overflow)).toBeCloseTo(overflow / 2, 9)
    expect(marqueeOffset(650 + travel + 300, overflow)).toBe(overflow)
    expect(marqueeOffset(650 + travel + 700 + travel / 2, overflow)).toBeCloseTo(overflow / 2, 9)
    expect(marqueeOffset(5000, 0)).toBe(0)
  })
})
