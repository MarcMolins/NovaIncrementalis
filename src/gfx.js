// ===== Procedural pixel art (sprites + battle backgrounds) =====
const GX=(()=>{
const hex=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
function toHsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function fromHsl(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2;const[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return[Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)]}
const RC=new Map();
function ramp(h){if(RC.has(h))return RC.get(h);const[H,S,L]=toHsl(hex(h));const r=[-2,-1,0,1,2].map(k=>{const tg=k<0?255:55,dh=((tg-H+540)%360)-180,a=Math.abs(k)*(S>.12?.07:.02);return fromHsl(H+dh*a,k<0?S*(1+.08*-k):S*(1-.1*k),L+(k<0?k*.14:k*.1))});RC.set(h,r);return r}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function Buf(w,h){this.w=w;this.h=h;this.d=new Uint8ClampedArray(w*h*4)}
Buf.prototype.set=function(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4;this.d[i]=c[0];this.d[i+1]=c[1];this.d[i+2]=c[2];this.d[i+3]=255};
Buf.prototype.a=function(x,y){if(x<0||y<0||x>=this.w||y>=this.h)return 0;return this.d[(y*this.w+x)*4+3]};
const LV=[-.5,-.62,.6];
const bay=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const sh=t=>t<.08?0:t<.38?1:t<.7?2:t<.9?3:4;
const EDGE=R=>R.edge||(R.edge=mix(R[0],[14,8,26],.45));
function ell(b,cx,cy,rx,ry,R,o={}){const bias=o.bias||0,ins=(x,y)=>{const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry;return nx*nx+ny*ny<=1&&(!o.clip||o.clip(x,y))},edge=o.edge!==false&&rx>=2.5&&ry>=2.5;
 for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){if(!ins(x,y))continue;const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny;
  if(edge&&(!ins(x+1,y)||!ins(x-1,y)||!ins(x,y+1)||!ins(x,y-1))){b.set(x,y,EDGE(R));continue}
  const nz=Math.sqrt(Math.max(0,1-d));let i=o.flat!=null?o.flat:sh(nx*LV[0]+ny*LV[1]+nz*LV[2])+bias;b.set(x,y,R[Math.max(0,Math.min(4,i))])}}
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function poly(b,p,R,o={}){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of p){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}const cx=(x0+x1)/2,cy=(y0+y1)/2,hw=Math.max(1,(x1-x0)/2),hh=Math.max(1,(y1-y0)/2),bias=o.bias||0;
 const k=Math.max(1.2,Math.min(hw,hh)*.12),edge=o.edge!==false&&hw>=2.5&&hh>=2.5;for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){const X=x+.5,Y=y+.5;if(!inPoly(p,X,Y))continue;if(edge&&(!inPoly(p,X+1,Y)||!inPoly(p,X-1,Y)||!inPoly(p,X,Y+1)||!inPoly(p,X,Y-1))){b.set(x,y,EDGE(R));continue}let i;if(o.flat!=null)i=o.flat;else{i=2;if(!inPoly(p,X-k,Y-k))i=3;else if(!inPoly(p,X+k,Y+k))i=1;else if((Y-cy)/hh>.45)i=((Y-cy)/hh>.75||(bay[y&3][x&3]<8))?1:2;if(i===3&&!inPoly(p,X-k*.4,Y-k*.4))i=4}i+=bias;b.set(x,y,R[Math.max(0,Math.min(4,i))])}}
function line(b,x0,y0,x1,y1,c,t=1){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))*2+1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<t;a++)for(let q=0;q<t;q++)b.set(x+a-(t>1?t/2-.5:0),y+q-(t>1?t/2-.5:0),c)}}
function ring(b,cx,cy,r0,r1,R){for(let y=Math.floor(cy-r1);y<=cy+r1;y++)for(let x=Math.floor(cx-r1);x<=cx+r1;x++){const d=Math.hypot(x+.5-cx,y+.5-cy);if(d<r0||d>r1)continue;const a=Math.atan2(y+.5-cy,x+.5-cx);b.set(x,y,R[sh(.55-.45*Math.cos(a+.9))])}}
function outline(b){const w=b.w,h=b.h,src=new Uint8ClampedArray(b.d);for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(src[(y*w+x)*4+3])continue;let n=null;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=(Y*w+X)*4;if(src[j+3]){n=[src[j],src[j+1],src[j+2]];break}}if(n){const i=(y*w+x)*4;b.d[i]=n[0]*.28+6;b.d[i+1]=n[1]*.24+4;b.d[i+2]=n[2]*.3+14;b.d[i+3]=255}}}
function canvas(b){const c=document.createElement('canvas');c.width=b.w;c.height=b.h;c.getContext('2d').putImageData(new ImageData(b.d,b.w,b.h),0,0);return c}
function flashOf(c){const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const x=f.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,f.width,f.height);return f}
const SK=ramp('#f0c49a'),DARK=ramp('#2a2030'),STEEL=ramp('#b8c2d0'),WOOD=ramp('#8a5a32'),GOLD=ramp('#e8b830'),LEATH=ramp('#6a4a34');
// ---------- HEROES (26x36, facing left) ----------
function heroBase(b,cl,o){const C=ramp(cl.C),P=ramp(o.pants||'#4a4058'),Bo=ramp(o.boots||'#5a3a28');
 ell(b,18.5,23,2.3,4.2,C,{bias:-1});// back arm
 poly(b,[[14,28],[18,28],[18,35],[14,35]],P,{bias:-1});poly(b,[[14,32],[19,32],[19,35],[14,35]],Bo,{bias:-1});
 poly(b,[[9,28],[13,28],[13,35],[9,35]],P);poly(b,[[8,32],[13,32],[13,35],[8,35]],Bo);
 ell(b,14,23.5,6.2,6.5,C)}
