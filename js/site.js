{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const PROJ=window.PROJ||[], TR=window.TRACKS||[], BS=window.BOOKSTYLE||{};
const sec=t=>{const [m,s]=t.split(':').map(Number);return m*60+s};
const fmt=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- título em letras ---------- */
$$('[data-split]').forEach(el=>{const t=el.textContent;el.innerHTML=[...t].map((c,i)=>`<span class="ch" style="animation-delay:${.15+i*.06}s">${c}</span>`).join('')});

/* ---------- vinil: dois lados, um sulco por faixa ---------- */
const durs=TR.map(t=>sec(t[1]));
const SIDE={A:[0,1,2,3,4],B:[5,6,7,8,9,10]};
const sideOf=i=>i<5?'A':'B';
const listLabel=i=>i<5?'Lado A':i<9?'Lado B':'Faixas bônus da reedição, no lado B';
const R_OUT=462, R_IN=212, GAP=5;
let side='A', bands=[]; // bands[k]=[rOuter,rInner,trackIndex]
function calcBands(){bands=[];const ids=SIDE[side],tot=ids.reduce((a,i)=>a+durs[i],0);let r=R_OUT;const span=R_OUT-R_IN-GAP*(ids.length-1);ids.forEach(i=>{const w=span*durs[i]/tot;bands.push([r,r-w,i]);r-=w+GAP})}
function drawVinyl(){
  calcBands();
  let g=`<defs><radialGradient id="vg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1b1417"/><stop offset="1" stop-color="#0d090b"/></radialGradient></defs>`;
  g+=`<circle cx="500" cy="500" r="490" fill="url(#vg)"/><circle cx="500" cy="500" r="489" fill="none" stroke="#3a2f33" stroke-width="2"/>`;
  for(let r=R_OUT;r>R_IN;r-=2.4)g+=`<circle cx="500" cy="500" r="${r.toFixed(1)}" fill="none" stroke="rgba(255,255,255,${(.035+.03*Math.random()).toFixed(3)})" stroke-width="1"/>`;
  bands.forEach(([a],k)=>{if(k)g+=`<circle cx="500" cy="500" r="${(a+GAP/2).toFixed(1)}" fill="none" stroke="#050304" stroke-width="${GAP}"/><circle cx="500" cy="500" r="${(a+GAP/2).toFixed(1)}" fill="none" stroke="rgba(255,255,255,.10)" stroke-width=".8"/>`});
  const lab=side==='A'?'#C62A47':'#E58399';
  g+=`<circle cx="500" cy="500" r="${R_IN-10}" fill="#0c0809"/><circle cx="500" cy="500" r="170" fill="${lab}"/><circle cx="500" cy="500" r="160" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`;
  g+=`<text x="500" y="420" text-anchor="middle" font-family="Anton" font-size="44" fill="#120A0D" letter-spacing="2">BELCHIOR</text>`;
  g+=`<text x="500" y="458" text-anchor="middle" font-family="Fraunces" font-style="italic" font-size="26" fill="#120A0D">Coração Selvagem</text>`;
  g+=`<g transform="translate(470 482)" fill="none" stroke="#120A0D" stroke-width="3.5" stroke-linecap="round"><ellipse cx="30" cy="48" rx="7" ry="10"/><ellipse cx="30" cy="34" rx="6" ry="5"/><path d="M26 31 C18 26 14 20 16 12 l-5 -3 M16 12 l2 -6 M34 31 C42 26 46 20 44 12 l5 -3 M44 12 l-2 -6 M30 58 C30 68 36 74 44 72 C52 70 54 60 48 56 l4 -6 M24 44 l-9 -3 M24 49 l-10 1 M25 54 l-9 5 M36 44 l9 -3 M36 49 l10 1 M35 54 l9 5"/></g>`;
  g+=`<text x="500" y="598" text-anchor="middle" font-family="Fraunces" font-weight="600" font-size="30" fill="#120A0D">Lado ${side}</text>`;
  g+=`<text x="500" y="632" text-anchor="middle" font-family="IBM Plex Mono" font-size="16" fill="#120A0D" letter-spacing="3">WEA · 1977 · 33⅓</text>`;
  g+=`<circle cx="500" cy="500" r="9" fill="#120A0D"/>`;
  $('#vinyl').innerHTML=g;
  $('#sideLbl')&&($('#sideLbl').textContent=side==='A'?'B':'A');
}
drawVinyl();

/* ---------- braço da vitrola (geometria real: pivô, comprimento, raio do sulco) ---------- */
const PX=905, PY=120, L=478, SC=0.85;
const D=Math.hypot(500-PX,500-PY), PHI0=Math.atan2(500-PY,500-PX);
const REST=78;
function angleFor(rv){const r=rv*SC;const c=(D*D+L*L-r*r)/(2*D*L);return (PHI0-Math.acos(Math.max(-1,Math.min(1,c))))*180/Math.PI}
function radiusAt(a){const t=a*Math.PI/180;return Math.hypot(PX+L*Math.cos(t)-500,PY+L*Math.sin(t)-500)/SC}
const A_MAX=angleFor(R_IN-4);
$('#armsvg').innerHTML=`
  <defs><linearGradient id="met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e7e3"/><stop offset=".5" stop-color="#9c9093"/><stop offset="1" stop-color="#e2d6d2"/></linearGradient></defs>
  <g id="armshadow" style="transform-box:view-box;transform-origin:${PX}px ${PY}px;transform:rotate(${REST}deg) translate(10px,16px)" opacity=".35"><rect x="0" y="-6" width="${L-60}" height="12" rx="6" fill="#000"/></g>
  <circle cx="${PX}" cy="${PY}" r="62" fill="#1d1418" stroke="#3a2c31" stroke-width="3"/>
  <g id="armg" style="transform-box:view-box;transform-origin:${PX}px ${PY}px;transform:rotate(${REST}deg)">
    <rect x="${PX-118}" y="${PY-20}" width="64" height="40" rx="8" fill="url(#met)"/>
    <rect x="${PX-54}" y="${PY-6}" width="${L-14}" height="12" rx="6" fill="url(#met)"/>
    <rect x="${PX+60}" y="${PY-30}" width="${L-60}" height="60" fill="transparent"/>
    <g transform="translate(${PX+L-70} ${PY}) rotate(-18)"><rect x="0" y="-15" width="78" height="30" rx="5" fill="#2a2024" stroke="#cfc3bf" stroke-width="2"/><rect x="56" y="-9" width="22" height="18" rx="3" fill="#C62A47"/><line x1="70" y1="9" x2="70" y2="22" stroke="#f1e7e3" stroke-width="3"/></g>
  </g>
  <circle cx="${PX}" cy="${PY}" r="30" fill="url(#met)"/><circle cx="${PX}" cy="${PY}" r="9" fill="#2a2024"/>`;
const armg=$('#armg'), armsh=$('#armshadow'), deck=$('#deck');
let armAngle=REST, dragging=false;
function setArm(a,mode){armAngle=a;const tr=mode==='move'?'transform 1.4s cubic-bezier(.45,.05,.2,1)':mode==='drag'?'none':'transform 1s linear';
  armg.style.transition=tr;armsh.style.transition=tr;
  const up=mode==='move'||mode==='drag';
  armg.style.transform=`rotate(${a}deg)`;armsh.style.transform=`rotate(${a}deg) translate(${up?22:10}px,${up?30:16}px)`;
  if(mode==='move'){deck.classList.add('lifting');clearTimeout(setArm.t);setArm.t=setTimeout(()=>deck.classList.remove('lifting'),1400)}}
function needleAngle(i,prog){const b=bands.find(b=>b[2]===i);if(!b)return REST;const [a,c]=b;return angleFor(a-1.5-(a-c-3)*Math.min(1,Math.max(0,prog||0)))}

/* arrastar a agulha: solte sobre um sulco e a faixa toca a partir daquele ponto */
armg.style.pointerEvents='all';armg.style.cursor='grab';
const svgPt=e=>{const r=$('#armsvg').getBoundingClientRect();return [(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*1000]};
armg.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();dragging=true;armg.setPointerCapture(e.pointerId);armg.style.cursor='grabbing';deck.classList.add('lifting');setArm(armAngle,'drag')});
armg.addEventListener('pointermove',e=>{if(!dragging)return;const [x,y]=svgPt(e);let a=Math.atan2(y-PY,x-PX)*180/Math.PI;a=Math.max(REST,Math.min(A_MAX,a));setArm(a,'drag');
  const rv=radiusAt(a),b=bands.find(b=>rv<=b[0]+GAP&&rv>=b[1]-GAP);hint(b?`solte para ouvir ${TR[b[2]][0]}`:rv>R_OUT?'solte aqui para parar o disco':'')});
