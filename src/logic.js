//LOGIC-START
const BAL={eHp:6,eHpG:1.365,eAtk:1.6,eAtkG:1.312,eExp:2,eExpG:1.2,hQ:1.0006,aQ:1.0005,xQ:1.0003,bossHp:6,bossAtk:1.8,bossExp:8,finHp:11,finAtk:2.5,finExp:60,eInt:1.6,bInt:1.4,regen:.2,presMul:1.25,gK:1.8};
const MUL=new Set(['atk','hp','spd','heal','exp','patk','pexp','aggro','skp']);
const CL={
 guerrero:{n:'Guerrero',unlock:0,tpl:'helm',atk:4,hp:40,int:1.2,heal:0,aggro:3,role:'Primera línea: atrae a los enemigos y golpea.',
  pal:{H:'#9aa4b0',h:'#6b7480',C:'#c0392b',c:'#8e2a20',A:'#f1c40f',W:'#dfe6ee'},
  nodes:[
  {id:'r',n:'Instrucción marcial',d:'+20% ataque, +15% vida',max:25,c:5,g:1.35,fx:{atk:.2,hp:.15}},
  {id:'a1',br:'a',req:'r',n:'Escudo de roble',d:'+25% vida',max:20,c:30,g:1.4,fx:{hp:.25}},
  {id:'a2',br:'a',req:'a1',n:'Juramento de acero',d:'+2% reducción de daño del grupo',max:15,c:220,g:1.45,fx:{pdr:.02}},
  {id:'ea',br:'a',req:'a2',evo:1,n:'Caballero',d:'Vida x3, ataque x1.5, +15% reducción de daño del grupo y atrae aún más los ataques',max:1,c:6000,fx:{hp:3,atk:1.5,pdr:.15,aggro:2.5},pal:{H:'#e8eef5',h:'#a9b6c4',C:'#2f5fd0',c:'#1f3f90',A:'#f1c40f',W:'#ffffff'}},
  {id:'b1',br:'b',req:'r',n:'Filo afilado',d:'+25% ataque',max:20,c:30,g:1.4,fx:{atk:.25}},
  {id:'b2',br:'b',req:'b1',n:'Sed de sangre',d:'+3% crítico, +10% daño crítico',max:15,c:220,g:1.45,fx:{crit:.03,critd:.1}},
  {id:'eb',br:'b',req:'b2',evo:1,n:'Berserker',d:'Ataque x3, velocidad x1.3, cada golpe le cura un 3% de su vida',max:1,c:6000,fx:{atk:3,spd:1.3,lifesteal:.03},pal:{H:'#5a3a2a',h:'#3a241a',C:'#7a1010',c:'#4a0808',A:'#e67e22',W:'#c8c8c8'}},
  {id:'s',br:'s',req:'r',n:'Técnica',d:'-4% recarga y +10% potencia de su habilidad',max:15,c:20,g:1.45,fx:{skcd:.04,skp:.1}}]},
 ladron:{n:'Ladrón',unlock:1,tpl:'band',atk:3,hp:25,int:.7,heal:0,crit:.15,aggro:1.5,dodge:.1,role:'Rápido, esquivo y crítico. Roba EXP extra.',
  pal:{H:'#2e9e4f',h:'#1e6e35',C:'#3c8f4a',c:'#2a6334',A:'#d4a017',W:'#cfd8dc'},
  nodes:[
  {id:'r',n:'Manos rápidas',d:'+8% velocidad, +15% ataque',max:25,c:40,g:1.36,fx:{spd:.08,atk:.15}},
  {id:'a1',br:'a',req:'r',n:'Paso sombrío',d:'+2% esquiva de todo el grupo',max:15,c:200,g:1.45,fx:{pdodge:.02}},
  {id:'a2',br:'a',req:'a1',n:'Kunai envenenado',d:'+25% ataque, +3% crítico',max:20,c:1500,g:1.45,fx:{atk:.25,crit:.03}},
  {id:'ea',br:'a',req:'a2',evo:1,n:'Ninja',d:'Ataca dos veces, ataque x2, velocidad x1.4',max:1,c:4e4,fx:{double:1,atk:2,spd:1.4},pal:{H:'#2b2b3a',h:'#1a1a24',C:'#3a2f5a',c:'#241c3a',A:'#c0392b',W:'#b0bec5'}},
  {id:'b1',br:'b',req:'r',n:'Ojo avizor',d:'+10% EXP',max:20,c:200,g:1.45,fx:{exp:.1}},
  {id:'b2',br:'b',req:'b1',n:'Bolsa sin fondo',d:'+12% EXP, +15% ataque',max:20,c:1500,g:1.45,fx:{exp:.12,atk:.15}},
  {id:'eb',br:'b',req:'b2',evo:1,n:'Saqueador',d:'EXP x2.5, ataque x1.5',max:1,c:4e4,fx:{exp:2.5,atk:1.5},pal:{H:'#8a5a2b',h:'#5e3c1c',C:'#a0703a',c:'#6e4a24',A:'#ffd700',W:'#ffe9a8'}},
  {id:'s',br:'s',req:'r',n:'Técnica',d:'-4% recarga y +10% potencia de su habilidad',max:15,c:150,g:1.45,fx:{skcd:.04,skp:.1}}]},
 blanco:{n:'Mago Blanco',unlock:2,tpl:'hood',atk:2,hp:22,int:1.5,heal:.08,aggro:1,role:'Cura al aliado más herido cuando baja del 70%.',
  pal:{H:'#f4f4f4',h:'#c9c9d6',C:'#f4f4f4',c:'#c9c9d6',A:'#d23c3c',W:'#c49a6c'},
  nodes:[
  {id:'r',n:'Plegaria',d:'+15% curación, +15% vida',max:25,c:400,g:1.38,fx:{heal:.15,hp:.15}},
  {id:'a1',br:'a',req:'r',n:'Cura mayor',d:'+20% curación',max:15,c:3000,g:1.45,fx:{heal:.2}},
  {id:'a2',br:'a',req:'a1',n:'Escudo sacro',d:'+1,5% reducción de daño del grupo',max:15,c:2e4,g:1.5,fx:{pdr:.015}},
  {id:'ea',br:'a',req:'a2',evo:1,n:'Sumo Sacerdote',d:'Curación x2, resucita a un aliado caído (50%) una vez por combate',max:1,c:5e5,fx:{heal:2,revive:1},pal:{H:'#fff6d5',h:'#e0c070',C:'#fff6d5',c:'#e0c070',A:'#f1c40f',W:'#f1c40f'}},
  {id:'b1',br:'b',req:'r',n:'Bendición',d:'+6% ataque de todo el grupo',max:20,c:3000,g:1.45,fx:{patk:.06}},
  {id:'b2',br:'b',req:'b1',n:'Premonición',d:'+1% esquiva, +5% EXP del grupo',max:15,c:2e4,g:1.5,fx:{pdodge:.01,pexp:.05}},
  {id:'eb',br:'b',req:'b2',evo:1,n:'Oráculo',d:'Ataque del grupo x1.6, EXP x1.4',max:1,c:5e5,fx:{patk:1.6,pexp:1.4},pal:{H:'#bfe6ff',h:'#7fb4e0',C:'#bfe6ff',c:'#7fb4e0',A:'#6a5acd',W:'#9ad0ff'}},
  {id:'s',br:'s',req:'r',n:'Técnica',d:'-4% recarga y +10% potencia de su habilidad',max:15,c:1500,g:1.45,fx:{skcd:.04,skp:.1}}]},
 negro:{n:'Mago Negro',unlock:3,tpl:'hat',atk:12,hp:18,int:2,heal:0,aoe:1,aggro:1,role:'Conjuros que golpean a todos los enemigos (50% a los secundarios).',
  pal:{H:'#3b2f6b',h:'#2a2050',C:'#2a3f9a',c:'#1a2a6a',A:'#f1c40f',E:'#ffe14d',W:'#8b5a2b'},
  nodes:[
  {id:'r',n:'Piro',d:'+25% ataque',max:25,c:5000,g:1.38,fx:{atk:.25}},
  {id:'a1',br:'a',req:'r',n:'Hielo eterno',d:'+25% ataque',max:20,c:4e4,g:1.45,fx:{atk:.25}},
  {id:'a2',br:'a',req:'a1',n:'Concentración',d:'+4% crítico, +15% daño crítico',max:15,c:3e5,g:1.5,fx:{crit:.04,critd:.15}},
  {id:'ea',br:'a',req:'a2',evo:1,n:'Archimago',d:'Ataque x4',max:1,c:8e6,fx:{atk:4},pal:{H:'#1a1a3a',h:'#0e0e24',C:'#5a1a8a',c:'#3a0e5a',A:'#7fffd4',E:'#7fffd4',W:'#7fffd4'}},
  {id:'b1',br:'b',req:'r',n:'Maldición',d:'El enemigo hace un 2% menos de daño',max:15,c:4e4,g:1.45,fx:{weaken:.02}},
  {id:'b2',br:'b',req:'b1',n:'Drenaje',d:'+8% ataque del grupo',max:20,c:3e5,g:1.5,fx:{patk:.08}},
  {id:'eb',br:'b',req:'b2',evo:1,n:'Brujo',d:'Ataque del grupo x1.5, enemigo -20% de daño',max:1,c:8e6,fx:{patk:1.5,weaken:.2},pal:{H:'#2a0a2a',h:'#180418',C:'#1a1a1a',c:'#0a0a0a',A:'#7cfc00',E:'#ff3030',W:'#7cfc00'}},
  {id:'s',br:'s',req:'r',n:'Técnica',d:'-4% recarga y +10% potencia de su habilidad',max:15,c:2e4,g:1.45,fx:{skcd:.04,skp:.1}}]},
 rojo:{n:'Mago Rojo',unlock:4,tpl:'hat',atk:6,hp:30,int:1.1,heal:.04,aggro:2,role:'Mezcla espada y magia: daña y cura.',
  pal:{H:'#c0392b',h:'#8e2a20',C:'#c0392b',c:'#8e2a20',A:'#ffffff',E:'#ffe14d',W:'#dfe6ee'},
  nodes:[
  {id:'r',n:'Esgrima arcana',d:'+15% ataque, +15% curación',max:25,c:6e4,g:1.38,fx:{atk:.15,heal:.15}},
  {id:'a1',br:'a',req:'r',n:'Celeridad rúnica',d:'+6% velocidad',max:15,c:5e5,g:1.5,fx:{spd:.06}},
  {id:'a2',br:'a',req:'a1',n:'Hechizo doble',d:'+3% crítico, +10% ataque del grupo',max:15,c:4e6,g:1.5,fx:{crit:.03,patk:.1}},
  {id:'ea',br:'a',req:'a2',evo:1,n:'Mago Carmesí',d:'Lanza dos veces, ataque del grupo x1.5',max:1,c:1e8,fx:{double:1,patk:1.5},pal:{H:'#8b0000',h:'#5a0000',C:'#5a0010',c:'#3a0008',A:'#ffd700',E:'#ffd700',W:'#ffd700'}},
  {id:'b1',br:'b',req:'r',n:'Estocada',d:'+30% ataque',max:20,c:5e5,g:1.5,fx:{atk:.3}},
  {id:'b2',br:'b',req:'b1',n:'Duelo',d:'+20% daño crítico, +4% crítico',max:15,c:4e6,g:1.5,fx:{critd:.2,crit:.04}},
  {id:'eb',br:'b',req:'b2',evo:1,n:'Espadachín Arcano',d:'Ataque x4, +20% crítico',max:1,c:1e8,fx:{atk:4,crit:.2},pal:{H:'#e74c3c',h:'#a8322a',C:'#34495e',c:'#22303e',A:'#ecf0f1',E:'#ffe14d',W:'#ecf0f1'}},
  {id:'s',br:'s',req:'r',n:'Técnica',d:'-4% recarga y +10% potencia de su habilidad',max:15,c:2.5e5,g:1.45,fx:{skcd:.04,skp:.1}}]}
};
const SK={
 guerrero:{base:{k:'taunt',n:'Provocar',cd:12,d:'Atrae todos los ataques 6 s y recibe la mitad de daño'},ea:{k:'wall',n:'Muralla',cd:12,d:'Provocar, y todo el grupo recibe un 30% menos de daño durante 8 s'},eb:{k:'fury',n:'Golpe furioso',cd:10,d:'Golpe de 5x ataque que además le cura un 20%'}},
 ladron:{base:{k:'steal',n:'Robar',cd:10,d:'Golpe doble que roba EXP extra y a veces un objeto'},ea:{k:'shuriken',n:'Lluvia de shuriken',cd:9,d:'3x ataque a todos los enemigos'},eb:{k:'loot',n:'Saqueo',cd:10,d:'Robar mejorado: más EXP y más probabilidad de objeto'}},
 blanco:{base:{k:'curaga',n:'Curaga',cd:14,d:'Cura a todo el grupo y levanta a un aliado caído'},ea:{k:'aleluya',n:'Aleluya',cd:14,d:'Cura a todo el grupo y levanta a todos los caídos'},eb:{k:'bless',n:'Bendición',cd:14,d:'Cura al grupo y sube su ataque un 50% durante 8 s'}},
 negro:{base:{k:'elem',n:'Piro/Hielo/Electro',cd:10,d:'Alterna elementos: 4x ataque a todos los enemigos'},ea:{k:'meteor',n:'Meteoro',cd:12,d:'8x ataque a todos los enemigos'},eb:{k:'drain',n:'Drenaje',cd:10,d:'4x ataque a todos y cura al grupo un 10%'}},
 rojo:{base:{k:'dbl',n:'Magia doble',cd:12,d:'Sus 2 siguientes acciones cuentan doble'},ea:{k:'dbl3',n:'Magia triple',cd:12,d:'Sus 3 siguientes acciones cuentan doble'},eb:{k:'thrust',n:'Estocada',cd:10,d:'Golpe crítico garantizado de 6x ataque'}}};