function face(b,x=12.5,y=13,rx=5.6,ry=5.8){ell(b,x,y,rx,ry,SK)}
function eye(b,x,y,c=[30,24,40]){b.set(x,y,c);b.set(x,y+1,c)}
function frontArm(b,cl){const C=ramp(cl.C);ell(b,9.5,23,2.2,3.6,C);ell(b,7.5,26,1.7,1.7,SK)}
function sword(b,len,R){line(b,7,26,7-len*.42,26-len,R[3],2);line(b,7.5,26,7.5-len*.42,26-len,R[4],1);line(b,4.5,25,10,26,GOLD[2],1);line(b,7,27,8,29,WOOD[1],1)}
const HERO={
 guerrero(b,cl,ev){const M=ramp(cl.H),A=ramp(cl.A);
  if(ev==='ea'){poly(b,[[16,16],[22,17],[24,34],[16,34]],ramp(cl.C),{bias:-1})}
  heroBase(b,cl,{pants:'#3a3a4a'});ell(b,13.5,23,4.8,4.2,M);line(b,10,27,18,27,A[2],1);
  face(b);
  if(ev==='ea'){ell(b,13,12.5,6.4,6.6,M);line(b,7,13,11,13,[20,20,40],1);line(b,7,14,10,14,[40,40,70],1);ell(b,17,5,4,2.2,ramp(cl.A));}
  else if(ev==='eb'){ell(b,13.5,9.5,6.2,4.6,M,{clip:(x,y)=>y<11});poly(b,[[16,7],[22,1],[21,6],[18,9]],ramp('#efe2c0'));poly(b,[[10,7],[7,1],[8,6],[10,9]],ramp('#efe2c0'));eye(b,9,13,[160,20,20])}
  else{ell(b,13.5,9.5,6.2,4.8,M,{clip:(x,y)=>y<11});poly(b,[[13,4],[15,0],[17,4]],ramp(cl.A));ell(b,18,13,2.5,3,ramp('#6a3a1a'));eye(b,9,13)}
  if(ev==='eb'){line(b,6,30,3,8,WOOD[1],2);poly(b,[[0,8],[6,6],[7,12],[1,15]],STEEL)}
  else sword(b,ev==='ea'?18:15,ramp(cl.W));
  frontArm(b,cl);if(ev==='ea'){ell(b,8.5,24,3.6,4.8,ramp(cl.C));ell(b,8.5,24,1.4,1.8,A,{flat:3})}},
 ladron(b,cl,ev){const H=ramp(cl.H),A=ramp(cl.A);
  if(ev==='ea')poly(b,[[17,10],[25,8],[24,12],[18,13]],ramp(cl.A));
  if(ev==='eb')ell(b,20,25,4.5,5,ramp('#a87a48'));
  heroBase(b,cl,{pants:ev==='ea'?'#22222e':'#5a4a3a'});line(b,9,27,19,27,A[2],1);
  if(ev==='ea'){ell(b,12.5,12.5,5.8,6.2,H);poly(b,[[7,11],[13,11],[13,14],[7,14]],SK,{flat:2});eye(b,9,12);eye(b,11,12)}
  else{face(b);ell(b,13.5,9.5,6,4.6,H,{clip:(x,y)=>y<11});poly(b,[[17,9],[23,7],[22,11],[18,12]],H);ell(b,17.5,14,2.2,3,ramp('#4a2a18'));eye(b,9,13);
   if(ev==='eb'){ell(b,13,8,8.5,2,ramp(cl.H));ell(b,14,6,4.6,3.2,ramp(cl.H))}}
  line(b,7,26,3,ev==='ea'?18:20,ramp(cl.W)[4],1);line(b,8,26,4,ev==='ea'?18:20,ramp(cl.W)[2],1);
  frontArm(b,cl)},
 blanco(b,cl,ev){const H=ramp(cl.H),A=ramp(cl.A);
  line(b,5,8,5,35,WOOD[2],2);
  poly(b,[[8,17],[20,17],[22,35],[6,35]],H);
  for(let x=6;x<22;x+=3)poly(b,[[x,35],[x+1.5,32],[x+3,35]],A,{flat:2});
  ell(b,13.5,12,7,7,H);ell(b,11,14,4,4,SK);eye(b,9,14);eye(b,11,14);
  if(ev==='ea')poly(b,[[9,6],[13.5,-1],[18,6]],ramp(cl.A));
  poly(b,[[9,6],[13.5,8.5],[18,6],[13.5,10]],A,{flat:2});
  ell(b,5,7,2.4,2.4,ev==='eb'?ramp('#9ad8ff'):A);
  ell(b,9,23,2.4,3.6,H);ell(b,6.5,25,1.7,1.7,SK);poly(b,[[7,22],[11,22],[11,24],[7,24]],A,{flat:2})},
 negro(b,cl,ev){const H=ramp(cl.H),C=ramp(cl.C);
  line(b,5,16,5,35,WOOD[1],2);ell(b,5,15,1.8,1.8,ramp(cl.A));
  poly(b,[[8,18],[20,18],[22,35],[6,35]],C);line(b,8,26,20,26,ramp(cl.A)[2],1);
  ell(b,13,14,4.6,4.2,ramp('#151020'),{flat:1});
  ell(b,13.5,9.5,9.5,2.4,H);poly(b,[[9,9],[18,9],[19,1],[23,-1],[17,0],[14,3]],H);
  const E=hex(cl.E||'#ffe14d');b.__glow=[[10,14,E],[12,14,E],[10,15,E],[12,15,E]];
  ell(b,9,23,2.4,3.6,C);ell(b,6.5,25,1.7,1.7,ramp('#151020'))},
 rojo(b,cl,ev){const H=ramp(cl.H),A=ramp(cl.A);
  poly(b,[[16,17],[22,18],[24,35],[16,35]],H,{bias:-1});
  heroBase(b,cl,{pants:'#e8e0d0',boots:'#5a2a1a'});line(b,9,27,19,27,A[2],1);
  face(b);ell(b,17.5,14,2.2,3.4,ramp('#c89a4a'));eye(b,9,13);
  ell(b,13.5,8,8.6,2.2,H);ell(b,14,6,4.8,3.2,H);
  poly(b,[[16,5],[24,-1],[26,0],[19,6]],ramp(ev==='ea'?'#ffd700':'#f4f4f4'));
  line(b,7,26,1,ev==='eb'?6:9,ramp(cl.W)[4],1);line(b,5,25,9,26,GOLD[2],1);
  frontArm(b,cl)}};