armg.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;armg.style.cursor='grab';deck.classList.remove('lifting');hint('');
  const rv=radiusAt(armAngle);
  if(rv>R_OUT+6){pause();setArm(REST,'move');return}
  let b=bands.find(b=>rv<=b[0]&&rv>=b[1]);if(!b)b=bands.reduce((m,x)=>Math.min(Math.abs(rv-x[0]),Math.abs(rv-x[1]))<Math.min(Math.abs(rv-m[0]),Math.abs(rv-m[1]))?x:m);
  const frac=Math.max(0,Math.min(.97,(b[0]-rv)/(b[0]-b[1])));
  playAt(b[2],frac,true)});
armg.addEventListener('click',e=>e.stopPropagation());
function hint(t){const h=$('.deckhint');h.textContent=t||(playing?'arraste a agulha para outro sulco':'clique no disco para tocar ou arraste a agulha')}

/* virar o disco */
let flipping=false;
function flipTo(s,then){if(flipping)return;if(s===side){then&&then();return}flipping=true;const wasPlaying=playing;if(playing)pause();
  setArm(REST,'move');const f=$('.flipper');
  setTimeout(()=>{f.classList.add('turn')},500);
  setTimeout(()=>{side=s;drawVinyl();f.classList.add('back')},500+650);
  setTimeout(()=>{f.classList.remove('turn');},500+700);
  setTimeout(()=>{f.classList.remove('back');flipping=false;if(then)then();else if(wasPlaying)playAt(SIDE[side][0])},500+1450)}