const ELN=['Piro','Hielo','Electro'],SKAUTO=3;
const GEN=[
 {id:'exp',n:'Sabiduría',d:'EXP x1.25',max:300,c:10,g:1.55},
 {id:'atk',n:'Fuerza del grupo',d:'Ataque x1.15',max:400,c:8,g:1.42},
 {id:'hp',n:'Vitalidad',d:'Vida x1.15',max:400,c:8,g:1.42},
 {id:'spd',n:'Celeridad',d:'+4% velocidad de acción',max:25,c:60,g:1.7},
 {id:'crit',n:'Golpe certero',d:'+1% probabilidad de crítico',max:30,c:40,g:1.5},
 {id:'regen',n:'Respiro',d:'+5% vida recuperada tras cada combate (los caídos se levantan con ella)',max:10,c:30,g:1.8}];
const PERM=[
 {id:'mem',n:'Memoria ancestral',d:'EXP x1.5 para siempre',max:60,c:1,g:1.9},
 {id:'nova',n:'Fuerza de Nova',d:'Ataque y vida x1.3 para siempre',max:60,c:1,g:1.9},
 {id:'her',n:'Herencia',d:'Empiezas cada renacer con EXP (x6 por nivel)',max:12,c:2,g:2.2},
 {id:'off',n:'Sueño reparador',d:'+15% de EXP mientras no juegas (base 25%)',max:5,c:2,g:2},
 {id:'auto',n:'Límite automático',d:'El Límite se lanza solo cuando se llena',max:1,c:3,g:1},
 {id:'time',n:'Reloj de arena',d:'Desbloquea velocidad x4',max:1,c:5,g:1}];