// ---------- ENEMIES (face right) ----------
function S2(s){return{e:(b,x,y,rx,ry,R,o)=>ell(b,x*s,y*s,rx*s,ry*s,R,o),p:(b,pts,R,o)=>poly(b,pts.map(([x,y])=>[x*s,y*s]),R,o),l:(b,x0,y0,x1,y1,c,t)=>line(b,x0*s,y0*s,x1*s,y1*s,c,Math.max(1,Math.round((t||1)*s))),r:(b,x,y,r0,r1,R)=>ring(b,x*s,y*s,r0*s,r1*s,R)}}
const EN={
 slime:{w:46,h:38,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),L=ramp(P.L||'#fff'),K=ramp('#140818');
  e(b,23,27,20,10,B);e(b,23,19,13,11,B);p(b,[[30,8],[33,2],[35,9]],B);e(b,23,26,12,6,ramp(P.b||P.B),{edge:false,bias:-1});
  for(const[x,y,r]of[[16,24,2],[30,28,1.5],[21,30,1.2],[33,22,1]])e(b,x,y,r,r,L,{flat:3,edge:false});
  e(b,15,13,3.2,2,ramp('#ffffff'),{flat:4,edge:false});e(b,19,10,1.2,1,ramp('#ffffff'),{flat:4,edge:false});
  p(b,[[25,18],[30,16],[30,20],[26,20]],K,{flat:0,edge:false});p(b,[[33,16],[38,18],[37,20],[33,20]],K,{flat:0,edge:false});
  b.__glow=[[28*s,18*s,hex('#fff6a0')],[35*s,18*s,hex('#fff6a0')]];
  p(b,[[26,24],[37,24],[35,28],[28,28]],K,{flat:0,edge:false});for(let x=28;x<36;x+=2.5)p(b,[[x,24],[x+1,26],[x+2,24]],ramp('#ffffff'),{flat:3,edge:false});
  p(b,[[8,34],[10,38],[12,34]],B);p(b,[[36,35],[38,38],[40,35]],B)}},
 bat:{w:64,h:46,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),W=ramp(P.b||P.B),K=ramp('#140818');
  const wing=(m)=>{const X=x=>m?64-x:x;p(b,[[X(29),20],[X(18),8],[X(3),6],[X(6),14],[X(1),22],[X(9),22],[X(8),30],[X(16),27],[X(18),36],[X(27),28]],W,{bias:m?0:-1});
   for(const[x,y]of[[3,6],[1,22],[8,30],[18,36]])l(b,X(18),8,X(x),y,B[m?2:1],1);l(b,X(29),20,X(18),8,B[3],1)};
  wing(0);wing(1);
  e(b,32,26,8,10,B);for(let y=20;y<34;y+=3)for(let x=27;x<38;x+=3)b.set((x+(y%2))*s,y*s,B[1]);
  e(b,32,15,7.5,6.5,B);p(b,[[26,12],[24,1],[30,9]],B);p(b,[[38,12],[40,1],[34,9]],B);p(b,[[26,10],[25,4],[28,9]],ramp('#d87a9a'),{flat:2,edge:false});p(b,[[38,10],[39,4],[36,9]],ramp('#d87a9a'),{flat:2,edge:false});
  e(b,34,18,3.5,2.5,ramp(P.b||P.B),{edge:false});p(b,[[28,13],[31,14],[28,15]],K,{flat:0,edge:false});p(b,[[36,14],[39,13],[39,15]],K,{flat:0,edge:false});
  const E=hex(P.E||'#f33');b.__glow=[[29*s,14*s,E],[30*s,14*s,E],[37*s,14*s,E],[38*s,14*s,E]];
  p(b,[[30,20],[31,24],[32,20]],ramp('#ffffff'),{flat:4,edge:false});p(b,[[35,20],[36,24],[37,20]],ramp('#ffffff'),{flat:4,edge:false});
  l(b,28,36,26,41,K[2],1);l(b,36,36,38,41,K[2],1)}},
 imp:{w:48,h:58,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),C=ramp(P.C||'#555'),K=ramp('#140818'),M=ramp('#9aa4b0');
  p(b,[[14,30],[30,26],[36,56],[8,56]],C,{bias:-1});
  p(b,[[15,46],[21,46],[20,57],[12,57]],B,{bias:-1});p(b,[[25,46],[31,46],[34,57],[25,57]],B);
  e(b,23,38,10,10,C);for(let x=14;x<34;x+=4)p(b,[[x,46],[x+2,50],[x+4,46]],C,{edge:false,flat:1});l(b,14,42,32,40,ramp('#6a4a2a')[2],1);
  e(b,13,36,3,6,B,{bias:-1});l(b,35,34,44,22,M[3],2);p(b,[[42,18],[46,16],[45,24]],M);e(b,35,35,3.5,3.5,B);
  e(b,24,19,10,9,B);p(b,[[14,12],[30,8],[36,16],[18,22]],C);p(b,[[14,18],[2,13],[13,23]],B);p(b,[[33,18],[46,11],[34,24]],B);
  p(b,[[31,19],[40,22],[31,24]],B);
  p(b,[[24,16],[29,17],[24,19]],K,{flat:0,edge:false});p(b,[[32,17],[35,16],[35,18]],K,{flat:0,edge:false});
  const E=hex(P.E||'#ffee55');b.__glow=[[26*s,17*s,E],[27*s,17*s,E],[33*s,17*s,E]];
  p(b,[[25,25],[35,24],[33,28],[26,28]],K,{flat:0,edge:false});for(let x=26;x<34;x+=2)b.set(x*s,25*s,[240,230,200])}},
 skel:{w:52,h:66,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),K=ramp('#120a1a'),W=ramp('#7a5a3a'),M=ramp('#8a8a96');
  e(b,12,36,8,10,W);e(b,12,36,5.5,7,M,{flat:1,edge:false});e(b,12,36,1.6,1.6,M,{flat:3});
  l(b,20,48,17,64,B[2],2);l(b,28,48,31,64,B[2],2);e(b,18,64,3,1.5,B);e(b,31,64,3,1.5,B);
  p(b,[[16,44],[32,44],[34,54],[14,54]],ramp('#5a3a5a'));
  e(b,24,45,6,3,B);l(b,24,26,24,44,B[1],2);e(b,24,32,8,7,B,{bias:-1});for(let y=28;y<38;y+=3){l(b,17,y,31,y,B[3],1);l(b,17,y+1,31,y+1,K[1],1)}
  l(b,16,26,13,34,B[2],2);l(b,32,26,38,34,B[3],2);l(b,38,34,42,30,B[3],2);l(b,42,30,50,10,M[3],2);l(b,40,28,44,32,ramp('#c8a040')[2],1);
  e(b,25,14,10,10,B);p(b,[[17,18],[33,18],[31,25],[19,25]],B);e(b,22,13,3,3.2,K,{flat:0,edge:false});e(b,29,13,2.8,3,K,{flat:0,edge:false});
  p(b,[[25,17],[26,19],[24,19]],K,{flat:0,edge:false});for(let x=19;x<31;x+=2)l(b,x,21,x,24,K[0],1);l(b,19,22,31,22,K[1],1);
  const E=hex(P.E||'#4fc3f7');b.__glow=[[22*s,13*s,E],[29*s,13*s,E],[22*s,14*s,E],[29*s,14*s,E]];
  l(b,17,9,21,6,B[4],1)}},
 eye:{w:60,h:64,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),L=ramp(P.L||'#fff'),K=ramp('#050308');
  for(let i=0;i<6;i++){let x=12+i*7,y=38,w=3;for(let k=0;k<9;k++){const nx=x+Math.sin(k*.8+i*1.3)*2.6,ny=y+2.6;l(b,x,y,nx,ny,B[k%3?1:2],w);x=nx;y=ny;if(k%3===2)w=Math.max(1,w-1)}e(b,x,y,1.5,1.5,ramp(P.E),{flat:2,edge:false})}
  e(b,30,26,22,21,B);for(let k=0;k<14;k++){const a=k/14*Math.PI*2;p(b,[[30+Math.cos(a-.12)*20,26+Math.sin(a-.12)*19],[30+Math.cos(a)*25,26+Math.sin(a)*24],[30+Math.cos(a+.12)*20,26+Math.sin(a+.12)*19]],B,{bias:-1})}
  e(b,30,26,22,21,B);e(b,34,26,13,12.5,L);
  e(b,34,18,13,6,B,{clip:(x,y)=>y<19*s});
  for(const[a,c,d,f]of[[22,22,27,25],[23,31,28,29],[44,22,40,25],[44,31,40,28]])l(b,a,c,d,f,ramp('#c02040')[2],1);
  e(b,37,27,7,8,ramp(P.E||'#a00'));e(b,38,27,2.2,5,K,{flat:0,edge:false});e(b,35,24,1.8,1.8,ramp('#ffffff'),{flat:4,edge:false});
  p(b,[[20,42],[40,42],[36,47],[24,47]],K,{flat:0});for(let x=22;x<38;x+=3)p(b,[[x,42],[x+1.5,45],[x+3,42]],ramp('#f0e8d0'),{flat:3,edge:false})}},
 golem:{w:72,h:80,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),D=ramp(P.b||P.B),L=hex(P.L||'#a8d080');
  p(b,[[18,58],[32,58],[33,78],[14,78]],D);p(b,[[40,58],[54,58],[58,78],[39,78]],B);
  p(b,[[8,26],[22,22],[24,48],[10,52],[4,40]],D);e(b,12,56,8,7,D);
  p(b,[[18,20],[56,18],[62,40],[56,60],[20,62],[14,42]],B);p(b,[[24,40],[38,38],[40,56],[26,58]],B,{bias:-1});p(b,[[40,22],[54,22],[56,38],[42,38]],B,{bias:1});
  p(b,[[54,26],[68,24],[70,46],[58,52]],B);e(b,62,58,8,7,B);for(const[x,y]of[[58,55],[63,61],[67,56]])e(b,x,y,2,1.6,D,{flat:1,edge:false});
  e(b,36,33,5,5,ramp(P.L||'#a8d080'),{flat:3});e(b,36,33,2,2,ramp('#ffffff'),{flat:4,edge:false});
  p(b,[[28,4],[46,4],[50,18],[24,19]],B);p(b,[[30,10],[44,10],[44,13],[30,13]],ramp('#0a0608'),{flat:0,edge:false});
  const E=hex(P.E||'#f55');b.__glow=[[33*s,11*s,E],[34*s,11*s,E],[40*s,11*s,E],[41*s,11*s,E]];
  l(b,22,30,28,38,L,1);l(b,28,38,26,46,L,1);l(b,48,44,52,52,L,1);l(b,44,66,46,74,L,1);
  for(let i=0;i<7;i++)p(b,[[26+i*3,5],[27+i*3,1],[28+i*3,5]],ramp(P.L||'#a8d080'),{flat:2,edge:false})}},
 dragon:{w:104,h:88,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),D=ramp(P.b||P.B),L=ramp(P.L||'#ffd080'),K=ramp('#1a0606'),H=ramp('#efe4cc');
  p(b,[[24,54],[8,58],[2,70],[0,80],[8,72],[14,66],[28,62]],B,{bias:-1});p(b,[[0,80],[-2,86],[6,78]],H);
  p(b,[[46,36],[26,2],[36,6],[44,0],[54,8],[64,30]],D,{bias:-1});l(b,46,36,26,2,B[1],1);l(b,48,34,44,0,B[1],1);
  e(b,36,68,6,10,D);p(b,[[30,76],[40,76],[42,82],[28,82]],D);
  e(b,46,52,25,16,B);for(let y=42;y<62;y+=4)for(let x=26;x<66;x+=5)p(b,[[x+(y%8?2:0),y],[x+2+(y%8?2:0),y+2],[x+4+(y%8?2:0),y]],D,{flat:1,edge:false});
  e(b,50,60,17,7,L);for(let x=38;x<64;x+=4)l(b,x,55,x-1,66,L[1],1);
  e(b,62,70,6,10,B);p(b,[[56,78],[68,78],[71,84],[54,84]],B);for(const x of[55,60,65,70])p(b,[[x,84],[x+1,87],[x+2,84]],H,{flat:3,edge:false});
  p(b,[[60,46],[66,30],[72,22],[80,24],[74,38],[70,50]],B);for(let k=0;k<4;k++)l(b,62+k*3,44-k*5,68+k*3,46-k*5,L[2],1);
  p(b,[[74,22],[90,20],[102,26],[100,30],[88,32],[76,32]],B);p(b,[[80,32],[100,31],[96,36],[82,36]],B,{bias:-1});
  p(b,[[84,31],[100,30],[98,32],[84,33]],K,{flat:0,edge:false});for(let x=86;x<99;x+=3){p(b,[[x,30],[x+1,32.5],[x+2,30]],H,{flat:3,edge:false});p(b,[[x+1,34],[x+2,32],[x+3,34]],H,{flat:3,edge:false})}
  b.set(100*s,25*s,K[0]);p(b,[[80,20],[72,8],[68,4],[74,16]],H);p(b,[[86,20],[82,8],[80,3],[86,14]],H);p(b,[[82,26],[86,24],[86,27]],K,{flat:0,edge:false});
  const E=hex(P.E||'#ff0');b.__glow=[[84*s,25*s,E],[85*s,25*s,E]];
  p(b,[[52,38],[60,6],[70,4],[80,12],[76,36]],D);l(b,54,38,60,6,B[3],1);l(b,58,37,70,4,B[3],1);l(b,62,37,80,12,B[3],1);
  for(let i=0;i<6;i++)p(b,[[26+i*7,38-i],[29+i*7,30-i*1.4],[32+i*7,38-i]],H,{flat:3,edge:false})}},
 knight:{w:84,h:92,f(b,s,P){const{e,p,l}=S2(s),B=ramp(P.B),C=ramp(P.C||'#7a1a1a'),L=ramp(P.L||'#e0b040'),D=ramp(P.b||P.B),M=ramp('#2a2a34');
  p(b,[[22,30],[36,26],[34,84],[10,88],[4,70]],C,{bias:-1});
  l(b,58,90,74,6,ramp('#7a5030')[2],2);p(b,[[70,4],[82,10],[80,24],[72,20]],ramp('#cfd8e0'));p(b,[[66,10],[72,2],[74,8]],ramp('#cfd8e0'));
  p(b,[[30,62],[38,62],[36,84],[26,86]],D);p(b,[[44,62],[52,62],[58,86],[46,86]],B);p(b,[[24,82],[38,82],[38,90],[20,90]],M);p(b,[[44,82],[58,82],[62,90],[44,90]],M);
  p(b,[[26,52],[56,52],[60,70],[22,70]],C);for(let x=28;x<58;x+=6)l(b,x,54,x-1,69,C[1],1);
  p(b,[[26,30],[54,30],[56,54],[24,54]],B);e(b,40,40,11,9,B);p(b,[[24,50],[56,50],[56,55],[24,55]],L);
  e(b,22,32,9,7,D);e(b,56,32,10,8,B);l(b,14,30,30,28,L[3],1);l(b,48,28,64,30,L[3],1);
  e(b,18,44,5,8,D,{bias:-1});e(b,62,44,5,8,B);e(b,64,54,5,4.5,M);e(b,16,56,4.5,4,M);
  e(b,40,20,10,10,B);p(b,[[33,20],[50,18],[50,24],[33,25]],M,{flat:1});p(b,[[36,8],[40,-2],[44,8]],L);p(b,[[30,14],[22,4],[34,12]],L);p(b,[[50,14],[58,4],[46,12]],L);
  const E=hex(P.E||'#ff3020');b.__glow=[[42*s,21*s,E],[43*s,21*s,E],[46*s,21*s,E],[47*s,21*s,E],[42*s,22*s,E],[46*s,22*s,E]];
  for(const[x,y]of[[30,34],[50,34],[30,46],[50,46]])e(b,x,y,1.2,1.2,L,{flat:3,edge:false})}},
 nova:{w:130,h:130,f(b,s,P){const{e,p,r}=S2(s),B=ramp(P.B),L=ramp(P.L),A=ramp(P.A||'#fff3a0');
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,R1=i%2?52:62;p(b,[[65+Math.cos(a-.12)*22,62+Math.sin(a-.12)*22],[65+Math.cos(a)*R1,62+Math.sin(a)*R1],[65+Math.cos(a+.12)*22,62+Math.sin(a+.12)*22]],i%2?L:A,{flat:i%2?2:3})}
  r(b,65,62,40,44,A);
  p(b,[[42,64],[88,64],[104,128],[26,128]],B);p(b,[[46,70],[65,80],[84,70],[92,124],[38,124]],ramp(P.b||'#0a0420'),{bias:-1});
  e(b,65,60,24,24,B);e(b,65,60,15,15,L);e(b,66,60,8,9,ramp(P.E));e(b,66,60,3,6,ramp('#050308'),{flat:0});e(b,62,56,2,2,ramp('#ffffff'),{flat:4});
  for(let i=0;i<5;i++){const x=45+i*10;p(b,[[x,40],[x+5,22-(i===2?8:0)],[x+10,40]],A)}
  for(const[x,y]of[[18,40],[112,36],[14,90],[116,92],[30,110],[100,112]])p(b,[[x,y-6],[x+4,y],[x,y+6],[x-4,y]],L,{flat:3})}}};
