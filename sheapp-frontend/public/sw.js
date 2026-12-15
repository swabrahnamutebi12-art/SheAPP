const CACHE = 'sheapp-v2'

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE)
    const res = await fetch('./', { cache: 'reload' })
    const html = await res.clone().text()
    await c.put('./', res)
    const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map(m => m[1])
      .filter(u => !u.startsWith('http') && !u.startsWith('//'))
    await Promise.all(urls.map(u => c.add(u).catch(() => {})))
    await c.add('./manifest.webmanifest').catch(() => {})
    await c.add('./icon-192.png').catch(() => {})
    await c.add('./icon-512.png').catch(() => {})
  })())
  self.skipWaiting()
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', e => {
  const req = e.request
  const url = new URL(req.url)
  // Only the app's own files. The API is never stored, so health data never lands in this cache.
  if (req.method !== 'GET' || url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)) }
          return res
        })
        .catch(() => caches.match('./'))
    )
    return
  }

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)) }
      return res
    }))
  )
})