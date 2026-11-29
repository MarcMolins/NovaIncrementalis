const BR={guerrero:['Senda del Caballero','Senda de la Furia'],ladron:['Senda de las Sombras','Senda del Botín'],blanco:['Senda de la Luz','Senda del Oráculo'],negro:['Senda del Archimago','Senda del Brujo'],rojo:['Senda Carmesí','Senda del Duelista']};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){if(!isFinite(n))return'∞';if(n<10)return(Math.round(n*100)/100).toString().replace('.',',');if(n<1000)return Math.floor(n)+'';const e=Math.floor(Math.log10(n)/3);if(e<SUF.length)return(n/1000**e).toFixed(n/1000**e<100?2:1).replace('.',',')+SUF[e];return n.toExponential(2).replace('+','')}
const pct=v=>Math.round(v*100)+'%';
function tfmt(s){s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' h '+m+' min':m+' min '+(s%60)+' s'}
let paused=true,menuOpen=false;
// ---------- battle rendering ----------
const K=2,cv=$('#cv'),cx=cv.getContext('2d');let PORT=false,VW=256,BGX=0,HX=0,EX=0;
function applyLayout(){PORT=innerWidth<720&&innerHeight>innerWidth*1.1;VW=PORT?192:256;BGX=PORT?-32:0;HX=PORT?-50:0;EX=PORT?-20:0;if(cv.width!==VW*K)cv.width=VW*K;document.body.classList.toggle('port',PORT)}
applyLayout();addEventListener('resize',applyLayout);
const HPOS=i=>{const n=P.hs.length;return[198+HX+i*6-(n-1)*2,Math.round(104-(n-1)*8.5+i*17)]};
let skBox=null,parts=[],floats=[],anim=[],aType=[],winT=0,hurt=[],shake=0,flash=0,dark=0,banner=null,bannerT=0;
const ELAY=[[[76,126]],[[60,106],[90,136]],[[50,98],[96,116],[58,140]]];
function ePos(j){const n=R.es.length,p=ELAY[Math.min(3,n)-1][j]||[76,126];return[p[0]+EX,p[1]]}
function eScale(e){return e.fin?.75:e.boss?1:.7}
function eSpr(e){return GX.enemySprite(e,eScale(e))}
function eBox(j){const e=R.es[j]||R.es[0],s=eSpr(e).c,[x,y]=ePos(j);return[x-s.width/2,y-s.height,s.width,s.height]}
function shadow(x,y,w){cx.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<3;i++){const ww=w*(1-i*.25);cx.fillRect(Math.round(x-ww/2),y-1+i-1,Math.round(ww),1)}}
function addP(n,x,y,o){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(o.v||40)*(.4+Math.random()*.8);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.g||0,l:o.l||.6,ml:o.l||.6,c:o.c[Math.floor(Math.random()*o.c.length)],s:o.s||2})}}
function num(x,y,t,c,big){floats.push({x,y,t,c,l:1,vy:-38,big})}
function draw(dt){
 cx.setTransform(K,0,0,K,0,0);cx.imageSmoothingEnabled=false;
 let ox=0,oy=0;if(shake>0){ox=Math.round((Math.random()-.5)*shake);oy=Math.round((Math.random()-.5)*shake);shake=Math.max(0,shake-dt*24)}
 cx.translate(ox,oy);const e=R.e,z=e?e.z:0;
 cx.drawImage(GX.background(z),BGX,0);
 if(dark>0){cx.fillStyle=`rgba(4,2,20,${Math.min(.6,dark)})`;cx.fillRect(-8,-8,400,232);dark=Math.max(0,dark-dt*.9)}
 const t=performance.now()/1000;
 R.es.forEach((e,j)=>{if(e._in==null){e._in=0;e._hit=0;e._lunge=0;e._die=0}if(e.hp<=0&&e._die<=0)return;const sp=eSpr(e),[x,y,w,h]=eBox(j),[fx,fy]=ePos(j);
  e._hit=Math.max(0,e._hit-dt*14);e._lunge=Math.max(0,e._lunge-dt*4);e._in=Math.min(1,e._in+dt*3);
  const lx=Math.round(Math.sin(e._lunge*Math.PI)*11-(1-e._in)*28),by=Math.round(Math.sin(t*2.2+j)*1.2);
  shadow(fx+lx,fy,w*.7);
  if(e.hp<=0){cx.globalAlpha=e._die;e._die=Math.max(0,e._die-dt*2.2)}else cx.globalAlpha=e._in;
  cx.drawImage(sp.c,Math.round(x+lx),Math.round(y+by));
  if(e._hit>0||e.hp<=0){cx.globalAlpha=e.hp<=0?e._die*.8:e._hit*.45;cx.drawImage(sp.f,Math.round(x+lx),Math.round(y+by))}
  cx.globalAlpha=1});
 winT=Math.max(0,winT-dt);P.hs.forEach((h,i)=>{const[x,y]=HPOS(i);anim[i]=Math.max(0,(anim[i]||0)-dt*3.2);hurt[i]=Math.max(0,(hurt[i]||0)-dt*3);
  let fr=R.hp[i]>0&&R.hp[i]<h.hpF*.25?'weak':'idle';if(anim[i]>.05)fr=aType[i]||'atk';if(winT>0&&R.hp[i]>0)fr=Math.floor(winT*7+i)%2?'cast':'idle';const sp=GX.heroSprite(h,fr),hop=winT>0&&R.hp[i]>0?-Math.round(Math.abs(Math.sin((winT*2.2+i*.3)*Math.PI))*4):0;
  if(R.hp[i]<=0){shadow(x+2,y,22);cx.save();cx.translate(x+2,y-4);cx.rotate(-Math.PI/2);cx.globalAlpha=.85;cx.filter='grayscale(.6) brightness(.8)';cx.drawImage(sp.c,-4,-12);cx.restore();cx.filter='none';cx.globalAlpha=1;return}
  const a=anim[i],lx=-Math.round(Math.sin(a*Math.PI)*10),hy=hurt[i]>0?Math.round(Math.sin(hurt[i]*30)*1.5):0;
  shadow(x+lx,y,12);cx.drawImage(sp.c,x-8+lx+hy,y-24+hop);if(R.buf&&R.buf.tauntT>0&&R.buf.taunt===i){cx.globalAlpha=.35+.25*Math.sin(t*10);cx.strokeStyle='#9ad0ff';cx.lineWidth=1;cx.strokeRect(x-11+lx,y-27+hop,22,28);cx.globalAlpha=1}if(R.dbl&&R.dbl[i]>0&&Math.random()<.3)addP(1,x+(Math.random()-.5)*14,y-12,{c:['#ff9cf0','#ffffff'],v:8,up:20,l:.5,s:1});if(R.buf&&R.buf.atkUp>0&&Math.random()<.15)addP(1,x+(Math.random()-.5)*14,y-6,{c:['#ffd54a','#ff5a3a'],v:6,up:24,l:.6,s:1});
  if(hurt[i]>0){cx.globalAlpha=hurt[i]*.4;cx.drawImage(sp.f,x-8+lx+hy,y-24)}cx.globalAlpha=1});

 for(const p of parts){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;cx.globalAlpha=Math.max(0,p.l/p.ml);cx.fillStyle=p.c;cx.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}
 parts=parts.filter(p=>p.l>0);if(parts.length>500)parts.splice(0,parts.length-500);cx.globalAlpha=1;
 cx.textAlign='center';cx.lineJoin='round';
 for(const f of floats){f.l-=dt*1.15;f.vy+=120*dt;if(f.vy>0&&!f.b){f.b=1;f.vy=-14}f.y+=f.vy*dt;const s=f.big?9:7;cx.font=`800 ${s}px "M PLUS Rounded 1c",sans-serif`;cx.globalAlpha=Math.min(1,f.l*2.5);cx.lineWidth=2.5;cx.strokeStyle='#0a0820';cx.strokeText(f.t,f.x,Math.round(f.y));cx.fillStyle=f.c;cx.fillText(f.t,f.x,Math.round(f.y))}
 floats=floats.filter(f=>f.l>0);if(floats.length>40)floats.splice(0,floats.length-40);cx.globalAlpha=1;
 if(flash>0){cx.fillStyle=`rgba(255,250,220,${Math.min(1,flash)})`;cx.fillRect(-8,-8,400,232);flash=Math.max(0,flash-dt*2.2)}
 if(skBox&&skBox.T>0){skBox.T-=dt;cx.font='800 8px "M PLUS Rounded 1c",sans-serif';const w=Math.max(60,cx.measureText(skBox.t).width+20),x0=VW/2-w/2;const g2=cx.createLinearGradient(0,4,0,20);g2.addColorStop(0,'#3a4cc4');g2.addColorStop(1,'#101a60');cx.globalAlpha=Math.min(1,skBox.T*4);cx.fillStyle=g2;cx.fillRect(x0,5,w,15);cx.strokeStyle='#e8eeff';cx.lineWidth=1;cx.strokeRect(x0+.5,5.5,w-1,14);cx.fillStyle='#fff';cx.fillText(skBox.t,VW/2,15.5);cx.globalAlpha=1}
 if(bannerT>0){bannerT-=dt;const al=Math.min(1,bannerT*3,(banner[2]-bannerT)*6);cx.globalAlpha=al;const g=cx.createLinearGradient(0,0,VW,0);g.addColorStop(0,'rgba(10,14,60,0)');g.addColorStop(.2,'rgba(10,14,60,.85)');g.addColorStop(.8,'rgba(10,14,60,.85)');g.addColorStop(1,'rgba(10,14,60,0)');cx.fillStyle=g;cx.fillRect(0,58,VW,19);
  cx.font='800 9px "M PLUS Rounded 1c",sans-serif';cx.lineWidth=2.5;cx.strokeStyle='#05041a';cx.strokeText(banner[0],VW/2,71);cx.fillStyle=banner[1];cx.fillText(banner[0],VW/2,71);cx.globalAlpha=1}
 cx.setTransform(1,0,0,1,0,0)}