const SC=new Map();
// ---------- HAND-PIXELED ENEMIES (facing right) ----------
const EPIX={
slime:[
".........KK...........",
"........KlK...........",
".......KLBK...........",
".....KKLBBBKKK........",
"...KKLLBBBBBBBKK......",
"..KLlLBBBBBBBBBbKK....",
".KLlLBBBBBBKKBBBKbK...",
".KLLBBBBBBKEKBKKBbK...",
".KLBBBBBBBKEKBKEKbbK..",
"KLBBBBBBBBBKBBBKBbbK..",
"KBBBBBBBBBBBBBBBBbbbK.",
"KBBBBBBBBMMMMMMBBbbbK.",
"KbBBBBBBBBMWWMBBbbbdK.",
".KbbBBBBBBBBBBbbbbddK.",
"..KKbbbbbbbbbbbddKKK..",
"....KKKKKKKKKKKKK....."],
bat:[
"K.......................K",
"KK.....................KK",
"KbK...................KbK",
"KbBK.......K...K.....KBbK",
"KbBBK......KK.KK....KBBbK",
"KbBBBK....KBBKBBK..KBBBbK",
"KbbBBBKK.KBEBBBEBKKBBBbbK",
".KbbBBBBKKBBBBBBBKBBBbbK.",
".KbdbBBBBKBMWBWMBKBBbdbK.",
"..KdKbBBBBKBBBBBKBBbKdK..",
"..K.KKbBBBKKBBBKKBbKK.K..",
".....KKbbK.KbbbK.KbKK....",
"........KK..KKK..KK......"],
imp:[
"......KKKKK.........",
"....KKCCCCCKK.......",
"...KCCCCCCCCcK......",
"..KCCcCCCCCCccK.....",
"KKKCcKBBBBBKccK.KK..",
"KBBKKBBBBBBBKcKKBK..",
".KBBBBBEBBBEBKKBBK..",
"..KKBBBBBBBBBBBBK...",
"....KBBBMMMMBBK.....",
".....KBBMWWMBK......",
"......KKBBBBK.......",
".....KCCCCCCCK......",
"....KCBCCCCCcCK.....",
"...KBKCCCCCCcKBK.WK.",
"...KBKCCcCCCcKBKWK..",
"...KBKCCCCCCcKBWK...",
"....KKCCCCCCcKKK....",
".....KcCCCCccK......",
".....KCcKKcCK.......",
".....KBK..KBK.......",
"....KBBK..KBBK......",
"....KKKK..KKKK......"],
skel:[
"......KKKKK.........",
".....KBBBBLK........",
"....KBBBBBBLK.......",
"....KBKKBBKKK.......",
"....KBKGBBKGK.......",
"....KBBBBBBBK.......",
".....KBKBKBK........",
".....KBBBBBK........",
"......KKKKK.........",
".......KBK..........",
"....KKKBBBKKK.......",
"...KBK.KBK.KBK....K.",
"...KBKKBBBKKBK...KWK",
"...KBKBKKKBKBK..KWK.",
"...KBKBBBBBKBK.KWK..",
"..KBBKBKKKBKBBKWK...",
"..KKK.KBBBK.KBBAK...",
"......KKBKK..KAK....",
"......KCCCK.........",
".....KCCCCCK........",
".....KCKKKCK........",
".....KBK.KBK........",
".....KBK.KBK........",
".....KBK.KBK........",
"....KBBK.KBBK.......",
"....KKKK.KKKK......."],
eye:[
"........KKKKKKK...........",
"......KKBBBBBBBKK.........",
".....KBBLLBBBBBBbK........",
"....KBLLBBBBBBBBbbK.......",
"...KBLBBBBKKKKKBBbbK......",
"...KBLBBKKWWWWWKKbbK......",
"..KBLBBKWWWWWWWWWKbbK.....",
"..KBBBKWWWWWEEEWWWKbK.....",
"..KBBBKWWWWEEMEEWWKbK.....",
"..KBBBKWWWWEMMMEWWKbK.....",
"..KBBBKWWWWEEMEEWWKbK.....",
"..KbBBKWWWWWEEEWWWKbK.....",
"...KbBBKWWWWWWWWWKbbK.....",
"...KbbBBKKWWWWWKKbbK......",
"....KbbbBBKKKKKbbbK.......",
".....KbbbbbbbbbbbK........",
"......KKbKbKbKbKK.........",
".......KbKbKbKbK..........",
"......KbK.KbKbKbK.........",
"......KbK..KbK.KbK........",
".....KEK...KEK..KEK.......",
"......K.....K....K........"]};
Object.assign(EPIX,{
slimeking:[
".........K.K.K........",
"........KYKYKYK.......",
"........KYYYYYK.......",
"........KYAYAYK.......",
"......KKKKKKKKKKK.....",
"...KKLLBBBBBBBBBBKK...",
"..KLlLBBBBBBBBBBBbKK..",
".KLlLBBBBBBKKBBBKKbK..",
".KLLBBBBBBKEKBKKEKbK..",
".KLBBBBBBBKEKBBKEKbbK.",
"KLBBBBBBBBBKBBBBKBbbK.",
"KBBBBBBBBBBBBBBBBBbbbK",
"KBBBBBBBBMMMMMMMBBbbbK",
"KbBBBBBBBBMWWWMBBbbbdK",
".KbbBBBBBBBBBBBBbbbddK",
"..KKbbbbbbbbbbbbbddKK.",
"....KKKKKKKKKKKKKKK..."],
golem:[
"..........KKKKKK..........",
".........KLBBBBbK.........",
"........KLBBBBBbbK........",
"........KBKGKKGKbK........",
"........KBBBBBBbbK........",
"....KKKKKbBMMBbbKKKKK.....",
"...KLLBBKKbbbbbKKBBbbK....",
"..KLBBBBKLLBBBBbKBBBbbK...",
"..KBBBBBKLBBABBbKBBBbbK...",
"..KBBbBBKBBAAABbKBbBbdK...",
"..KBBBbBKBBBABBbKbBbbdK...",
"..KbBBBbKbBBBBbbKbbbbdK...",
"..KbbBbbKKbbbbbKKbbbddK...",
"..KLBBbbK.KKKKK.KLBbbdK...",
"..KBBBbbdK.....KBBBbbdK...",
"...KKKKKK.......KKKKKK....",
".......KLBBK.KBBbK........",
".......KBBbK.KBbbK........",
"......KLBBbK.KBbbdK.......",
"......KBBbbK.KBbbdK.......",
".....KLBBbbK.KBBbbdK......",
".....KKKKKKK.KKKKKKK......"],
knight:[
"................KKK.....",
"........KK.....KSSSK....",
".......KYK....KSSSSSK...",
"......KYYK.....KSSSK....",
".....KKSSKK.....KHK.....",
"....KSSSSSSK....KHK.....",
"...KSSSSSSSsK...KHK.....",
"...KSSKKKKKsK...KHK.....",
"...KSKGKKGKsK...KHK.....",
"...KSsKKKKKsK...KHK.....",
"..KKKSSSSssKKK..KHK.....",
".KCKYYSSSSsYYKK.KHK.....",
"KCCKSSSSSSSsSsKKSK......",
"KCCKSsSSSSssSSSSSK......",
"KCcKSSsYYsssKsKKK.......",
"KCcKSSSSSSssK.KHK.......",
"KCcKKYYYYYYKK.KHK.......",
"KCcKCCCCCCccK.KHK.......",
"KccKCcCcCcCcK.KHK.......",
"KccKCcCcCcCcK.KHK.......",
".KcKKSsK.KSsK.KHK.......",
"..KK.KSsK.KSsKKHK.......",
".....KSsK.KSsK.KHK......",
"....KSSsK.KSSsK.KHK.....",
"....KKKKK.KKKKK..KK....."],
ent:[
"......KKKK..KKKKK.........",
"....KKCCCCKKCCCCcKK.......",
"...KCCcCCCCCCcCCCccK......",
"..KCCCCCcCCCCCCCcCcK......",
".KCcCCCCCCCcCCCCCCccK.....",
".KCCCCcCCCCCCCcCCCccK.....",
"..KCcCCKKKKKKKKCCcK.......",
"...KKKKLBBBBBbKKKK........",
"KK....KLBBBBBBbK.....KK...",
"KBK..KLBBKKBBBbK....KBK...",
".KBK.KBBKGKBKGKbK..KBK....",
"..KBKKBBBKKBBKKbKKKBK.....",
"...KBBBBBBBBBBBbbBBK......",
"....KKBBBMMMMBBbbKK.......",
"......KBBBMWMBBbbK........",
"......KBBBBBBBbbbK........",
"......KLBBbBBBbbdK........",
"......KBBbBBBbbbdK........",
"......KBBBBbBBbbdK........",
"......KBbBBBbBbbdK........",
".....KBBBbBBBBbbddK.......",
"....KBBK.KBBK.KbbdK.......",
"...KBBK..KBBK..KbbK.......",
"..KBBK...KBBK...KbbK......",
"..KKKK...KKKK...KKKK......"],
lich:[
"......K.K.K.......K.....",
"......KYKYK......KGK....",
".....KYYYYYK....KGGGK...",
"....KCCCCCCCK....KGK....",
"...KCCCCCCCCcK...KHK....",
"...KCcKLLLLKcK...KHK....",
"...KCKLKKLKKcK...KHK....",
"...KCKLGLKGKcK...KHK....",
"...KCKLLLLLKcK...KHK....",
"...KCcKLKLKKcK..KLHK....",
"..KCCCcKKKKcccK.KLK.....",
".KCCCCCCccCCcccKLK......",
".KCCcCCCCCCCccKLLK......",
"KCCCcCCCYCCCCcccK.......",
"KCCcCCCYYYCCCcccK.......",
"KCcCCCCCYCCCCccccK......",
"KCcCCCCCCCCCCccccK......",
"KCcCCCcCCCCCcCcccK......",
"KCcCCCcCCCCCcCccccK.....",
"KCcCCcCCCCCCCcCcccK.....",
"KCcCcCCCCCCCCcCccccK....",
"KKCcCCcCCCCcCCcccccK....",
"KYKYKYKYKYKYKYKYKYKK....",
"KKKKKKKKKKKKKKKKKKKK...."],
dragon:[
"...........................................",
"...........................................",
"..............KK.....KK....................",
".............KCK....KCK....................",
"............KCcK...KCcK....KK..KK..........",
"...........KCcCK..KCccK...KWK.KWK..........",
"..........KCccCK.KCcccK..KWK.KWK...........",
".........KCcccCKKCccccK.KBBKKBBK...........",
"........KCccccCKCcccccKKBBBBBBBBKK.........",
".......KCcccccCKCcccccKBBBBBBEBBBBKK.......",
"......KCcccccCKCcccccKLBBBBBBBBBBBBBK......",
"......KKKKKKKKKKKKKKKLBBBBBBKKKKKKKKK......",
"...........KCccccCKLBBBBBBKMWMWMWMK........",
"...........KKKKKKKLBBBBBBBBKKKKKKK.........",
"..........KKLLBBBBBBBBBBBBK................",
".KK.....KKLLBBBBBBBBBBBBBbK................",
"KBBK..KKLBBBBBBBBBBBBBBBbbK................",
".KBBKKLBBBBBAAAAAAABBBBbbdK................",
"..KBBBBBBBAAAAAAAAAAABBbbdK................",
"...KKBBBBAAAAAAAAAAAABbbdK.................",
".....KKBBBAAAAAAAAAAbbbdK..................",
".......KKbbbbbbbbbbbbbKK...................",
"........KBBbK....KBBbK.....................",
".......KBBbbK...KBBbbK.....................",
".......KWKWK....KWKWK......................"
],
nova:[
"..............Y.....Y...............",
".........Y....YY...YY....Y..........",
"..........Y...KYYKYYK...Y...........",
"...........YKKYYYYYYYKKY............",
"...........KYYKYYKYYKYYK............",
"..........KBBBBBBBBBBBBBK...........",
".........KBBLLLLLLLLLLBBbK..........",
"........KBBLLLKKKKKLLLLBbK..........",
"..Y.....KBLLLKEEEEEKLLLBbK.....Y....",
"...YY...KBLLKEEGGGEEKLLBbK...YY.....",
".....YY.KBLLKEGMMMGEKLLBbK.YY.......",
"...YY...KBLLKEEGGGEEKLLBbK...YY.....",
"..Y.....KBLLLKEEEEEKLLLBbK.....Y....",
"........KBBLLLKKKKKLLLLBbK..........",
".........KBBLLLLLLLLLLBBK...........",
"..........KBBBBBBBBBBBBK............",
"...........KCBBBBBBBBCK.............",
"..........KCCcBBBBBBcCCK............",
".........KCCccBBBBBBccCCK...........",
"........KCCcccbBBBBbcccCCK..........",
".......KCCccccbbBBbbccccCCK.........",
"......KCCcccccbbbbbbcccccCCK........",
".....KCCccccccbbbbbbccccccCCK.......",
"....KCCcccccccbbbbbbcccccccCCK......",
"...KKKKKKKKKKKKKKKKKKKKKKKKKKKK....."]});