$('#flip').onclick=e=>{e.stopPropagation();flipTo(side==='A'?'B':'A')};

/* ---------- halo incandescente + brasas ---------- */
deck.addEventListener('pointermove',e=>{const r=deck.getBoundingClientRect();deck.style.setProperty('--mx',((e.clientX-r.left)/r.width*72+14)+'%');deck.style.setProperty('--my',((e.clientY-r.top)/r.height*72+14)+'%')});
deck.addEventListener('pointerenter',()=>{deck.style.setProperty('--glow',.95);heat=1});
deck.addEventListener('pointerleave',()=>{deck.style.setProperty('--glow',playing?.85:.55);heat=playing?.7:.25;deck.style.setProperty('--mx','50%');deck.style.setProperty('--my','50%')});
let heat=.25;
(function embers(){const c=$('#embers'),x=c.getContext('2d');let W,H,P=[];
  const rs=()=>{W=c.width=c.clientWidth*devicePixelRatio;H=c.height=c.clientHeight*devicePixelRatio};rs();addEventListener('resize',rs);
  function spawn(){const a=Math.random()*Math.PI*2,rr=(.28+Math.random()*.1)*W;P.push({x:W/2+Math.cos(a)*rr,y:H/2+Math.sin(a)*rr,vx:Math.cos(a)*.3+(Math.random()-.5)*.4,vy:Math.sin(a)*.3-.6-Math.random()*.8,l:1,s:(1+Math.random()*2.4)*devicePixelRatio,h:Math.random()})}
  (function loop(){x.clearRect(0,0,W,H);const n=heat*3.2;for(let i=0;i<n;i++)if(Math.random()<.6)spawn();
    P=P.filter(p=>p.l>0);for(const p of P){p.x+=p.vx*devicePixelRatio;p.y+=p.vy*devicePixelRatio;p.l-=.011;
      const col=p.h<.5?`255,150,190`:`230,60,100`;x.fillStyle=`rgba(${col},${p.l*.9})`;x.shadowColor=`rgba(${col},1)`;x.shadowBlur=12;x.beginPath();x.arc(p.x,p.y,p.s,0,7);x.fill()}
    requestAnimationFrame(loop)})()})();

/* ---------- lista de faixas, letreiro ---------- */
$('#tracks').innerHTML=TR.map((t,i)=>`${(i===0||listLabel(i)!==listLabel(i-1))?`<li class="side" aria-hidden="true" style="cursor:default;display:block">${listLabel(i)}</li>`:''}<li data-i="${i}" tabindex="0"><span class="n">${String(i+1).padStart(2,'0')}</span><span class="t">${esc(t[0])}<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></span><span class="d">${t[1]}</span></li>`).join('');
$('#tracks').addEventListener('click',e=>{const li=e.target.closest('li[data-i]');if(li)playAt(+li.dataset.i)});
$('#tracks').addEventListener('keydown',e=>{if(e.key==='Enter'){const li=e.target.closest('li[data-i]');if(li)playAt(+li.dataset.i)}});
const mqTxt=TR.map(t=>`<span>${esc(t[0])}</span><b>✶</b>`).join('');$('#mq').innerHTML=mqTxt+mqTxt;

