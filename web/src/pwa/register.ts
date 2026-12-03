/** Registro do Service Worker. Chamado só na build de produção e depois do primeiro desenho. */
export function registerServiceWorker(onNewVersion: () => void): void {
  const container = navigator.serviceWorker
  if (!container) return
  void (async () => {
    const registration = await container.register('/sw.js')
    let announced = false
    const announce = () => {
      // Sem controlador é a primeira instalação, não uma versão nova.
      if (announced || !container.controller) return
      announced = true
      onNewVersion()
    }
    const follow = (worker: ServiceWorker | null) => {
      if (!worker) return
      if (worker.state === 'installed') announce()
      else worker.addEventListener('statechange', () => { if (worker.state === 'installed') announce() })
    }
    if (registration.waiting) announce()
    follow(registration.installing)
    registration.addEventListener('updatefound', () => follow(registration.installing))
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void registration.update().catch(() => { /* sem rede */ })
    })
    // As músicas vêm em segundo plano; a versão ativa baixa o que ainda faltar a cada abertura.
    ;(await container.ready).active?.postMessage('cache-music')
  })().catch(error => console.warn('uso offline indisponível', error))
}
