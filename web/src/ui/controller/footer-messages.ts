import type { DomainEvent } from '../../domain/events'
import { MILESTONES, type Milestone } from '../../domain/milestone'
import type { HistoryEntry } from '../../observer/history-observer'

/** HH:mm no fuso do navegador (ZoneId do sistema no Java). */
export function hourOf(instant: string): string {
  const date = new Date(instant)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const REWARD_NAMES: Record<Milestone['reward'], string> = {
  STAR: 'estrela', BRONZE_MEDAL: 'medalha de bronze', SILVER_MEDAL: 'medalha de prata', GOLD_MEDAL: 'medalha de ouro',
  MAX_ACHIEVEMENT: 'conquista máxima',
}

/** Última mensagem do rodapé: observador próprio da interface, independente do Histórico. */
export class FooterMessages {
  last = ''
  private readonly time: (instant: string) => string

  constructor(time: (instant: string) => string = hourOf) { this.time = time }

  /** Mensagem inicial, a partir da entrada mais recente do histórico restaurado. */
  startFrom(latest: HistoryEntry | undefined): void {
    if (!latest) return
    const kind = latest.kind === 'CREATED' ? 'Criada: ' : latest.kind === 'COMPLETED' ? '✓ Concluída: ' : 'Excluída: '
    this.last = `${this.time(latest.at)} · ${kind}${latest.taskTitle}`
  }

  /** Mensagem do próprio aplicativo; fica até o próximo evento. */
  announce(text: string): void { this.last = text }

  onEvent(event: DomainEvent): void {
    const text = event.type === 'TaskCreated' ? `Criada: ${event.task.title}`
      : event.type === 'TaskCompleted' ? `✓ Concluída: ${event.task.title}`
        : event.type === 'TaskUncompleted' ? `Desmarcada: ${event.task.title}`
          : event.type === 'TaskDeleted' ? `Excluída: ${event.task.title}`
            : `Nova conquista: ${REWARD_NAMES[event.milestone.reward]} (${event.totalScored} de ${MILESTONES.length})`
    this.last = `${this.time(event.occurredAt)} · ${text}`
  }
}
