/* Service worker van de wandel-app: werkt ook zonder bereik.
   Pagina's en lijsten: eerst internet, anders de bewaarde versie.
   PDF en GPX: ook eerst internet, want die open je vaak vlak na een verbetering.
   Audio, foto's, kaarttegels en bibliotheken: eerst de bewaarde versie; ververs() haalt gewijzigde bestanden op.
   Laat de naam van C staan: een andere naam wist ook alle bewaarde gidsen. */
const C='wm-app-1',BASE='/wandelen-maastricht/';
const SHELL=['','manifest.webmanifest','icon-180.png','lib/leaflet/leaflet.js','lib/leaflet/leaflet.css','app/gids-programma.js','app/gids.css','hoofdstukken.json','gelopen.json','album.json','routes.json'].map(p=>BASE+p);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})())});
const key=u=>{const x=new URL(u);x.search='';x.hash='';return x.href};
async function put(req,res){if(res&&((res.ok&&res.status===200)||res.type==='opaque')){const c=await caches.open(C);await c.put(key(req.url),res.clone())}return res}
async function netFirst(req){try{const r=await(req.mode!=='navigate'&&req.url.includes(BASE+'app/')?fetch(req,{cache:'no-cache'}):fetch(req)); /* programma en opmaak horen bij elkaar: nooit een oude kopie */
 if(r.ok)put(req,r.clone());return r}catch(e){const m=await caches.match(key(req.url));if(m)return m;throw e}}
async function ranged(req,res){const h=req.headers.get('range'),m=/bytes=(\d*)-(\d*)/.exec(h||'');if(!m)return res;
 const b=await res.blob(),n=b.size,s=m[1]?+m[1]:n-+m[2],e=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
 return new Response(b.slice(s,e+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${s}-${e}/${n}`,'Content-Length':String(e-s+1),'Accept-Ranges':'bytes'}})}
async function cacheFirst(req){const m=await caches.match(key(req.url));if(m)return req.headers.get('range')?ranged(req,m):m;
 if(req.headers.get('range'))return fetch(req);
 const r=await fetch(req);put(req,r.clone());return r}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 if(u.hostname==='api.github.com'||u.hostname==='raw.githubusercontent.com')return;
 const own=u.origin===location.origin&&u.pathname.startsWith(BASE);
 const media=/\.(mp3|jpe?g|png|webp|svg|woff2?|ttf)$/i.test(u.pathname)||u.pathname.includes('/lib/')||u.hostname.endsWith('tile.openstreetmap.org')||u.hostname==='fonts.gstatic.com';
 if(media&&(own||u.hostname.endsWith('tile.openstreetmap.org')||u.hostname==='fonts.gstatic.com'))e.respondWith(cacheFirst(req));
 else if(own||u.hostname==='fonts.googleapis.com')e.respondWith(netFirst(req));
});
/* de gids vraagt: bewaar deze bestanden voor onderweg */
self.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='bewaar')return;
 e.waitUntil((async()=>{const c=await caches.open(C);let ok=0;
  for(const u of d.urls){try{if(await c.match(key(u))){ok++;continue}const r=await fetch(u);if(r.ok){await c.put(key(u),r);ok++}}catch(_){}}
  const src=e.source;if(src)src.postMessage({type:'bewaard',ok,totaal:d.urls.length});await ververs().catch(()=>{})})())});
/* Vergelijk de bewaarde bestanden met de repo (git-hash) en haal alleen op wat echt veranderd is. */
const TREE='https://api.github.com/repos/loeffen/wandelen-maastricht/git/trees/main?recursive=1',KLAAR=BASE+'__ververst';
async function githash(buf){const h=new TextEncoder().encode(`blob ${buf.byteLength}\0`),a=new Uint8Array(h.length+buf.byteLength);a.set(h);a.set(new Uint8Array(buf),h.length);
 return [...new Uint8Array(await crypto.subtle.digest('SHA-1',a))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function ververs(){
 const r=await fetch(TREE,{cache:'no-store'});if(!r.ok)return;const t=await r.json(),c=await caches.open(C);
 const vorige=await c.match(KLAAR);if(vorige&&await vorige.text()===t.sha)return;
 const want={};t.tree.forEach(x=>{if(x.type==='blob')want[x.path]=x.sha});
 let alles=true;
 for(const q of await c.keys()){const u=new URL(q.url);if(u.origin!==location.origin||!/\.(mp3|jpe?g|png|webp|svg|js|css)$/i.test(u.pathname))continue;
  const sha=want[decodeURIComponent(u.pathname.slice(BASE.length))];if(!sha)continue;
  try{const oud=await c.match(q);if(await githash(await oud.arrayBuffer())===sha)continue;
   const n=await fetch(u.href,{cache:'reload'});
   if(n.ok&&await githash(await n.clone().arrayBuffer())===sha)await c.put(q,n);else alles=false; /* site loopt nog achter op de repo: volgende keer */
  }catch(e){alles=false}}
 if(alles)await c.put(KLAAR,new Response(t.sha));
}
