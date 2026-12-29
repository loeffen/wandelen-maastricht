/* Het programma van alle wandelgidsen: kaart, stops, voorlezen, locatie, eindscherm, offline.
   Een gids zelf (hoofdstuk-N/index.html) bevat alleen twee lijstjes:
   #gids = titel, nummer en bestanden; #data = kaart, route en verhalen. */
(()=>{
const BASE='/wandelen-maastricht/';
const $=id=>document.getElementById(id);
const G=JSON.parse($('gids').textContent), D=JSON.parse($('data').textContent);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic=(p,w)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:${w||2.2}">${p}</svg>`;
const SPEEL='<svg class="ic vol" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>',PAUZE='<svg class="ic vol" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
/* iPhone: ook achter de statusbalk en tot onderaan tekenen */
{const m=document.querySelector('meta[name=viewport]');if(m)m.content='width=device-width, initial-scale=1, viewport-fit=cover'}
/* Het scherm voor onderweg: de kaart vult alles, bovenaan hoe ver nog, onderaan een blok dat je omhoog veegt. */
document.body.insertAdjacentHTML('afterbegin',`<svg id="map" role="img" aria-label="Kaart van de route met het huidige traject"></svg>
<div class="schaduw"></div>
<header class="boven" id="boven">
  <div class="rij"><a class="terug" href="${BASE}#vandaag" aria-label="Terug naar de app">${ic('<path d="M15 5l-7 7 7 7"/>')}</a>
  <button class="waarheen" id="waarheen" type="button"><b id="dist"></b><span id="naar"></span></button>
  <button class="heel" id="zoomBtn" type="button" aria-pressed="false" aria-label="Hele route">${ic('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>')}</button></div>
  <div class="status" id="status" role="status" hidden></div>
</header>
<button class="centreer" id="centreer" type="button" hidden>${ic('<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',2)} Terug naar de route</button>
<main class="blok" id="blok">
  <div class="peek" id="peek">
    <div class="greep"></div>
    <button class="stophead" id="kop" type="button" aria-expanded="false" aria-controls="meer"><span class="num" id="num">S</span><span class="tt"><small id="nrvan"></small><strong id="name"></strong></span><span class="pijl">${ic('<path d="M6 15l6-6 6 6"/>')}</span></button>
    <button class="startgps" id="startgps" type="button">Start de wandeling</button>
    <div class="speler"><button class="stap" id="prev" type="button" aria-label="Vorige stop">${ic('<path d="M15 5l-7 7 7 7"/>')}</button>
      <button class="listen" id="listen" type="button"><i id="pbar"></i><span id="lIcon">${SPEEL}</span><span id="lText">Luister</span><span id="lTijd"></span></button>
      <button class="stap" id="next" type="button" aria-label="Volgende stop">${ic('<path d="M9 5l7 7-7 7"/>')}</button></div>
  </div>
  <div class="meer" id="meer" tabindex="-1">
    <article aria-live="polite"><p class="story" id="story"></p>
    <div class="go" id="go"><b id="goHead">Loop zo</b><span id="goText"></span></div></article>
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
    <h3 class="kopje">Alle stops</h3>
    <div class="dots" id="dots"></div>
    <details class="voice" id="voiceBox"><summary>Stem en tempo</summary>
      <div class="row"><select id="vSel" aria-label="Stem"></select><select id="vRate" aria-label="Tempo"><option value="0.85">Rustig</option><option value="0.95">Normaal</option><option value="1.05">Vlot</option></select><button id="vTry" type="button">Probeer</button></div>
      <p>Computerstem: <a href="https://github.com/kyutai-labs/pocket-tts">Pocket TTS van Kyutai</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.nl">CC BY 4.0</a>).</p>
      <p>Lukt dat geluid niet, dan leest je telefoon zelf voor met zijn mooiste Nederlandse stem. Klinkt die robotachtig, download dan een betere stem. <b>iPhone:</b> Instellingen › Toegankelijkheid › Gesproken materiaal › Stemmen › Nederlands, en kies een stem met <i>(Verbeterd)</i> of <i>(Premium)</i>. <b>Android:</b> Instellingen › Tekst-naar-spraak › Google › Nederlands downloaden. Laad daarna deze pagina opnieuw.</p>
    </details>
    <p class="note eyebrow">${esc(G.regel)}</p>
  <p class="note">Tik op <i>Start de wandeling</i> en sta je locatie toe. De gids volgt dan waar je bent, laat je blauwe stip zien en leest het verhaal vanzelf voor zodra je bij een hoogtepunt komt. Houd je scherm aan. Zonder locatie werkt hij ook: tik dan zelf op het pijltje naar rechts. Kaartgegevens © OpenStreetMap-bijdragers.</p>
  <p class="note"><a href="${esc(G.pdf)}">A4 om te printen (PDF)</a> · <a href="${esc(G.gpx)}">Route voor Komoot (GPX)</a> · <a href="${BASE}#wandelingen">Alle hoofdstukken</a></p>
  </div>
</main>`);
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
const legEls=D.legs.map(a=>{el('polyline',{points:pts(a),fill:'none',stroke:'var(--m-rand)','stroke-width':9,'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round'},gR);return el('polyline',{points:pts(a),fill:'none','stroke-width':6,'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round'},gR)});
let arrow=el('g',{},gR);
/* de stops houden op elke zoomstand dezelfde grootte */
const mk=S.map((s,i)=>{if(i===N-1)return null;const g=el('g',{style:'cursor:pointer'},gM);el('circle',{r:14,stroke:'#fff','stroke-width':3},g);const t=el('text',{y:5,'text-anchor':'middle','font-size':14,'font-weight':700,fill:'#fff','font-family':'Fira Sans'},g);t.textContent=label(i);g.addEventListener('click',()=>{if(!sleepte)go(i)});return g});
function arrows(a,s){arrow.replaceChildren();let acc=0,nx=45*s;for(let i=1;i<a.length;i++){const[x0,y0]=a[i-1],[x1,y1]=a[i],d=Math.hypot(x1-x0,y1-y0);while(d>0&&acc+d>=nx){const f=(nx-acc)/d,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;el('path',{d:'M-4,-5 L5,0 L-4,5 Z',transform:`translate(${x},${y}) rotate(${ang}) scale(${s})`,fill:'#fff'},arrow);nx+=70*s}acc+=d}}
/* V = linkerbovenhoek in meters en s = meters per beeldpunt. vrij = zelf verschoven, dan volgt de kaart even niet. */
const V={x:0,y:0,s:1};let vrij=false,sleepte=false;
function zet(){const w=svg.clientWidth,h=svg.clientHeight;svg.setAttribute('viewBox',`${V.x} ${V.y} ${w*V.s} ${h*V.s}`);
 mk.forEach((g,i)=>{if(g)g.setAttribute('transform',`translate(${S[i].xy[0]} ${S[i].xy[1]}) scale(${V.s*(i===cur||i===cur+1?1.15:whole||cur===N-1?.8:.7)})`)});
 dot.setAttribute('transform',me?`translate(${me[0]} ${me[1]}) scale(${V.s})`:'');
 if(cur<N-1)arrows(D.legs[cur],V.s);else arrow.replaceChildren()}
function view(){
 $('centreer').hidden=!vrij;if(vrij){zet();return}
 let p;const heel=whole||cur===N-1;
 if(heel)p=D.legs.flat();
 else{const l=D.legs[cur],o=me&&opLijn(me,l);
  if(started&&o&&o.d<=60)p=[me,...vooruit(l,o,300)]; /* onderweg: jij en het stuk dat nu komt */
  else p=me&&o.d<500?[...l,me]:l}
 const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const w=svg.clientWidth,h=svg.clientHeight,T=$('boven').offsetTop+$('boven').offsetHeight,B=$('peek').offsetHeight,m=34;if(!w||!h)return;
 const vh=Math.max(120,h-T-B-2*m);
 V.s=Math.max((x1-x0)/(w-2*m),(y1-y0)/vh,heel?0:170/w);
 V.x=(x0+x1)/2-w/2*V.s;V.y=(y0+y1)/2-(T+(h-B-T)/2)*V.s;zet()}
/* waar op de lijn ben je, en hoeveel meter is het nog langs de route */
function opLijn(p,a){let b={d:1e9};for(let i=1;i<a.length;i++){const[x0,y0]=a[i-1],dx=a[i][0]-x0,dy=a[i][1]-y0,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((p[0]-x0)*dx+(p[1]-y0)*dy)/L)):0,q=[x0+t*dx,y0+t*dy],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<b.d)b={d,i,q}}
 b.rest=0;let v=b.q;for(let i=b.i;i<a.length;i++){b.rest+=Math.hypot(a[i][0]-v[0],a[i][1]-v[1]);v=a[i]}return b}
