'use strict';
// One public HTML file, no profiles, saved answers or other routes.
const SHELL = new URL('./', self.location.href).href;
const CACHE = 'port-scout-shell-v1';
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const r = await fetch(SHELL, {cache:'reload', credentials:'omit'});
    if (!r.ok || r.redirected || !r.headers.get('content-type')?.includes('text/html') ||
        !(await r.clone().text()).includes('<script id="logic">')) throw Error('Game not loaded');
    await (await caches.open(CACHE)).put(SHELL,r);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  url.hash = ''; url.search = '';
  if(e.request.method !== 'GET' || e.request.mode !== 'navigate' ||
     (url.href !== SHELL && url.href !== SHELL + 'index.html')) return;
  const update = (async()=>{
    const r = await fetch(SHELL, {cache:'no-cache', credentials:'omit'});
    if(r.ok && !r.redirected && r.headers.get('content-type')?.includes('text/html') &&
       (await r.clone().text()).includes('<script id="logic">')){
      await (await caches.open(CACHE)).put(SHELL,r.clone());
      return r;
    }
    throw Error('Use saved edition');
  })();
  e.waitUntil(update.then(()=>{},()=>{}));
  e.respondWith((async()=>{
    const cached = await caches.match(SHELL,{cacheName:CACHE});
    if(!cached) return update;
    return Promise.race([update.catch(()=>cached),new Promise(resolve=>setTimeout(()=>resolve(cached),1400))]);
  })());
});
