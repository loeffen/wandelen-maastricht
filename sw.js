/* Service worker van de wandel-app: werkt ook zonder bereik.
   Pagina's en lijsten: eerst internet, anders de bewaarde versie.
   Audio, foto's, kaarttegels en bibliotheken: eerst de bewaarde versie. */
const C='wm-app-1',BASE='/wandelen-maastricht/';
const SHELL=['','manifest.webmanifest','icon-180.png','lib/leaflet/leaflet.js','lib/leaflet/leaflet.css','app/gids.js','hoofdstukken.json','gelopen.json','album.json','routes.json'].map(p=>BASE+p);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})())});
const key=u=>{const x=new URL(u);x.search='';x.hash='';return x.href};
async function put(req,res){if(res&&((res.ok&&res.status===200)||res.type==='opaque')){const c=await caches.open(C);await c.put(key(req.url),res.clone())}return res}
async function netFirst(req){try{const r=await fetch(req);if(r.ok)put(req,r.clone());return r}catch(e){const m=await caches.match(key(req.url));if(m)return m;throw e}}
async function ranged(req,res){const h=req.headers.get('range'),m=/bytes=(\d*)-(\d*)/.exec(h||'');if(!m)return res;
 const b=await res.blob(),n=b.size,s=m[1]?+m[1]:n-+m[2],e=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
 return new Response(b.slice(s,e+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${s}-${e}/${n}`,'Content-Length':String(e-s+1),'Accept-Ranges':'bytes'}})}
async function cacheFirst(req){const m=await caches.match(key(req.url));if(m)return req.headers.get('range')?ranged(req,m):m;
 if(req.headers.get('range'))return fetch(req);
 const r=await fetch(req);put(req,r.clone());return r}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 if(u.hostname==='api.github.com'||u.hostname==='raw.githubusercontent.com')return;
 const own=u.origin===location.origin&&u.pathname.startsWith(BASE);
 const media=/\.(mp3|jpe?g|png|webp|svg|woff2?|ttf|gpx|pdf)$/i.test(u.pathname)||u.pathname.includes('/lib/')||u.hostname.endsWith('tile.openstreetmap.org')||u.hostname==='fonts.gstatic.com';
 if(media&&(own||u.hostname.endsWith('tile.openstreetmap.org')||u.hostname==='fonts.gstatic.com'))e.respondWith(cacheFirst(req));
 else if(own||u.hostname==='fonts.googleapis.com')e.respondWith(netFirst(req));
});
/* de gids vraagt: bewaar deze bestanden voor onderweg */
self.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='bewaar')return;
 e.waitUntil((async()=>{const c=await caches.open(C);let ok=0;
  for(const u of d.urls){try{if(await c.match(key(u))){ok++;continue}const r=await fetch(u);if(r.ok){await c.put(key(u),r);ok++}}catch(_){}}
  const src=e.source;if(src)src.postMessage({type:'bewaard',ok,totaal:d.urls.length})})())});