function vooruit(a,o,max){const uit=[o.q];let v=o.q,n=0;for(let i=o.i;i<a.length;i++){const d=Math.hypot(a[i][0]-v[0],a[i][1]-v[1]);if(n+d>max){const f=(max-n)/d;uit.push([v[0]+(a[i][0]-v[0])*f,v[1]+(a[i][1]-v[1])*f]);break}n+=d;v=a[i];uit.push(v)}return uit}
/* schuiven met een vinger, zoomen met twee vingers of het muiswiel */
{const P2=new Map();let oud=null;
 const stand=()=>{const q=[...P2.values()];return q.length>1?{x:(q[0].x+q[1].x)/2,y:(q[0].y+q[1].y)/2,d:Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y)}:{x:q[0].x,y:q[0].y,d:0}};
 const zoom=(k,x,y)=>{const s=Math.max(.12,Math.min(12,V.s*k));V.x+=x*(V.s-s);V.y+=y*(V.s-s);V.s=s};
 svg.addEventListener('pointerdown',e=>{P2.set(e.pointerId,{x:e.clientX,y:e.clientY});oud=stand();if(P2.size===1)sleepte=false});
 addEventListener('pointermove',e=>{if(!P2.has(e.pointerId))return;const b=P2.get(e.pointerId);if(!sleepte&&P2.size<2&&Math.hypot(e.clientX-b.x,e.clientY-b.y)<7)return;
  P2.set(e.pointerId,{x:e.clientX,y:e.clientY});const n=stand();sleepte=true;vrij=true;V.x-=(n.x-oud.x)*V.s;V.y-=(n.y-oud.y)*V.s;if(oud.d&&n.d)zoom(oud.d/n.d,n.x,n.y);oud=n;view()});
 const los=e=>{P2.delete(e.pointerId);if(P2.size)oud=stand()};addEventListener('pointerup',los);addEventListener('pointercancel',los);
 svg.addEventListener('wheel',e=>{e.preventDefault();vrij=true;zoom(e.deltaY>0?1.15:1/1.15,e.clientX,e.clientY);view()},{passive:false})}
