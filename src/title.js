function logoSVG(p){let pts='';for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,r=i%4===0?112:i%2===0?64:24;pts+=(320+Math.cos(a)*r).toFixed(1)+','+(118+Math.sin(a)*r).toFixed(1)+' '}
 const spk=(x,y,r)=>`<path d="M${x} ${y-r}L${x+r*.22} ${y-r*.22}L${x+r} ${y}L${x+r*.22} ${y+r*.22}L${x} ${y+r}L${x-r*.22} ${y+r*.22}L${x-r} ${y}L${x-r*.22} ${y-r*.22}Z" fill="#fff6c0"/>`;
 return`<svg viewBox="0 0 640 270" role="img" aria-label="Nova Incrementalis"><defs>
 <radialGradient id="${p}g"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset=".35" stop-color="#b06aff" stop-opacity=".35"/><stop offset="1" stop-color="#3a1a8a" stop-opacity="0"/></radialGradient>
 <linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffc23a"/><stop offset="1" stop-color="#b8560e"/></linearGradient>
 <linearGradient id="${p}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".46" stop-color="#d6deff"/><stop offset=".54" stop-color="#7f8fe6"/><stop offset="1" stop-color="#eef2ff"/></linearGradient>
 <linearGradient id="${p}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#e0a020"/></linearGradient></defs>
 <circle cx="320" cy="118" r="130" fill="url(#${p}g)"/>
 <circle cx="320" cy="118" r="84" fill="none" stroke="#ffd54a" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 7"/>
 <circle cx="320" cy="118" r="70" fill="none" stroke="url(#${p}s)" stroke-width="4"/>
 <polygon points="${pts}" fill="url(#${p}s)" stroke="#3a1a00" stroke-width="2" stroke-opacity=".5"/>
 <circle cx="320" cy="118" r="12" fill="#fff"/>
 ${spk(130,60,10)}${spk(520,50,13)}${spk(560,140,7)}${spk(92,150,7)}
 <text x="324" y="188" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="128" letter-spacing="10" fill="#05061a" opacity=".7">NOVA</text>
 <text x="320" y="182" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="128" letter-spacing="10" fill="url(#${p}t)" stroke="#0a0c30" stroke-width="7" paint-order="stroke">NOVA</text>
 <path d="M40 229H128M512 229H600" stroke="#ffd54a" stroke-width="2"/><path d="M128 229l8-6 8 6-8 6zM496 229l8-6 8 6-8 6z" fill="#ffd54a"/>
 <text x="320" y="240" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="26" letter-spacing="7" fill="url(#${p}u)" stroke="#0a0c30" stroke-width="4" paint-order="stroke">INCREMENTALIS</text></svg>`}
$('#tlogo').innerHTML=logoSVG('t');
// ---- Title screen ----
const T={stage:'press',sel:0,items:[],confirm:0};
const tcv=$('#tcv'),tx=tcv.getContext('2d');let tst=[];
function tResize(){tcv.width=Math.ceil(innerWidth/3);tcv.height=Math.ceil(innerHeight/3);tst=Array.from({length:Math.floor(tcv.width*tcv.height/90)},()=>[Math.random()*tcv.width,Math.random()*tcv.height,Math.random()*3+.3,Math.random()*6])}
tResize();addEventListener('resize',tResize);
let shoot=null;
function tDraw(now){if($('#title').hidden)return;const w=tcv.width,h=tcv.height,t=now/1000;
 const g=tx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#03030c');g.addColorStop(.6,'#120a3a');g.addColorStop(1,'#2a0e4a');tx.fillStyle=g;tx.fillRect(0,0,w,h);
 for(const s of tst){s[0]-=s[2]*.06;if(s[0]<0)s[0]+=w;const a=.35+.65*Math.abs(Math.sin(t*1.3+s[3]));tx.fillStyle=`rgba(255,255,255,${a})`;tx.fillRect(s[0]|0,s[1]|0,s[2]>2.6?2:1,s[2]>2.6?2:1)}
 if(!shoot&&Math.random()<.006)shoot={x:Math.random()*w,y:Math.random()*h*.4,l:1};
 if(shoot){shoot.x+=3;shoot.y+=1.2;shoot.l-=.02;for(let i=0;i<14;i++){tx.fillStyle=`rgba(255,240,190,${shoot.l*(1-i/14)})`;tx.fillRect((shoot.x-i*3)|0,(shoot.y-i*1.2)|0,2,1)}if(shoot.l<=0)shoot=null}
 tx.fillStyle='#0a0620';for(let x=0;x<w;x+=2){const hh=h*.12+Math.sin(x/37)*h*.03+Math.sin(x/11)*h*.012;tx.fillRect(x,h-hh,2,hh)}
 requestAnimationFrame(tDraw)}