/* ---------- player (Spotify Embed IFrame API) ---------- */
const IDS=window.SP_TRACKS||[];
let ctl=null, ready=false, playing=false, cur=0, pos=0, dur=0, loaded=-1, pend=null, lastPos=0;
function ui(){
  document.body.classList.toggle('is-playing',playing);deck.classList.toggle('playing',playing);
  const ico=playing?'<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>':'<path d="M8 5v14l11-7z"/>';
  ['#playIcon','#miniIcon'].forEach(s=>$(s).innerHTML=ico);$('#heroPlay svg').innerHTML=ico;
  $('#play').setAttribute('aria-label',playing?'Pausar':'Continuar');$('#heroPlay').setAttribute('aria-label',playing?'Pausar o disco':'Tocar o disco');
  $('#heroLbl').textContent=playing?'Pausar o disco':(loaded>=0?'Continuar':'Tocar Coração Selvagem (1977)');
  if(!deck.matches(':hover')){deck.style.setProperty('--glow',playing?.85:.55);heat=playing?.7:.25}
  if(!dragging)hint('');
}
function showTrack(i,frac){cur=i;const t=TR[i]||['',''];
  $('#npTitle').innerHTML=`<small>Faixa ${i+1}, lado ${sideOf(i)}</small>${esc(t[0])}`;
  $('#miniT').innerHTML=`${esc(t[0])}<small>Belchior, Coração Selvagem (1977)</small>`;$('#tDur').textContent=t[1];
  $$('#tracks li[data-i]').forEach(li=>li.classList.toggle('on',+li.dataset.i===i));
  setArm(needleAngle(i,frac||0),'move');
}
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:120;background:#1C1216;border:1px solid rgba(229,131,153,.5);padding:12px 18px;border-radius:10px;max-width:90vw;font-size:14px;box-shadow:0 20px 40px rgba(0,0,0,.6)';document.body.appendChild(t)}t.textContent=msg;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',5000)}
window.onSpotifyIframeApiReady=API=>{
  API.createController($('#sp'),{uri:'spotify:track:'+IDS[0],width:'100%',height:152},c=>{ctl=c;
    c.addListener('ready',()=>{ready=true;if(pend)go()});
    c.addListener('playback_update',e=>{const d=e.data||{};pos=(d.position||0)/1000;dur=(d.duration||0)/1000;
      const was=playing;playing=!d.isPaused&&!d.isBuffering?true:(d.isBuffering?playing:false);
      if(pend&&pend.seek!=null&&dur>0&&playing){const s=pend.seek;pend.seek=null;c.seek(Math.floor(dur*s))}
      if(dur>0&&lastPos>dur-2.5&&(d.isPaused||pos<lastPos-5)){lastPos=0;next(true);return}
      lastPos=pos;if(was!==playing)ui();tick()});
  });
};
function go(){if(!ctl||!ready||!pend)return;const i=pend.i;if(loaded!==i){loaded=i;ctl.loadUri('spotify:track:'+IDS[i]);setTimeout(()=>ctl.play(),700)}else ctl.play()}
function load(){if(load.done)return;load.done=1;const s=document.createElement('script');s.src='https://open.spotify.com/embed/iframe-api/v1';s.async=true;document.head.appendChild(s)}
load();
function playAt(i,frac,fromNeedle){i=(i+TR.length)%TR.length;
  const run=()=>{showTrack(i,frac);lastPos=0;pend={i,seek:frac>0.01?frac:null};if(loaded===i&&frac>0.01&&ctl){ctl.seek(Math.floor(dur*frac));ctl.resume();pend.seek=null}else go()};
  if(sideOf(i)!==side)flipTo(sideOf(i),run);else run()}
