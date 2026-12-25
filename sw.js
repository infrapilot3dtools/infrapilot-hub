'use strict';
const here=new URL(self.registration.scope);
const cachePrefix=`infrapilot-hub:${here.pathname}:`;
const name=`${cachePrefix}685b7ef4e96b39`;
const resolve=p=>new URL(p,here).href;
const files=['./','index.html','app.js','viewer.js','icon-192.png','icon-512.png','manifest.webmanifest'].map(resolve);
const allow=new Set(files);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(name);try{await c.addAll(files.map(url=>new Request(url,{cache:'reload'})));}catch(err){await caches.delete(name);throw err;}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith(cachePrefix)&&k!==name).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==here.origin||!u.pathname.startsWith(here.pathname))return;
  // Hash routes always use the same index. Ignore arbitrary endpoints, other apps and non-GETs.
  if(e.request.mode==='navigate'&&(u.pathname===here.pathname||u.pathname===`${here.pathname}index.html`)){
    e.respondWith(caches.match(resolve('index.html'),{cacheName:name}).then(r=>r||fetch(e.request)));return;
  }
  if(allow.has(u.href)) e.respondWith(caches.match(u.href,{cacheName:name}).then(r=>r||fetch(e.request)));
});
