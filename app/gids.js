/* Wordt in elke gids geladen: balk naar de app, en de gids offline bewaren. */
(function(){
 var BASE='/wandelen-maastricht/';
 var css='nav.bar div.apptabs{max-width:760px;margin:8px auto 0;display:grid;grid-template-columns:repeat(4,1fr);gap:2px}'+
  '.apptabs a{display:flex;flex-direction:column;align-items:center;gap:1px;font:500 11.5px/1.2 "Fira Sans",system-ui,sans-serif;color:var(--mut);text-decoration:none;padding:4px 0 0;min-height:40px}'+
  '.apptabs svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
  'nav.bar{padding-bottom:calc(4px + env(safe-area-inset-bottom))!important}main{padding-bottom:190px!important}'+
  '.offl{font-size:12px;color:var(--mut)}';
 var I={vandaag:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',wandelingen:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v5M8 12l3-4 4 2 3 3M11 8l-2 5"/>',album:'<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-9 8"/>',kaart:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'};
 var N={vandaag:'Vandaag',wandelingen:'Wandelingen',album:'Album',kaart:'Kaart'};
 function init(){
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var bar=document.querySelector('nav.bar');
  if(bar&&!bar.querySelector('.apptabs')){var d=document.createElement('div');d.className='apptabs';
   d.innerHTML=Object.keys(N).map(function(k){return '<a href="'+BASE+'#'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'+N[k]+'</a>'}).join('');bar.appendChild(d)}
  document.querySelectorAll('a').forEach(function(a){var t=a.textContent.trim();if(t==='Alle hoofdstukken')a.href=BASE+'#wandelingen';if(t==='Mijn voortgang'){a.href=BASE+'#vandaag';a.textContent='Mijn wandeljaar'}});
  /* offline bewaren: deze pagina en alle audio */
  if(!('serviceWorker' in navigator))return;
  navigator.serviceWorker.register(BASE+'sw.js',{scope:BASE}).catch(function(){});
  var n=0;try{n=JSON.parse(document.getElementById('data').textContent).stops.length}catch(e){}
  var here=location.href.split(/[?#]/)[0],urls=[here];
  for(var i=0;i<n;i++)urls.push(new URL('audio/stop-'+(i<10?'0':'')+i+'.mp3',here).href);
  var eye=document.querySelector('.eyebrow'),lab=null;
  if(eye){lab=document.createElement('span');lab.className='offl';eye.appendChild(lab)}
  navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.type==='bewaard'&&lab)lab.textContent=e.data.ok===e.data.totaal?' · ✓ ook zonder bereik':''});
  navigator.serviceWorker.ready.then(function(r){if(lab)lab.textContent=' · offline bewaren…';(r.active||navigator.serviceWorker.controller).postMessage({type:'bewaar',urls:urls})});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
