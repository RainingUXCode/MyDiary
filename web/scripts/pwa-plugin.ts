import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { assetPaths } from '../src/ui/assets.ts'

/* Gera dist/sw.js: a lista de arquivos e a versão vêm do conteúdo do próprio build. */

const SFX = ['click', 'complete', 'create', 'medal', 'page']
const sha = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex').slice(0, 16)

export function serviceWorker(): Plugin {
  let publicDir = ''
  return {
    name: 'mydiary-service-worker',
    apply: 'build',
    enforce: 'post',
    configResolved(config) { publicDir = config.publicDir },
    async generateBundle(_options, bundle) {
      const read = (path: string) => readFile(resolve(publicDir, `.${path}`))
      const index = (await read('/assets/music/playlist.txt')).toString('utf8')
      const songs = index.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'))
        .map(line => `/assets/music/${line.split('|')[0]!.trim()}`)
      const publicFiles = [...new Set([
        ...Object.values(assetPaths).map(path => `/assets/${path}`),
        '/assets/fonts/CloudSoft-Bold.otf', ...SFX.map(name => `/assets/sfx/${name}.mp3`), '/assets/music/playlist.txt',
        '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png',
      ])]
      const shell = new Map<string, string>()
      for (const path of publicFiles) shell.set(path, sha(await read(path)))
      for (const file of Object.values(bundle)) shell.set(`/${file.fileName}`, sha(file.type === 'chunk' ? file.code : file.source))
      if (!shell.has('/index.html')) this.error('index.html fora do pacote: o Service Worker ficaria sem a página')
      const music: Record<string, string> = {}
      for (const path of songs) music[path] = sha(await read(path))
      const template = await readFile(resolve(import.meta.dirname, '../src/pwa/service-worker.js'), 'utf8')
      const version = sha(JSON.stringify([[...shell].sort(), music, template]))
      const build = JSON.stringify({ version, shell: [...shell.keys()].sort(), music })
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: template.replace('/*BUILD*/ null', () => build) })
    },
  }
}