const ZONES=[
 {n:'Pradera Esmeralda',en:[['slime','Limo',{B:'#5ccf5c',b:'#2f8f3f',L:'#b6ffb0',E:'#111',M:'#1a4a1a'}],['bat','Murciélago',{B:'#8e5cc4',b:'#5a3a80',E:'#ffeb3b',M:'#2a1a40'}],['imp','Duende',{B:'#d86a3a',b:'#9a4422',C:'#5a7a2a',E:'#fff',M:'#3a1a0a'}]],
  boss:{10:['slimeking','Rey Limo',{B:'#f1c40f',b:'#b8860b',L:'#fff6a0',E:'#111',M:'#5a3a00'}],20:['golem','Gólem de Musgo',{B:'#6a8a4a',b:'#3f5a2a',L:'#a8d080',E:'#ff5050',M:'#2a3a1a'}]}},
 {n:'Bosque Umbrío',en:[['imp','Trasgo',{B:'#4a7a3a',b:'#2f5224',C:'#5a3a2a',E:'#ff0',M:'#1a2a10'}],['bat','Murciélago umbrío',{B:'#3a2a4a',b:'#22182e',E:'#ff3030',M:'#111'}],['eye','Ojo del pantano',{B:'#3f6b4a',b:'#24402c',L:'#d8f0c0',E:'#7a1a1a',M:'#111'}]],
  boss:{30:['knight','Caballero Errante',{B:'#8a96a8',b:'#5a6478',C:'#7a1a2a',L:'#d8b040',E:'#ff3020'}],40:['ent','Ent Marchito',{B:'#7a5a3a',b:'#4a3420',C:'#7a8a3a',L:'#a88060',E:'#7cfc00'}]}},
 {n:'Cavernas de Cristal',en:[['skel','Esqueleto',{B:'#e8e4d8',b:'#b0a890',E:'#4fc3f7',M:'#333'}],['slime','Limo de cristal',{B:'#6fd6ff',b:'#2f8fbf',L:'#e0f8ff',E:'#123',M:'#0a3a5a'}],['eye','Vigía',{B:'#5a4a8a',b:'#382c5a',L:'#e0e0ff',E:'#00bcd4',M:'#111'}]],
  boss:{50:['dragon','Basilisco de Cristal',{B:'#4fc3f7',b:'#1f7fa8',C:'#2a6a9a',L:'#e0f8ff',E:'#f03030',M:'#0a2a3a'}],60:['lich','Rey Liche de Cuarzo',{B:'#d8c8f0',b:'#9a88c0',C:'#3a1a5a',L:'#7fffd4',E:'#7fffd4',Y:'#e8b830'}]}},
 {n:'Fragua Volcánica',en:[['imp','Diablillo ígneo',{B:'#ff5a1f',b:'#b8320a',C:'#3a0a0a',E:'#ff0',M:'#2a0000'}],['golem','Roca fundida',{B:'#5a3a3a',b:'#3a2020',L:'#ff8a3a',E:'#ffeb3b',M:'#200'}],['bat','Ala de ceniza',{B:'#5a5a5a',b:'#333',E:'#ff6a00',M:'#111'}]],
  boss:{70:['dragon','Salamandra Ígnea',{B:'#ff7a1a',b:'#b84a0a',C:'#a8300a',L:'#ffd080',E:'#ffe14d',M:'#3a0a00'}],80:['golem','Coloso de Magma',{B:'#5a2a22',b:'#200a0a',L:'#ff7a10',E:'#ffeb3b',M:'#ff3000'}]}},
 {n:'Vacío de Nova',en:[['eye','Ojo del vacío',{B:'#2a0a4a',b:'#160626',L:'#b48cff',E:'#ff40c0',M:'#000'}],['skel','Espectro',{B:'#7a6aaa',b:'#4a3a7a',E:'#ff40c0',M:'#111'}],['dragon','Wyrm estelar',{B:'#1a1a5a',b:'#0e0e34',L:'#8ab4ff',E:'#ffeb3b',M:'#000'}]],
  boss:{90:['knight','Heraldo del Vacío',{B:'#5a4a9a',b:'#22184a',C:'#2a0a4a',L:'#ff9cf0',E:'#7fffd4'}],100:['nova','Nova Primordial',{B:'#1a0a3a',b:'#0a0420',L:'#ffe680',E:'#ff3dbb',A:'#fff3a0',M:'#000'}]}}];