function epal(k,P){const R=ramp(P.B),C=ramp(P.C||P.b||'#555'),out=mix(R[0],[10,6,16],.6);
 const Y=ramp(P.Y||(k==='knight'||k==='nova'?(P.L||P.A||'#e8b830'):'#e8b830')),SR=ramp(P.B);
 return{K:out,B:R[2],b:R[1],d:R[0],L:k==='nova'?hex(P.L||'#ffe680'):R[3],l:R[4],C:C[2],c:C[1],E:hex(P.E||'#f33'),G:hex(k==='nova'?(P.A||'#fff3a0'):(P.E||'#f33')),M:[26,10,20],W:k==='eye'?hex(P.L||'#fff'):[244,240,224],A:hex(k==='skel'?'#c8a040':(P.L||'#ffd54a')),Y:Y[3],y:Y[1],S:SR[3],s:SR[1],H:[138,90,48],h:[90,58,26]}}

// ---------- HAND-PIXELED HEROES 16x24 (facing left) ----------
const HPIX={
guerrero:[
"................",
"......KK.KK.....",
".W...KHHKHHK....",
"KMK.KHHHHHHHK...",
"KMK.KHHHHHHhHK..",
"KMKKAAAAAHHhhK..",
"KMKKSSSSSAHhhK..",
"KMKSESSSsKHhhK..",
"KMKSSSSSsKhhK...",
"KMK.KSSssKhK....",
"AAAK.KKsKKK.....",
".KSSKMMMmCK.....",
".KSSMMMmmCCK....",
"..KKSKmmCCCcK...",
"...KSKCCCCCcK...",
"....KAAAAAaK....",
"....KCCCCCcK....",
"....KCCcKCccK...",
"....KDdK.KDdK...",
"....KDdK.KDdK...",
"...KBBbK.KBBbK..",
"...KBBbK.KBBbK..",
"..KKKKK..KKKKK..",
"................"],
ladron:[
"................",
"................",
".....KKKKK......",
"....KCCCCCK.....",
"...KCCCCCCCKK...",
"...KCCCCCCcCcK..",
"..KHHCCCCCccKcK.",
"..KSSSSSSKHHKK..",
"..KSESSSsKHhK...",
"..KSSSSSsKhK....",
"...KSSssKK......",
"...KAAAAAaK.....",
"..KCKDDDDdCK....",
".KSKDDDDDdcK....",
"KMSKCDDDdCcK....",
"KMKKCCCCCccK....",
".K.KAAAAAAK.....",
"....KDDdDDdK....",
"....KDdK.KDdK...",
"....KDdK.KDdK...",
"...KBBbK.KBBbK..",
"...KBBbK.KBBbK..",
"..KKKKK..KKKKK..",
"................"],
blanco:[
"................",
"..A...KKKK......",
".KAK.KCCCCK.....",
".KAKKCCCCCCK....",
"..W.KCCCCCCcK...",
"..WKCCKKKKCccK..",
"..WKCKSSSSKCccK.",
"..WKCKESSsKCccK.",
"..WKCKSSSsKCcK..",
"..WKKCKKKKCCcK..",
"..WKCCAACCCCcK..",
".KSSCCAACCCccK..",
".KSSKCCCCCCccK..",
"..WKCCCCCCCccK..",
"..WKCCCCCCCcccK.",
"..WKCCCCCCCcccK.",
"..WKCCCCCCCcccK.",
"..WKCCCCCCCccccK",
"..WKCCCCCCCccccK",
"..WKAcAcAcAcAccK",
"..WKAKAKAKAKAKK.",
"..WKKKKKKKKKKK..",
"..K.............",
"................"],
negro:[
"........KK......",
".......KHHK.....",
"......KHHhK.....",
".....KHHHhK.....",
".....KHHHHhK....",
"....KHHHHHhhK...",
"..KKHHHHHHHhhKK.",
".KHHHHHHHHHHhhhK",
"..KKKKKKKKKKKKK.",
"...KGKKGKKKK....",
"...KKKKKKKK.....",
"..KCCCCCCcK.....",
".KSKCCAACccK....",
"WKSKCCCCCccK....",
"WWKCCCCCCCccK...",
"W.KCCCCCCCccK...",
"W.KCCCCCCCcccK..",
"W.KCCCCCCCcccK..",
"W.KCCCCCCCcccK..",
"W.KCcCcCcCcccK..",
"W.KKKKKKKKKKK...",
"W..KBBK.KBBK....",
"K..KKKK.KKKK....",
"................"],
rojo:[
"................",
"............AA..",
"...........AAK..",
"......KKKKAAK...",
".....KHHHHHAK...",
"...KKHHHHHHHKK..",
"..KHHHHHHHHHHHK.",
"...KKKKKKKKKKK..",
"...KSSSSSKyyK...",
"..KSESSSsKyyK...",
"..KSSSSSsKyK....",
"...KSSssKK......",
"..M.KKsKK.......",
".M.KCCCCCCK.....",
"M.KSKCCAACcK....",
".KSSKCCCCCcCK...",
"..KKCCCCCCcCCK..",
"...KCCCCCCccCCK.",
"...KCCCCCCccCCK.",
"....KDdK.KDdKCK.",
"....KDdK.KDdKK..",
"...KBBbK.KBBbK..",
"..KKKKK..KKKKK..",
"................"]};
const HOVER={
 'guerrero:ea':[
"................",
"......KKKK..AA..",
".W...KMMMMKAAK..",
"KMK.KMMMMMMKAK..",
"KMK.KMMMMMMmMK..",
"KMKKMMMMMMMmmK..",
"KMKKKKKKKMMmmK..",
"KMKMmKKKmMMmmK..",
"KMKMMMMMMmmmK...",
"KMK.KMMMmmmK...."],
 'guerrero:eb':[
"..K.........K...",
"..KK.KKKKK.KK...",
".WKAKMMMMMKAK...",
"KMKAMMMMMMMAK...",
"KMK.KMMMMMMmK...",
"KMKKAAAAAHHhhK..",
"KMKKSSSSSAHhhK..",
"KMKSGSSSsKHhhK.."],
 'ladron:ea':[
"................",
"................",
".....KKKKK......",
"....KCCCCCK.....",
"...KCCCCCCCKK...",
"...KCCCCCCcCcKA.",
"..KCCCCCCCccKAA.",
"..KCCCCCCKCCKK..",
"..KSESSESKCcK...",
"..KCCCCCCKcK....",
"...KCCCCKK......"],
 'ladron:eb':[
"................",
"................",
"....KKKKKK......",
"...KCCCCCCK.....",
"..KCCCCCCCcK....",
"KKCCCCCCCCCcKKK.",
"KccccccccccccK..",
".KKKKKKKKKKKKK.."],
 'blanco:ea':[
"......KK........",
"..A..KAAK.......",
".KAK.KCCK.......",
".KAKKCAACK......",
"..W.KCCCCcK....."],
 'blanco:eb':[
"................",
"..A...KKKK......",
".KAK.KCCCCK.....",
".KAKKAAAAAAK....",
"..W.KCCCCCCcK..."],
 'rojo:ea':[
"................",
"............MM..",
"...........MMK.."],
};
const HPAL={
 base:{K:'#140c18',S:'#f8c8a0',s:'#c88868',E:'#1c1024',G:'#ffe14d',M:'#e8eef4',m:'#8890a8',B:'#6a4028',b:'#3a2014',W:'#a87848'},
 guerrero:{H:'#8a4a20',h:'#5a2c10',A:'#d83a2a',a:'#8a1a10',C:'#3a5ac8',c:'#22368a',D:'#4a4058',d:'#2c2638'},
 'guerrero:ea':{M:'#e8eef4',m:'#7c88a8',A:'#3a6ae0',C:'#2a4ab8',c:'#1a2a78',D:'#7c88a8',d:'#4a5270'},
 'guerrero:eb':{H:'#c03020',h:'#801808',A:'#e8c890',C:'#6a1010',c:'#3a0808',D:'#3a2a20',d:'#20140c',M:'#c8c8c8',m:'#707070',G:'#ff3030'},
 ladron:{H:'#e8c860',h:'#a88838',C:'#3c9a4a',c:'#22663a',A:'#d83a2a',a:'#8a1a10',D:'#e8dcc0',d:'#a89a7c',M:'#d8e0e8'},
 'ladron:ea':{C:'#2a2440',c:'#16122a',A:'#d02a2a',D:'#3a3058',d:'#221c38',H:'#1a1428',h:'#0c0818'},
 'ladron:eb':{C:'#8a5a2b',c:'#5e3c1c',A:'#ffd54a',D:'#c8a060',d:'#8a6a38'},
 blanco:{C:'#f4f4f8',c:'#b8b8cc',A:'#d83a3a',W:'#a87848'},
 'blanco:ea':{C:'#fff6d8',c:'#d8b868',A:'#e8b020'},
 'blanco:eb':{C:'#d8eeff',c:'#88aee0',A:'#6a5acd'},
 negro:{H:'#6a4a8a',h:'#3e2a5a',C:'#2a3fa0',c:'#18266a',A:'#f1c40f',G:'#ffe14d',W:'#8a5a2a'},
 'negro:ea':{H:'#2a2a6a',h:'#14143e',C:'#6a1a9a',c:'#3e0e5e',A:'#7fffd4',G:'#7fffd4'},
 'negro:eb':{H:'#3a0a2a',h:'#1e0414',C:'#202020',c:'#0c0c0c',A:'#7cfc00',G:'#ff3030'},
 rojo:{H:'#c8302a',h:'#88180e',A:'#f4f4f4',C:'#c8302a',c:'#88180e',D:'#f0e8d8',d:'#b0a890',y:'#e8c860'},
 'rojo:ea':{H:'#7a0a1a',h:'#4a0410',C:'#7a0a1a',c:'#4a0410',A:'#ffd54a',M:'#ffd54a'},
 'rojo:eb':{H:'#2a4a8a',h:'#16285a',C:'#34495e',c:'#22303e',A:'#ecf0f1'}};

