const AU={ctx:null,cur:null,timer:null};
function auInit(){if(AU.ctx)return;try{const C=window.AudioContext||window.webkitAudioContext,c=AU.ctx=new C();AU.mg=c.createGain();AU.sg=c.createGain();
 const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3.5;AU.mg.connect(comp);AU.sg.connect(comp);comp.connect(c.destination);
 const len=c.sampleRate*2.4,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
 const rv=c.createConvolver();rv.buffer=ir;const wet=c.createGain();wet.gain.value=.32;AU.bus=c.createGain();AU.bus.connect(AU.mg);AU.bus.connect(rv);rv.connect(wet);wet.connect(AU.mg);
 const pw=d=>{const n=40,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)im[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*d);return c.createPeriodicWave(re,im)};AU.p25=pw(.25);AU.p12=pw(.125);
 const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),na=nb.getChannelData(0);for(let i=0;i<na.length;i++)na[i]=Math.random()*2-1;AU.noise=nb;auVol()}catch(e){AU.ctx=null}}
function auVol(){if(!AU.ctx)return;AU.mg.gain.value=(S.mv??.5)*.55;AU.sg.gain.value=(S.sv??.6)*.5}
const NOTE={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
const hz=n=>{const m=n.match(/^([A-G]#?)(\d)$/);return 440*2**((NOTE[m[1]]+(+m[2]+1)*12-69)/12)};
function osc(f,t,d,type,v,dest,slide,det){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();if(type==='p25')o.setPeriodicWave(AU.p25);else if(type==='p12')o.setPeriodicWave(AU.p12);else o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v,t+Math.max(.01,d*.6));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.03)}
function noise(t,d,v,dest,hp,lp){const c=AU.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type=lp?'lowpass':'highpass';f.frequency.value=lp||hp||800;s.buffer=AU.noise;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(dest);s.start(t,Math.random()*.5,d+.05)}
function drum(k,t){const d=AU.bus;if(k==='k'){osc(150,t,.16,'sine',.55,d,40)}if(k==='s'){noise(t,.14,.32,d,1200);osc(190,t,.08,'triangle',.18,d,120)}if(k==='h'){noise(t,.035,.1,d,7000)}if(k==='o'){noise(t,.16,.08,d,6000)}if(k==='c'){noise(t,.7,.16,d,4000)}}
const sLast={};
function sfx(k){if(!AU.ctx||!(S.sv>0))return;const now=AU.ctx.currentTime;if(sLast[k]&&now-sLast[k]<.06)return;sLast[k]=now;const d=AU.sg,t=now+.01;
 switch(k){
 case'hit':noise(t,.07,.4,d,1800);osc(260,t,.07,'p25',.12,d,110);break;
 case'magic':noise(t,.25,.25,d,500);osc(880,t,.25,'triangle',.12,d,220);osc(440,t+.03,.22,'p25',.06,d,180);break;
 case'crit':noise(t,.12,.55,d,900);osc(700,t,.12,'p25',.15,d,180);osc(1400,t+.02,.1,'square',.06,d,500);break;
 case'hurt':osc(170,t,.18,'sawtooth',.2,d,55);noise(t,.14,.3,d,250);break;
 case'heal':[0,4,7,12,16].forEach((s,i)=>osc(hz('E5')*2**(s/12),t+i*.045,.25,'triangle',.16,d));break;
 case'kill':osc(523,t,.08,'p25',.12,d);osc(784,t+.06,.14,'p25',.12,d);break;
 case'buy':osc(988,t,.06,'p25',.1,d);osc(1319,t+.05,.1,'p25',.1,d);break;
 case'deny':osc(150,t,.12,'square',.1,d);break;
 case'move':osc(1400,t,.03,'p12',.07,d);break;
 case'ok':osc(880,t,.05,'p25',.1,d);osc(1760,t+.04,.08,'p25',.08,d);break;
 case'loot':['E6','B5','E6','G#6','B6'].forEach((n,i)=>osc(hz(n),t+i*.06,.25,'triangle',.15,d));break;
 case'limit':for(let i=0;i<8;i++)osc(196*2**(i/5),t+i*.035,.3,'sawtooth',.1,d);noise(t+.25,.7,.55,d,150);osc(60,t+.25,.7,'sine',.4,d,30);break;
 case'death':['E4','D#4','D4','C#4','C4'].forEach((n,i)=>osc(hz(n),t+i*.18,.32,'p25',.13,d));break;
 case'revive':['C5','E5','G5','C6','E6','G6'].forEach((n,i)=>osc(hz(n),t+i*.06,.45,'triangle',.15,d));break;
 case'evo':['C5','G5','E5','C6','G5','E6','C7'].forEach((n,i)=>osc(hz(n),t+i*.07,.4,'p25',.09,d));break;
 case'ach':['A5','C#6','E6','A6'].forEach((n,i)=>osc(hz(n),t+i*.07,.32,'triangle',.17,d));break;
 case'boss':noise(t,.9,.35,d,80);osc(55,t,1,'sawtooth',.22,d,38);break;
 case'fanfare':[['G4',.12],['C5',.12],['E5',.12],['G5',.36],['E5',.12],['G5',.7]].reduce((tt,[n,l])=>{osc(hz(n),tt,l+.05,'p25',.13,d);osc(hz(n)*.5,tt,l+.05,'triangle',.18,d);return tt+l},t);break;
 case'prestige':for(let i=0;i<12;i++)osc(hz('C4')*2**(i*2/12),t+i*.06,.6,'triangle',.13,d);break}}
// ---- Original orchestral-style themes (synthesised) ----
function env(g,t,v,att,d,rel){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+Math.max(att,d-rel));g.gain.linearRampToValueAtTime(0,t+d+rel)}
function strings(f,t,d,v,att=.05,bright=5){const c=AU.ctx,g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(7000,f*bright);lp.Q.value=.4;env(g,t,v,att,d,.12);
 for(const dt of[-9,0,8]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+d+.2)}lp.connect(g);g.connect(AU.bus)}