function play(){if(loaded<0)playAt(SIDE[side][0]);else if(ctl){ctl.resume();if(!playing)setArm(needleAngle(cur,dur?pos/dur:0),'move')}}
function pause(){if(ctl)ctl.pause()}
function toggle(){playing?pause():play()}
function next(auto){const n=cur+1;if(n>=TR.length){playing=false;ui();setArm(REST,'move');return}if(auto&&sideOf(n)!==sideOf(cur)){flipTo(sideOf(n),()=>playAt(n))}else playAt(n)}
function tick(){if(dur>0){$('#fill').style.width=(pos/dur*100)+'%';$('#tCur').textContent=fmt(pos);$('#tDur').textContent=fmt(dur);if(playing&&!dragging&&!deck.classList.contains('lifting')&&!flipping)setArm(needleAngle(cur,pos/dur),'track')}}
$('#play').onclick=toggle;$('#miniPlay').onclick=toggle;$('#heroPlay').onclick=toggle;
$('#prev').onclick=$('#miniPrev').onclick=()=>playAt(cur-1);$('#next').onclick=$('#miniNext').onclick=()=>next();
deck.addEventListener('click',toggle);deck.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
$('#track').addEventListener('click',e=>{if(!ctl||!dur)return;const r=e.currentTarget.getBoundingClientRect();ctl.seek(Math.floor(dur*(e.clientX-r.left)/r.width))});
showTrack(0);setArm(REST,'move');hint('');
{let vis=false;new IntersectionObserver(([e])=>{vis=e.isIntersecting;upd()},{threshold:0}).observe($('#vitrola'));const upd=()=>$('#mini').classList.toggle('show',!vis&&scrollY>innerHeight*.9);addEventListener('scroll',upd,{passive:true});upd()}
/* ---------- projetos (folheador de prévia) ---------- */
const anchor=$('#s-comparativo');
const IMG=(k,n)=>`img/pg/${k.toUpperCase()}-${n}.jpg`;
PROJ.forEach((p,i)=>{
  const s=document.createElement('section');s.className='proj';s.id='s-'+p.id;s.style.background=p.bg;
  s.innerHTML=`<div class="ptitle"><div class="letter rv">${p.id.toUpperCase()}</div><div><div class="mono kicker rv d1">Projeto ${p.id.toUpperCase()}${p.flag?', '+p.flag.toLowerCase():''}</div><h2 class="rv d2" style="font-family:${p.font}">${p.name}</h2><p class="lede rv d3" style="margin-top:14px">${p.tagline}</p></div></div>
  <div class="stage"><div class="bookwrap rv"><div class="book closed" data-book></div><div class="ctrl"><button class="btn" data-prev aria-label="Página anterior">←</button><span class="pg" data-pg>capa</span><button class="btn" data-next aria-label="Próxima página">→</button><button class="btn open" data-open>⤢ Abrir em tela cheia</button></div><div class="mono" style="color:var(--muted)">Em tela cheia, o livro tem 16 páginas e zoom.</div></div>
  <div class="grid" style="gap:18px"><div class="card rv d1"><h4 class="mono kicker" style="margin:0 0 8px">Conceito</h4><p>${p.concept}</p></div><div class="card rv d2"><h4 class="mono kicker" style="margin:0 0 8px">Referências e inspirações</h4><ul style="margin:0;padding-left:18px">${p.refs.map(r=>`<li>${r}</li>`).join('')}</ul></div></div></div>
  <div class="grid g3"><div class="card rv"><h4 class="mono kicker" style="margin:0 0 8px">Como foi construído</h4><ul style="margin:0;padding-left:18px">${p.build.map(r=>`<li>${r}</li>`).join('')}</ul></div>
  <div class="card rv d1"><h4 class="mono kicker" style="margin:0 0 8px">Vantagens</h4><ul style="margin:0;padding-left:18px">${p.pros.map(r=>`<li>${r}</li>`).join('')}</ul></div>
  <div class="card rv d2"><h4 class="mono kicker" style="margin:0 0 8px">Atenção</h4><ul style="margin:0;padding-left:18px">${p.cons.map(r=>`<li>${r}</li>`).join('')}</ul><div style="margin-top:14px">${p.fonts.map(f=>`<span class="tag">${f}</span>`).join('')}</div></div></div>`;
  anchor.before(s);
  const book=s.querySelector('[data-book]'),pages=['capa','p1','p2','p3','p4','p5','p6','contracapa'].map(n=>IMG(p.id,n)),leaves=[];
  for(let l=0;l<4;l++){const leaf=document.createElement('div');leaf.className='leaf';leaf.style.zIndex=10-l;leaf.innerHTML=`<div class="face front" style="background-image:url('${pages[l*2]}')"></div><div class="face back" style="background-image:url('${pages[l*2+1]}')"></div>`;book.appendChild(leaf);leaves.push(leaf)}
  let at=0;const pg=s.querySelector('[data-pg]'),names=['capa','espelho 1','espelho 2','espelho 3','contracapa'];
  const go=n=>{at=Math.max(0,Math.min(4,n));leaves.forEach((lf,k)=>{const f=k<at;lf.classList.toggle('flipped',f);lf.style.zIndex=f?10+k:10-k});book.classList.toggle('closed',at===0);book.classList.toggle('ended',at===4);pg.textContent=names[at]};
  s.querySelector('[data-next]').onclick=()=>go(at+1);s.querySelector('[data-prev]').onclick=()=>go(at-1);
  book.addEventListener('click',e=>{const r=book.getBoundingClientRect();(e.clientX>r.left+r.width/2)?go(at+1):go(at-1)});
  s.querySelector('[data-open]').onclick=()=>openReader(p);
});

