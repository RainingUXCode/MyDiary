import { AppCore } from '../../src/application/app-core'
import { BrowserIdGenerator, FixedClock } from '../../src/application/ports'
import { IndexedDbDatabase } from '../../src/persistence/database'
import { BackupService } from '../../src/persistence/backup'

declare global { interface Window { runPersistenceScenario: () => Promise<unknown> } }

window.runPersistenceScenario = async () => {
  const database = new IndexedDbDatabase()
  const app = await AppCore.open({ database, ids: new BrowserIdGenerator(), clock: new FixedClock('2026-11-13T21:40:00.000Z') })
  const task = app.service.createTask('Conferir persistência')
  await app.flush()
  app.service.complete(task.id)
  app.setObserverEnabled('COUNTER', false)
  await app.flush()
  await app.notes.add('Bilhete persistente')
  const backup = new BackupService(database, { instant: () => '2026-11-13T21:40:00.000Z' })
  return { backup: await backup.export(['trilha-local.ogg']), taskId: task.id }
}