function heroSprite(h,fr){fr=fr||'idle';const key='h'+h.id+(h.evo||'')+fr;if(SC.has(key))return SC.get(key);const k=h.id+(h.evo?':'+h.evo:'');
 const pal=Object.assign({},HPAL.base,HPAL[h.id],h.evo?HPAL[k]:{});pal.X='#ffffff';pal['*']='#fff6a0';
 let rows=HPIX[h.id].slice();const ov=HOVER[k];if(ov)ov.forEach((r,i)=>{rows[i]=r});rows=rows.map(r=>r.padEnd(16,'.'));
 if(fr==='atk')rows=rows.map((r,y)=>y<16?(r.slice(1)+'.').replace(/[WM]/g,(c,i)=>i<4?'X':c):r);
 if(fr==='cast'){rows=rows.map((r,y)=>y<16?'.'+r.slice(0,15):r);const sp=(x,y)=>{if(rows[y][x]==='.')rows[y]=rows[y].slice(0,x)+'*'+rows[y].slice(x+1)};sp(1,1);sp(0,4);sp(3,0);sp(2,6)}
 if(fr==='weak')rows=['................','................',...rows.slice(0,17).map((r,y)=>y<11?'.'+r.slice(0,15):r),...rows.slice(19)];
 const b=new Buf(16,24);rows.forEach((r,y)=>{for(let x=0;x<16;x++){const ch=r[x];if(!ch||ch==='.')continue;b.set(x,y,hex(pal[ch]||'#f0f'))}});
 const c=canvas(b),o={c,f:flashOf(c)};SC.set(key,o);return o}