/* ---------- páginas extras diagramadas (lorem ipsum) ---------- */
const LO=['Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Cras mattis consectetur purus sit amet fermentum. Donec ullamcorper nulla non metus auctor fringilla, vestibulum id ligula porta felis euismod semper.',
'Sed posuere consectetur est at lobortis. Aenean lacinia bibendum nulla sed consectetur. Maecenas faucibus mollis interdum. Nullam quis risus eget urna mollis ornare vel eu leo. Curabitur blandit tempus porttitor, cum sociis natoque penatibus et magnis dis parturient montes.',
'Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Etiam porta sem malesuada magna mollis euismod. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh.',
'Nulla vitae elit libero, a pharetra augue. Morbi leo risus, porta ac consectetur ac, vestibulum at eros. Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit. Donec sed odio dui, cras justo odio dapibus ac facilisis in egestas eget quam.',
'Maecenas sed diam eget risus varius blandit sit amet non magna. Integer posuere erat a ante venenatis dapibus. Aenean eu leo quam, pellentesque ornare sem lacinia quam venenatis vestibulum. Nullam id dolor id nibh ultricies vehicula ut id elit, sed do eiusmod tempor incididunt.',
'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa.'];
const paras=(n,o=0,first=false)=>Array.from({length:n},(_,k)=>`<p${first&&k===0?' class="first drop"':''}>${LO[(k+o)%LO.length]}</p>`).join('');
const ornA='<svg class="orn" viewBox="0 0 100 100" style="width:30cqw"><circle cx="50" cy="50" r="48" fill="var(--ink)"/>'+Array.from({length:14},(_,k)=>`<circle cx="50" cy="50" r="${46-k*2}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width=".4"/>`).join('')+'<circle cx="50" cy="50" r="15" fill="var(--paper)"/><text x="50" y="55" text-anchor="middle" font-family="Anton" font-size="14" fill="var(--ink)">B</text></svg>';
const mxB='<div class="mx"><svg viewBox="0 0 100 100" style="width:70%"><path d="M50 82 C20 60 12 42 22 30 C32 18 46 24 50 34 C54 24 68 18 78 30 C88 42 80 60 50 82Z" fill="var(--paper)"/>'+Array.from({length:12},(_,k)=>{const a=k/12*Math.PI*2;return `<line x1="${50+Math.cos(a)*36}" y1="${52+Math.sin(a)*36}" x2="${50+Math.cos(a)*48}" y2="${52+Math.sin(a)*48}" stroke="var(--paper)" stroke-width="4"/>`}).join('')+'</svg></div>';
function genPages(id){const st=BS[id]||BS.d,S='s'+id.toUpperCase();const base=41;
  const pg=(i,inner,extra='')=>{const n=base+i,side=i%2===0?'even':'odd';return `<div class="gp ${S} ${side}" style="--paper:${st.paper};--ink:${st.ink};--fh:${st.fh};--fb:${st.fb};--fm:${st.fm}">${extra}<div class="in">${inner}</div><div class="fol">${side==='odd'?st.run(n):n}</div></div>`};
  const t=[];
  t.push(pg(0,`<div style="margin:auto 0;text-align:center">${id==='b'?`<div style="display:flex;justify-content:center;margin-bottom:5cqh">${mxB}</div>`:''}${id==='d'?`<div class="num">${st.sec}</div>`:`<div class="hd" style="font-size:${id==='c'?16:13}cqw">${st.sec}</div>`}<div class="lbl" style="margin-top:3cqh">${st.secsub}</div>${id==='a'?ornA:''}</div>`));
  t.push(pg(1,`${id==='c'?`<div class="ficha">FICHA ${st.num}<br>INFLUÊNCIA: Lorem Ipsum<br>AUTOR(A): Nome do Autor</div>`:`<div class="lbl">${id==='a'?st.num:id==='b'?'Matriz · estrela':'artigo'}</div>`}${id==='d'?`<div class="num" style="margin-top:2cqh">${st.num}</div>`:''}${id==='b'?`<div style="width:14cqw;margin:3cqh 0">${mxB.replace('22cqw','14cqw').replace('22cqw','14cqw')}</div>`:''}<div class="hd" style="font-size:${id==='a'?9.5:id==='c'?10:7.4}cqw;margin:3cqh 0 1.5cqh">Lorem ipsum dolor: sit amet consectetur</div><div style="font-style:italic;font-size:3.2cqw;margin-bottom:3.5cqh">Nome do Autor</div>${paras(3,0,true)}`));
  t.push(pg(2,`${paras(6,2)}`));
  t.push(pg(3,`${id==='c'?'<div class="note" style="top:12cqh">nota: lorem ipsum dolor, 1977.</div><div class="note" style="top:52cqh">ver ficha nº 03</div>':''}${paras(6,4)}`));
  t.push(pg(4,`<div style="margin:auto 0;text-align:center"><div class="q">“</div><div class="verse">[Lorem ipsum dolor sit amet,<br>consectetur adipiscing elit,<br>sed do eiusmod tempor]</div><div class="lbl" style="margin-top:4cqh">verso a escolher · Coração Selvagem, 1977</div></div>`));
  t.push(pg(5,`<div style="display:flex;justify-content:space-between" class="lbl"><span>Carta</span><span>Fortaleza, [data]</span></div>${id==='c'?'<div class="ficha" style="margin-top:3cqh">PARA: Belchior<br>DE: Nome do Autor<br>DE ONDE: Lorem, CE</div>':''}<div class="hd" style="font-size:${id==='a'?8:id==='c'?8.5:6.4}cqw;margin:3.5cqh 0 2cqh">Lorem ipsum, uma carta</div><div style="font-style:italic;font-size:3.4cqw;margin-bottom:2cqh">Caro Belchior,</div>${paras(3,1,false).replace('<p>','<p class="first">')}<div style="text-align:right;font-style:italic;font-size:3.2cqw;margin-top:2cqh">[assinatura]</div>`));
  t.push(pg(6,`${paras(4,3)}<div class="bio"><div class="ph"></div><div><b>Nome do Autor</b> · lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus (minibio, até 4 linhas).</div></div>`));
  t.push(pg(7,`<div style="margin:auto 0;text-align:center;font-size:2.6cqw;line-height:1.6"><div class="lbl" style="margin-bottom:3cqh">colofão</div>Este livro foi composto em<br><b>${PROJ.find(p=>p.id===id).fonts.join(', ')}</b><br>e impresso em papel offset 75 g/m²<br>pela Gráfica e Editora LCR<br>em 2027, nos 50 anos do disco<br><i>Coração Selvagem</i>.<div style="margin-top:4cqh" class="lbl">miolo de demonstração · lorem ipsum</div></div>`));
  return t;}

