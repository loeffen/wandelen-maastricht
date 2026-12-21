/* Het programma van alle wandelgidsen: kaart, stops, voorlezen, locatie, eindscherm, offline.
   Een gids zelf (hoofdstuk-N/index.html) bevat alleen twee lijstjes:
   #gids = titel, nummer en bestanden; #data = kaart, route en verhalen. */
(()=>{
const BASE='/wandelen-maastricht/';
const $=id=>document.getElementById(id);
const G=JSON.parse($('gids').textContent), D=JSON.parse($('data').textContent);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC={vandaag:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',wandelingen:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v5M8 12l3-4 4 2 3 3M11 8l-2 5"/>',album:'<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-9 8"/>',kaart:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'};
const TABS=Object.entries({vandaag:'Vandaag',wandelingen:'Wandelingen',album:'Album',kaart:'Kaart'}).map(([k,n])=>`<a href="${BASE}#${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>${n}</a>`).join('');
document.body.insertAdjacentHTML('afterbegin',`<header>
  <div class="eyebrow">${esc(G.regel)}</div>
  <h1>${esc(G.titel)}${G.naam?`<br><small>${esc(G.naam)}</small>`:''}</h1>
  <div class="dots" id="dots" aria-label="Spring naar een stop"></div>
</header>

<div class="mapwrap">
  <svg id="map" role="img" aria-label="Kaart van de route met het huidige traject"></svg>
  <div class="maptools"><span id="legInfo"></span><button id="zoomBtn" type="button">Hele route</button></div>
</div>

<main>
  <article class="stop" id="stop" aria-live="polite">
    <div class="stophead"><div class="num" id="num">S</div><h2 id="name">Station Maastricht</h2></div>
    <button class="startgps" id="startgps" type="button">📍 Start de wandeling: volg mijn locatie</button>
    <div class="status" id="status" hidden></div>
    <button class="listen" id="listen" type="button"><span id="lIcon">▶</span><span id="lText">Voorlezen</span></button>
    <details class="voice" id="voiceBox"><summary>Stem en tempo</summary>
      <div class="row"><select id="vSel" aria-label="Stem"></select><select id="vRate" aria-label="Tempo"><option value="0.85">Rustig</option><option value="0.95">Normaal</option><option value="1.05">Vlot</option></select><button id="vTry" type="button">Probeer</button></div>
      <p>De gids kiest zelf de mooiste Nederlandse stem op je telefoon. Klinkt die nog robotachtig, download dan een betere stem. <b>iPhone:</b> Instellingen › Toegankelijkheid › Gesproken materiaal › Stemmen › Nederlands, en kies een stem met <i>(Verbeterd)</i> of <i>(Premium)</i>. <b>Android:</b> Instellingen › Tekst-naar-spraak › Google › Nederlands downloaden. Laad daarna deze pagina opnieuw.</p>
    </details>
    <p class="story" id="story"></p>
    <div class="go" id="go"><b id="goHead">Loop zo</b><span id="goText"></span></div>
  </article>
<section id="finish" hidden>
  <div class="fcard">
    <h3>Jouw wandeling</h3>
    <div class="stats"><div><b id="fKm">–</b><span>kilometer</span></div><div><b id="fTime">–</b><span>onderweg</span></div><div><b id="fStops">–</b><span>hoogtepunten</span></div></div>
    <div class="fbtns" style="margin:0 0 14px"><button class="main" id="fWalked" type="button">✓ Ik heb deze wandeling gelopen</button></div>
    <p class="fsmall" id="fWalkedOn" style="margin:0 0 12px;font-size:15px" hidden></p>
    <label for="fNote" class="fsmall" style="display:block;margin:0 0 6px">Wat bleef je bij? Dit wordt de tekst bij deze wandeling in je album. Iedereen met de link kan het album zien.</label>
    <textarea id="fNote" placeholder="Bijvoorbeeld: met wie je liep, het weer, je mooiste moment"></textarea>
    <p class="fsmall" id="fOud" style="margin:6px 0 0" hidden></p>
    <p class="fsmall" id="fAlb" style="margin:6px 0 0"><a href="${BASE}#album/${esc(G.id)}" style="color:var(--acc);font-weight:600">Naar deze wandeling in je album, ook voor foto's</a></p>
    <div class="fbtns">
      <button class="main" id="fShare" type="button">Deel je wandeling</button>
      <a id="fMail" href="#">✉︎ Mail</a>
      <button id="fCopy" type="button">Kopieer tekst</button>
    </div>
    <p class="fsmall" id="fMsg"></p>
    <p class="fsmall"><a href="${BASE}#vandaag" style="color:var(--acc);font-weight:600">Mijn wandeljaar</a> · <a href="${BASE}#wandelingen" style="color:var(--acc);font-weight:600">Alle hoofdstukken</a> · <button id="fReset" type="button">Wandeling opnieuw beginnen</button></p>
  </div>
</section>
  <p class="note">Tik op <i>Start de wandeling</i> en sta je locatie toe. De gids volgt dan waar je bent, laat je blauwe stip zien en leest het verhaal vanzelf voor zodra je bij een hoogtepunt komt. Houd je scherm aan. Zonder locatie werkt hij ook: tik dan zelf op <i>Volgende</i>. Kaartgegevens © OpenStreetMap-bijdragers.</p>
  <p class="note"><a href="${esc(G.pdf)}">A4 om te printen (PDF)</a> · <a href="${esc(G.gpx)}">Route voor Komoot (GPX)</a> · <a href="${BASE}#wandelingen">Alle hoofdstukken</a></p>
</main>

<nav class="bar"><div><button id="prev" type="button">← Vorige</button><button id="next" type="button">Volgende →</button></div><div class="apptabs">${TABS}</div></nav>`);
const S=D.stops, N=S.length;
const svg=$('map'), NS='http://www.w3.org/2000/svg';
let cur=0, whole=false, speaking=false;
try{const v=parseInt(localStorage.getItem(G.sleutel+'-stop'));if(v>=0&&v<N)cur=v}catch(e){}
const label=i=>i===0||i===N-1?'S':String(i);
const pts=a=>a.map(p=>p[0]+','+p[1]).join(' ');
const el=(t,at,par)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);(par||svg).appendChild(e);return e};
// base map, drawn once
const g0=el('g',{});
D.green.forEach(a=>el('polygon',{points:pts(a),fill:'var(--m-g)'},g0));
D.water.forEach(a=>el('polygon',{points:pts(a),fill:'var(--m-w)'},g0));
D.foot.forEach(a=>el('polyline',{points:pts(a),fill:'none',stroke:'var(--m-ft)','stroke-width':1.2,'stroke-dasharray':'3 2'},g0));
D.streets.forEach(([a,big])=>el('polyline',{points:pts(a),fill:'none',stroke:'var(--m-cas)','stroke-width':big?9:7,'stroke-linecap':'round','stroke-linejoin':'round'},g0));
D.streets.forEach(([a,big])=>el('polyline',{points:pts(a),fill:'none',stroke:'var(--m-st)','stroke-width':big?7:5,'stroke-linecap':'round','stroke-linejoin':'round'},g0));
D.wall.forEach(a=>el('polyline',{points:pts(a),fill:'none',stroke:'var(--m-wall)','stroke-width':4},g0));
D.labels.forEach(([t,[x,y],r])=>{const e=el('text',{x,y,transform:`rotate(${r} ${x} ${y})`,'text-anchor':'middle','font-size':t==='Maas'?34:20,'font-style':t==='Maas'?'italic':'normal','font-weight':600,fill:t==='Maas'?'#5f8796':'#8a7b66','font-family':'Fira Sans'},g0);e.textContent=t});
const gR=el('g',{}), gM=el('g',{});
const legEls=D.legs.map(a=>{el('polyline',{points:pts(a),fill:'none',stroke:'#fff','stroke-width':11,'stroke-linecap':'round','stroke-linejoin':'round'},gR);return el('polyline',{points:pts(a),fill:'none','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'},gR)});
let arrow=el('g',{},gR);
const mk=S.map((s,i)=>{if(i===N-1)return null;const g=el('g',{style:'cursor:pointer'},gM);el('circle',{cx:s.xy[0],cy:s.xy[1],r:15,stroke:'#fff','stroke-width':3},g);const t=el('text',{x:s.xy[0],y:s.xy[1]+6,'text-anchor':'middle','font-size':17,'font-weight':700,fill:'#fff','font-family':'Fira Sans'},g);t.textContent=label(i);g.addEventListener('click',()=>go(i));return g});
function arrows(a){arrow.replaceChildren();let acc=0,nx=60;for(let i=1;i<a.length;i++){const[x0,y0]=a[i-1],[x1,y1]=a[i],d=Math.hypot(x1-x0,y1-y0);while(d>0&&acc+d>=nx){const f=(nx-acc)/d,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;el('path',{d:'M-9,-8 L9,0 L-9,8 Z',transform:`translate(${x},${y}) rotate(${ang})`,fill:'#111',stroke:'#fff','stroke-width':2},arrow);nx+=110}acc+=d}}
function view(){let xs=[],ys=[];
 if(whole||cur===N-1){D.legs.flat().forEach(p=>{xs.push(p[0]);ys.push(p[1])})}
 else{D.legs[cur].forEach(p=>{xs.push(p[0]);ys.push(p[1])})}
 if(typeof me!=='undefined'&&me&&!whole&&cur<N-1&&lineDist(me,D.legs[cur])<500){xs.push(me[0]);ys.push(me[1])}
 let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const r=svg.clientWidth/Math.max(svg.clientHeight,1)||1.5, min=whole?0:260;
 let w=Math.max(x1-x0,min),h=Math.max(y1-y0,min*0.6);const cx=(x0+x1)/2,cy=(y0+y1)/2;
 if(w/h<r)w=h*r;else h=w/r; w*=1.25;h*=1.25;
 svg.setAttribute('viewBox',`${cx-w/2} ${cy-h/2} ${w} ${h}`);}
function render(){
 const s=S[cur];
 legEls.forEach((e,i)=>{e.setAttribute('stroke',i<cur?'var(--m-done)':i===cur?'var(--acc)':'#c98d7f');e.setAttribute('stroke-width',i===cur?7:4.5);e.setAttribute('opacity',i>cur?0.55:1)});
 gR.appendChild(legEls[cur]||legEls[0]); if(cur<N-1)arrows(D.legs[cur]);else arrow.replaceChildren(); gR.appendChild(arrow);
 mk.forEach((g,i)=>{if(!g)return;g.querySelector('circle').setAttribute('fill',i===cur?'var(--acc)':i===0?'var(--slate)':'#1e1b18');g.setAttribute('transform',i===cur?`translate(${S[i].xy[0]} ${S[i].xy[1]}) scale(1.25) translate(${-S[i].xy[0]} ${-S[i].xy[1]})`:'')});
 const c=mk[cur]||mk[0]; gM.appendChild(c);
 $('num').textContent=label(cur); $('num').className='num'+(cur===0||cur===N-1?' s':'');
 $('name').textContent=s.name; $('story').textContent=s.story;
 if(cur<N-1){$('go').hidden=false;$('goHead').textContent=`Loop zo naar ${cur+1===N-1?'het station':(cur+1)+' · '+S[cur+1].name} · ± ${D.legd[cur]} m`;$('goText').textContent=s.go;$('legInfo').textContent=`Op de kaart: de weg naar ${cur+1===N-1?'het station':'stop '+(cur+1)}`}
 else{$('go').hidden=true;$('legInfo').textContent='De hele route'}
 if(typeof showFinish==='function')showFinish(cur===N-1);
 $('prev').disabled=cur===0; $('next').disabled=cur===N-1; $('next').textContent=cur===N-2?'Aankomst →':'Volgende →';
 $('dots').querySelectorAll('button').forEach((b,i)=>b.className=i===cur?'cur':i<cur?'done':'');
 view(); stopSpeak(); if(typeof me!=='undefined'&&me)onPos(null);
 try{localStorage.setItem(G.sleutel+'-stop',cur)}catch(e){}
}
function go(i,auto){cur=Math.max(0,Math.min(N-1,i));whole=false;$('zoomBtn').textContent='Hele route';if(auto&&cur===N-1)arrived();render();window.scrollTo({top:0,behavior:'smooth'});if(auto){try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}speak()}}
$('dots').innerHTML=S.slice(0,N-1).map((s,i)=>`<button type="button" aria-label="${i?('Stop '+i):'Start'}">${label(i)}</button>`).join('')+`<button type="button" aria-label="Aankomst">✓</button>`;
$('dots').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>go(i)));
$('prev').addEventListener('click',()=>go(cur-1));
$('next').addEventListener('click',()=>go(cur+1));
$('zoomBtn').addEventListener('click',()=>{whole=!whole;$('zoomBtn').textContent=whole?'Dit traject':'Hele route';view()});
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});
new ResizeObserver(view).observe(svg);
// ---- stem: de mooiste Nederlandse stem van het toestel, met uitspraakhulp
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const NOVELTY=/^(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|good news|jester|organ|superstar|trinoids|whisper|zarvox|fred|junior|kathy|ralph)\b/i;
function vScore(v){const n=v.name+' '+(v.voiceURI||'');let s=/^nl[-_]nl/i.test(v.lang)?10:6;
 if(/premium/i.test(n))s+=60;if(/enhanced|verbeterd|neural|natural|online/i.test(n))s+=45;if(/siri/i.test(n))s+=40;if(/google/i.test(n))s+=30;if(/microsoft/i.test(n))s+=20;
 if(NOVELTY.test(v.name))s-=100;return s}