const hasSave=()=>S.kills>0||S.prestige>0;
function tMenu(){const m=$('#tmenu');T.items=[];if(hasSave())T.items.push(['cont','Continuar']);T.items.push(['new','Nueva partida'],['opt','Opciones'],['how','Cómo se juega']);
 T.sel=Math.min(T.sel,T.items.length-1);
 m.innerHTML=T.items.map(([k,l],i)=>`<button data-m="${k}" class="${i===T.sel?'sel':''}">${k==='new'&&T.confirm>Date.now()?'¿Borrar tu partida? Pulsa otra vez':l}</button>`).join('');
 $('#tsave').textContent=hasSave()?`Récord: combate ${S.bestEver} · ${S.prestige} renaceres · ${tfmt(S.play)} jugados`:''}
function tShow(st){T.stage=st;$('#press').hidden=st!=='press';$('#tmenu').hidden=st!=='menu';$('#tsave').hidden=st!=='menu';$('#tpanel').hidden=!(st==='opt'||st==='how');
 if(st==='menu')tMenu();
 if(st==='opt'){$('#tpanel').innerHTML=`<h2>Opciones</h2><label class="sl">Música <input type="range" min="0" max="100" id="tmv" value="${Math.round((S.mv??.5)*100)}"></label><label class="sl">Efectos <input type="range" min="0" max="100" id="tsv" value="${Math.round((S.sv??.6)*100)}"></label><button class="sm" data-back>Volver</button>`;bindVol($('#tmv'),$('#tsv'))}
 if(st==='how')$('#tpanel').innerHTML=`<h2>Cómo se juega</h2><p>Tu grupo combate solo. Cada victoria da EXP, que gastas en <b>Héroes</b> (árbol de cada personaje) y <b>Mejoras</b> (para todo el grupo).</p><p>Hay 100 combates: cada 10 aparece un jefe y el 100 es la Nova Primordial. Si caes, vuelves al combate 1 sin perder nada.</p><p>Cuando llegues lo bastante lejos, <b>Renace</b>: reinicias la EXP y las mejoras, pero ganas multiplicador, Fragmentos de Nova y un héroe nuevo.</p><p>Llena la barra de <b>Límite</b> y pulsa espacio para un golpe devastador.</p><button class="sm" data-back>Volver</button>`;
 const f=document.querySelector(st==='menu'?'#tmenu .sel':'#tpanel [data-back]');f&&f.focus({preventScroll:true})}
function showTitle(){paused=true;save();$('#title').hidden=false;T.confirm=0;requestAnimationFrame(tDraw);if(AU.ctx){music('title');tShow('menu')}else tShow('press')}
function startGame(){$('#title').hidden=true;paused=false;partySig='';hud();last=performance.now();R.spawn=Math.max(R.spawn,.4);music(R.e&&R.e.fin?'final':R.e&&R.e.boss?'boss':'battle');if(offMsg){modal(offMsg);offMsg=''}}
function tAct(k){sfx('ok');
 if(k==='cont')return startGame();
 if(k==='new'){if(hasSave()&&T.confirm<Date.now()){T.confirm=Date.now()+3000;return tMenu()}const mv=S.mv,sv=S.sv;S=fresh();S.mv=mv;S.sv=sv;initRun();offMsg='';logL=[];log('La aventura comienza en la Pradera Esmeralda.');tab='heroes';hsel='guerrero';partySig='';save();hud();return startGame()}
 tShow(k)}
function press(){if(T.stage!=='press')return;auInit();auVol();music('title');sfx('ok');tShow('menu')}
$('#title').addEventListener('click',e=>{if(T.stage==='press')return press();const b=e.target.closest('button');if(!b)return;if(b.dataset.m)tAct(b.dataset.m);if('back' in b.dataset){sfx('ok');tShow('menu')}});
$('#tmenu').addEventListener('mouseover',e=>{const b=e.target.closest('button');if(!b)return;const i=[...b.parentNode.children].indexOf(b);if(i!==T.sel){T.sel=i;sfx('move');tMenu()}});
addEventListener('keydown',e=>{if($('#title').hidden)return;if(T.stage==='press'){e.preventDefault();return press()}
 if(T.stage==='menu'){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();T.sel=(T.sel+(e.key==='ArrowDown'?1:T.items.length-1))%T.items.length;sfx('move');tMenu();$('#tmenu .sel').focus()}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();tAct(T.items[T.sel][0])}}
 else if(e.key==='Escape'||e.key==='Backspace'){sfx('ok');tShow('menu')}},true);
showTitle();
