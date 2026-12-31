// Cache only app assets on this route. User records, updates and remote APIs stay outside Cache Storage.
const base=self.registration.scope;
const cacheName='hoctap-web318-'+base;
const root=new URL(base);
const core=["index.html","icon.png","sea.png",...["welcome","preview","correct","incorrect"].flatMap(k=>Array.from({length:5},(_,i)=>"voice/"+k+i+".wav"))];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(core.map(f=>new Request(new URL(f,base),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await caches.delete('hoctap-web313-'+base);
 await caches.delete('hoctap-web314-'+base);
 await caches.delete('hoctap-web315-'+base);
 await caches.delete('hoctap-web316-'+base);
 await caches.delete('hoctap-web317-'+base);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 const u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const key=u.pathname.slice(root.pathname.length)||'index.html';
 const voice=/^voice\/(?:ort39-\d+|engine(?:318)?)\.js$/.test(key);
 if(!core.includes(key)&&!voice)return;
 event.respondWith((async()=>{
  const c=await caches.open(cacheName),path=new URL(key,base).href;
  const saved=await c.match(path);
  if(saved&&(voice||key.endsWith('.wav'))){
    if(req.headers.has('range')&&key.endsWith('.wav')){
      const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range'));
      if(!m)return fetch(req);
      const bytes=await saved.arrayBuffer(),from=+m[1],to=m[2]?Math.min(+m[2],bytes.byteLength-1):bytes.byteLength-1;
      if(from>to)return new Response(null,{status:416});
      return new Response(bytes.slice(from,to+1),{status:206,headers:{'Content-Type':'audio/wav','Accept-Ranges':'bytes','Content-Range':'bytes '+from+'-'+to+'/'+bytes.byteLength,'Content-Length':String(to-from+1)}});
    }
    return saved;
  }
  try{
    const r=await fetch(req);
    if(r.status===200){
      try{await c.put(path,r.clone())}catch(_){}
    }
    return r.ok?r:(saved||r);
  }catch(e){if(saved)return saved;throw e}
 })());
});