// Leons eigen stem: vooraf ingesproken mp3 per stop (audio/stop-NN.mp3); anders de toestelstem
const aud=new Audio();aud.preload='none';let audT=0;
function useLeon(){return (LS.get('gids-stem')||'__leon')==='__leon'}
async function playLeon(i,secs){try{clearTimeout(audT);aud.pause();aud.src='audio/stop-'+String(i).padStart(2,'0')+'.mp3';aud.playbackRate=Math.max(0.7,Math.min(1.3,rate/0.95));aud.onended=()=>setBtn(false);await aud.play();if(secs)audT=setTimeout(()=>aud.pause(),secs*1000);return true}catch(e){return !!e&&e.name==='AbortError'}} /* AbortError: ingehaald door een volgende stop of Stoppen, dus geen toestelstem */
// iPhone: geluid mag pas vanzelf spelen nadat dezelfde speler eenmaal na een tik heeft gespeeld
const STIL='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
function unlockAudio(){
 try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){} /* toestelstem als reserve */
 if(speaking)return;if(cur===0){speak();return}
 try{aud.onended=null;aud.src=STIL;aud.play().catch(()=>{})}catch(e){}
}
let voices=[],voice=null,rate=+(LS.get('gids-tempo')||0.95);
function loadVoices(){let all=[];try{all=speechSynthesis.getVoices()}catch(e){}
 voices=all.filter(v=>/^nl/i.test(v.lang)).sort((a,b)=>vScore(b)-vScore(a));
 const saved=LS.get('gids-stem');voice=voices.find(v=>v.voiceURI===saved)||voices[0]||null;
 const sel=$('vSel');sel.textContent='';
 {const o=document.createElement('option');o.value='__leon';o.textContent='Leon (eigen stem)';o.selected=useLeon();sel.appendChild(o)}
 if(!voices.length){const o=document.createElement('option');o.value='';o.textContent='Standaardstem';sel.appendChild(o);return}
 voices.forEach(v=>{const o=document.createElement('option');o.value=v.voiceURI;o.textContent=v.name.replace(/\s*\((?:Nederlands|Dutch).*$/i,'')+(/be/i.test(v.lang)?' · Vlaams':'')+(NOVELTY.test(v.name)?' · grappig':'');if(v===voice&&!useLeon())o.selected=true;sel.appendChild(o)})}
try{loadVoices();speechSynthesis.addEventListener('voiceschanged',loadVoices)}catch(e){}
$('vRate').value=String(rate);
$('vSel').addEventListener('change',e=>{if(e.target.value==='__leon'){LS.set('gids-stem','__leon');return}voice=voices.find(v=>v.voiceURI===e.target.value)||voice;LS.set('gids-stem',voice?voice.voiceURI:'')});
$('vRate').addEventListener('change',e=>{rate=+e.target.value;LS.set('gids-tempo',rate)});
$('vTry').addEventListener('click',()=>useLeon()?playLeon(0,6):sayAll(['Welkom in Maastricht. Over ongeveer driehonderd meter sla je linksaf, naar de Sint-Servaasbasiliek.'],()=>{}));
const ORD=['','eerste','tweede','derde','vierde','vijfde','zesde','zevende','achtste','negende','tiende','elfde','twaalfde','dertiende','veertiende','vijftiende','zestiende','zeventiende','achttiende','negentiende','twintigste','eenentwintigste'];
function forSpeech(t){return t
 .replace(/\s*\((?:\d+|stop \d+)\)/g,'')
 .replace(/±\s*/g,'ongeveer ').replace(/†\s*/g,'gestorven ')
 .replace(/\b(\d{1,2})e(?=\s+(?:eeuw|keer|plek|kerk|stadsmuur|muur))/g,(m,n)=>ORD[+n]||m)
 .replace(/(\d)\s*[–-]\s*(\d)/g,'$1 tot $2')
 .replace(/(\d+(?:,\d+)?)\s*km\b/g,'$1 kilometer').replace(/(\d+)\s*m\b/g,'$1 meter')
 .replace(/\bca\.\s*/g,'ongeveer ').replace(/\bv\.\s?Chr\./g,'voor Christus').replace(/\bn\.\s?Chr\./g,'na Christus').replace(/\bSt\.\s/g,'Sint ')
 .replace(/\s*[·•]\s*/g,', ').replace(/\s*—\s*/g,', ').replace(/[“”„"]/g,'')}
function chunks(t){return (forSpeech(t).match(/[^.!?;:]+[.!?;:]*["')]*\s*/g)||[t]).map(s=>s.trim()).filter(Boolean)}
function sayAll(parts,done){try{speechSynthesis.cancel()}catch(e){}
 const list=parts.flatMap(chunks);if(!list.length){done();return}
 list.forEach((s,i)=>{const u=new SpeechSynthesisUtterance(s);u.lang=voice?voice.lang:'nl-NL';if(voice)u.voice=voice;u.rate=rate;u.pitch=1;
  if(i===list.length-1)u.onend=u.onerror=done;speechSynthesis.speak(u)})}
// voorlezen: Leons opname, anders de stem van het toestel
function setBtn(on){speaking=on;$('listen').classList.toggle('on',on);$('lIcon').textContent=on?'■':'▶';$('lText').textContent=on?'Stoppen':'Voorlezen'}
function stopSpeak(){try{aud.pause();clearTimeout(audT)}catch(e){}try{speechSynthesis.cancel()}catch(e){}setBtn(false)}
async function speak(){
 if(speaking){stopSpeak();return}
 setBtn(true);
 if(useLeon()&&await playLeon(cur))return;
 try{const s=S[cur];sayAll([s.story,...(cur<N-1?['Daarna.',s.go]:[])],()=>setBtn(false))}catch(e){setBtn(false);$('lText').textContent='Voorlezen lukt hier niet'}
}
$('listen').addEventListener('click',speak);

// ---- locatie (werkt op een gewone https-website, niet binnen Claude)
const P=D.proj; const toXY=(la,lo)=>[(lo-P[0])*P[2],(P[1]-la)*P[3]];
let me=null, acc=0, started=false, watch=null, lock=null, lastSpoken=-1;
const gMe=el('g',{style:'pointer-events:none'});
const accC=el('circle',{r:0,fill:'#2b7bd6','fill-opacity':0.15},gMe), dot=el('circle',{r:9,fill:'#2b7bd6',stroke:'#fff','stroke-width':3},gMe);
gMe.style.display='none';
function segDist(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let t=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function lineDist(p,a){let m=1e9;for(let i=1;i<a.length;i++)m=Math.min(m,segDist(p,a[i-1],a[i]));return m}
function status(txt,warn){const s=$('status');s.hidden=!txt;s.textContent=txt||'';s.className='status'+(warn?' warn':'')}
function onPos(pos){
 if(pos){const nm=toXY(pos.coords.latitude,pos.coords.longitude); acc=pos.coords.accuracy||0; if(acc<35&&cur<N-1){if(me){const st=Math.hypot(nm[0]-me[0],nm[1]-me[1]);if(st>8&&st<300){LS.set(K+'dist',String((+(LS.get(K+'dist')||0))+st));me=nm}}else me=nm} else if(!me)me=nm; if(acc>=35)me=nm}
 if(!me)return;
 gMe.style.display=''; dot.setAttribute('cx',me[0]);dot.setAttribute('cy',me[1]);accC.setAttribute('cx',me[0]);accC.setAttribute('cy',me[1]);accC.setAttribute('r',Math.min(acc,80));
 svg.appendChild(gMe);
 if(cur>=N-1){status('Je bent er. Fijne dag nog!');return}
 const nxt=S[cur+1], d=Math.hypot(me[0]-nxt.xy[0],me[1]-nxt.xy[1]);
 if(pos&&d<Math.max(25,Math.min(acc,40))){go(cur+1,true);return}
 const off=lineDist(me,D.legs[cur]);
 if(off>Math.max(60,acc*1.5)){status(`Je lijkt van de route af (± ${Math.round(off/10)*10} m). Loop terug naar de rode lijn op de kaart.`,true)}
 else status(`Nog ± ${Math.round(d/10)*10} m naar ${cur+1===N-1?'het station':'stop '+(cur+1)+' · '+nxt.name}`);
 view();
}
function onErr(e){if(e.code!==1&&me)return;status(e.code===1?'Locatie niet toegestaan. Zet locatie aan voor deze site in je instellingen, of tik zelf op Volgende.':'Locatie nog niet gevonden… even geduld.',e.code===1)}
async function startGPS(){
 if(started)return; started=true; markStart(); $('startgps').textContent='📍 Locatie staat aan'; $('startgps').disabled=true;
 if(useLeon())unlockAudio();else if(!speaking)try{sayAll(['De wandeling begint.'],()=>{})}catch(e){}
 try{lock=await navigator.wakeLock.request('screen');document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&started){try{lock=await navigator.wakeLock.request('screen')}catch(e){}}})}catch(e){}
 if(!('geolocation' in navigator)){status('Deze browser kan je locatie niet volgen. Tik zelf op Volgende.',true);return}
 status('Locatie zoeken…');
 watch=navigator.geolocation.watchPosition(onPos,onErr,{enableHighAccuracy:true,maximumAge:3000,timeout:20000});
}
$('startgps').addEventListener('click',startGPS);

// ---- einde van de wandeling: samenvatting, aantekening, delen
const CH=G.hoofdstuk, TITLE=G.kort, K=G.sleutel+'-', WID=G.id;
const kmPlan=(D.legd.reduce((a,b)=>a+b,0)/1000);
function nowT(){return Date.now()}
const dayOf=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* begin van de wandeling: alleen via de knop Start. Later op dezelfde dag verdergaan houdt de begintijd. */
function markStart(){const t0=+LS.get(K+'t0')||0;if(t0&&cur>0&&dayOf(t0)===dayOf(nowT()))return;
 ['t1','dist'].forEach(k=>{try{localStorage.removeItem(K+k)}catch(e){}});LS.set(K+'t0',String(nowT()))}
/* gelopen: bladeren telt niet, alleen aankomen met de locatie aan of zelf op de knop tikken */
const readJ=k=>{try{return JSON.parse(LS.get(k)||'{}')||{}}catch(e){return {}}};
function walkedOn(){const g=readJ('wm-gelopen');return g[WID]||(WID.endsWith('.1')&&g[CH])||null}
function markWalked(){if(walkedOn())return;const g=readJ('wm-gelopen'),p=readJ('wm-gepland');g[WID]=dayOf(+LS.get(K+'t1')||nowT());delete p[WID];LS.set('wm-gelopen',JSON.stringify(g));LS.set('wm-gepland',JSON.stringify(p))}
function arrived(){LS.set(K+'t1',String(nowT()));if(+(LS.get(K+'dist')||0)>1000)markWalked()}
function fmtDur(ms){const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+' u '+String(m%60).padStart(2,'0')}
function summary(){
 const t0=+LS.get(K+'t0')||0,t1=+LS.get(K+'t1')||0,gk=+(LS.get(K+'dist')||0)/1000;
 const km=gk>0.5?gk:kmPlan;
 return {km:km.toFixed(1).replace('.',','),dur:t0&&t1>t0?fmtDur(t1-t0):null,stops:N-2,date:new Date(t1||nowT()).toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'})}}
function shareText(){const m=summary(),note=($('fNote').value||'').trim();
 return `Op ${m.date} liep ik hoofdstuk ${CH} van de Biografie van Maastricht: ${TITLE}. ${m.km} km${m.dur?', '+m.dur+' onderweg':''}, langs ${m.stops} hoogtepunten.`+(note?`\n\n${note}`:'')+`\n\nLoop hem zelf, met luistergids: ${location.origin+location.pathname}`}
function showFinish(on){
 $('finish').hidden=!on; $('startgps').hidden=on&&!started; if(!on)return;
 if(started&&!LS.get(K+'t1'))LS.set(K+'t1',String(nowT()));
 const wd=walkedOn();$('fWalked').hidden=!!wd;$('fWalkedOn').hidden=!wd;if(wd)$('fWalkedOn').textContent='✓ Gelopen op '+new Date(wd+'T12:00').toLocaleDateString('nl-NL',{day:'numeric',month:'long'})+'. Klopt dat niet? Vink hem uit bij Wandelingen.';
 const m=summary();$('fKm').textContent=m.km;$('fTime').textContent=m.dur||'–';$('fStops').textContent=m.stops;
 fillNote();
 $('fMail').href='mailto:?subject='+encodeURIComponent('Wandeling: '+TITLE)+'&body='+encodeURIComponent(shareText());
}
$('fWalked').addEventListener('click',()=>{markWalked();showFinish(true)});
/* je tekst: komt in de wachtrij wm-album-tekst; de app zet hem in album.json zodra hij opent.
   basis = de albumtekst waar je op verder schreef, zodat een andere tekst nooit verloren gaat. */
const TQ='wm-album-tekst';let albT=null;
async function fillNote(){
 const q=readJ(TQ)[WID];
 if(q){albT=q.basis;$('fNote').value=q.tekst}
 else if(albT===null){const loc=readJ('wm-album');let a=loc;
  try{const r=await fetch(BASE+'album.json?n='+Date.now(),{cache:'no-store'});if(r.ok){const j=await r.json();if(!((+loc.versie||0)>(+j.versie||0)))a=j}}catch(e){}
  if(!readJ(TQ)[WID]&&a.wandelingen){albT=(a.wandelingen[WID]||{}).tekst||'';$('fNote').value=albT}}
 const oud=(LS.get(K+'note')||'').trim(),o=$('fOud');o.hidden=!oud||$('fNote').value.includes(oud);o.textContent=o.hidden?'':'Eerdere aantekening, alleen op deze telefoon: '+oud;
}
$('fNote').addEventListener('input',e=>{const q=readJ(TQ);q[WID]={tekst:e.target.value,basis:albT};LS.set(TQ,JSON.stringify(q));$('fMail').href='mailto:?subject='+encodeURIComponent('Wandeling: '+TITLE)+'&body='+encodeURIComponent(shareText())});
$('fShare').addEventListener('click',async()=>{const text=shareText();
 if(navigator.share){try{await navigator.share({title:'Wandeling: '+TITLE,text});return}catch(e){if(e&&e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(text);$('fMsg').textContent='Tekst gekopieerd. Plak hem in een bericht of mail.'}catch(e){location.href=$('fMail').href}});
$('fCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(shareText());$('fMsg').textContent='Tekst gekopieerd.'}catch(e){$('fMsg').textContent='Kopiëren lukt hier niet; gebruik Delen of Mail.'}});
$('fReset').addEventListener('click',()=>{['t0','t1','dist'].forEach(k=>{try{localStorage.removeItem(K+k)}catch(e){}});if(started)LS.set(K+'t0',String(nowT()));go(0)});

render();

// ---- offline: deze gids met alle audio bewaren
(function(){
  if(!('serviceWorker' in navigator))return;
  navigator.serviceWorker.register(BASE+'sw.js',{scope:BASE}).catch(function(){});
  var n=N;
  var here=location.href.split(/[?#]/)[0],urls=[here,location.origin+BASE+'app/gids-programma.js',location.origin+BASE+'app/gids.css'];
  for(var i=0;i<n;i++)urls.push(new URL('audio/stop-'+(i<10?'0':'')+i+'.mp3',here).href);
  var eye=document.querySelector('.eyebrow'),lab=null;
  if(eye){lab=document.createElement('span');lab.className='offl';eye.appendChild(lab)}
  navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.type==='bewaard'&&lab)lab.textContent=e.data.ok===e.data.totaal?' · ✓ ook zonder bereik':''});
  navigator.serviceWorker.ready.then(function(r){if(lab)lab.textContent=' · offline bewaren…';(r.active||navigator.serviceWorker.controller).postMessage({type:'bewaar',urls:urls})});
})();
})();