/* ---------- leitor em tela cheia (StPageFlip + zoom) ---------- */
const reader=$('#reader');let pf=null,curP=null,z=1,tx=0,ty=0;
function sizeBook(){const st=$('#rstage');const H=st.clientHeight*.92,W=st.clientWidth*.94;let h=H,w=h/1.5;if(w*2>W){w=W/2;h=w*1.5}if(innerWidth<700){w=Math.min(W,H/1.5);h=w*1.5}return [Math.floor(w),Math.floor(h)]}
function applyZ(){$('#rzoom').style.transform=`translate(${tx}px,${ty}px) scale(${z})`;$('#zVal').textContent=Math.round(z*100)+'%';$('#rpan').classList.toggle('on',z>1.01)}
function setZ(v,cx,cy){const nz=Math.max(1,Math.min(4,v));if(nz===1){tx=ty=0}else if(cx!=null){const r=$('#rstage').getBoundingClientRect();const ox=cx-r.left-r.width/2,oy=cy-r.top-r.height/2;tx=ox-(ox-tx)*nz/z;ty=oy-(oy-ty)*nz/z}z=nz;applyZ()}
function buildReader(p,startPage=0){
  if(pf){try{pf.destroy()}catch(e){}pf=null}
  $('#rbook').innerHTML='<div id="rbk"></div>';const host=$('#rbk');
  const imgs=['capa','p1','p2','p3','p4','p5','p6'].map(n=>`<div class="rimg"><img src="${IMG(p.id,n)}" alt="" draggable="false"></div>`);
  const all=[...imgs,...genPages(p.id),`<div class="rimg"><img src="${IMG(p.id,'contracapa')}" alt="" draggable="false"></div>`];
  all.forEach((h,i)=>{const d=document.createElement('div');d.className='page';if(i===0||i===all.length-1)d.dataset.density='hard';d.innerHTML=h;host.appendChild(d)});
  const [w,h]=sizeBook();
  pf=new St.PageFlip(host,{width:w,height:h,size:'fixed',showCover:true,maxShadowOpacity:.55,mobileScrollSupport:false,usePortrait:innerWidth<700,flippingTime:900,drawShadow:true,startPage});
  pf.loadFromHTML(host.querySelectorAll('.page'));
  const lab=()=>{const i=pf.getCurrentPageIndex(),n=pf.getPageCount();$('#rPage').textContent=i===0?'capa':i>=n-1?'contracapa':`páginas ${i}–${Math.min(i+1,n-2)} de ${n-2}`};
  pf.on('flip',lab);lab();
}
function openReader(p){curP=p;$('#rTitle').textContent=`${p.id.toUpperCase()} · ${p.name}`;reader.classList.add('open');document.body.style.overflow='hidden';requestAnimationFrame(()=>{reader.classList.add('vis');z=1;tx=ty=0;applyZ();buildReader(p)})}
function closeReader(){reader.classList.remove('vis');setTimeout(()=>{reader.classList.remove('open');if(pf){try{pf.destroy()}catch(e){}pf=null}},350);document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
$('#rClose').onclick=closeReader;$('#rNext').onclick=()=>pf&&pf.flipNext();$('#rPrev').onclick=()=>pf&&pf.flipPrev();
$('#zIn').onclick=()=>setZ(z+.5);$('#zOut').onclick=()=>setZ(z-.5);$('#zFit').onclick=()=>setZ(1);
$('#rFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else reader.requestFullscreen&&reader.requestFullscreen().catch(()=>{})};
$('#rstage').addEventListener('wheel',e=>{e.preventDefault();setZ(z*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)},{passive:false});
$('#rstage').addEventListener('dblclick',e=>setZ(z>1.01?1:2.2,e.clientX,e.clientY));
{let drag=null;const pan=$('#rpan');pan.addEventListener('pointerdown',e=>{drag=[e.clientX-tx,e.clientY-ty];pan.setPointerCapture(e.pointerId);$('#rzoom').classList.add('dragging')});
 pan.addEventListener('pointermove',e=>{if(!drag)return;tx=e.clientX-drag[0];ty=e.clientY-drag[1];applyZ()});
 pan.addEventListener('pointerup',()=>{drag=null;$('#rzoom').classList.remove('dragging')})}
document.addEventListener('keydown',e=>{if(!reader.classList.contains('open'))return;
  if(e.key==='Escape')closeReader();else if(e.key==='ArrowRight')pf&&pf.flipNext();else if(e.key==='ArrowLeft')pf&&pf.flipPrev();else if(e.key==='+'||e.key==='=')setZ(z+.5);else if(e.key==='-')setZ(z-.5)});
addEventListener('resize',()=>{if(reader.classList.contains('open')&&curP){clearTimeout(buildReader.t);buildReader.t=setTimeout(()=>buildReader(curP,pf?pf.getCurrentPageIndex():0),250)}});

/* ---------- mapa de influências ---------- */
(function(){const svg=$('#map');if(!svg)return;const N=['Dante','Balzac','Erasmo','Poe','Bilac','Drummond','Freud','Lacan','João Cabral','Zé Limeira','Castro Alves','Gil','Caetano','Bob Dylan','Agostinho','Tomás de Aquino','Nietzsche','Rimbaud','Beatles','Luiz Gonzaga','Rousseau','Baudelaire','García Lorca','Eros'];
const cx=280,cy=230;let h='';N.forEach((n,i)=>{const a=-Math.PI/2+2*Math.PI*i/N.length,r=i%2?120:190,ry=i%2?.85:.95;const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a)*ry;
const anc=Math.cos(a)>.2?'start':Math.cos(a)<-.2?'end':'middle';const dx=anc==='start'?7:anc==='end'?-7:0,dy=anc==='middle'?(Math.sin(a)<0?-8:16):4;
h+=`<line class="ln" style="transition-delay:${i*60}ms" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/><circle class="c" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#E58399"/><text x="${(x+dx).toFixed(1)}" y="${(y+dy).toFixed(1)}" text-anchor="${anc}" ${i%2?'font-size="10.5"':''}>${n}</text>`});
h+=`<circle cx="${cx}" cy="${cy}" r="44" fill="#C62A47"><animate attributeName="r" values="44;48;44" dur="3s" repeatCount="indefinite"/></circle><text x="${cx}" y="${cy+6}" text-anchor="middle" style="font-family:Fraunces;font-size:17px;font-weight:600;letter-spacing:.04em">BELCHIOR</text>`;svg.innerHTML=h})();

/* ---------- revelações, barra, cursor ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
$$('.rv,#map').forEach(el=>io.observe(el));
addEventListener('scroll',()=>{const h=document.documentElement;$('#bar').style.width=(h.scrollTop/(h.scrollHeight-innerHeight)*100)+'%'},{passive:true});

}
