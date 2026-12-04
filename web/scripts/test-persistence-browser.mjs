import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import os from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import * as playwright from 'playwright'

// BROWSER=firefox ou webkit roda o mesmo roteiro nos outros motores.
const engineName = process.env.BROWSER ?? 'chromium', engine = playwright[engineName]
const root = process.cwd()
const profileRoot = await mkdtemp(path.join(tmpdir(), 'mydiary-persistent-'))
const profile = path.join(profileRoot, 'profile-fixed')
const port = 4187
const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), server: { host: '127.0.0.1', port, strictPort: true } })
let context
try {
  await server.listen()
  const url = `http://127.0.0.1:${port}/tests/browser/index.html`
  context = await engine.launchPersistentContext(profile, { headless: true, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
  console.log(`Playwright launchPersistentContext; ${engineName} ${context.browser()?.version() ?? 'n/d'}; OS ${os.type()} ${os.release()} ${process.arch}`)
  const first = await context.newPage()
  const second = await context.newPage()
  await Promise.all([first.goto(url), second.goto(url)])
  const openApp = async (page) => page.evaluate(async () => {
    const [{ AppCore }, { BrowserIdGenerator, FixedClock }, { IndexedDbDatabase }] = await Promise.all([
      import('/src/application/app-core.ts'), import('/src/application/ports.ts'), import('/src/persistence/database.ts'),
    ])
    window.app = await AppCore.open({ database: new IndexedDbDatabase(), ids: new BrowserIdGenerator(), clock: new FixedClock('2026-11-13T21:40:00.000Z') })
  })
  await Promise.all([openApp(first), openApp(second)])

  const taskId = await first.evaluate(async () => {
    const task = window.app.service.createTask('Conflito entre abas')
    await window.app.flush()
    return task.id
  })
  const conflict = await second.evaluate(async () => {
    window.app.service.createTask('Sobrescrita recusada')
    await window.app.flush()
    return window.app.lastSaveError()?.message
  })
  if (conflict !== 'dados alterados em outra aba') throw new Error(`revisão concorrente sem conflito esperado: ${String(conflict)}`)
  await first.evaluate(async () => { window.app.setObserverEnabled('COUNTER', false); await window.app.flush() })
  const settingsConflict = await second.evaluate(async () => { window.app.setObserverEnabled('HISTORY', false); await window.app.flush(); return window.app.lastSettingsSaveError()?.message })
  if (settingsConflict !== 'dados alterados em outra aba') throw new Error(`revisão de settings não detectou conflito: ${String(settingsConflict)}`)
  await first.evaluate(async (id) => {
    window.app.service.complete(id)
    await window.app.flush()
    await window.app.notes.add('Bilhete persistente')
  }, taskId)
  const backupJson = await first.evaluate(async () => {
    const [{ BackupService }, { IndexedDbDatabase }] = await Promise.all([import('/src/persistence/backup.ts'), import('/src/persistence/database.ts')])
    return new BackupService(new IndexedDbDatabase(), { instant: () => '2026-11-13T21:40:00.000Z' }).export(['trilha-local.ogg'])
  })
  await context.close(); context = undefined

  // Reabrir o mesmo perfil persistente verifica a durabilidade real do IndexedDB.
  context = await engine.launchPersistentContext(profile, { headless: true, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
  const reopened = await context.newPage(); await reopened.goto(url)
  const persisted = await reopened.evaluate(async () => {
    const [{ AppCore }, { BrowserIdGenerator, FixedClock }, { IndexedDbDatabase }] = await Promise.all([
      import('/src/application/app-core.ts'), import('/src/application/ports.ts'), import('/src/persistence/database.ts'),
    ])
    const app = await AppCore.open({ database: new IndexedDbDatabase(), ids: new BrowserIdGenerator(), clock: new FixedClock('2026-11-13T21:40:00.000Z') })
    return { taskCount: app.service.tasks().length, historyCount: app.history.entries().length, noteCount: app.notes.notes().length, counterEnabled: app.observers.isEnabled('COUNTER') }
  })
  if (persisted.taskCount !== 1 || persisted.historyCount !== 2 || persisted.noteCount !== 1 || persisted.counterEnabled !== false) throw new Error(`reabertura com perda: ${JSON.stringify(persisted)}`)
  await context.close(); context = undefined

  context = await engine.launchPersistentContext(profile, { headless: true, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
  const importing = await context.newPage(); await importing.goto(url)
  const importedResult = await importing.evaluate(async (backupText) => {
    const [{ IndexedDbDatabase }, { BackupService }] = await Promise.all([import('/src/persistence/database.ts'), import('/src/persistence/backup.ts')])
    const database = new IndexedDbDatabase()
    const backup = new BackupService(database, { instant: () => '2026-11-13T21:40:00.000Z' })
    const original = JSON.parse(backupText)
    const keys = ['state', 'settings', 'notes', 'state:backup', 'import:backup']
    const before = await Promise.all(keys.map((key) => database.get(key)))
    let unconfirmed = false
    try { await backup.import(backupText, false) } catch { unconfirmed = true }
    if (!unconfirmed) throw new Error('importação sem confirmação foi aceita')
    for (const text of [backupText.slice(0, -5), JSON.stringify({ ...original, formatVersion: 99 })]) {
      let rejected = false
      try { await backup.import(text, true) } catch { rejected = true }
      if (!rejected) throw new Error('arquivo inválido ou de versão futura foi aceito')
    }
    const afterInvalid = await Promise.all(keys.map((key) => database.get(key)))
    const failingDatabase = {
      get: (key) => database.get(key), getAll: (prefix) => database.getAll(prefix),
      put: (key, value, revision) => database.put(key, value, revision),
      transaction: (operation) => database.transaction(async (tx) => {
        let writes = 0
        const injected = {
          get: (key) => tx.get(key), keys: (prefix) => tx.keys(prefix), delete: (key) => tx.delete(key),
          put: (key, value) => { tx.put(key, value); if (++writes === 1) throw new Error('abort injected') },
        }
        return operation(injected)
      }),
    }
    let aborted = false
    try { await new BackupService(failingDatabase, { instant: () => '2026-11-13T21:40:00.000Z' }).import(backupText, true) } catch { aborted = true }
    if (!aborted) throw new Error('a falha injetada não abortou a transação')
    const afterFailure = await Promise.all(keys.map((key) => database.get(key)))
    await database.close()
    const cleared = await new Promise((resolve) => {
      const request = indexedDB.deleteDatabase('mydiary')
      request.onsuccess = () => resolve(true); request.onerror = () => resolve(false)
    })
    if (!cleared) throw new Error('não foi possível limpar IndexedDB para o caso de importação')
    await backup.import(backupText, true)
    const afterImport = await Promise.all(['state', 'settings', 'notes'].map((key) => database.get(key)))
    const wholeBackup = await database.get('import:backup')
    return { before, afterInvalid, afterFailure, afterImport, wholeBackup, addedMusicNames: original.addedMusicNames }
  }, backupJson)
  if (JSON.stringify(importedResult.before) !== JSON.stringify(importedResult.afterInvalid)) throw new Error('arquivo inválido alterou documentos')
  if (JSON.stringify(importedResult.before) !== JSON.stringify(importedResult.afterFailure)) throw new Error('importação abortada alterou parte dos documentos')
  const imported = importedResult.afterImport.map((record) => record?.document)
  const expected = JSON.parse(backupJson).documents
  if (JSON.stringify(imported) !== JSON.stringify([expected.state, expected.settings, expected.notes])) throw new Error('backup importado diverge dos documentos exportados')
  if (!importedResult.wholeBackup?.document?.documents) throw new Error('snapshot pré-importação não contém todos os documentos')
  if (importedResult.addedMusicNames[0] !== 'trilha-local.ogg') throw new Error('lista de músicas adicionadas foi perdida')
  console.log('Playwright: concorrência entre abas, reabertura persistente, exportar, limpar, importação e rollback transacional passaram.')
  await context.close(); context = undefined

  // Conflito entre abas nos dois sentidos, em tarefas e bilhetes: quem está atrasado avisa e não sobrescreve.
  const fresh = path.join(profileRoot, 'profile-tabs')
  context = await engine.launchPersistentContext(fresh, { headless: true })
  const a = await context.newPage(), b = await context.newPage()
  await Promise.all([a.goto(url), b.goto(url)])
  await openApp(a); await openApp(b)
  const change = (page, label) => page.evaluate(async text => {
    window.app.service.createTask(`Tarefa ${text}`)
    await window.app.flush()
    try { await window.app.notes.add(`Bilhete ${text}`) } catch { /* o erro fica em lastSaveError */ }
    return [window.app.lastSaveError()?.message ?? null, window.app.notes.lastSaveError()?.message ?? null]
  }, label)
  const stored = page => page.evaluate(async () => {
    const { IndexedDbDatabase } = await import('/src/persistence/database.ts')
    const database = new IndexedDbDatabase()
    const [state, notes] = await Promise.all([database.get('state'), database.get('notes')])
    return [state.document.tasks.map(t => t.title), notes.document.notes.map(n => n.text)]
  })
  const CONFLICT = 'dados alterados em outra aba'
  const expect = (actual, wanted, what) => { if (JSON.stringify(actual) !== JSON.stringify(wanted)) throw new Error(`${what}: ${JSON.stringify(actual)}`) }
  expect(await change(a, 'A'), [null, null], 'primeira aba grava')
  expect(await change(b, 'B'), [CONFLICT, CONFLICT], 'segunda aba atrasada')
  expect(await stored(a), [['Tarefa A'], ['Bilhete A']], 'a atrasada não sobrescreve')
  await b.reload(); await openApp(b)
  expect(await change(b, 'B2'), [null, null], 'recarregada, grava')
  expect(await change(a, 'A2'), [CONFLICT, CONFLICT], 'agora a primeira é a atrasada')
  expect(await stored(b), [['Tarefa A', 'Tarefa B2'], ['Bilhete A', 'Bilhete B2']], 'nada perdido no sentido inverso')
  await context.close(); context = undefined

  // Estado corrompido: recupera tarefas de state:backup, preserva o inválido e o app abre com o aviso.
  context = await engine.launchPersistentContext(path.join(profileRoot, 'profile-corrupt'), { headless: true, viewport: { width: 1280, height: 800 } })
  const broken = await context.newPage(); await broken.goto(url); await openApp(broken)
  const recovered = await broken.evaluate(async () => {
    window.app.service.createTask('Guardada'); await window.app.flush()
    window.app.service.createTask('Depois do backup'); await window.app.flush()
    window.app.setObserverEnabled('COUNTER', false); await window.app.flush()
    await window.app.notes.add('Bilhete')
    const { IndexedDbDatabase } = await import('/src/persistence/database.ts')
    const database = new IndexedDbDatabase()
    await database.transaction(async tx => { for (const key of ['state', 'settings', 'notes']) tx.put(key, { revision: (await tx.get(key)).revision, document: { formatVersion: 1, lixo: true } }) })
    const [{ AppCore }, { BrowserIdGenerator, FixedClock }] = await Promise.all([import('/src/application/app-core.ts'), import('/src/application/ports.ts')])
    const app = await AppCore.open({ database, ids: new BrowserIdGenerator(), clock: new FixedClock('2026-11-13T21:41:00.000Z') })
    await app.flush()
    app.service.createTask('Nova'); await app.flush()
    return { tasks: app.service.tasks().map(t => t.title), notes: app.notes.notes().length, messages: app.startupMessages.map(m => m.split(' (')[0]), saveError: app.lastSaveError()?.message ?? null, preserved: (await database.getAll('state:corrupt:')).length }
  })
  expect(recovered, { tasks: ['Guardada', 'Nova'], notes: 0, messages: ['state recuperado de state:backup', 'settings inválido preservado', 'notes inválido preservado'], saveError: null, preserved: 3 }, 'estado corrompido')
  const dialogs = []
  await broken.evaluate(async () => {
    const { IndexedDbDatabase } = await import('/src/persistence/database.ts')
    const database = new IndexedDbDatabase()
    await database.transaction(async tx => { tx.put('state', { revision: (await tx.get('state')).revision, document: 'lixo' }) })
  })
  const app = await context.newPage()
  app.on('dialog', dialog => { dialogs.push(dialog.message()); void dialog.accept() })
  await app.goto(`http://127.0.0.1:${port}/`)
  await app.waitForSelector('canvas[data-ready="true"][data-settled="true"]', { timeout: 30000 })
  if (!dialogs.join(' ').includes('state recuperado de state:backup')) throw new Error(`aviso de recuperação ausente na tela: ${JSON.stringify(dialogs)}`)
  console.log('Playwright: confirmação na importação, conflito nos dois sentidos (tarefas e bilhetes) e estado corrompido passaram.')
} finally {
  if (context) await context.close()
  await server.close()
  await rm(profileRoot, { recursive: true, force: true })
}