function enemySprite(e,size){const key='e'+e.k+e.n+size;if(SC.has(key))return SC.get(key);
 if(EPIX[e.k]){const m=EPIX[e.k],s=e.boss?(e.k==='dragon'?2:3):1,w=Math.max(...m.map(r=>r.length)),pal=epal(e.k,e.pal),b=new Buf(w*s,m.length*s);
  m.forEach((r,y)=>{for(let x=0;x<r.length;x++){const ch=r[x];if(ch==='.'||!pal[ch])continue;for(let a=0;a<s;a++)for(let q=0;q<s;q++)b.set(x*s+a,y*s+q,pal[ch])}});
  const c=canvas(b),o={c,f:flashOf(c)};SC.set(key,o);return o}
 const d=EN[e.k],s=size,b=new Buf(Math.ceil(d.w*s)+2,Math.ceil(d.h*s)+2);d.f(b,s,e.pal);outline(b);(b.__glow||[]).forEach(([x,y,c])=>{b.set(x,y,c);b.set(x+1,y,c)});const c=canvas(b),o={c,f:flashOf(c)};SC.set(key,o);return o}
// ---------- BACKGROUNDS 384x216 ----------
const BW=384,BH=216,HZ=84,OW=256,OH=144,FS=1.5,OHZ=Math.ceil(HZ/FS);
const hash=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295};
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fbm=(x,y,s)=>(vn(x,y,s)*.5+vn(x*2,y*2,s+1)*.25+vn(x*4,y*4,s+2)*.125+vn(x*8,y*8,s+3)*.0625)/.9375;
const dq=(R,t,x,y)=>{t=Math.max(0,Math.min(.999,t))*(R.length-1);const i=Math.floor(t),f=t-i,th=.5+((bay[y&3][x&3]+.5)/16-.5)*.4;return R[Math.min(R.length-1,i+(f>th?1:0))]};
const Z=[
 {sky:['#4f8fe8','#7fb6f4','#bfe0ff','#e8f6ff'],far:'#7a9ad0',near:'#4f9a50',floor:'#5fae48',fog:[200,230,255]},
 {sky:['#0c1a14','#163024','#24463a'],far:'#14281e',near:'#1e3a26',floor:'#3a6a2e',fog:[40,70,50]},
 {sky:['#0a0818','#14102a','#1e1838'],far:'#2a2448',near:'#3a3458',floor:'#4a5070',fog:[40,40,80]},
 {sky:['#1a0404','#4a0a06','#a02a0a','#e0601a'],far:'#2a0808',near:'#3a0e0a',floor:'#3a2420',fog:[140,40,20]},
 {sky:['#020108','#0c0420','#1e0a3a'],far:'#1a0a34',near:'#24103e',floor:'#1c1034',fog:[60,20,100],n1:[110,40,170],n2:[30,140,170],pl:'#8a5ad0',gr:[120,80,255]},
 {sky:['#08020a','#200418','#3a0828'],far:'#2a0a1a',near:'#3a0e24',floor:'#2a1024',fog:[90,20,50],n1:[190,40,90],n2:[230,170,60],pl:'#e0a040',gr:[255,120,80]}];
