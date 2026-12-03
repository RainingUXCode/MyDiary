/*
 * Service Worker do MyDiary. Só usa o Cache Storage; nunca abre o IndexedDB.
 * O build preenche BUILD (scripts/pwa-plugin.ts). Versão nova baixa ao lado e espera: sem skipWaiting
 * nem recarga forçada; assume quando todas as abas fecham. Download incompleto descarta a versão nova.
 */
const BUILD = /*BUILD*/ null
const SHELL_PREFIX = 'mydiary-shell-'
const SHELL = SHELL_PREFIX + BUILD.version
const MUSIC = 'mydiary-music'
const shell = new Set(BUILD.shell)
/** A chave leva o hash do conteúdo: música trocada é baixada de novo, música igual não. */
const musicKey = path => `${path}?v=${BUILD.music[path]}`

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(SHELL)
  try {
    await cache.addAll(BUILD.shell.map(url => new Request(url, { cache: 'no-cache' })))
  } catch (error) {
    await caches.delete(SHELL)
    throw error
  }
})()))

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(SHELL_PREFIX) && name !== SHELL) await caches.delete(name)
  const music = await caches.open(MUSIC)
  const wanted = new Set(Object.keys(BUILD.music).map(path => new URL(musicKey(path), self.location.origin).href))
  for (const request of await music.keys()) if (!wanted.has(request.url)) await music.delete(request)
  await self.clients.claim()
})()))

let downloading
/** Uma música por vez, em segundo plano; o que faltar fica para a próxima abertura. */
async function downloadMusic() {
  const cache = await caches.open(MUSIC)
  for (const path of Object.keys(BUILD.music)) {
    if (await cache.match(musicKey(path), { ignoreVary: true })) continue
    try {
      const response = await fetch(path, { cache: 'no-cache', priority: 'low' })
      if (response.status !== 200) continue
      await cache.put(musicKey(path), response)
    } catch {
      return // sem rede ou sem espaço
    }
  }
}

self.addEventListener('message', event => {
  if (event.data !== 'cache-music') return
  downloading ??= downloadMusic().finally(() => { downloading = undefined })
  event.waitUntil(downloading)
})

/** O <audio> pede pedaços (Range): a resposta em cache precisa saber atendê-los. */
async function partial(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || (!match[1] && !match[2])) return response
  const blob = await response.blob(), size = blob.size
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') ?? 'audio/mpeg', 'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`,
    },
  })
}

async function fromMusic(request, path) {
  const cached = await (await caches.open(MUSIC)).match(musicKey(path), { ignoreVary: true })
  if (!cached) return fetch(request)
  const range = request.headers.get('range')
  return range ? partial(cached, range) : cached
}

async function fromShell(request, path) {
  return await (await caches.open(SHELL)).match(path, { ignoreVary: true }) ?? fetch(request)
}

self.addEventListener('fetch', event => {
  const { request } = event, url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    if (url.pathname === '/' || url.pathname === '/index.html') event.respondWith(fromShell(request, '/index.html'))
  } else if (Object.hasOwn(BUILD.music, url.pathname)) event.respondWith(fromMusic(request, url.pathname))
  else if (shell.has(url.pathname)) event.respondWith(fromShell(request, url.pathname))
})
