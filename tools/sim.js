const G=require('../src/logic.js');Object.assign(G.BAL,JSON.parse(process.argv[3]||'{}'));
G.S=G.fresh();G.initRun();
let t=0,dt=0.1,mark={},lastP=0,log=[];
const H=24*3600*Number(process.argv[2]||10);
while(t<H){
  G.step(dt);if(G.R.ev.some(e=>e.t==='loot'))G.autoEquip();G.R.ev.length=0;t+=dt;
  if(Math.round(t/dt)%10===0){
    G.useLimit();
    // buy cheapest
    for(let k=0;k<50;k++){
      let best=null;
      for(const u of G.GEN){const l=G.lv(G.S.gen,u.id);if(l<u.max){const c=G.cost(u,l);if(!best||c<best.c)best={c,f:()=>G.buyGen(u.id)}}}
      for(const hid of Object.keys(G.CL)){if(G.CL[hid].unlock>G.S.prestige)continue;for(const nd of G.CL[hid].nodes){const s=G.nodeState(hid,nd);if(s==='buy'||s==='poor'){if(nd.evo&&nd.id==='eb')continue;const c=G.cost(nd,(G.S.tree[hid]||{})[nd.id]||0);if(!best||c<best.c)best={c,f:()=>G.buyNode(hid,nd.id)}}}}
      if(!best||best.c>G.S.exp)break;best.f();
    }
    const S=G.S;
    if(S.best>=G.presReq()&& (S.prestige<5 || S.best>=100 || (t-lastP)>3600*1.5)){log.push(`P${S.prestige+1} @${(t/60).toFixed(0)}min best=${S.best} frags+${G.fragGain()} deaths=${S.deaths}`);G.prestige();lastP=t;
      for(let k=0;k<20;k++){let b=null;for(const u of G.PERM){const l=G.lv(S.perm,u.id);if(l<u.max){const c=G.cost(u,l,1);if(!b||c<b.c)b={c,id:u.id}}}if(!b||b.c>G.S.frags)break;G.buyPerm(b.id)}}
    const key=`p${G.S.prestige}-b${Math.floor(G.S.best/10)*10}`;
    if(!mark[key]){mark[key]=1;log.push(`${key} @${(t/60).toFixed(1)}min`)}
    if(G.S.won){log.push('WON @'+(t/3600).toFixed(2)+'h prestiges='+G.S.prestige);break}
  }
}
console.log(log.join('\n'));