function say(t,c,d){banner=[t,c||'#fff',d||1.6];bannerT=banner[2]}
let logL=[];
function log(t){logL.unshift(t);logL=logL.slice(0,3);$('#log').innerHTML=logL.map(x=>`<li>${x}</li>`).join('')}
function effect(i,cr,j){const[x,y,w,h]=eBox(j),cxp=x+w/2+(Math.random()-.5)*w*.4,cyp=y+h*.45+(Math.random()-.5)*h*.3,id=i>=0&&P.hs[i]?P.hs[i].id:'lim';
 if(id==='negro'){addP(cr?22:12,cxp,cyp,{c:['#fff3a0','#ffb13b','#ff5a1a','#c02a0a'],v:70,l:.5,s:2,up:20})}
 else if(id==='blanco'){addP(8,cxp,cyp,{c:['#ffffff','#fff6c0'],v:40,l:.4})}
 else if(id==='rojo'){addP(10,cxp,cyp,{c:['#ff9cf0','#ffffff','#ff5a7a'],v:55,l:.45})}
 else{const L=cr?16:11;for(let k=0;k<L;k++)parts.push({x:cxp+L/2-k,y:cyp-L/2+k,vx:0,vy:0,g:0,l:.18,ml:.18,c:k%3?'#ffffff':'#bfe6ff',s:2});addP(cr?10:5,cxp,cyp,{c:['#ffffff','#ffe9a0'],v:60,l:.3})}}