let S,R,P;
function fresh(){return{v:1,exp:0,stage:1,best:0,bestEver:0,prestige:0,frags:0,gen:{},tree:{},perm:{},auto:true,speed:1,won:false,limit:0,kills:0,deaths:0,boss:0,eps:0,last:Date.now(),play:0,ach:{},seen:{},dlg:true,towerBest:0,limits:0,totalExp:0,mv:.5,sv:.6,bm:1,inv:[],uid:1,runBoss:{}}}
const lv=(o,k)=>(o&&o[k])||0;
const cost=(u,l,k)=>Math.ceil(u.c*Math.pow(u.g||1,l*(k||BAL.gK)));
const unlocked=()=>Object.keys(CL).filter(k=>CL[k].unlock<=S.prestige);
const isBoss=s=>s%10===0;
const presReq=()=>Math.min(20+15*S.prestige,100);
const fragGain=()=>S.best<presReq()?0:Math.floor(Math.pow(1.45,Math.min(S.best,100)/10))+(S.best>=100?10:0)+Math.max(0,S.best-100);

const ABISMO={n:'Abismo Estelar',en:[['slime','Limo astral',{B:'#c04ae0',b:'#6a1a8a',L:'#ffc8ff',E:'#111',M:'#2a0a3a'}],['imp','Diablo estelar',{B:'#3ad0c0',b:'#1a7a70',C:'#1a1040',E:'#fff36a',M:'#000'}],['skel','Caballero óseo',{B:'#f0d890',b:'#a88a40',C:'#2a1040',E:'#ff40c0',M:'#111'}],['eye','Ojo del abismo',{B:'#a01a3a',b:'#5a0a1a',L:'#ffe0e8',E:'#30e0ff',M:'#000'}],['bat','Ala del abismo',{B:'#2a1a5a',b:'#120a2a',E:'#ff40c0',M:'#000'}]]};
const ALLBOSS=()=>ZONES.flatMap(Z=>Object.keys(Z.boss).sort((a,b)=>a-b).map(k=>Z.boss[k]));
function enemyFor(s){
 const tower=s>100,z=tower?5:Math.min(4,Math.floor((s-1)/20)),Z=tower?ABISMO:ZONES[z],fin=s===100,bo=isBoss(s);
 let d;if(tower){if(bo){const b=ALLBOSS()[(s/10-1)%10];d=[b[0],b[1]+' Ω',b[2]]}else d=Z.en[(s*7+Math.floor(s/3))%Z.en.length]}else d=bo?Z.boss[s]:Z.en[(s*7+Math.floor(s/3))%3];
 const m=fin?[BAL.finHp,BAL.finAtk,BAL.finExp]:bo?[BAL.bossHp*(tower?1.6:1),BAL.bossAtk,BAL.bossExp]:[1,1,1];
 const sc=Math.min(s,100),q=(sc-1)**2,ex=Math.max(0,s-100),tw=x=>Math.pow(x,ex);
 const hp=BAL.eHp*BAL.eHpG**(sc-1)*BAL.hQ**q*m[0]*tw(1.3);
 return{k:d[0],n:d[1],pal:d[2],boss:bo,fin,tower,hp,max:hp,atk:BAL.eAtk*BAL.eAtkG**(sc-1)*BAL.aQ**q*m[1]*tw(1.26),exp:BAL.eExp*BAL.eExpG**(sc-1)*BAL.xQ**q*m[2]*tw(1.24),int:bo?BAL.bInt:BAL.eInt,z};
}
function heroStats(id){
 const c=CL[id],t=S.tree[id]||{};
 const h={id,n:c.n,atk:c.atk,hp:c.hp,int:c.int,heal:c.heal,crit:c.crit||.05,critd:1.5,spd:1,exp:1,double:false,revive:false,aoe:!!c.aoe,aggro:c.aggro||1,dodge:c.dodge||0,ls:0,skcd:0,skp:1,pal:c.pal,tpl:c.tpl,evo:null,p:{patk:1,pexp:1,pdr:0,pdodge:0,weaken:0,lifesteal:0}};
 for(const nd of c.nodes){const l=t[nd.id]||0;if(!l)continue;
  for(const [k,v] of Object.entries(nd.fx)){
   if(k==='double'||k==='revive'){h[k]=true;continue}
   if(MUL.has(k)){const f=nd.evo?v:Math.pow(1+v,l);if(k in h.p)h.p[k]*=f;else h[k]*=f}
   else{const a=nd.evo?v:v*l;if(k in h.p)h.p[k]+=a;else h[k]+=a}}
  if(nd.evo){h.n=nd.n;h.pal=nd.pal;h.evo=nd.id}}
 h.sk=SK[id][h.evo||'base'];h.skCdF=h.sk.cd*Math.max(.35,1-h.skcd);
 for(const it of S.inv||[]){if(it.eq!==id)continue;if(it.slot==='w')h.atk*=1+it.v;if(it.slot==='a'){h.hp*=1+it.v;h.p.pdr+=it.dr}}
 return h}
