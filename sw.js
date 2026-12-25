'use strict';
const here=new URL(self.registration.scope);
const cachePrefix=`infrapilot-hub:${here.pathname}:`;
const name=`${cachePrefix}9e9aa2f4f09a83`;
const resolve=p=>new URL(p,here).href;
const files=[...new Set(['./','index.html','app.js','viewer.js','InfraPilot-STL-Box-Sample.stl','InfraPilot-Local-XY-Sample.csv','ocr.js','batch.js','batch-worker.js','quantity.js','rfi.js','layer-review.js','ref-compare.js','clash-summary.js','bim-names.js','InfraPilot-BIM-Names-Sample.csv','InfraPilot-Clash-Log-Sample.csv','InfraPilot-References-Current.csv','InfraPilot-References-Baseline.csv','icon-192.png','icon-512.png','manifest.webmanifest',...["InfraPilot-AutoCAD-Drawing-QA.csv","InfraPilot-Civil3D-Reference-Register.csv","InfraPilot-Navisworks-Clash-Log.csv","InfraPilot-Revit-Model-Handover.csv","InfraPilot-Local-XY-Sample.csv","InfraPilot-STL-Box-Sample.stl","InfraPilot-BIM-Names-Sample.csv","InfraPilot-Clash-Log-Sample.csv","InfraPilot-References-Current.csv","InfraPilot-References-Baseline.csv"]])].map(resolve);
const allow=new Set(files);
const ocrPack=`${cachePrefix}ocr-pack-v1`;
const ocrFiles=new Set(["ocr-worker.min.js","ocr-core.wasm.js","ara.traineddata.gz","eng.traineddata.gz"].map(resolve));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(name);try{await c.addAll(files.map(url=>new Request(url,{cache:'reload'})));}catch(err){await caches.delete(name);throw err;}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith(cachePrefix)&&k!==name&&k!==ocrPack).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==here.origin||!u.pathname.startsWith(here.pathname))return;
  // Hash routes always use the same index. Ignore arbitrary endpoints, other apps and non-GETs.
  if(e.request.mode==='navigate'&&(u.pathname===here.pathname||u.pathname===`${here.pathname}index.html`)){
    e.respondWith(caches.match(resolve('index.html'),{cacheName:name}).then(r=>r||fetch(e.request)));return;
  }
  if(ocrFiles.has(u.href)){e.respondWith(caches.match(u.href,{cacheName:ocrPack}).then(r=>r||new Response(null,{status:503})));return;}
  if(allow.has(u.href)) e.respondWith(caches.match(u.href,{cacheName:name}).then(r=>r||fetch(e.request)));
});