function heroHead(i){const[x,y]=HPOS(i);return[x-3,y-27]}
function handleEv(){for(const v of R.ev){
 switch(v.t){
 case'dmg':{const j=v.d,e=R.es[j];if(!e)break;const mg=v.a>=0&&P.hs[v.a]&&(P.hs[v.a].id==='negro'||P.hs[v.a].id==='blanco');sfx(v.c?'crit':mg?'magic':'hit');if(v.a>=0){anim[v.a]=1;aType[v.a]=mg?'cast':'atk'}if(v.c||Math.random()<.35)e._hit=1;effect(v.a,v.c,j);const[x,y,w,h]=eBox(j);num(x+w/2+(Math.random()-.5)*14,y+h*.35,fmt(v.b),v.c?'#ffe066':'#ffffff',v.c||v.a<0);break}
 case'heal':{sfx('heal');anim[v.a]=1;aType[v.a]='cast';const[x,y]=HPOS(v.c);num(x-3,y-27,fmt(v.b),'#7dffa0');addP(8,x,y-12,{c:['#b6ffc8','#7dffa0','#ffffff'],v:14,up:26,l:.8});break}
 case'hurt':{sfx('hurt');const e=R.es[v.c];if(e)e._lunge=1;shake=Math.max(shake,e&&e.boss?5:2.5);hurt[v.a]=1;const[x,y]=heroHead(v.a);num(x,y,fmt(v.b),'#ff8a8a');break}
 case'miss':{const e=R.es[v.b];if(e)e._lunge=1;const[x,y]=heroHead(v.a);num(x,y,'Esquiva','#9ad0ff');break}
 case'ko':{sfx('death');const[x,y]=heroHead(v.a);num(x,y+10,'KO','#ff6b6b',true);log(`<b>${esc(P.hs[v.a].n)}</b> ha caído.`);break}
 case'kill':{const e=R.es[v.c];sfx(v.b?'fanfare':'kill');if(e){e._die=1;const[x,y,w,h]=eBox(v.c);num(x+w/2,y+h*.2,'+'+fmt(v.a)+' EXP','#ffd54a');addP(20,x+w/2,y+h/2,{c:['#ffffff','#e0d0ff','#b090ff'],v:50,l:.7})}if(v.b&&e)log(`Jefe derrotado: <b>${esc(e.n)}</b> (+${fmt(v.a)} EXP)`);break}
 case'loot':{const it=v.a,rr=RAR[it.r];lastLoot.push(it);sfx('loot');say('Botín: '+it.n+' ('+rr.n+')',rr.c,2.4);log(`Botín: <b style="color:${rr.c}">${esc(it.n)}</b> · ${rr.n}`);toast('Nuevo equipo: '+it.n+' · ábrelo en Menú › Equipo');break}
 case'spawn':{enemySig='';lastLoot=[];const e=R.es[0];if(!paused)music(e.fin?'final':e.boss?'boss':'battle');if(e.fin){say('Jefe final: '+e.n,'#ff9cf0',2.4);sfx('boss');dark=1}else if(e.boss){say('¡Jefe! '+e.n,'#ffd54a',1.8);sfx('boss');dark=.6}break}
 case'clear':winT=.65;break;
 case'skill':{const i=v.a,[x,y]=HPOS(i);skBox={t:v.b,T:1.3};anim[i]=1;aType[i]=['taunt','wall','fury','steal','loot','thrust','shuriken'].includes(v.c)?'atk':'cast';sfx(['elem','meteor','drain'].includes(v.c)?'limit':['curaga','aleluya','bless'].includes(v.c)?'revive':'evo');
  const col={taunt:['#9ad0ff','#ffffff'],wall:['#9ad0ff','#ffffff','#5a8aff'],fury:['#ff5a3a','#ffd54a'],steal:['#ffd54a','#ffffff'],loot:['#ffd54a','#ffe9a0'],shuriken:['#ffffff','#c8d0e0'],curaga:['#7dffa0','#ffffff'],aleluya:['#fff6a0','#ffffff'],bless:['#ffd54a','#ff9cf0'],meteor:['#ff8a1a','#ffd54a','#ff3a1a'],drain:['#b06aff','#ff6ad0'],dbl:['#ff9cf0','#ffffff'],dbl3:['#ff9cf0','#ffd54a'],thrust:['#ffffff','#ffe9a0']}[v.c]||(v.b==='Piro'?['#ff8a1a','#ffd54a','#ff3a1a']:v.b==='Hielo'?['#bff4ff','#6fd6ff','#ffffff']:['#fff36a','#ffffff','#9ad0ff']);
  if(['curaga','aleluya','bless','drain'].includes(v.c))P.hs.forEach((h,q)=>{const[a,b]=HPOS(q);addP(14,a,b-12,{c:col,v:16,up:30,l:1})});
  else if(['taunt','wall','dbl','dbl3'].includes(v.c))addP(26,x,y-12,{c:col,v:30,l:.8});
  if(['elem','meteor','drain','shuriken'].includes(v.c)){flash=.35;R.es.forEach((e,j)=>{if(e.hp<=0)return;const[a,b,w,h]=eBox(j);addP(34,a+w/2,b+h/2,{c:col,v:70,l:.8,s:2})})}
  break}
 case'steal':{const[x,y,w,h]=eBox(v.b);num(x+w/2,y-4,'¡Robado! +'+fmt(v.a)+' EXP','#ffd54a',true);break}
 case'death':sfx('death');say('Derrota · vuelves al combate 1','#ff8a8a',1.8);log(`El grupo cayó en el combate ${v.a}. Tu progreso se conserva.`);break;
 case'limit':{sfx('limit');flash=.9;shake=9;dark=1.2;say('¡LÍMITE!','#ffd54a',1);R.es.forEach((e,j)=>{if(e.hp<=0)return;const[x,y,w,h]=eBox(j);for(let k=0;k<3;k++)addP(24,x+w/2,y+h/2,{c:['#fff3a0','#ffd54a','#ff9cf0','#ffffff','#9ad0ff'],v:90+k*40,l:.9,s:3})});break}
 case'revive':{sfx('revive');const[x,y]=heroHead(v.a);num(x,y,'¡Resucita!','#fff6a0',true);flash=.5;log(`<b>${esc(P.hs[v.a].n)}</b> vuelve a la lucha.`);break}
 case'win':pendingEnd=true;break;
 case'victory':showVictory(v.a);break}}
 R.ev.length=0}