function brass(f,t,d,v){const c=AU.ctx,g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.2;lp.frequency.setValueAtTime(f*1.2,t);lp.frequency.linearRampToValueAtTime(f*6,t+.07);lp.frequency.linearRampToValueAtTime(f*3.6,t+.25);env(g,t,v,.035,d,.09);
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(d>.5?f*.008:0,t+.35);lfo.connect(lg);lfo.start(t);lfo.stop(t+d+.2);
 for(const dt of[-6,5]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;lg.connect(o.frequency);o.connect(lp);o.start(t);o.stop(t+d+.2)}
 const sq=c.createOscillator();sq.type='square';sq.frequency.value=f/2;const sg=c.createGain();sg.gain.value=.25;sq.connect(sg);sg.connect(lp);sq.start(t);sq.stop(t+d+.2);lp.connect(g);g.connect(AU.bus)}
function flute(f,t,d,v){const c=AU.ctx,g=c.createGain(),o=c.createOscillator(),o2=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain();o.type='sine';o2.type='triangle';o.frequency.value=f;o2.frequency.value=f;lfo.frequency.value=5;lg.gain.value=f*.006;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
 const g2=c.createGain();g2.gain.value=.3;o2.connect(g2);g2.connect(g);o.connect(g);env(g,t,v,.07,d,.12);g.connect(AU.bus);[o,o2,lfo].forEach(x=>{x.start(t);x.stop(t+d+.2)})}