function party(){
 const hs=unlocked().map(heroStats);
 let patk=1,pexp=1,pdr=0,pdodge=0,weaken=0,ls=0,rev=false;
 for(const h of hs){patk*=h.p.patk;pexp*=h.p.pexp*h.exp;pdr+=h.p.pdr;pdodge+=h.p.pdodge;weaken+=h.p.weaken;h.ls=h.p.lifesteal}
 const g=S.gen,pm=S.perm;
 const gAtk=1.15**lv(g,'atk')*1.3**lv(pm,'nova')*patk,gHp=1.15**lv(g,'hp')*1.3**lv(pm,'nova');
 const rel=(S.inv||[]).filter(i=>i.eq==='rel'),rv=k=>rel.filter(i=>i.k===k).reduce((a,i)=>a+i.v,0);pexp*=1+rv('exp');
 const spd=(1+.04*lv(g,'spd'))*(1+rv('spd')),crit=.01*lv(g,'crit')+rv('crit');
 for(const h of hs){h.atkF=h.atk*gAtk;h.intF=h.int/(spd*h.spd);h.critF=Math.min(.9,h.crit+crit);h.healF=Math.min(.6,h.heal*3);h.hpF=h.hp*gHp}
 const hp=hs.reduce((a,h)=>a+h.hpF,0);
 const exp=(1+.03*Object.keys(S.ach||{}).length)*1.25**lv(g,'exp')*1.5**lv(pm,'mem')*BAL.presMul**S.prestige*pexp;
 const dps=hs.reduce((a,h)=>a+h.atkF*(1+h.critF*(h.critd-1))*(h.double?2:1)*(h.healF?.6:1)/h.intF,0);
 return{hs,hp,exp,dr:Math.min(.75,pdr),dodge:Math.min(.5,pdodge),weaken:Math.min(.6,weaken),ls,rev,regen:BAL.regen+.05*lv(g,'regen'),dps,limG:1+rv('lim')};
}
function ev(t,a,b,c,d){R.ev.push({t,a,b,c,d})}
const alive=()=>R.hp.map((v,i)=>v>0?i:-1).filter(i=>i>=0);
function recalc(){const old=P?P.hs.map(h=>h.hpF):[];P=party();if(R){R.hp=P.hs.map((h,i)=>{if(i>=R.hp.length||!old[i])return h.hpF;return R.hp[i]<=0?0:Math.min(h.hpF,h.hpF*R.hp[i]/old[i])});R.t.length=P.hs.length;P.hs.forEach((h,i)=>{if(R.cd[i]==null)R.cd[i]=h.skCdF*.5})}}
function encounter(s){const base=enemyFor(s);if(base.boss)return[base];const Z=base.tower?ABISMO:ZONES[base.z],r1=hash1(s*13+7),r2=hash1(s*31+3);
 let n=s<3?1:r1<.34?1:r1<.75?2:3;const kinds=[];const a=Math.floor(r2*3);for(let i=0;i<n;i++)kinds.push(Z.en[(a+(hash1(s*7+i*11)<.5?0:i))%Z.en.length]);
 const hm=[1,1.3,1.6][n-1]/n,am=[1,.7,.55][n-1],xm=[1,1.25,1.5][n-1]/n;
 const cnt={};kinds.forEach(k=>cnt[k[1]]=(cnt[k[1]]||0)+1);const seen={};
 return kinds.map(k=>{const e=Object.assign({},base,{k:k[0],pal:k[2]});e.hp=e.max=base.max*hm*(.85+hash1(s+k[1].length)*.3);e.atk=base.atk*am;e.exp=base.exp*xm;seen[k[1]]=(seen[k[1]]||0)+1;e.n=k[1]+(cnt[k[1]]>1?' '+'ABC'[seen[k[1]]-1]:'');e.int=base.int*(.85+hash1(s*3+seen[k[1]])*.3);return e})}