// ---------- HUD ----------
function buildParty(){$('#prow').innerHTML=P.hs.map((h,i)=>`<div class="prow" id="pr${i}"><span class="pn">${esc(h.n)}</span><span class="php"><b id="hpn${i}"></b><span class="mbar"><i id="hpb${i}"></i></span></span><button class="skb" data-sk="${i}" title="${esc(h.sk.d)} · tecla ${i+1}"><i id="skf${i}"></i><span>${esc(h.sk.k==='elem'?'Magia':h.sk.n)}</span></button><span class="atb"><i id="atb${i}"></i></span></div>`).join('');document.querySelectorAll('.skb').forEach(b=>b.onclick=()=>{if(paused)return;if(!useSkill(+b.dataset.sk))sfx('deny')})}
let partySig='',enemySig='';
function buildEnemies(){$('#elist').innerHTML=R.es.map((e,j)=>`<div class="erow" id="er${j}"><span class="en1">${esc(e.n)}</span><span class="mbar e"><i id="ehb${j}"></i></span></div>`).join('')}
function hud(){
 const e=R.es[0],z=e?e.z:0,sig=P.hs.map(h=>h.n+h.sk.n).join();if(sig!==partySig){partySig=sig;buildParty()}
 const es=R.es.map(x=>x.n).join()+R.es.length;if(es!==enemySig){enemySig=es;buildEnemies()}
 const tw=S.stage>100;$('#zone').textContent=tw?'Abismo Estelar':ZONES[z].n;$('#stgl').textContent=tw?'Piso '+(S.stage-100):'Combate '+S.stage+'/100';$('#exp').textContent=fmt(S.exp);$('#eps').textContent=fmt(S.eps)+' EXP/s';
 $('#etag').textContent=e?(e.fin?'Jefe final':e.boss?'Jefe':tw?'Piso '+(S.stage-100):'Combate '+S.stage):'';
 R.es.forEach((x,j)=>{const b=document.getElementById('ehb'+j),r=document.getElementById('er'+j);if(!b)return;const f=R.spawn>0&&x.hp>0?1:Math.max(0,x.hp/x.max);b.style.width=f*100+'%';r.classList.toggle('dead',x.hp<=0)});
 P.hs.forEach((h,i)=>{const n=document.getElementById('hpn'+i),b=document.getElementById('hpb'+i),r=document.getElementById('pr'+i);if(!n)return;const hp=Math.max(0,R.hp[i]),f=hp/h.hpF;n.textContent=fmt(hp)+'/'+fmt(h.hpF);b.style.width=f*100+'%';b.className=f<.25?'crit':f<.5?'warn':'';r.classList.toggle('ko',hp<=0)});
 P.hs.forEach((h,i)=>{const f=document.getElementById('skf'+i);if(!f)return;const c=Math.max(0,R.cd[i]||0),fr=1-c/h.skCdF;f.style.width=Math.min(100,fr*100)+'%';f.parentNode.classList.toggle('ready',c<=0&&R.hp[i]>0);f.parentNode.disabled=R.hp[i]<=0});
 $('#lbar').style.width=S.limit*100+'%';$('#lim').disabled=S.limit<1;$('#lim').classList.toggle('ready',S.limit>=1);
 document.querySelectorAll('[data-sp]').forEach(b=>{b.classList.toggle('on',+b.dataset.sp===S.speed);if(b.dataset.sp==='4')b.disabled=!lv(S.perm,'time')});
 $('#menu').classList.toggle('alert',S.best>=presReq()||canBuyAny())}