$('centreer').addEventListener('click',()=>{vrij=false;view()});
/* het blok onderaan: tik of veeg omhoog voor het verhaal */
let open=false;
function blok(aan){open=aan;$('blok').classList.toggle('open',aan);$('meer').inert=!aan;$('kop').setAttribute('aria-expanded',aan)}
{let y0=null,x0=0,dy=0,trek=false,t0=0,klaar=0;const B=$('blok'),M=$('meer');
 const begin=e=>{if(e.pointerType==='mouse'&&e.button)return;y0=e.clientY;x0=e.clientX;dy=0;trek=false;t0=Date.now()};
 $('peek').addEventListener('pointerdown',begin);
 addEventListener('pointermove',e=>{if(y0==null)return;dy=e.clientY-y0;if(!trek){if(Math.abs(dy)<8||Math.abs(dy)<Math.abs(e.clientX-x0))return;trek=true;B.classList.add('trek')}
  B.style.setProperty('--dy',(open?Math.max(0,dy):Math.min(0,dy))+'px')});
 const eind=()=>{if(y0==null)return;y0=null;if(!trek)return;B.classList.remove('trek');B.style.removeProperty('--dy');klaar=Date.now();const snel=Date.now()-t0<300;if(dy<(snel?-25:-90))blok(true);else if(dy>(snel?25:90))blok(false)};
 addEventListener('pointerup',eind);addEventListener('pointercancel',eind);
 $('peek').addEventListener('click',e=>{if(Date.now()-klaar<250){e.stopPropagation();e.preventDefault()}},true);
 $('kop').addEventListener('click',()=>{M.scrollTop=0;blok(!open)});
 /* bovenaan de tekst verder omlaag vegen sluit het blok */
 let ty=null;M.addEventListener('touchstart',e=>{ty=M.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
 M.addEventListener('touchend',e=>{if(ty!=null&&M.scrollTop<=0&&e.changedTouches[0].clientY-ty>70)blok(false);ty=null},{passive:true})}
$('waarheen').addEventListener('click',()=>{blok(true);$('meer').scrollTop=0;if(cur>0||started)$('go').scrollIntoView({block:'start'})});
const naarTxt=i=>i===N-1?'het station':i+' · '+S[i].name;
/* bovenaan: hoe ver nog. Met locatie langs de route gemeten, anders de lengte van dit stuk. */
function afstand(){const b=$('dist'),n=$('naar');
 if(cur===N-1){b.textContent='Je bent er';n.textContent=G.titel;return}
 if(cur===0&&!started){b.textContent=G.titel;b.className='naam';n.textContent=(G.naam?G.naam+' · ':'')+G.regel.split(' · ').pop();return}
 b.className='';n.textContent='naar '+naarTxt(cur+1);
 const o=me&&opLijn(me,D.legs[cur]);
 if(started&&o){const nx=S[cur+1].xy,d=o.d<=60?o.rest:Math.hypot(me[0]-nx[0],me[1]-nx[1]);b.textContent=d<1000?`Nog ${Math.max(10,Math.round(d/10)*10)} m`:`Nog ${(d/1000).toFixed(1).replace('.',',')} km`}
 else b.textContent=`± ${D.legd[cur]} m`}
function render(){
 const s=S[cur];
 legEls.forEach((e,i)=>{e.setAttribute('stroke',i<cur?'var(--m-done)':i===cur?'var(--acc)':'#c98d7f');e.setAttribute('stroke-width',i===cur?7:3.5);e.setAttribute('opacity',i>cur?0.55:1)});
 gR.appendChild(legEls[cur]||legEls[0]); gR.appendChild(arrow);
 mk.forEach((g,i)=>{if(g)g.querySelector('circle').setAttribute('fill',i===cur+1?'var(--acc)':i===0?'var(--slate)':i<cur?'#8a7b6c':'#1e1b18')});
 [mk[cur],mk[cur+1]].forEach(c=>c&&gM.appendChild(c));
 $('num').textContent=label(cur); $('num').className='num'+(cur===0||cur===N-1?' s':'');
 $('name').textContent=s.name; $('nrvan').textContent=cur===0?'Begin van de wandeling':cur===N-1?'Einde van de wandeling':`Stop ${cur} van ${N-2}`; $('story').textContent=s.story;
 if(cur<N-1){$('go').hidden=false;$('goHead').textContent=`Loop zo naar ${cur+1===N-1?'het station':(cur+1)+' · '+S[cur+1].name} · ± ${D.legd[cur]} m`;$('goText').textContent=s.go;}
 else{$('go').hidden=true}
 if(typeof showFinish==='function')showFinish(cur===N-1);
 $('prev').disabled=cur===0; $('next').disabled=cur===N-1;
 $('dots').querySelectorAll('button').forEach((b,i)=>b.className=i===cur?'cur':i<cur?'done':'');
 vrij=false; afstand(); stopSpeak(); view(); if(typeof me!=='undefined'&&me)onPos(null);
 try{localStorage.setItem(G.sleutel+'-stop',cur)}catch(e){}
}
function go(i,auto){cur=Math.max(0,Math.min(N-1,i));whole=false;$('zoomBtn').setAttribute('aria-pressed',false);if(auto&&cur===N-1)arrived();render();$('meer').scrollTop=0;if(cur===N-1)blok(true);else if(!auto&&i===0)blok(false);if(auto){try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}speak()}}
$('dots').innerHTML=S.map((s,i)=>`<button type="button"><i>${i===N-1?'✓':label(i)}</i><span>${i===N-1?'Aankomst':i?esc(s.name):'Start: '+esc(s.name)}</span></button>`).join('');
$('dots').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{go(i);if(i<N-1)blok(false)}));
$('prev').addEventListener('click',()=>go(cur-1));
$('next').addEventListener('click',()=>go(cur+1));
$('zoomBtn').addEventListener('click',()=>{whole=!whole;vrij=false;$('zoomBtn').setAttribute('aria-pressed',whole);view()});
document.addEventListener('keydown',e=>{if(/^(TEXTAREA|SELECT|INPUT)$/.test(e.target.tagName))return;if(e.key==='Escape')blok(false);if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});
{const ro=new ResizeObserver(()=>{document.documentElement.style.setProperty('--peek',$('peek').offsetHeight+'px');document.documentElement.style.setProperty('--top',$('boven').offsetTop+$('boven').offsetHeight+'px');view()});[svg,$('peek'),$('boven')].forEach(x=>ro.observe(x))}
// ---- stem: de mooiste Nederlandse stem van het toestel, met uitspraakhulp
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const NOVELTY=/^(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|good news|jester|organ|superstar|trinoids|whisper|zarvox|fred|junior|kathy|ralph)\b/i;
function vScore(v){const n=v.name+' '+(v.voiceURI||'');let s=/^nl[-_]nl/i.test(v.lang)?10:6;
 if(/premium/i.test(n))s+=60;if(/enhanced|verbeterd|neural|natural|online/i.test(n))s+=45;if(/siri/i.test(n))s+=40;if(/google/i.test(n))s+=30;if(/microsoft/i.test(n))s+=20;
 if(NOVELTY.test(v.name))s-=100;return s}
