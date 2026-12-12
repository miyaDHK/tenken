/* 電波のない現場でも開けるように、アプリをスマホに覚えさせておく */
const CACHE="tenken-v1";
const FILES=["./","./index.html","./master.html","./manifest-main.json","./manifest-master.json",
 "./icon-main-192.png","./icon-main-512.png","./icon-master-192.png","./icon-master-512.png"];
const LIBS=["https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
 "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
 "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES);
  for(const u of LIBS){try{await c.add(new Request(u,{mode:"no-cors"}))}catch(err){}}self.skipWaiting()})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    // アプリ本体：電波があれば新しい版、なければ覚えている版
    e.respondWith((async()=>{const c=await caches.open(CACHE);
      try{const res=await fetch(req,{cache:"no-store"});if(res.ok)c.put(req,res.clone());return res}
      catch(err){return (await c.match(req,{ignoreSearch:true}))||(await c.match("./index.html"))}})());
  }else if(LIBS.includes(req.url)){
    // 部品（Excel読み込み・PDF作成）：覚えているものを使う
    e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(req);if(hit)return hit;
      const res=await fetch(req);c.put(req,res.clone());return res})());
  }
});