function atb(){P.hs.forEach((h,i)=>{const el=document.getElementById('atb'+i);if(el)el.style.width=(R.hp[i]<=0?0:Math.min(100,(R.t[i]||0)/h.intF*100))+'%'})}
function canBuyAny(){return GEN.some(u=>lv(S.gen,u.id)<u.max&&S.exp>=cost(u,lv(S.gen,u.id)))}
// ---------- pause menu ----------
let tab='heroes',hsel='guerrero',confirmP=0,confirmR=0,confirmD=0;
function modal(h){$('#mbody').innerHTML=h;$('#modal').hidden=false;$('#mclose').focus()}
$('#mclose').onclick=()=>{$('#modal').hidden=true;sfx('ok')};
function openMenu(t){if(t)tab=t;menuOpen=true;paused=true;$('#pmenu').hidden=false;sfx('ok');render();const b=document.querySelector('#pnav .on');b&&b.focus({preventScroll:true})}
function closeMenu(){menuOpen=false;$('#pmenu').hidden=true;if($('#title').hidden){paused=false;last=performance.now()}sfx('ok');save()}
$('#menu').onclick=()=>openMenu();
document.querySelectorAll('#pnav [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;sfx('move');render()});
$('#pclose').onclick=closeMenu;$('#ptitle').onclick=()=>{menuOpen=false;$('#pmenu').hidden=true;showTitle()};
function buyMany(f){const n=S.bm==='max'?5000:S.bm||1;let k=0;while(k<n&&f())k++;sfx(k?'buy':'deny');if(k)refresh();return k}
function nodeHtml(hid,nd){return`<button class="node ${nd.evo?'evo':''}" data-h="${hid}" data-n="${nd.id}">${nd.evo?'<i>Evolución</i>':''}<b>${nd.n}</b><span class="d">${nd.d}</span><span class="f"><span class="lv"></span><span class="cost"></span></span></button>`}
function chips(){return`<div class="chips">${Object.keys(CL).map(k=>{const u=CL[k].unlock<=S.prestige;return`<button class="chip ${k===hsel?'on':''}" data-sel="${k}" ${u?'':'disabled'} title="${u?'':'Se une en el renacer '+CL[k].unlock}"><canvas data-spr="${k}" width="32" height="48"></canvas><span>${u?esc(heroStats(k).n):CL[k].n}</span></button>`}).join('')}</div>`}
const bmBar=()=>`<div class="seg bm" role="group" aria-label="Cantidad de compra">${[['1','x1'],['10','x10'],['max','Máx']].map(([v,l])=>`<button data-bm="${v}" class="${String(S.bm||1)===v?'on':''}">Comprar ${l}</button>`).join('')}</div>`;
function itemDesc(i){const r=i.slot==='w'?`Arma de ${CL[i.cls].n} · Ataque +${pct(i.v)}`:i.slot==='a'?`Armadura · Vida +${pct(i.v)}, daño recibido −${pct(i.dr)}`:{exp:'EXP',crit:'Crítico',spd:'Velocidad',lim:'Carga de Límite'}[i.k]+' +'+pct(i.v)+' (todo el grupo)';return r+` · jefe del combate ${i.st}`}
function itemCard(i,slotLabel){if(!i)return`<div class="slot empty"><small>${slotLabel}</small><span>Vacío</span></div>`;const rr=RAR[i.r];return`<div class="slot" style="--rc:${rr.c}"><small>${slotLabel}</small><b>${esc(i.n)}</b><span class="d">${rr.n} · ${itemDesc(i)}</span></div>`}
function render(){
 document.querySelectorAll('#pnav [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 const el=$('#pane');let h='';
 if(CL[hsel].unlock>S.prestige)hsel='guerrero';
 if(tab==='heroes'){const c=CL[hsel],n=c.nodes;
  h+=`<h2>Héroes</h2>${chips()}<div class="hero"><div><h3 id="hname"></h3><p class="role">${c.role}</p></div><dl id="hstats"></dl></div>${bmBar()}
  <div class="skinfo" id="skinfo"></div><div class="tree">${nodeHtml(hsel,n[0])}${nodeHtml(hsel,n.find(x=>x.id==='s')).replace('class="node ','class="node full ')}<div class="br">${BR[hsel][0]}</div><div class="br">${BR[hsel][1]}</div>
  ${[1,2,3].map(i=>nodeHtml(hsel,n[i])+nodeHtml(hsel,n[i+3])).join('')}</div>
  <p class="hint">Cada senda se abre con 1 nivel del nodo anterior. La evolución pide nivel 5 y solo puedes elegir una por personaje en cada renacer.</p>`}
 if(tab==='gen')h+=`<h2>Mejoras del grupo</h2><p class="hint">Afectan a todo el grupo. Se reinician al renacer.</p>${bmBar()}<div class="list">${GEN.map(u=>`<button class="node" data-g="${u.id}"><b>${u.n}</b><span class="d">${u.d}</span><span class="f"><span class="lv"></span><span class="cost"></span></span></button>`).join('')}</div>`;
 if(tab==='equip'){const eq=S.inv.filter(i=>i.eq===hsel),w=eq.find(i=>i.slot==='w'),a=eq.find(i=>i.slot==='a'),rel=S.inv.filter(i=>i.eq==='rel');
  const list=[...S.inv].sort((x,y)=>(y.eq?1:0)-(x.eq?1:0)||y.r-x.r||itemPower(y)-itemPower(x));
  h+=`<h2>Equipo</h2><p class="hint">Los jefes sueltan equipo: siempre la primera vez que los vences en cada renacer y a veces después. El equipo no se pierde al renacer.</p>${chips()}
  <div class="slots">${itemCard(w,'Arma')}${itemCard(a,'Armadura')}</div><h3>Reliquias del grupo</h3><div class="slots">${itemCard(rel[0],'Reliquia 1')}${itemCard(rel[1],'Reliquia 2')}</div>
  <div class="row"><button class="sm" id="autoeq">Equipar lo mejor a todos</button></div>
  <h3>Inventario · ${S.inv.length}/40</h3>${list.length?`<div class="inv">${list.map(i=>{const rr=RAR[i.r];let btn,dis='';
   if(i.slot==='r')btn=i.eq==='rel'?'Quitar':'Equipar';else if(i.slot==='w'&&i.cls!==hsel){btn='Solo '+CL[i.cls].n;dis='disabled'}else btn=i.eq===hsel?'Quitar':'Equipar';
   if(i.slot==='w'&&CL[i.cls].unlock>S.prestige){dis='disabled'}
   const who=i.eq&&i.eq!=='rel'?`<em>Lo lleva: ${esc(heroStats(i.eq).n)}</em>`:i.eq==='rel'?'<em>Reliquia activa</em>':'';
   return`<div class="item" style="--rc:${rr.c}"><div><b>${esc(i.n)}</b> <small>${rr.n}</small><span class="d">${itemDesc(i)}</span>${who}</div><div class="ib"><button class="sm" data-eq="${i.uid}" ${dis}>${btn}</button><button class="sm ghost" data-dis="${i.uid}" ${i.eq?'disabled':''}>Disolver +${fmt(dissolveValue(i))}</button></div></div>`}).join('')}</div>`:'<p class="empty-note">Aún no tienes equipo. Derrota al jefe del combate 10 para conseguir tu primera pieza.</p>'}`}
 if(tab==='pres'){const nx=Object.keys(CL).find(k=>CL[k].unlock===S.prestige+1);
  h+=`<h2>Renacer</h2><p>Renacer reinicia tu EXP, las mejoras y los árboles. Conservas el equipo, los logros y las mejoras de Nova, y ganas un multiplicador de EXP permanente, Fragmentos de Nova${nx?' y un nuevo héroe':''}.</p>
  <dl class="kv"><dt>Requisito</dt><dd id="preq"></dd><dt>Multiplicador de EXP</dt><dd>x${fmt(BAL.presMul**S.prestige)} → <b>x${fmt(BAL.presMul**(S.prestige+1))}</b></dd><dt>Fragmentos al renacer</dt><dd id="pfrag"></dd></dl>
  ${nx?`<div class="newhero"><canvas data-spr="${nx}" width="48" height="72"></canvas><div><b>Se unirá: ${CL[nx].n}</b><br><span class="d">${CL[nx].role}</span><br><span class="d">Evoluciones: ${CL[nx].nodes.filter(x=>x.evo).map(x=>x.n).join(' o ')}</span></div></div>`:'<p class="d">Ya tienes a todo el grupo. Cada renacer sigue sumando multiplicador y Fragmentos.</p>'}
  <button class="big" id="pbtn"></button>`}
 if(tab==='nova')h+=`<h2>Nova</h2><p class="hint">Mejoras permanentes con Fragmentos de Nova. Nunca se pierden. Tienes <b>${fmt(S.frags)}</b> fragmentos.</p><div class="list">${PERM.map(u=>`<button class="node perm" data-p="${u.id}"><b>${u.n}</b><span class="d">${u.d}</span><span class="f"><span class="lv"></span><span class="cost"></span></span></button>`).join('')}</div>`;
 if(tab==='ach'){const n=Object.keys(S.ach).length;h+=`<h2>Logros</h2><p class="hint">${n}/${ACH.length} logros. Cada uno da +3% de EXP para siempre (ahora +${n*3}%).</p><div class="achs">${ACH.map(([a,t,d])=>`<div class="ach ${S.ach[a]?'got':''}"><b>${S.ach[a]?'★ ':''}${t}</b><span class="d">${d}</span></div>`).join('')}</div>`}
 if(tab==='opt')h+=`<h2>Opciones</h2><h3>Sonido</h3><label class="sl">Música <input type="range" min="0" max="100" id="mvol" value="${Math.round((S.mv??.5)*100)}"></label><label class="sl">Efectos <input type="range" min="0" max="100" id="svol" value="${Math.round((S.sv??.6)*100)}"></label>
  <h3>Estadísticas</h3><dl class="kv" id="stats"></dl><h3>Copia de seguridad</h3><p class="hint">El guardado automático vive en este navegador. Copia este código para no perder la partida.</p><textarea id="sv" rows="3" aria-label="Código de guardado"></textarea><div class="row"><button class="sm" id="expb">Copiar código</button><button class="sm" id="imp">Cargar código</button><button class="sm danger" id="rst">Borrar partida</button></div><p class="hint" id="optmsg"></p>`;
 el.innerHTML=h;el.scrollTop=el.scrollTop;
 el.querySelectorAll('canvas[data-spr]').forEach(c=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,c.width,c.height);x.drawImage(GX.heroSprite(heroStats(c.dataset.spr)).c,0,0,c.width,c.height)});
 if(tab==='equip'){$('#autoeq').onclick=()=>{autoEquip();sfx('evo');render()}}
 if(tab==='opt'){bindVol($('#mvol'),$('#svol'));$('#sv').value=enc();
  $('#expb').onclick=()=>{$('#sv').value=enc();$('#sv').select();navigator.clipboard?.writeText($('#sv').value).then(()=>$('#optmsg').textContent='Código copiado.',()=>$('#optmsg').textContent='Selecciona el texto y cópialo a mano.')};
  $('#imp').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('#sv').value.trim()))));if(!o||o.v!==1)throw 0;S=Object.assign(fresh(),o);initRun();partySig='';render();$('#optmsg').textContent='Partida cargada.'}catch(e){$('#optmsg').textContent='Ese código no es válido.'}};
  $('#rst').onclick=e=>{if(confirmR<Date.now()){confirmR=Date.now()+3000;e.target.textContent='¿Seguro? Pulsa otra vez';return}const mv=S.mv,sv=S.sv;S=fresh();S.mv=mv;S.sv=sv;initRun();save();partySig='';menuOpen=false;$('#pmenu').hidden=true;showTitle()}}
 refresh()}
