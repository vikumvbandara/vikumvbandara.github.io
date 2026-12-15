// This worker only operates under the game directory. It never caches user data.
self.addEventListener('install', e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||
     (req.cache==='only-if-cached' && req.mode!=='same-origin')) return
  event.respondWith(fetch(req).then(response=>{
    if(!response.ok || response.redirected) return response
    const headers=new Headers(response.headers)
    headers.set('Cross-Origin-Opener-Policy','same-origin')
    headers.set('Cross-Origin-Embedder-Policy','require-corp')
    headers.set('Cross-Origin-Resource-Policy','same-origin')
    return new Response(response.body,{status:response.status,statusText:response.statusText,headers})
  }))
})
