import { describe, expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import { AchievementLedger } from '../domain/achievement-ledger'
import { TaskBoard } from '../domain/task-board'
import { SequenceIdGenerator } from './ports'
import { TaskService } from './task-service'
import { SynchronousEventBus } from '../observer/synchronous-event-bus'
import type { DomainEvent } from '../domain/events'
import { HistoryObserver } from '../observer/history-observer'
import { CounterObserver } from '../observer/counter-observer'
import { AchievementObserver } from '../observer/achievement-observer'

interface Route { readonly operations: readonly { readonly op: string; readonly id: string; readonly title?: string }[]; readonly expected: unknown }

describe('roteiro diferencial Java → TypeScript', () => {
  it('reproduz estado, pontuação e ordem de eventos do serviço Java', async () => {
    const route = JSON.parse(await readFile(new URL('../../tests/fixtures/java/differential-route.json', import.meta.url), 'utf8')) as Route
    const ids = new SequenceIdGenerator(route.operations.filter((operation) => operation.op === 'create').map((operation) => operation.id))
    const clock = { instant: () => '2026-11-13T21:40:00Z' }
    const bus = new SynchronousEventBus<DomainEvent>()
    const service = new TaskService(new TaskBoard(ids), new AchievementLedger(), bus, clock)
    const history = new HistoryObserver(); const counter = new CounterObserver(); const achievements = new AchievementObserver()
    const events: DomainEvent[] = []
    bus.subscribe((event) => { events.push(event); history.onEvent(event); counter.onEvent(event); achievements.onEvent(event) })
    for (const operation of route.operations) {
      if (operation.op === 'create') service.createTask(operation.title!)
      else if (operation.op === 'complete') service.complete(operation.id)
      else if (operation.op === 'reopen') service.uncomplete(operation.id)
      else if (operation.op === 'delete') service.delete(operation.id)
      else throw new Error(`operação desconhecida: ${operation.op}`)
    }
    const result = {
      tasks: service.domainState().tasks,
      scoredTaskIds: service.domainState().scoredTaskIds,
      completedCount: service.completedCount(),
      totalScored: service.achievements().totalScored,
      history: history.entries(),
      events: events.map((event) => {
        if (event.type === 'MilestoneUnlocked') return { type: event.type, milestone: event.milestone.name, totalScored: event.totalScored, cause: event.cause, occurredAt: event.occurredAt }
        return { type: event.type, ...event.task, ...(event.type === 'TaskCompleted' ? { firstCompletion: event.firstCompletion } : {}), occurredAt: event.occurredAt }
      }),
    }
    expect(route.operations).toHaveLength(34)
    expect(result.totalScored).toBe(16)
    expect(events.filter((event) => event.type === 'MilestoneUnlocked')).toHaveLength(16)
    expect(result).toEqual(route.expected)
  })
})