function setNode(b,l,max,c,st,cur){b.className=b.className.replace(/ (buy|poor|max|lock|closed)/g,'')+' '+st;b.querySelector('.lv').textContent=max===1?(l?'Obtenida':''):`Nv ${l}/${max}`;
 b.querySelector('.cost').textContent=st==='max'?'Máx':st==='lock'?'Bloqueado':st==='closed'?'Otra senda elegida':fmt(c)+' '+cur}
function refresh(){
 const pane=$('#pane');$('#mexp').textContent=fmt(S.exp);$('#mfrag').textContent=fmt(S.frags);$('#mprs').textContent=S.prestige;$('#mmul').textContent='x'+fmt(P.exp);
 $('#tabpres').classList.toggle('glow',S.best>=presReq());
 pane.querySelectorAll('[data-n]').forEach(b=>{const nd=CL[b.dataset.h].nodes.find(x=>x.id===b.dataset.n),l=(S.tree[b.dataset.h]||{})[nd.id]||0;setNode(b,l,nd.max,cost(nd,l),nodeState(b.dataset.h,nd),'EXP')});
 pane.querySelectorAll('[data-g]').forEach(b=>{const u=GEN.find(x=>x.id===b.dataset.g),l=lv(S.gen,u.id),c=cost(u,l);setNode(b,l,u.max,c,l>=u.max?'max':S.exp>=c?'buy':'poor','EXP')});
 pane.querySelectorAll('[data-p]').forEach(b=>{const u=PERM.find(x=>x.id===b.dataset.p),l=lv(S.perm,u.id),c=cost(u,l,1);setNode(b,l,u.max,c,l>=u.max?'max':S.frags>=c?'buy':'poor','Frag.')});
 if(tab==='heroes'){const h=P.hs.find(x=>x.id===hsel);if(h){$('#skinfo').innerHTML=`<b>Habilidad: ${esc(h.sk.n)}</b> · recarga ${h.skCdF.toFixed(1).replace('.',',')} s · potencia x${h.skp.toFixed(2).replace('.',',')}<span class="d">${esc(h.sk.d)}. Pulsa su botón o la tecla ${P.hs.indexOf(h)+1}; si no, la usa sola a los ${SKAUTO} s de estar lista.</span>`;$('#hname').textContent=h.n;$('#hstats').innerHTML=`<dt>Vida</dt><dd>${fmt(h.hpF)}</dd><dt>Ataque</dt><dd>${fmt(h.atkF)}</dd><dt>Acción</dt><dd>cada ${h.intF.toFixed(2).replace('.',',')} s</dd><dt>Crítico</dt><dd>${Math.round(h.critF*100)}% · x${h.critd.toFixed(1).replace('.',',')}</dd>${h.healF?`<dt>Cura</dt><dd>${Math.round(h.healF*100)}% vida</dd>`:''}${h.double?'<dt>Especial</dt><dd>Doble acción</dd>':''}`}}
 if(tab==='pres'){const ok=S.best>=presReq();$('#preq').textContent=`Superar el combate ${presReq()} (récord: ${S.best})`;$('#pfrag').textContent=ok?'+'+fragGain():'—';const b=$('#pbtn');b.disabled=!ok;b.textContent=ok?(confirmP>Date.now()?'¿Seguro? Pulsa otra vez':'Renacer'):'Aún no puedes renacer'}
 if(tab==='opt')$('#stats').innerHTML=`<dt>Tiempo de juego</dt><dd>${tfmt(S.play)}</dd><dt>Enemigos vencidos</dt><dd>${fmt(S.kills)}</dd><dt>Jefes vencidos</dt><dd>${fmt(S.boss)}</dd><dt>Derrotas</dt><dd>${fmt(S.deaths)}</dd><dt>Récord absoluto</dt><dd>Combate ${Math.min(100,S.bestEver)}</dd>${S.towerBest?`<dt>Abismo Estelar</dt><dd>Piso ${S.towerBest}</dd>`:''}<dt>Renaceres</dt><dd>${S.prestige}</dd>`}