function background(zi){const key='bg'+zi;if(SC.has(key))return SC.get(key);const z=Z[zi],b=new Buf(OW,OH),SKY=z.sky.map(hex),FAR=ramp(z.far),NEAR=ramp(z.near),FL=ramp(z.floor);
 for(let yy=0;yy<OHZ;yy++)for(let xx=0;xx<OW;xx++){const x=xx*FS,y=yy*FS;let c=dq(SKY,y/HZ,xx,yy);
  if(zi===0){const cl=fbm(x/48,y/16,7);if(cl>.58&&y<56)c=cl>.68?[255,255,255]:[214,232,250];const m=HZ-26-fbm(x/60,0,3)*34;if(y>m)c=dq(FAR,.55-(y-m)/60,xx,yy);const n=HZ-8-fbm(x/22,1,5)*16-(hash(x>>2,9)>.7?3:0);if(y>n)c=dq(NEAR,.6-(y-n)/30,xx,yy)}
  if(zi===1){const tr=Math.sin(x/9.3)*Math.sin(x/23.7);if(tr>.35){const bark=fbm(x/3,y/12,4);c=dq(ramp('#3a2a1e'),.25+bark*.5-(tr-.35)*.6,xx,yy)}const can=fbm(x/26,y/14,8);if(y<30+can*30&&can>.38)c=dq(ramp('#1e4a26'),can*.9-y/120,xx,yy);if(((x+y*1.6)%90)<10&&y>24)c=mix(c,[180,220,140],.07)}
  if(zi===2){const r=fbm(x/30,y/18,2);c=dq(ramp('#2e2850'),.2+r*.6,xx,yy);const st=(x*7%53);if(y<6+(st%19)*(hash(x>>3,1)>.6?1:0)*1.1)c=dq(ramp('#3e3870'),.5,xx,yy);const cr=Math.abs(((x+7)%64)-32)+(HZ-y)*.55;if(cr<9&&y>HZ-46&&hash(Math.floor((x+7)/64),3)>.25)c=dq(ramp('#6fe0ff'),1-cr/12+(x%5===0?.2:0),xx,yy)}
  if(zi===3){const m=HZ-18-fbm(x/40,0,6)*48;if(y>m)c=dq(FAR,.3+fbm(x/8,y/8,1)*.3,xx,yy);const lf=Math.abs(((x+30+Math.sin(y/5)*2)%120)-60);if(lf<6&&y>m-4&&hash(Math.floor((x+30)/120),2)>.3){c=dq(ramp('#ff8a1a'),.5+fbm(x/3,y/6-performance.now()*0,2)*.5,xx,yy)}if(hash(x,y,9)>.997)c=[255,200,90]}
  if(zi>=4){const n1=fbm(x/70,y/40,11+zi),n2=fbm(x/40,y/30,12+zi);c=mix(c,z.n1,Math.max(0,n1-.45)*1.4);c=mix(c,z.n2,Math.max(0,n2-.55)*1.2);if(hash(x,y,4)>.994)c=[255,255,255];const pd=Math.hypot(x-300,y-30);if(pd<20)c=dq(ramp(z.pl),.9-(x-300+y-30+28)/56,xx,yy);if(Math.abs(pd-27)<1.2&&Math.abs(y-30-(x-300)*.15)<6)c=[220,200,255]}
  b.set(xx,yy,c)}
 for(let yy=OHZ;yy<OH;yy++){const y=yy*FS,dy=y-HZ+3,Zd=1100/dy,pu=300/Zd*1.4,pv=dy*dy/1100*1.4,fog=Math.max(0,1-dy/75)**1.6;
  for(let xx=0;xx<OW;xx++){const x=xx*FS,u=(x-BW/2)/pu,v=Zd/1.4;let c;const fu=u-Math.floor(u),fv=v-Math.floor(v),tu=Math.floor(u),tv=Math.floor(v);
   const grout=(pu>3&&fu<1.1/pu)||(pv>2.2&&fv<1.1/pv);
   if(zi===0){const g=fbm(u*.5,v*.5,5),t=hash(Math.floor(u*5),Math.floor(v*5),2);c=dq(FL,.3+g*.5+(t>.9?.2:t<.08?-.2:0),xx,yy);if(pu>14&&hash(Math.floor(u*7),Math.floor(v*7),6)>.992)c=[255,240,140]}
   else if(zi===1){const g=fbm(u*.5,v*.5,9),t=hash(Math.floor(u*4),Math.floor(v*4),4);c=dq(FL,.15+g*.5+(t>.88?.15:0),xx,yy);const lp=fbm(u*.18,v*.18,3);if(lp>.6)c=mix(c,[200,230,140],.22)}
   else{const tvar=hash(tu,tv,zi)*.25+fbm(u*2,v*2,zi)*.35;c=dq(FL,.3+tvar,xx,yy);
    if(grout)c=zi===3&&hash(tu,tv,5)>.55?dq(ramp('#ff7a1a'),.6+hash(tu,tv,8)*.4,xx,yy):zi>=4?mix(dq(FL,0,xx,yy),z.gr,.6):dq(FL,0,xx,yy);
    if(zi===2&&!grout&&hash(tu,tv,7)>.93)c=mix(c,[120,220,255],.35);
    if(zi>=4&&!grout&&hash(Math.floor(u*9),Math.floor(v*9),3)>.992)c=[230,220,255]}
   c=mix(c,z.fog,fog*.85);const vg=Math.min(1,Math.abs(x-BW/2)/(BW/2));c=mix(c,[0,0,0],vg*vg*.25);b.set(xx,yy,c)}}
 for(let x=0;x<OW;x++){const c1=b.d.slice((OHZ*OW+x)*4,(OHZ*OW+x)*4+3);b.set(x,OHZ,mix(c1,[0,0,0],.35))}
 const c=canvas(b);SC.set(key,c);return c}
return{heroSprite,enemySprite,background,hex,ramp,BW,BH,HZ};
})();
