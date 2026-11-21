const SHELL_CACHE = 'formeye-shell-v1'
const ASSET_CACHE = 'formeye-assets-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll([
      '/',
      '/manifest.webmanifest',
      '/icon.svg',
    ])),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(SHELL_CACHE).then((cache) => cache.put('/', copy))
          return response
        })
        .catch(async () => {
          const cached = await caches.match('/')
          return cached || Response.error()
        }),
    )
    return
  }

  const sameOriginAsset = url.origin === self.location.origin &&
    /\.(js|css|svg|woff2)$/.test(url.pathname)
  const mediapipeAsset =
    url.hostname === 'storage.googleapis.com' ||
    (url.hostname === 'cdn.jsdelivr.net' &&
      url.pathname.includes('@mediapipe/tasks-vision'))

  if (sameOriginAsset || mediapipeAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        })
      }),
    )
  }
})