$('#pane').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.sel){hsel=b.dataset.sel;sfx('move');render();return}
 if(b.dataset.bm){S.bm=b.dataset.bm==='max'?'max':+b.dataset.bm;sfx('move');render();return}
 if(b.dataset.n){const nd=CL[b.dataset.h].nodes.find(x=>x.id===b.dataset.n);if(buyMany(()=>buyNode(b.dataset.h,b.dataset.n))&&nd.evo){sfx('evo');say('¡Evolución: '+nd.n+'!','#ff9cf0',2.2);flash=.6;toast(CL[b.dataset.h].n+' evoluciona a '+nd.n);render()}return}
 if(b.dataset.g)return buyMany(()=>buyGen(b.dataset.g));
 if(b.dataset.p){const ok=buyPerm(b.dataset.p);sfx(ok?'buy':'deny');if(ok)render();return}
 if(b.dataset.eq){const it=S.inv.find(x=>x.uid===+b.dataset.eq);sfx(equip(+b.dataset.eq,it&&it.slot==='r'?'rel':hsel)?'buy':'deny');render();return}
 if(b.dataset.dis){const it=S.inv.find(x=>x.uid===+b.dataset.dis);if(it&&it.r>=3&&confirmD!==it.uid){confirmD=it.uid;b.textContent='¿Seguro? Pulsa otra vez';return}confirmD=0;const g=dissolve(+b.dataset.dis);sfx('buy');toast('+'+fmt(g)+' EXP');render();return}
 if(b.id==='pbtn'){if(confirmP<Date.now()){confirmP=Date.now()+3000;refresh();return}const f=fragGain(),nx=Object.keys(CL).find(k=>CL[k].unlock===S.prestige+1);prestige();sfx('prestige');confirmP=0;partySig='';log(`Renaciste: +${f} Fragmentos de Nova.`);save();
  if(nx){hsel=nx;toast(CL[nx].n+' se une al grupo')}closeMenu();say(nx?CL[nx].n+' se une al grupo':'Renacimiento','#9ad0ff',2.4);flash=.8}});