function hash1(x){x=Math.sin(x*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function initRun(){R={hp:[],es:[],et:[],t:[],cd:[],rdy:[],dbl:[],el:0,buf:{taunt:-1,tauntT:0,wall:0,atkUp:0},spawn:.3,ev:[],revUsed:false,earn:0,epsT:0};P=null;recalc();R.hp=P.hs.map(h=>h.hpF);R.cd=P.hs.map(h=>h.skCdF*.5);R.es=encounter(S.stage);R.e=R.es[0]}
function spawn(){R.fx=0;R.es=encounter(S.stage);R.e=R.es[0];R.et=R.es.map(()=>Math.random()*.4);R.revUsed=false;ev('spawn')}
const eAlive=()=>R.es.map((e,j)=>e.hp>0?j:-1).filter(j=>j>=0);
function step(dt){
 S.play+=dt;R.epsT+=dt;if(R.epsT>=5){S.eps=S.eps?S.eps*.7+R.earn/R.epsT*.3:R.earn/R.epsT;R.earn=0;R.epsT=0}
 if(R.spawn>0){R.spawn-=dt;if(R.spawn<=0)spawn();return}
 const Bf=R.buf;if(Bf.tauntT>0)Bf.tauntT-=dt;if(Bf.wall>0)Bf.wall-=dt;if(Bf.atkUp>0)Bf.atkUp-=dt;
 for(let i=0;i<P.hs.length;i++){if(R.hp[i]<=0)continue;if(R.cd[i]>0)R.cd[i]-=dt;else{R.rdy[i]=(R.rdy[i]||0)+dt;if(R.rdy[i]>=SKAUTO)useSkill(i);if(R.spawn>0)return}}
 for(let i=0;i<P.hs.length;i++){if(R.hp[i]<=0){R.t[i]=0;continue}const h=P.hs[i];R.t[i]=(R.t[i]||0)+dt;
  while(R.t[i]>=h.intF){R.t[i]-=h.intF;act(h,i);if(R.spawn>0)return}}
 for(let j=0;j<R.es.length;j++){const e=R.es[j];if(e.hp<=0)continue;R.et[j]=(R.et[j]||0)+dt;
  if(R.et[j]>=e.int){R.et[j]-=e.int;enemyAttack(e,j);if(R.spawn>0)return}}
 if(S.limit>=1&&lv(S.perm,'auto'))useLimit();
}
function pickTarget(){const al=alive();let tot=0;for(const i of al)tot+=P.hs[i].aggro;let r=Math.random()*tot;for(const i of al){r-=P.hs[i].aggro;if(r<=0)return i}return al[0]}
function enemyAttack(e,j){const Bf=R.buf;let i=pickTarget();if(i==null)return;if(Bf.tauntT>0&&R.hp[Bf.taunt]>0)i=Bf.taunt;
 if(Math.random()<P.dodge+P.hs[i].dodge){ev('miss',i,j);return}
 const d=e.atk*(1-P.dr)*(1-P.weaken)*(Bf.tauntT>0&&i===Bf.taunt?.5:1)*(Bf.wall>0?.7:1);R.hp[i]-=d;S.limit=Math.min(1,S.limit+d/P.hs[i].hpF*.25*P.limG);ev('hurt',i,d,j);
 if(R.hp[i]<=0){R.hp[i]=0;ev('ko',i);if(!alive().length)die()}}
function act(h,i){
 if(h.revive&&!R.revUsed){const k=R.hp.findIndex(v=>v<=0);if(k>=0){R.revUsed=true;R.hp[k]=P.hs[k].hpF*.5;ev('revive',k,i);return}}
 if(h.healF>0){let w=-1,wr=.7;for(const k of alive()){const r=R.hp[k]/P.hs[k].hpF;if(r<wr){wr=r;w=k}}
  if(w>=0){const a=h.healF*P.hs[w].hpF;R.hp[w]=Math.min(P.hs[w].hpF,R.hp[w]+a);ev('heal',i,a,w);return}}
 const n=(h.double?2:1)*(R.dbl[i]>0?2:1),am=R.buf.atkUp>0?1.5:1;if(R.dbl[i]>0)R.dbl[i]--;
 for(let k=0;k<n&&R.spawn<=0;k++){const ea=eAlive();if(!ea.length)return;const cr=Math.random()<h.critF,d=h.atkF*am*(cr?h.critd:1);
  if(h.aoe){ea.forEach((j,q)=>hit(q===0?d:d*.5,i,cr,j))}else hit(d,i,cr,ea[0]);
  if(h.ls)R.hp[i]=Math.min(h.hpF,R.hp[i]+h.hpF*h.ls)}
 S.limit=Math.min(1,S.limit+.012*P.limG);
}
function useSkill(i){if(R.spawn>0||R.hp[i]<=0||R.cd[i]>0)return false;const ea=eAlive();if(!ea.length)return false;
 const h=P.hs[i],k=h.sk.k,p=h.skp,A=h.atkF*p*(R.buf.atkUp>0?1.5:1),Bf=R.buf;R.cd[i]=h.skCdF;R.rdy[i]=0;
 let name=h.sk.n;if(k==='elem'){name=ELN[R.el];R.el=(R.el+1)%3}ev('skill',i,name,k);
 const healAll=(f)=>{for(const q of alive())R.hp[q]=Math.min(P.hs[q].hpF,R.hp[q]+P.hs[q].hpF*f)};
 const rev=(all,f)=>{for(let q=0;q<R.hp.length;q++)if(R.hp[q]<=0){R.hp[q]=P.hs[q].hpF*f;ev('revive',q,i);if(!all)break}};
 switch(k){
 case'taunt':Bf.taunt=i;Bf.tauntT=6;break;
 case'wall':Bf.taunt=i;Bf.tauntT=6;Bf.wall=8;break;
 case'fury':hit(A*5,i,true,ea[0]);if(R.hp[i]>0)R.hp[i]=Math.min(h.hpF,R.hp[i]+h.hpF*.2);break;
 case'steal':case'loot':{const j=ea[0],e=R.es[j],g=e.exp*P.exp*.6*p*(k==='loot'?1.6:1);S.exp+=g;S.totalExp+=g;R.earn+=g;ev('steal',g,j);if(Math.random()<(k==='loot'?.22:.07))ev('loot',addItem(makeItem(S.stage,false)));hit(A*2,i,false,j);break}
 case'shuriken':ea.forEach(j=>hit(A*3,i,false,j));break;
 case'curaga':healAll(Math.min(.9,h.healF*1.5*p));rev(false,.3);break;
 case'aleluya':healAll(Math.min(.9,h.healF*1.5*p));rev(true,.5);break;
 case'bless':healAll(Math.min(.9,h.healF*1.2*p));Bf.atkUp=8;break;
 case'elem':ea.forEach(j=>hit(A*4,i,false,j));break;
 case'meteor':ea.forEach(j=>hit(A*8,i,true,j));break;
 case'drain':ea.forEach(j=>hit(A*4,i,false,j));healAll(.1);break;
 case'dbl':R.dbl[i]=2;break;case'dbl3':R.dbl[i]=3;break;
 case'thrust':hit(A*6*h.critd,i,true,ea[0]);break}
 return true}
function hit(d,i,cr,j){const e=R.es[j];if(!e||e.hp<=0)return;e.hp-=d;ev('dmg',i,d,cr,j);if(e.hp<=0)killE(j)}
function useLimit(){if(S.limit<1||R.spawn>0)return;S.limit=0;S.limits++;for(const k of alive())R.hp[k]=Math.min(P.hs[k].hpF,R.hp[k]+P.hs[k].hpF*.3);ev('limit');for(const j of eAlive())hit(P.dps*8,-1,true,j)}
function killE(j){const e=R.es[j];e.hp=0;const g=e.exp*P.exp;R.fx=(R.fx||0)+g;S.exp+=g;S.totalExp+=g;R.earn+=g;S.kills++;if(e.boss)S.boss++;ev('kill',g,e.boss,j);
 if(eAlive().length)return;
 S.best=Math.max(S.best,S.stage);S.bestEver=Math.max(S.bestEver,S.stage);
 if(e.boss){const first=!S.runBoss[S.stage];S.runBoss[S.stage]=1;if(e.fin||first||Math.random()<.3)ev('loot',addItem(makeItem(S.stage,e.fin)))}
 let fr=0;if(e.tower&&e.boss){fr=Math.ceil((S.stage-100)/10);S.frags+=fr}
 S.towerBest=Math.max(S.towerBest||0,S.stage>100?S.stage-100:0);
 const firstWin=e.fin&&!S.won;if(firstWin){S.won=true;ev('win')}
 if(e.boss)ev('victory',{exp:R.fx,boss:e.n,frags:fr,fin:e.fin});
 if(S.stage<100||S.won)S.stage++;
 P.hs.forEach((h,k)=>{R.hp[k]=R.hp[k]<=0?h.hpF*P.regen:Math.min(h.hpF,R.hp[k]+h.hpF*P.regen)});R.spawn=e.boss?3.4:.7;ev('clear')}
function die(){S.deaths++;ev('death',S.stage);S.stage=S.stage>100?101:1;R.hp=P.hs.map(h=>h.hpF);R.spawn=1.4}
function buyGen(id){const u=GEN.find(x=>x.id===id),l=lv(S.gen,id),c=cost(u,l);if(l>=u.max||S.exp<c)return false;S.exp-=c;S.gen[id]=l+1;recalc();return true}
function nodeState(hid,nd){
 const t=S.tree[hid]||{},l=t[nd.id]||0;
 if(l>=nd.max)return'max';
 if(nd.req&&!(t[nd.req]>=(nd.evo?5:1)))return'lock';
 if(nd.evo){const other=CL[hid].nodes.find(x=>x.evo&&x.id!==nd.id);if(t[other.id])return'closed'}
 return S.exp>=cost(nd,l)?'buy':'poor';
}
function buyNode(hid,nid){const nd=CL[hid].nodes.find(x=>x.id===nid);if(nodeState(hid,nd)!=='buy')return false;const t=S.tree[hid]=S.tree[hid]||{},l=t[nid]||0;S.exp-=cost(nd,l);t[nid]=l+1;recalc();return true}
function buyPerm(id){const u=PERM.find(x=>x.id===id),l=lv(S.perm,id),c=cost(u,l,1);if(l>=u.max||S.frags<c)return false;S.frags-=c;S.perm[id]=l+1;recalc();return true}
function prestige(){if(S.best<presReq())return false;S.frags+=fragGain();S.prestige++;
 const h=lv(S.perm,'her');S.exp=h?50*6**h:0;S.gen={};S.tree={};S.runBoss={};S.stage=1;S.best=0;S.limit=0;initRun();return true}
const evoCount=()=>Object.keys(S.tree).reduce((a,k)=>a+CL[k].nodes.filter(n=>n.evo&&S.tree[k][n.id]).length,0);
const ACH=[
 ['first','Primer paso','Vence a tu primer enemigo',()=>S.kills>=1],
 ['k100','Cazador','Vence a 100 enemigos',()=>S.kills>=100],
 ['k10k','Exterminador','Vence a 10.000 enemigos',()=>S.kills>=1e4],
 ['b1','Matajefes','Derrota a tu primer jefe',()=>S.boss>=1],
 ['b25','Azote de tiranos','Derrota a 25 jefes',()=>S.boss>=25],
 ['z2','Más allá de la pradera','Llega al Bosque Umbrío',()=>S.bestEver>=20],
 ['z3','Bajo tierra','Llega a las Cavernas de Cristal',()=>S.bestEver>=40],
 ['z4','Calor de fragua','Llega a la Fragua Volcánica',()=>S.bestEver>=60],
 ['z5','Al borde del vacío','Llega al Vacío de Nova',()=>S.bestEver>=80],
 ['evo','Nueva forma','Evoluciona a un héroe',()=>evoCount()>=1],
 ['evo3','Maestría','Ten tres evoluciones a la vez',()=>evoCount()>=3],
 ['p1','Renacido','Renace por primera vez',()=>S.prestige>=1],
 ['p5','Ciclo eterno','Renace 5 veces',()=>S.prestige>=5],
 ['party','Grupo completo','Reúne a los cinco héroes',()=>S.prestige>=4],
 ['lim','Rompelímites','Lanza el Límite 50 veces',()=>S.limits>=50],
 ['d10','Caer y levantarse','Cae derrotado 10 veces',()=>S.deaths>=10],
 ['m1','Millonario','Gana 1M de EXP en total',()=>S.totalExp>=1e6],
 ['t1','Leyenda viva','Gana 1T de EXP en total',()=>S.totalExp>=1e12],
 ['win','Rompe el ciclo','Derrota a la Nova Primordial',()=>S.won],
 ['t10','Más allá del Vacío','Alcanza el piso 10 del Abismo Estelar',()=>(S.towerBest||0)>=10],
 ['t50','Señor del Abismo','Alcanza el piso 50 del Abismo Estelar',()=>(S.towerBest||0)>=50]];
function checkAch(){const n=[];for(const[a,t,,f]of ACH)if(!S.ach[a]&&f()){S.ach[a]=1;n.push(t)}if(n.length)recalc();return n}
const RAR=[null,{n:'Común',c:'#eef0ff',m:1},{n:'Raro',c:'#5fb8ff',m:1.6},{n:'Épico',c:'#d08bff',m:2.5},{n:'Legendario',c:'#ffb13b',m:4}];
const WK={guerrero:['Espada','Hacha','Mandoble'],ladron:['Daga','Kunai','Puñal'],blanco:['Báculo','Cetro'],negro:['Vara','Bastón'],rojo:['Estoque','Florete']};
const ARMN=['Cota','Túnica','Peto','Capa','Coraza'];
const RELK={exp:'Anillo de sabiduría',crit:'Talismán del halcón',spd:'Broche del viento',lim:'Amuleto del límite'};
const ZSUF=['de Esmeralda','de Roble Umbrío','de Cuarzo','de Magma','del Vacío'];
function makeItem(st,fin){
 const z=Math.min(4,Math.floor((st-1)/20)),x=Math.random(),p4=.02+st*.001,p3=.1+st*.002,p2=.35;
 let r=x<p4?4:x<p4+p3?3:x<p4+p3+p2?2:1;if(fin)r=Math.max(r,3);
 const m=RAR[r].m,base=.2+.02*st,y=Math.random(),it={uid:S.uid++,r,st,eq:null};
 if(y<.45){const cls=unlocked(),c=cls[Math.floor(Math.random()*cls.length)],ks=WK[c];Object.assign(it,{slot:'w',cls:c,v:+(m*base).toFixed(2),n:ks[Math.floor(Math.random()*ks.length)]+' '+ZSUF[z]})}
 else if(y<.8)Object.assign(it,{slot:'a',v:+(m*base*.8).toFixed(2),dr:r*.01,n:ARMN[Math.floor(Math.random()*ARMN.length)]+' '+ZSUF[z]});
 else{const ks=Object.keys(RELK),k=ks[Math.floor(Math.random()*ks.length)],v={exp:m*base*.5,crit:r*.02,spd:r*.03,lim:r*.15}[k];Object.assign(it,{slot:'r',k,v:+v.toFixed(2),n:RELK[k]})}
 return it}
function itemPower(i){return i.slot==='a'?i.v+i.dr*5:i.slot==='r'?(i.k==='exp'?i.v:i.k==='lim'?i.v*.5:i.v*3):i.v}
function dissolveValue(i){return enemyFor(Math.max(1,Math.min(100,Math.max(i.st,S.best)))).exp*P.exp*i.r*3}
function dissolve(uid){const i=S.inv.findIndex(x=>x.uid===uid);if(i<0)return 0;const it=S.inv[i],g=dissolveValue(it);S.inv.splice(i,1);S.exp+=g;if(it.eq)recalc();return g}
function addItem(it){S.inv.push(it);if(S.inv.length>40){const free=S.inv.filter(x=>!x.eq&&x!==it).sort((a,b)=>itemPower(a)-itemPower(b));if(free.length)dissolve(free[0].uid)}return it}
function equip(uid,hid){const it=S.inv.find(x=>x.uid===uid);if(!it)return false;
 if(it.slot==='r'){if(it.eq==='rel'){it.eq=null}else{const on=S.inv.filter(x=>x.eq==='rel');if(on.length>=2)on.sort((a,b)=>itemPower(a)-itemPower(b))[0].eq=null;it.eq='rel'}recalc();return true}
 if(it.slot==='w'&&it.cls!==hid)return false;
 if(it.eq===hid){it.eq=null;recalc();return true}
 for(const o of S.inv)if(o.eq===hid&&o.slot===it.slot)o.eq=null;it.eq=hid;recalc();return true}
function autoEquip(){for(const hid of unlocked())for(const sl of['w','a']){const c=S.inv.filter(i=>i.slot===sl&&(sl==='a'||i.cls===hid)&&(!i.eq||i.eq===hid)).sort((a,b)=>itemPower(b)-itemPower(a))[0];if(c&&c.eq!==hid)equip(c.uid,hid)}
 const rs=S.inv.filter(i=>i.slot==='r').sort((a,b)=>itemPower(b)-itemPower(a));rs.forEach(i=>i.eq=null);rs.slice(0,2).forEach(i=>i.eq='rel');recalc()}
//LOGIC-END
if(typeof module!=='undefined')module.exports={useSkill,encounter,BAL,ACH,checkAch,autoEquip,get S(){return S},set S(v){S=v},get R(){return R},get P(){return P},fresh,initRun,step,buyGen,buyNode,buyPerm,prestige,nodeState,CL,GEN,PERM,cost,lv,presReq,fragGain,useLimit};