function harp(f,t,v){const c=AU.ctx,g=c.createGain(),o=c.createOscillator();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(g);g.connect(AU.bus);o.start(t);o.stop(t+1.2)}
function contra(f,t,d,v){const c=AU.ctx,g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;env(g,t,v,.012,d,.05);const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);const s=c.createOscillator();s.type='sine';s.frequency.value=f;const sg=c.createGain();sg.gain.value=.6;s.connect(sg);sg.connect(g);lp.connect(g);g.connect(AU.bus);[o,s].forEach(x=>{x.start(t);x.stop(t+d+.1)})}
function timp(f,t,v){const c=AU.ctx,g=c.createGain(),o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*1.05,t);o.frequency.exponentialRampToValueAtTime(f,t+.08);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g);g.connect(AU.bus);o.start(t);o.stop(t+1);noise(t,.12,v*.5,AU.bus,0,260)}
function snare(t,v){const c=AU.ctx,s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.7;s.buffer=AU.noise;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);s.connect(bp);bp.connect(g);g.connect(AU.bus);s.start(t,Math.random()*.5,.2);osc(200,t,.07,'triangle',v*.5,AU.bus,140)}
function crash(t,v){noise(t,1.8,v,AU.bus,5500)}
const FL={Bb:'A#',Eb:'D#',Ab:'G#',Db:'C#',Gb:'F#'};
const nn=n=>n.replace(/^(Bb|Eb|Ab|Db|Gb)/,m=>FL[m]);
const B=s=>s.trim().split(/\s+/).map(x=>{const[n,l]=x.split(':');return[n==='-'?'-':nn(n),+l]});
function chord(name){const m=name.match(/^([A-G][b#]?)(m?)$/);return{root:nn(m[1]),minor:!!m[2]}}
const SONGS={
 title:{bpm:84,lead:B('E5:1 -:.5 D5:.5 C5:1 B4:1 A4:2 E4:1 A4:1 B4:1.5 C5:.5 D5:1 C5:1 B4:3 -:1 C5:1 -:.5 B4:.5 A4:1 G4:1 F4:2 A4:1 C5:1 E5:1.5 D5:.5 B4:1 G#4:1 A4:4'),
  chords:'Am Am F F Dm Dm E E',inst:'flute',lv:.16,style:'harp'},
 battle:{bpm:160,lead:B(`D5:1.5 A4:.5 D5:.5 E5:.5 F5:1  E5:.5 D5:.5 C5:.5 D5:.5 A4:2  Bb4:1.5 C5:.5 D5:.5 F5:.5 Bb5:1  A5:.5 G5:.5 E5:.5 C5:.5 G5:2
  D5:1.5 A4:.5 D5:.5 E5:.5 F5:1  G5:.5 F5:.5 E5:.5 F5:.5 D5:2  F5:.5 G5:.5 A5:1 Bb5:1 C6:1  A5:3 -:1
  G5:1.5 Bb5:.5 A5:.5 G5:.5 F5:1  E5:.5 F5:.5 G5:1 D5:2  F5:1.5 A5:.5 G5:.5 F5:.5 E5:1  D5:.5 E5:.5 F5:1 A4:2
  Bb4:1 D5:1 F5:1 Bb5:1  C5:1 E5:1 G5:1 C6:1  C#6:1.5 A5:.5 E5:.5 G5:.5 C#5:1  A5:2 E5:1 C#5:1`),
  chords:'Dm Dm Bb C Dm Dm Bb A Gm Gm Dm Dm Bb C A A',inst:'brass',lv:.13,style:'drive',drums:'T.S.T.S.',fill:[7,15]},
 boss:{bpm:176,lead:B(`D5:.5 D5:.5 A4:.5 D5:.5 F#5:1 E5:.5 D5:.5  E5:.5 F#5:.5 G5:.5 A5:.5 B5:1 A5:1  G5:.5 F#5:.5 E5:.5 D5:.5 C#5:1 A4:1  B4:.5 C#5:.5 D5:.5 E5:.5 F#5:2
  G5:.5 G5:.5 F#5:.5 G5:.5 A5:1 D5:1  B5:.5 A5:.5 G5:.5 F#5:.5 E5:1 F#5:.5 G5:.5  A5:.5 F#5:.5 D5:.5 F#5:.5 E5:.5 C#5:.5 A4:.5 C#5:.5  D5:3 -:1
  F#5:.5 A5:.5 D6:.5 A5:.5 B5:1 A5:1  G5:.5 B5:.5 E6:.5 B5:.5 C#6:1 A5:1  D6:.5 C#6:.5 B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 D5:.5  C#5:.5 E5:.5 A5:.5 G5:.5 F#5:1 E5:1
  D5:.5 D5:.5 A4:.5 D5:.5 F#5:1 E5:.5 D5:.5  E5:.5 F#5:.5 G5:.5 A5:.5 B5:1 A5:1  A5:.5 B5:.5 C#6:.5 B5:.5 A5:1 C#6:1  D6:3 -:1`),
  chords:'D G A Bm G Em A D D E G A D G A D',inst:'brass',lv:.13,style:'march',drums:'TSS.TSSS',fill:[7,15]},
 final:{bpm:182,lead:B(`B4:.5 C5:.5 D#5:.5 E5:.5 G5:1 F#5:1  E5:.5 D#5:.5 E5:.5 F#5:.5 B5:2  C6:.5 B5:.5 A5:.5 G5:.5 F#5:1 D#5:1  E5:3 -:1
  E6:.5 D#6:.5 B5:.5 G5:.5 E5:1 F#5:1  G5:.5 A5:.5 B5:.5 C6:.5 B5:2  A5:.5 G5:.5 F#5:.5 E5:.5 D#5:1 F#5:1  E5:4`),
  chords:'Em C Am B Em C B Em',inst:'brass',lv:.13,style:'drive',drums:'T.S.TTS.',fill:[3,7]}};
function music(name){if(AU.cur===name||!AU.ctx)return;AU.cur=name;clearInterval(AU.timer);
 const sg=SONGS[name],b=60/sg.bpm,q=b/2,chs=sg.chords.split(' ').map(chord),bars=chs.length;
 const start=AU.ctx.currentTime+.15;let li=0,lt=start,step=0,st=start;
 const play=sg.inst==='flute'?flute:brass;
 AU.timer=setInterval(()=>{const now=AU.ctx.currentTime,ahead=now+.35;if(!(S.mv>0)){lt=Math.max(lt,now);st=Math.max(st,now);return}
  while(lt<ahead){const[n,l]=sg.lead[li%sg.lead.length];if(n!=='-'){const f=hz(n),d=l*b*.95;play(f,lt,d,sg.lv);if(sg.inst==='brass'){strings(f,lt,d,sg.lv*.35,.03,4);if(l>=1)strings(f/2,lt,d,sg.lv*.25,.04,3)}}lt+=l*b;li++}
  while(st<ahead){const bar=Math.floor(step/8)%bars,s8=step%8,C=chs[bar],r=hz(C.root+'2'),third=C.minor?3:4,tri=[0,third,7];
   if(s8===0){tri.forEach(i=>strings(r*4*2**(i/12),st,b*4*.98,sg.style==='harp'?.035:.028,.25,3))}
   if(sg.style==='harp'){const arp=[0,third,7,12,7+12,12,7,third];harp(r*4*2**(arp[s8]/12),st,.09);if(s8===0)contra(r,st,b*4*.95,.12)}
   else{const pat=sg.style==='march'?[0,0,12,0,7,0,12,7]:[0,12,0,12,0,12,10,12];contra(r*2**(pat[s8]/12),st,q*.75,.2);
    const os=[12,third+12,7+12,24,7+12,third+12,12,7+12];strings(r*4*2**(os[s8]/12),st,q*.55,.045,.012,5);
    const dch=sg.drums[s8],fill=sg.fill.includes(bar)&&s8>=4;
    if(dch==='T')timp(r*(C.root<'C'?1:1)*(r<70?2:1),st,.45);if(dch==='S'||fill)snare(st,fill?.16+.04*(s8-4):.22);
    if(s8===0&&(bar===0||bar===bars/2))crash(st,.12);if(s8%2===0)noise(st,.04,.03,AU.bus,8000)}
   st+=q;step++}},50)}
function musicStop(){clearInterval(AU.timer);AU.cur=null}