$('#lim').onclick=()=>useLimit();
document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const v=+b.dataset.sp;if(v===4&&!lv(S.perm,'time'))return;S.speed=v;sfx('move');hud()});
addEventListener('keydown',e=>{if(!$('#title').hidden||e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;
 if(!$('#modal').hidden){if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();$('#mclose').click()}return}
 if(e.key==='Escape'||e.key==='m'||e.key==='M'){e.preventDefault();menuOpen?closeMenu():openMenu();return}
 if(e.code==='Space'&&!paused){e.preventDefault();useLimit()}
 if(!paused&&/^[1-5]$/.test(e.key)){const i=+e.key-1;if(i<P.hs.length&&!useSkill(i))sfx('deny')}});
// ---------- save / load ----------
const KEY='novaIncrementalis.v1';
const enc=()=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let offMsg='';
function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}S=Object.assign(fresh(),o&&o.v===1?o:{});S.auto=true;if(!Array.isArray(S.inv))S.inv=[];initRun();
 const away=Math.min(8*3600,(Date.now()-S.last)/1000);
 if(o&&away>60&&S.eps>0){const g=S.eps*away*(.25+.15*lv(S.perm,'off'));S.exp+=g;offMsg=`<h2>Mientras descansabas…</h2><p>Tu grupo siguió entrenando durante ${tfmt(away)} y ganó <b>${fmt(g)} EXP</b>.</p>`}}
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,3400)}
function bindVol(m,v){m.oninput=()=>{S.mv=m.value/100;auVol();if(S.mv>0&&!AU.cur)music(paused&&!$('#title').hidden?'title':'battle')};v.oninput=()=>{S.sv=v.value/100;auVol()};v.onchange=()=>sfx('ok')}
load();log('La aventura comienza en la Pradera Esmeralda.');hud();
let last=performance.now(),acc=0,tick=0,achT=0;
function loop(now){let dt=(now-last)/1000;last=now;
 if(paused||dlgOpen||vicOpen){draw(Math.min(dt,.1));dlgTick(Math.min(dt,.1));vicTick(Math.min(dt,.1));requestAnimationFrame(loop);return}
 if(dt>5){const g=S.eps*dt*(.25+.15*lv(S.perm,'off'));S.exp+=g;log(`De vuelta: +${fmt(g)} EXP por el tiempo fuera.`);dt=0}
 dt=Math.min(dt,.25);let sim=dt*S.speed;while(sim>0){const s=Math.min(.05,sim);step(s);sim-=s}
 handleEv();draw(dt);atb();tick+=dt;acc+=dt;
 if(tick>.15){tick=0;hud()}
 if(acc>10){acc=0;save()}
 achT+=dt;if(achT>1){achT=0;for(const t of checkAch()){toast('Logro: '+t+' · +3% EXP');sfx('ach')}}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);

// ---------- victory window ----------
let lastLoot=[],vicOpen=false,vicT=0,pendingEnd=false,pendSpawnDlg=false;
function victoryJingle(){if(!AU.ctx||!(S.mv>0))return;musicStop();const t=AU.ctx.currentTime+.05,seq=[['G4',.14],['C5',.14],['E5',.14],['G5',.42],['F5',.14],['A5',.14],['C6',.3],['B5',.14],['G5',.14],['C6',1]];let tt=t;for(const[n,l]of seq){brass(hz(n),tt,l+.05,.16);strings(hz(n)/2,tt,l+.05,.05,.02,4);tt+=l}
 [['C',0,.84],['F',.84,.58],['G',1.42,.28],['C',1.7,1.2]].forEach(([r,o,d])=>{const f=hz(r+'3');[0,4,7].forEach(i=>strings(f*2**(i/12),t+o,d,.035,.05,3));timp(hz(r+'2'),t+o,.35)});crash(t+1.7,.12)}
function showVictory(o){vicOpen=true;vicT=0;bannerT=0;victoryJingle();sfx('ach');const L=lastLoot.map(it=>`<li style="color:${RAR[it.r].c}">${esc(it.n)} <small>${RAR[it.r].n}</small></li>`).join('');
 $('#vic').innerHTML=`<h3>¡Victoria!</h3><p>${esc(o.boss)} ha sido derrotado.</p><dl><dt>EXP obtenida</dt><dd>+${fmt(o.exp)}</dd>${o.frags?`<dt>Fragmentos de Nova</dt><dd>+${o.frags}</dd>`:''}</dl>${L?`<p class="vl">Botín</p><ul>${L}</ul>`:''}<small>Pulsa para continuar</small>`;$('#vic').hidden=false;P.hs.forEach((h,i)=>{anim[i]=0});winT=3}
function hideVictory(){if(!vicOpen)return;vicOpen=false;$('#vic').hidden=true;R.spawn=Math.min(R.spawn,.4);if(pendingEnd){pendingEnd=false;(()=>modal(`<h2>¡Has roto el ciclo!</h2><p>Venciste a la <b>Nova Primordial</b> en ${tfmt(S.play)} de juego, con ${S.prestige} renaceres y ${S.deaths} derrotas.</p><p><b>Abismo Estelar desbloqueado:</b> el grupo sigue avanzando más allá del combate 100, piso a piso. Cada jefe Ω da Fragmentos de Nova, y si caes en el Abismo vuelves a su primer piso, no al combate 1.</p>`))}}
function vicTick(dt){if(!vicOpen)return;vicT+=dt;winT=Math.max(winT,.5);if(vicT>4.2)hideVictory()}
$('#vic').onclick=hideVictory;
let dlgOpen=false;function dlgTick(){}
addEventListener('keydown',e=>{if(!vicOpen||!$('#title').hidden||!$('#pmenu').hidden)return;if(e.key==='Enter'||e.code==='Space'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();hideVictory()}},true);
