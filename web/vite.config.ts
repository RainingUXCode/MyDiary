import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const visualStateIds = new Set(['tasks-notes-max', 'observers-notes-max', 'history-notes-max', 'tasks-six', 'observers-one-off', 'notes-partial'])
const visualStatesOnlyInDev: Plugin = {
  name: 'visual-states-dev-only',
  configureServer(server) {
    server.middlewares.use('/__visual_state', async (request, response) => {
      const id = request.url?.replace(/^\/?/, '').replace(/\.json$/, '') ?? ''
      if (!visualStateIds.has(id)) { response.statusCode = 404; response.end(); return }
      try {
        const file = resolve(process.cwd(), 'tests/fixtures/java/screens', `${id}.json`)
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.end(await readFile(file))
      } catch { response.statusCode = 404; response.end() }
    })
  },
}

export default defineConfig({
  plugins: [react(), visualStatesOnlyInDev],
})
