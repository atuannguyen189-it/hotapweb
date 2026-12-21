// Cache only app assets on this route. User records, updates and remote APIs stay outside Cache Storage.
const base=self.registration.scope;
const cacheName='hoctap-web313-'+base;
const root=new URL(base);
const core=["palette.css", "voice/correct0.wav", "voice/correct1.wav", "voice/correct2.wav", "voice/correct3.wav", "voice/correct4.wav", "voice/incorrect0.wav", "voice/incorrect1.wav", "voice/incorrect2.wav", "voice/incorrect3.wav", "voice/incorrect4.wav","layout.css","glass.css","valley.svg","nunito-latin-wght-normal.woff2","nunito-latin-ext-wght-normal.woff2","nunito-vietnamese-wght-normal.woff2","app.js", "bridge.js", "data.js", "ext.js", "icon.png", "index.html", "more.js", "net.js", "owl.svg", "reader.js", "speech-web.js", "study.css", "study.js", "v18.js", "v21.js", "v22.js", "v23.js", "v24.js", "v25.js", "v26.js", "v27.js", "v28.js", "v29.js", "v30.js", "v32.js", "v34.js", "voice/preview0.wav", "voice/preview1.wav", "voice/preview2.wav", "voice/preview3.wav", "voice/preview4.wav", "voice/welcome0.wav", "voice/welcome1.wav", "voice/welcome2.wav", "voice/welcome3.wav", "voice/welcome4.wav"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(core.map(f=>new Request(new URL(f,base),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 const u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const key=u.pathname.slice(root.pathname.length)||'index.html';
 const voice=/^voice\/(?:ort39-\d+|engine)\.js$/.test(key);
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