// Vaste stem (Pocket TTS, daan): vooraf ingesproken mp3 per stop (audio/stop-NN.mp3); anders de toestelstem.
// De bewaarde keuze heet nog '__leon' van de vorige stem; zo laten, anders vervalt de keuze op de telefoon.
const aud=new Audio();aud.preload='none';let audT=0,pauze=-1; /* pauze = de stop waarvan de opname halverwege stilstaat */
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function balk(){const aan=/stop-\d+\.mp3$/.test(aud.src)&&(speaking||pauze===cur)&&aud.duration>0;$('pbar').style.width=aan?aud.currentTime/aud.duration*100+'%':'0';$('lTijd').textContent=aan?mmss(Math.max(0,aud.duration-aud.currentTime)):''}
aud.addEventListener('timeupdate',balk);
function useLeon(){return (LS.get('gids-stem')||'__leon')==='__leon'}
async function playLeon(i,secs){try{clearTimeout(audT);aud.pause();aud.src='audio/stop-'+String(i).padStart(2,'0')+'.mp3';aud.playbackRate=Math.max(0.7,Math.min(1.3,rate/0.95));aud.onended=()=>{pauze=-1;setBtn(false);balk()};await aud.play();if(secs)audT=setTimeout(()=>aud.pause(),secs*1000);return true}catch(e){return !!e&&e.name==='AbortError'}} /* AbortError: ingehaald door een volgende stop of Stoppen, dus geen toestelstem */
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
 {const o=document.createElement('option');o.value='__leon';o.textContent='Vaste stem (Daan)';o.selected=useLeon();sel.appendChild(o)}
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
// voorlezen: de ingesproken mp3, anders de stem van het toestel
function setBtn(on){speaking=on;$('listen').classList.toggle('on',on);$('lIcon').innerHTML=on?PAUZE:SPEEL;$('lText').textContent=on?'Pauze':pauze===cur?'Verder':'Luister'}
function stopSpeak(){pauze=-1;try{aud.pause();clearTimeout(audT)}catch(e){}try{speechSynthesis.cancel()}catch(e){}setBtn(false);balk()}
async function speak(){
 if(speaking){const verder=/stop-\d+\.mp3$/.test(aud.src)&&!aud.paused;stopSpeak();if(verder){pauze=cur;setBtn(false);balk()}return}
 if(pauze===cur&&useLeon()){setBtn(true);try{await aud.play();pauze=-1;return}catch(e){if(e&&e.name==='AbortError')return}}
 pauze=-1;setBtn(true);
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
function status(txt,warn){const s=$('status');s.hidden=!txt;s.textContent=txt||'';s.className='status'+(warn?' warn':'')}
function onPos(pos){
 if(pos){const nm=toXY(pos.coords.latitude,pos.coords.longitude); acc=pos.coords.accuracy||0; if(acc<35&&cur<N-1){if(me){const st=Math.hypot(nm[0]-me[0],nm[1]-me[1]);if(st>8&&st<300){LS.set(K+'dist',String((+(LS.get(K+'dist')||0))+st));me=nm}}else me=nm} else if(!me)me=nm; if(acc>=35)me=nm}
 if(!me)return;
 gMe.style.display=''; accC.setAttribute('cx',me[0]);accC.setAttribute('cy',me[1]);accC.setAttribute('r',Math.min(acc,80));
 svg.appendChild(gMe);
 if(cur>=N-1){status('');view();return}
 const nxt=S[cur+1], d=Math.hypot(me[0]-nxt.xy[0],me[1]-nxt.xy[1]);
 if(pos&&d<Math.max(25,Math.min(acc,40))){go(cur+1,true);return}
 afstand();const off=opLijn(me,D.legs[cur]).d;
 if(off>Math.max(60,acc*1.5)){status(`Je bent ± ${Math.round(off/10)*10} m van de route. Loop terug naar de rode lijn.`,true)}
 else status('');
 view();
}
function onErr(e){if(e.code!==1&&me)return;status(e.code===1?'Locatie niet toegestaan. Zet locatie aan voor deze site in je instellingen, of tik zelf op het pijltje naar rechts.':'Locatie nog niet gevonden… even geduld.',e.code===1)}
async function startGPS(){
 if(started)return; started=true; markStart(); $('startgps').hidden=true; blok(false); afstand();
 if(useLeon())unlockAudio();else if(!speaking)try{sayAll(['De wandeling begint.'],()=>{})}catch(e){}
 try{lock=await navigator.wakeLock.request('screen');document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&started){try{lock=await navigator.wakeLock.request('screen')}catch(e){}}})}catch(e){}
 if(!('geolocation' in navigator)){status('Deze browser kan je locatie niet volgen. Tik zelf op het pijltje naar rechts.',true);return}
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
 $('finish').hidden=!on; $('startgps').hidden=on||started; if(!on)return;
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

blok(cur===N-1);render();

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
