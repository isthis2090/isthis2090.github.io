// Interactive figures. Each entry of D is one figure:
//   c: controls  [key, label, min, max, step, start, unit]  or  [key, label, [choices]]
//   p: list of plot settings, or a function of the control values
//   draw(v, plot1, plot2, ...) draws and returns the sentence shown under the figure
(() => {
const B='#5aa9f0',R='#ff7585',G='#58c983',O='#ffa64d',T='#4fc7d9',V='#b3a6ff',W='#ffffff',M='#8f8f8f';
const PI=Math.PI,{sin,cos,sqrt,exp,log10,log2,abs,max,min,floor,round,hypot}=Math;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=r=>()=>sqrt(-2*Math.log(1-r()))*cos(2*PI*r());
const erfc=x=>{const z=abs(x),t=1/(1+z/2),r=t*exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))));return x>=0?r:2-r};
const Q=x=>erfc(x/Math.SQRT2)/2, pdf=(x,m=0,s=1)=>exp(-((x-m)**2)/(2*s*s))/(s*sqrt(2*PI)), lin=d=>10**(d/10), dB=x=>10*log10(x);
const fact=n=>n<2?1:n*fact(n-1), comb=(n,k)=>fact(n)/fact(k)/fact(n-k);
const I0=x=>{let s=1,t=1;for(let k=1;k<60;k++){t*=(x/2/k)**2;s+=t}return s};
const rayBer=(g,L)=>{const m=sqrt(g/(1+g)),a=(1-m)/2,b=(1+m)/2;let s=0;for(let k=0;k<L;k++)s+=comb(L-1+k,k)*b**k;return a**L*s};
const gamCdf=(x,L)=>{let s=0,t=1;for(let k=0;k<L;k++){if(k)t*=x/k;s+=t}return 1-exp(-x)*s};
const sinc=x=>abs(x)<1e-9?1:sin(PI*x)/(PI*x);
const f=(x,d=2)=>Number(x).toFixed(d), pct=x=>x>=.001?f(x*100,x<.01?2:1)+'%':x.toExponential(1).replace(/e-(\d+)/,'×10⁻$1').replace(/⁻(\d+)/,(_,d)=>'⁻'+[...d].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''));
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const sum=a=>a.reduce((x,y)=>x+y,0);
let uid=0;

class Plot{
  constructor(host,s){
    this.host=host;this.s=s;const w=this.w=max(240,host.clientWidth),h=this.h=s.h||250;
    const bare=s.bare;this.l=bare?8:s.noy?14:48;this.r=12;this.t=bare?8:14;this.b=bare?8:s.xl?42:26;
    let [x0,x1]=s.x,[y0,y1]=s.y;
    if(s.eq){const kx=(w-this.l-this.r)/(x1-x0),ky=(h-this.t-this.b)/(y1-y0);if(kx>ky){const m=(x0+x1)/2,d=(w-this.l-this.r)/ky/2;x0=m-d;x1=m+d}else{const m=(y0+y1)/2,d=(h-this.t-this.b)/kx/2;y0=m-d;y1=m+d}}
    Object.assign(this,{x0,x1,y0,y1});this.o=[];this.id='c'+(++uid);this.lg=[];
    if(!bare)this.axes();
  }
  X(v){const s=this.s;const u=s.logx?(log10(v)-log10(this.x0))/(log10(this.x1)-log10(this.x0)):(v-this.x0)/(this.x1-this.x0);return this.l+u*(this.w-this.l-this.r)}
  Y(v){const s=this.s;const u=s.logy?(log10(max(v,1e-30))-log10(this.y0))/(log10(this.y1)-log10(this.y0)):(v-this.y0)/(this.y1-this.y0);return this.h-this.b-u*(this.h-this.t-this.b)}
  ticks(a,b,n){const st=(b-a)/n,p=10**floor(log10(st)),q=st/p,k=(q>5?10:q>2?5:q>1?2:1)*p,o=[];for(let v=Math.ceil(a/k-1e-9)*k;v<=b+k*1e-6;v+=k)o.push(abs(v)<k*1e-6?0:+v.toPrecision(8));return o}
  axes(){
    const s=this.s,o=this.o,pw=(a,b)=>range(Math.ceil(log10(a)-1e-9),floor(log10(b)+1e-9),max(1,floor(log10(b)+1e-9)-Math.ceil(log10(a)-1e-9))).map(k=>10**k);
    const lab=v=>v>=1e4||(v>0&&v<.01)?'10'+[...String(round(log10(v)))].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''):String(v).replace('-','−');
    const xt=s.xt||(s.logx?pw(this.x0,this.x1).map(v=>[v,lab(v)]):this.ticks(this.x0,this.x1,this.w<420?4:7).map(v=>[v,String(v).replace('-','−')]));
    const yt=s.noy?[]:s.yt||(s.logy?pw(this.y0,this.y1).map(v=>[v,lab(v)]):this.ticks(this.y0,this.y1,4).map(v=>[v,String(v).replace('-','−')]));
    for(const[v,t]of xt){const x=this.X(v);o.push(`<line x1="${x}" x2="${x}" y1="${this.t}" y2="${this.h-this.b}" stroke="#262626"/><text x="${Math.min(x,this.w-String(t).length*3.8)}" y="${this.h-this.b+16}" text-anchor="middle">${t}</text>`)}
    for(const[v,t]of yt){const y=this.Y(v);o.push(`<line x1="${this.l}" x2="${this.w-this.r}" y1="${y}" y2="${y}" stroke="#262626"/><text x="${this.l-7}" y="${y+4}" text-anchor="end">${t}</text>`)}
    o.push(`<path d="M${this.l} ${this.t}V${this.h-this.b}H${this.w-this.r}" fill="none" stroke="#777"/>`);
    if(s.xl)o.push(`<text x="${(this.l+this.w-this.r)/2}" y="${this.h-6}" text-anchor="middle">${s.xl}</text>`);
    if(s.yl)o.push(`<text transform="translate(12 ${(this.t+this.h-this.b)/2}) rotate(-90)" text-anchor="middle">${s.yl}</text>`);
  }
  add(s){this.o.push(`<g clip-path="url(#${this.id})">${s}</g>`);return this}
  pts(a,c=B,w=2.2,d=''){return this.add(`<path d="M${a.map(p=>f(this.X(p[0]),1)+' '+f(max(-3e3,min(3e3,this.Y(p[1]))),1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${d?`stroke-dasharray="${d}"`:''}/>`)}
  fn(g,c,w,d,n=300,a=this.x0,b=this.x1){const xs=this.s.logx?range(log10(a),log10(b),n).map(v=>10**v):range(a,b,n);return this.pts(xs.map(x=>[x,g(x)]),c,w,d)}
  fill(g,a,b,c,o=.35){const xs=range(a,b,160),y0=this.Y(this.s.logy?this.y0:max(0,this.y0));return this.add(`<path d="M${this.X(a)} ${y0}L${xs.map(x=>f(this.X(x),1)+' '+f(this.Y(g(x)),1)).join('L')}L${this.X(b)} ${y0}z" fill="${c}" opacity="${o}"/>`)}
  dot(x,y,c=W,r=4,o=1){return this.add(`<circle cx="${f(this.X(x),1)}" cy="${f(this.Y(y),1)}" r="${r}" fill="${c}" opacity="${o}"/>`)}
  ln(x1,y1,x2,y2,c=M,w=1.5,d=''){return this.add(`<line x1="${this.X(x1)}" y1="${this.Y(y1)}" x2="${this.X(x2)}" y2="${this.Y(y2)}" stroke="${c}" stroke-width="${w}" ${d?`stroke-dasharray="${d}"`:''}/>`)}
  ar(x1,y1,x2,y2,c=W,w=2){const a=Math.atan2(this.Y(y2)-this.Y(y1),this.X(x2)-this.X(x1)),X=this.X(x2),Y=this.Y(y2),k=hypot(X-this.X(x1),Y-this.Y(y1));if(k<2)return this;const q=min(9,k*.6),h=t=>`${X-q*cos(a+t)} ${Y-q*sin(a+t)}`;return this.add(`<line x1="${this.X(x1)}" y1="${this.Y(y1)}" x2="${X-q*.7*cos(a)}" y2="${Y-q*.7*sin(a)}" stroke="${c}" stroke-width="${w}"/><path d="M${X} ${Y}L${h(.42)}L${h(-.42)}z" fill="${c}"/>`)}
  vl(x,c=W,d='5 4'){return this.ln(x,this.y0,x,this.y1,c,1.5,d)}
  hl(y,c=W,d='5 4'){return this.ln(this.x0,y,this.x1,y,c,1.5,d)}
  box(x1,y1,x2,y2,c,o=1,st=''){const X=min(this.X(x1),this.X(x2)),Y=min(this.Y(y1),this.Y(y2));return this.add(`<rect x="${X}" y="${Y}" width="${abs(this.X(x2)-this.X(x1))}" height="${abs(this.Y(y2)-this.Y(y1))}" rx="3" fill="${c}" fill-opacity="${o}" ${st?`stroke="${st}"`:''}/>`)}
  stem(x,y,c=B,r=3.5){return this.ln(x,0,x,y,c,2).dot(x,y,c,r)}
  txt(x,y,s,c='#e6e6e6',a='middle',dy=0){this.o.push(`<text x="${this.X(x)}" y="${this.Y(y)+dy}" text-anchor="${a}" fill="${c}" class="t">${s}</text>`);return this}
  leg(...a){this.lg=a;return this}
  end(){this.host.innerHTML=`<svg viewBox="0 0 ${this.w} ${this.h}" height="${this.h}" aria-hidden="true"><defs><clipPath id="${this.id}"><rect x="${this.l-6}" y="${this.t-6}" width="${this.w-this.l-this.r+12}" height="${this.h-this.t-this.b+12}"/></clipPath></defs>${this.o.join('')}</svg>`+(this.lg.length?`<p class="leg">${this.lg.map(([t,c])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</p>`:'')}
}

// Orthographic 3D view for a plot: az, el = direction we look from (radians)
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mix=(...t)=>[0,1,2].map(k=>sum(t.map(([w,a])=>w*a[k]))),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(r,a)=>a.map(x=>x*r),eq=t=>[cos(t),sin(t),0];
const orbit=(Om,I)=>u=>[cos(Om)*cos(u)-sin(Om)*cos(I)*sin(u),sin(Om)*cos(u)+cos(Om)*cos(I)*sin(u),sin(I)*sin(u)];
function view(p,A,E){
  const rt=[-sin(A),cos(A),0],up=[-sin(E)*cos(A),-sin(E)*sin(A),cos(E)],to=[cos(E)*cos(A),cos(E)*sin(A),sin(E)],P=a=>[dot3(a,rt),dot3(a,up)],far=a=>dot3(a,to)<0&&hypot(...P(a))<1;
  const line=(a,c,w,d)=>p.pts(a.map(P),c,w,d),poly=(a,c,o,st='none')=>p.add(`<path d="M${a.map(q=>f(p.X(q[0]),1)+' '+f(p.Y(q[1]),1)).join('L')}z" fill="${c}" fill-opacity="${o}" stroke="${st}"/>`),seg=(a,ok,c,w,d)=>{let b=[];for(const q of a){if(ok(q))b.push(q);else{if(b.length>1)line(b,c,w,d);b=[]}}if(b.length>1)line(b,c,w,d)};
  const arrow=(a,b,c,w)=>p.ar(...P(a),...P(b),c,w),arc=(a,c)=>{line(a.slice(0,-1),c,1.8);const n=a.length;if(n>4)arrow(a[n-4],a[n-1],c,1.8)};
  const tag=(a,t,c='#f2f2f2',dx=0,dy=0,an='middle')=>{const q=P(a),n=t.length*7.2,l=an=='start'?0:an=='end'?n:n/2;p.o.push(`<text x="${f(max(4+l,min(p.w-4-n+l,p.X(q[0])+dx)),1)}" y="${f(p.Y(q[1])+dy,1)}" text-anchor="${an}" class="t" fill="${c}" style="paint-order:stroke;stroke:#131313;stroke-width:4px;stroke-linejoin:round">${t}</text>`)};
  return{rt,up,to,P,far,line,poly,seg,arrow,arc,tag}}
// Sun-synchronous orbit: inclination that makes J2 turn the plane once a year; eclipse from a cylindrical shadow
const RE=6378.137,MUE=398600.4418,YR=365.2422,SR=2*PI/(YR*86400),OBL=23.439*PI/180;
const sso=h=>{const a=RE+h,n=sqrt(MUE/a**3),ci=-SR/(1.5*1.08262668e-3*n*(RE/a)**2);return{a,T:2*PI/n/60,i:ci<-1?NaN:Math.acos(ci)}};
const sunDir=d=>{const l=2*PI*d/YR;return[cos(l),cos(OBL)*sin(l),sin(OBL)*sin(l)]};
const eclipse=(d,h,lt)=>{const o=sso(h),Om=2*PI*d/YR+(lt-12)*PI/12,q=orbit(Om,o.i),s=sunDir(d),b=Math.asin(dot3(cross(q(0),q(PI/2)),s)),c=Math.asin(RE/o.a);return{...o,Om,q,s,b,min:abs(b)<c?o.T/PI*Math.acos(min(1,cos(c)/cos(b))):0}};
const dayName=d=>{const t=new Date(Date.UTC(2026,2,20+round(d)));return`${t.getUTCMonth()+1}월 ${t.getUTCDate()}일`};

const BANDS=[['L',1,2],['S',2,4],['C',4,8],['X',8,12],['Ku',12,18],['K',18,27],['Ka',27,40],['V',40,75]];
const ergC=S=>{let t=0;for(let i=0;i<600;i++)t+=log2(1-S*Math.log(1-(i+.5)/600)+0);return t/600};
const CRCG=[[1,0,1,1],[1,0,0,1,1],[1,1,0,0,0,0,1]];
const crcDiv=(a,g)=>{const r=[...a],L=g.length-1,steps=[];for(let k=0;k+L<r.length;k++)if(r[k]){g.forEach((x,i)=>r[k+i]^=x);steps.push([k,[...r]])}return{steps,rem:r.slice(-L)}};
// Toy transmission chain: CRC, code, QPSK at 4 dB symbol SNR, hard decision, decoding, CRC check
const HAM=[[1,1,0],[1,0,1],[0,1,1],[1,1,1],[1,0,0],[0,1,0],[0,0,1]];
const linkSim=v=>{
  const g=[null,CRCG[0],CRCG[2]][v.g],L=g?g.length-1:0,crc=g?crcDiv([...v.m,...Array(L).fill(0)],g).rem:[],a=[...v.m,...crc],par=d=>[0,1,2].map(j=>d.reduce((t,b,i)=>t^(b&HAM[i][j]),0));
  let tx=a,pad=0;if(v.k==1)tx=[...a,...a,...a];if(v.k==2){pad=(4-a.length%4)%4;const b=[...a,...Array(pad).fill(0)];tx=[];for(let i=0;i<b.length;i+=4){const d=b.slice(i,i+4);tx.push(...d,...par(d))}}
  const N=gauss(rng(11+v.again*7)),z=range(0,59,59).map(N),sg=sqrt(v.n/2),lv=tx.map((b,i)=>(1-2*b)/sqrt(2)+z[i]*sg),rx=lv.map(x=>x<0?1:0),y=[];
  for(let i=0;i<tx.length;i+=2)y.push([lv[i],i+1<tx.length?lv[i+1]:1/sqrt(2),rx[i]!=tx[i]||(i+1<tx.length&&rx[i+1]!=tx[i+1])]);
  let de=rx;if(v.k==1)de=a.map((_,i)=>rx[i]+rx[i+a.length]+rx[i+2*a.length]>1?1:0);
  if(v.k==2){de=[];for(let i=0;i<rx.length;i+=7){const c=rx.slice(i,i+7),s=par(c),k=s.some(b=>b)?HAM.findIndex(h=>h.every((b,j)=>b==s[j])):-1;if(k>=0)c[k]^=1;de.push(...c.slice(0,4))}de=de.slice(0,a.length)}
  return{a,tx,rx,y,de,crc,out:de.slice(0,8),left:de.some((b,i)=>b!=a[i]),ok:g?!crcDiv(de,g).rem.some(b=>b):null,rem:g?crcDiv(de,g).rem:[],k:v.k,g:v.g}};
const linkRows=(r,n)=>{const kind=i=>i<8?B:G,code=i=>{if(r.k==0)return kind(i);if(r.k==1)return i<r.a.length?kind(i):O;const q=floor(i/7)*4+i%7;return i%7>3?O:q<r.a.length?kind(q):M};
  const L=[['송신기 · 보낼 bit',r.a.slice(0,8).map(b=>[b,B])]];if(r.g)L.push(['송신기 · CRC를 붙인 bit',r.a.map((b,i)=>[b,kind(i)])]);
  L.push([`송신기 · ${r.k?'Channel coding을 한 bit':'Channel coding 없이 보내는 bit'}`,r.tx.map((b,i)=>[b,code(i)])],['수신기 · 채널을 지난 뒤 판정한 bit',r.rx.map((b,i)=>[b,b!=r.tx[i]?R:M])]);
  if(r.k)L.push(['수신기 · Decoding한 bit',r.de.map((b,i)=>[b,b!=r.a[i]?R:kind(i)])]);
  if(r.g)L.push([`수신기 · CRC로 나눈 나머지: ${r.ok?'0이라 통과':'오류 발견'}`,r.rem.map(b=>[b,r.ok?G:R])]);
  L.push(['수신기 · 최종으로 받은 bit'+(r.g?' (CRC를 떼어 냄)':''),r.out.map((b,i)=>[b,b!=r.a[i]?R:B])]);L.forEach((o,i)=>o[0]=i+1+'. '+o[0]);
  let y=0;const rows=L.map(([t,a])=>{const o={t,a,y};y+=1.35+1.1*Math.ceil(a.length/n);return o});return{rows,h:y+.2}};
const D={
/* ---- 수학 ---- */
deriv:{c:[['h','두 점의 거리 h',.02,2.4,.02,1.8],['a','점 A의 위치 a',.4,2,.1,1.2]],p:[{x:[0,5],y:[-.6,6.4],xl:'x',h:320}],draw(v,p){
  const F=x=>.3*x*x+.4,a=v.a,b=a+v.h,m=.6*a,s=(F(b)-F(a))/v.h,w=1;
  p.fn(F,B,2.8).ln(a-w,F(a)-m*w,a+2.4,F(a)+m*2.4,R,2.2).ln(a,F(a),b,F(b),O,2.6,'7 5');
  p.ln(a,F(a),b,F(a),M,1.4).ln(b,F(a),b,F(b),M,1.4);
  if(v.h>.5)p.txt((a+b)/2,F(a),'h','#ddd','middle',18).txt(b>3?b-.1:b+.1,b>3?F(a)+.35:(F(a)+F(b))/2,'f(a+h) − f(a)','#ddd',b>3?'end':'start',4);
  p.dot(b,F(b),O,5.5).dot(a,F(a),R,5.5).txt(a-.08,F(a),'A',R,'end',-10).txt(b-.08,F(b),'B',O,'end',-10).leg(['f(x)',B],['A와 B를 잇는 직선',O],['A에서의 접선',R]);
  return `두 점을 이은 기울기 ${f(s,3)}, 접선의 기울기 f′(a) = ${f(m,3)}. ${v.h<.15?'거의 같아졌습니다. 이 값이 미분입니다.':'h를 0에 가깝게 줄이면 주황 점선이 빨간 접선에 겹칩니다.'}`}},
chainrule:{c:[['x','x',.1,1.3,.05,.8]],p:[{x:[0,1.5],y:[0,2.2],xl:'x',yl:'z = x²',h:250},{x:[0,2.2],y:[0,8],xl:'z',yl:'y = e^z',h:250}],draw(v,p,q){
  const x=v.x,z=x*x,y=exp(z),t=(P,F,a,m,c,w)=>P.fn(F,B,2.6).ln(a-w,F(a)-m*w,a+w,F(a)+m*w,c,2.4).dot(a,F(a),c,5.5);
  t(p,k=>k*k,x,2*x,O,.3);t(q,exp,z,y,G,.4);p.ln(x,0,x,z,M,1.2,'4 4').ln(x,z,1.5,z,M,1.2,'4 4');q.ln(z,0,z,y,M,1.2,'4 4');
  p.leg(['안쪽의 기울기 2x',O]);q.leg(['바깥의 기울기 e^z',G]);
  return `x = ${f(x,2)}이면 z = ${f(z,2)}. 안쪽 기울기 ${f(2*x,2)} × 바깥 기울기 ${f(y,2)} = ${f(2*x*y,2)}. 이것이 e^(x²)의 미분입니다.`}},
riemann:{c:[['N','막대 개수 N',2,80,1,6],['b','끝 위치 b',1.5,6,.1,6]],p:[{x:[0,6.6],y:[0,4.2],xl:'x',yl:'f(x)',h:300}],draw(v,p){
  const F=x=>1.9+1.5*sin(1.15*x)+.18*x,I=x=>1.9*x-1.5/1.15*cos(1.15*x)+.09*x*x,a=.4,b=v.b,d=(b-a)/v.N;let s=0;
  for(let i=0;i<v.N;i++){const y=F(a+i*d);s+=y*d;p.box(a+i*d,0,a+(i+1)*d,y,B,.38,v.N<50?B:'')}
  const T=I(b)-I(a);p.fn(F,W,2.6).vl(a,O).vl(b,O).leg(['f(x)',W],['막대 (넓이 f(x)·dx)',B]);
  return `막대 ${v.N}개를 더한 넓이 ${f(s,3)}, 정확한 넓이 F(b) − F(a) = ${f(T,3)}, 차이 ${f(abs(s-T),3)}. ${v.N<12?'막대를 늘려 dx를 얇게 해 보세요.':'dx가 얇아질수록 차이가 0에 가까워집니다.'}`}},
order:{c:[['t','훑은 정도',0,100,1,60,'%']],p:[{x:[0,4.4],y:[0,4.4],xl:'x',yl:'y',h:280},{x:[0,4.4],y:[0,4.4],xl:'x',yl:'y',h:280}],draw(v,p,q){
  const t=v.t/100*4,tri=(P,c)=>P.fill(x=>x,0,4,c,.14).fn(x=>x,W,2.4);tri(p,T);tri(q,R);
  if(t>0){p.fill(x=>x,0,t,T,.4);q.add(`<path d="M${q.X(0)} ${q.Y(0)}L${q.X(4)} ${q.Y(0)}L${q.X(4)} ${q.Y(t)}L${q.X(t)} ${q.Y(t)}z" fill="${R}" opacity=".4"/>`)}
  for(let k=.5;k<=4;k+=.5){if(k<=t+.01){p.ar(k,0,k,k,T,2);if(k<4)q.ar(k,k,4,k,R,2)}}
  p.txt(1.6,4.1,'① dy 먼저 (세로)','#fff','middle',4).txt(3.1,3.1,'y = x','#ddd','end',-6);q.txt(1.6,4.1,'② dx 먼저 (가로)','#fff','middle',4).txt(3.1,3.1,'y = x','#ddd','end',-6);
  return v.t==100?'두 방법 모두 같은 삼각형을 빠짐없이 덮었습니다. 그래서 결과가 같습니다.':'왼쪽은 x를 하나 정하고 y를 0부터 x까지, 오른쪽은 y를 하나 정하고 x를 y부터 끝까지 훑습니다. 그림은 x = 4까지만 그렸습니다.'}},
meanvar:{c:[['m','Mean μ',-4,4,.1,1.5],['s','Variance σ²',.2,6,.1,2],['k','분포',['Gaussian','Uniform (고른 분포)']]],p:[{x:[-8,8],y:[-.2,1],noy:1,xl:'값 x',h:310}],draw(v,p){
  const d=sqrt(v.s),w=sqrt(3)*d,g=v.k?x=>abs(x-v.m)<=w?1/(2*w):0:x=>pdf(x,v.m,d),g0=v.k?x=>abs(x)<=sqrt(3)?1/(2*sqrt(3)):0:x=>pdf(x),r=rng(12),z=gauss(rng(12)),xs=[];
  for(let i=0;i<60;i++)xs.push(v.m+(v.k?(2*r()-1)*w:z()*d));
  p.fill(g,max(-8,v.m-d),min(8,v.m+d),O,.35).fn(g0,M,1.8,'5 4',800).fn(g,B,2.8,'',800).ln(v.m,0,v.m,1,O,2,'5 4').ln(-8,0,8,0,'#666',1.2);
  p.ar(v.m,-.03,min(8,v.m+d),-.03,O,2).ar(v.m,-.03,max(-8,v.m-d),-.03,O,2).txt(v.m,.94,'μ = '+f(v.m,1),O,v.m>2?'end':'start',4);
  const j=rng(5);xs.forEach(x=>{const y=-.08-.1*j();if(abs(x)<8)p.dot(x,y,B,2.6,.75)});
  p.leg(['지금 분포',B],['비교: μ = 0, σ² = 1',M],['μ ± σ',O]);
  return `Mean은 분포의 가운데 위치 ${f(v.m,1)}, 표준편차 σ = √${f(v.s,1)} = ${f(d,2)}입니다. ${v.s>1.05?'Variance가 1보다 커서 점선보다 넓고 낮게 퍼집니다.':v.s<.95?'Variance가 1보다 작아 점선보다 좁고 높게 모입니다.':'Variance가 1이라 점선과 모양이 같습니다.'} 평균 전력 E[X²] = μ² + σ² = ${f(v.m**2+v.s,2)}.`}},
timefreq:{c:[['T','시간에서의 길이 T',.4,4,.1,1,' μs'],['k','신호 모양',['네모 펄스','Gaussian 펄스']]],p:[{x:[-3,3],y:[-.3,1.15],xl:'시간 (μs)',h:270},{x:[-4,4],y:[-.3,1.15],xl:'주파수 (MHz)',h:270}],draw(v,p,q){
  const T=v.T,g=v.k?t=>exp(-PI*t*t/T/T):t=>abs(t)<=T/2?1:0,G2=v.k?x=>exp(-PI*(x*T)**2):x=>abs(x*T)<1e-6?1:sin(PI*x*T)/(PI*x*T),a=v.k?T*.47:T/2,b=v.k?.47/T:1/T;
  p.fill(g,-3,3,B,.3).fn(g,B,2.6,'',900).ln(-3,0,3,0,'#666',1).ar(0,-.13,a,-.13,W,2).ar(0,-.13,-a,-.13,W,2).txt(0,-.24,f(2*a,2)+' μs','#fff','middle',4);
  q.fill(x=>max(0,G2(x)),-4,4,O,.3).fn(G2,O,2.6,'',900).ln(-4,0,4,0,'#666',1).ar(0,-.13,min(b,4),-.13,W,2).ar(0,-.13,-min(b,4),-.13,W,2).txt(0,-.24,f(2*b,2)+' MHz','#fff','middle',-1);
  p.leg(['시간에서 본 신호',B]);q.leg(['주파수에서 본 신호',O]);
  return `시간 폭 ${f(2*a,2)} μs × 주파수 폭 ${f(2*b,2)} MHz = ${f(4*a*b,2)}. T를 바꿔도 이 곱은 그대로라서, 한쪽이 줄면 다른 쪽이 그만큼 늘어납니다. ${v.k?'폭은 높이가 절반인 곳에서 쟀습니다.':'주파수 폭은 가운데 봉우리가 처음 0이 되는 곳까지입니다.'}`}},
scale:{c:[['a','배율 a',.5,4,.1,2]],p:[{x:[0,4],y:[0,6.2],xl:'값',yl:'Probability density'}],draw(v,p){
  const g=x=>x>=0&&x<=1?3*x*x:0,h=x=>g(x/v.a)/v.a;p.fill(g,0,1,B,.25).fill(h,0,v.a,O,.3).fn(g,B,2,'',600).fn(h,O,2.6,'',600).leg(['X의 분포 3x²',B],['aX의 분포',O]);
  return `가로로 ${f(v.a,1)}배 늘어나고 높이는 1/${f(v.a,1)}이 됩니다. 넓이는 둘 다 1이고, variance는 ${f(v.a**2,2)}배가 됩니다.`}},
maxmin:{c:[['N','Random variable 개수 N',1,10,1,3],['k','기준값 k',.1,4,.1,1]],p:[{x:[0,5],y:[0,1],xl:'k',yl:'k보다 작을 확률'}],draw(v,p){
  const F=x=>1-exp(-x),a=x=>F(x)**v.N,b=x=>1-(1-F(x))**v.N;p.fn(b,R).fn(F,M,2,'5 4').fn(a,G).vl(v.k).dot(v.k,a(v.k),G,5).dot(v.k,b(v.k),R,5).leg(['가장 작은 값',R],['하나만 볼 때',M],['가장 큰 값',G]);
  return `k = ${f(v.k,1)}일 때 하나가 k보다 작을 확률은 ${pct(F(v.k))}입니다. 가장 큰 값까지 작을 확률은 ${pct(a(v.k))}, 가장 작은 값이 작을 확률은 ${pct(b(v.k))}입니다.`}},
qfunc:{c:[['x','기준 x',-2,4,.1,1]],p:[{x:[-4,4],y:[0,.45],xl:'표준정규분포 값',yl:'Probability density'}],draw(v,p){
  p.fill(x=>pdf(x),v.x,4,R,.55).fn(x=>pdf(x),W).vl(v.x,R);return `Q(${f(v.x,1)}) = ${pct(Q(v.x))}. 기준을 오른쪽으로 옮길수록 꼬리 넓이가 아주 빠르게 줄어듭니다.`}},
clt:{c:[['n','더하는 개수 n',1,200,1,30],['k','하나하나의 분포',['주사위 눈 (고른 분포)','동전 (0 또는 1)','지수분포 (한쪽으로 치우침)']]],p:v=>[{x:v.k==2?[0,6]:v.k?[-1,2]:[0,7],y:[0,v.k==2?1.05:v.k?.7:.25],xl:'하나만 뽑은 값',yl:'확률',h:250},{x:[-4,4],y:[0,v.n<3?.75:.5],xl:'표준화한 합',yl:'Probability density',h:250}],draw(v,p,q){
  const n=v.n,bars=(P,a,w)=>a.forEach(([x,y])=>P.box(x-w/2,0,x+w/2,y,O,.75)),z=q.x1;
  if(v.k==2){p.fill(x=>exp(-x),0,6,O,.45).fn(x=>exp(-x),O,2.4);let lg=0;for(let i=2;i<n;i++)lg+=Math.log(i);const r=sqrt(n),g=t=>{const x=t*r+n;return x<=0?0:r*exp((n-1)*Math.log(x)-x-lg)};q.fill(g,-4,4,O,.45).fn(g,O,2.4,'',500)}
  else{const b=v.k?[[0,.5],[1,.5]]:range(1,6,5).map(x=>[x,1/6]);bars(p,b,v.k?.7:.8);let d=[1];for(let i=0;i<n;i++){const e=Array(d.length+b.length-1).fill(0);d.forEach((x,j)=>b.forEach((_,k)=>e[j+k]+=x/b.length));d=e}const sd=sqrt(n*(v.k?.25:35/12)),m=(d.length-1)/2;bars(q,d.map((y,j)=>[(j-m)/sd,y*sd]).filter(a=>abs(a[0])<=z),n<25?.86/sd:1/sd)}
  q.fn(x=>pdf(x),W,2,'5 4').leg([n+'개를 더한 합',O],['Gaussian',W]);
  return n==1?'하나일 때는 원래 분포 그대로입니다. n을 늘려 보세요.':n<10?`${n}개만 더해도 가운데가 볼록해지기 시작합니다. 아직은 Gaussian과 차이가 보입니다.`:v.k==2&&n<60?`${n}개를 더하니 종 모양에 가깝지만, 원래 분포가 치우쳐 있어 봉우리가 아직 왼쪽으로 쏠려 있습니다. n을 더 올려 보세요.`:`${n}개를 더하니 Gaussian과 거의 겹칩니다. 원래 분포가 무엇이었는지는 이제 알아볼 수 없습니다.`}},
ergcap:{c:[['L','겪은 coherence time 개수 L',1,300,1,12],['s','평균 SNR',0,30,1,10,' dB'],['again','채널 새로 뽑기']],p:v=>{const m=Math.ceil(log2(1+lin(v.s)*5));return[{x:[0,30],y:[0,m],xl:'시간 (coherence time)',yl:'순간 rate (bit/s/Hz)',h:260},{x:[1,300],y:[0,m],logx:1,xl:'평균 낸 개수 L',yl:'지금까지의 평균 rate',h:260}]},draw(v,p,q){
  const S=lin(v.s),C=ergC(S),col=[B,R,G,V,T],end=[],r=rng(31+v.again*17);
  col.forEach((c,i)=>{let t=0;const a=[],b=[];for(let l=1;l<=300;l++){const x=log2(1+S*-Math.log(1-r()));if(i==0&&l<=30)b.push([l-1,x],[l,x]);t+=x;if(l<=v.L)a.push([l,t/l])}if(i==0)p.pts(b,B,2.2);q.pts(a,c,2);const e=a[a.length-1];q.dot(e[0],e[1],c,4);end.push(e[1])});
  p.hl(C,O);q.hl(C,O);if(v.L<30)p.vl(v.L,'#888');p.leg(['단말 1의 순간 rate',B],['Ergodic capacity',O]);q.leg(['단말 5개의 시간 평균',B],['Ergodic capacity',O]);
  const d=Math.max(...end)-Math.min(...end);return `채널을 ${v.L}번 겪은 뒤 다섯 단말의 평균 rate는 ${f(Math.min(...end),2)}~${f(Math.max(...end),2)} bit/s/Hz입니다. ${v.L<20?'아직 단말마다 운이 달라 서로 다릅니다.':d<.35?'다섯 단말이 거의 같은 값에 모였습니다.':'점점 한 값으로 모이고 있습니다.'} Ergodic capacity는 ${f(C,2)}입니다.`}},
ergjensen:{c:[['s','평균 SNR',-10,30,1,15,' dB']],p:[{x:[-10,30],y:[0,10],xl:'평균 SNR (dB)',yl:'Capacity (bit/s/Hz)',h:290}],draw(v,p){
  const a=x=>log2(1+lin(x)),b=x=>ergC(lin(x));p.fn(a,W,2.4,'',80).fn(b,O,2.6,'',80).vl(v.s,'#777').dot(v.s,a(v.s),W,5).dot(v.s,b(v.s),O,5).leg(['AWGN: 채널이 변하지 않음',W],['Rayleigh의 ergodic capacity',O]);
  return `평균 SNR ${v.s} dB에서 AWGN은 ${f(a(v.s),2)}, fading은 ${f(b(v.s),2)} bit/s/Hz로 ${f(a(v.s)-b(v.s),2)}만큼 낮습니다. 평균 SNR이 같아도 채널이 출렁이면 손해입니다.`}},
ergodic:{c:[['t','평균을 낸 시간',10,400,10,60],['k','과정',['Ergodic','Ergodic이 아님']]],p:[{x:[0,400],y:[-2,2],xl:'시간',yl:'지금까지의 시간 평균'}],draw(v,p){
  [B,R,G,O].forEach((c,i)=>{const g=gauss(rng(i*71+5)),m=v.k?[-1.1,-.3,.6,1.2][i]:0;let s=0;const a=[];for(let t=1;t<=400;t++){s+=m+g();if(t<=v.t)a.push([t,s/t])}p.pts(a,c)});
  p.hl(0,W);return v.k?'표본마다 다른 값으로 모입니다. 한 표본을 오래 봐도 전체 평균(0)을 알 수 없습니다.':'네 표본이 모두 전체 평균(0)으로 모입니다. 하나만 오래 봐도 전체 평균을 알 수 있습니다.'}},
/* ---- 신호 ---- */
freqwave:{c:[['f','Frequency f',1,20,1,3,' Hz'],['g','비교할 frequency',1,20,1,6,' Hz']],p:[{x:[0,1],y:[-1.3,1.3],xl:'시간 (초)',h:200},{x:[0,1],y:[-1.3,1.3],xl:'시간 (초)',h:200}],draw(v,p,q){
  [[p,v.f,B],[q,v.g,O]].forEach(([P,k,c])=>{P.fn(t=>sin(2*PI*k*t),c,2.4,'',900).fill(t=>1.15,0,1/k,c,.12).ar(0,1.16,1/k,1.16,W,1.8);P.leg([`1초에 ${k}번, 한 번에 ${f(1/k,3)}초`,c])});
  return `파란 파동은 1초에 ${v.f}번, 주황 파동은 ${v.g}번 흔들립니다. ${v.f==v.g?'두 frequency가 같습니다.':`${v.f>v.g?'파란':'주황'} 쪽이 ${f(max(v.f,v.g)/min(v.f,v.g),1)}배 빨라 한 번 흔들리는 시간은 그만큼 짧습니다.`}`}},
bandview:{c:[['b','Band',BANDS.map(b=>`${b[0]} band (${b[1]}~${b[2]} GHz)`),1],['c','Carrier의 위치',0,100,1,40,'%'],['w','Bandwidth',5,500,5,100,' MHz']],p:v=>[{x:[1,75],y:[0,1],logx:1,noy:1,xl:'Frequency (GHz)',h:150,xt:[1,2,4,8,12,18,27,40,75].map(x=>[x,x])},{x:[BANDS[v.b][1],BANDS[v.b][2]],y:[0,1.3],noy:1,xl:`${BANDS[v.b][0]} band 안을 확대 (GHz)`,h:230}],draw(v,p,q){
  const col=[T,B,G,O,R,V,'#d98ad0','#c9c34f'],[n,a,b]=BANDS[v.b],w=v.w/1000,c=a+w/2+(b-a-w)*v.c/100;
  BANDS.forEach(([t,x,y],i)=>{p.box(x,.12,y,.78,col[i],i==v.b?.95:.28).txt(sqrt(x*y),.45,t,'#fff','middle',4)});
  q.box(a,0,b,1,col[v.b],.14).box(c-w/2,0,c+w/2,1,col[v.b],.85).ln(c,0,c,1.08,W,2,'4 3').txt(c,1.16,`fc = ${f(c,2)} GHz`,W,v.c<20?'start':v.c>80?'end':'middle',4);
  return `${n} band(${a}~${b} GHz) 안에서 ${f(c,2)} GHz를 중심으로 ${v.w} MHz를 씁니다. 실제로 쓰는 구간은 ${f(c-w/2,3)}~${f(c+w/2,3)} GHz이고, ${n} band 전체의 ${f(w/(b-a)*100,1)}%입니다. 파장은 ${f(29.979/c,1)} cm입니다.`}},
square:{c:[['n','더하는 사인파 개수',1,25,1,3]],p:[{x:[0,2],y:[-1.5,1.5],xl:'시간 (주기)'},{x:[0,50],y:[0,1.4],xl:'주파수 (몇 배)',yl:'크기'}],draw(v,p,q){
  const k=range(0,v.n-1,max(1,v.n-1)).map(i=>2*round(i)+1).slice(0,v.n);p.pts([[0,0],[0,1],[.5,1],[.5,-1],[1,-1],[1,1],[1.5,1],[1.5,-1],[2,-1],[2,0]],M,1.5,'5 4');
  p.fn(t=>sum(k.map(m=>4/PI/m*sin(2*PI*m*t))),B,2.4,'',700);k.forEach(m=>q.stem(m,4/PI/m,B));p.leg(['목표 사각파',M],['사인파를 더한 결과',B]);
  return `주파수가 1, 3, 5, … 배인 사인파 ${v.n}개를 더했습니다. 모서리 근처의 튀는 부분은 개수를 늘려도 좁아질 뿐 높이는 거의 그대로입니다(Gibbs 현상).`}},
euler:{c:[['t','시간 t',0,1,.01,.12]],p:[{x:[-1.3,1.3],y:[-1.3,1.3],eq:1,bare:1,h:250},{x:[0,1],y:[-1.2,1.2],xl:'시간 t'}],draw(v,p,q){
  const a=2*PI*v.t;p.pts(range(0,2*PI,90).map(t=>[cos(t),sin(t)]),'#555',1.5).ln(-1.3,0,1.3,0,'#444').ln(0,-1.3,0,1.3,'#444').ln(cos(a),0,cos(a),sin(a),O,2,'4 3').ln(0,0,cos(a),0,B,4).ar(0,0,cos(a),sin(a),W,2.4);
  q.fn(t=>cos(2*PI*t),B).fn(t=>sin(2*PI*t),O).vl(v.t).dot(v.t,cos(a),B,5).dot(v.t,sin(a),O,5).leg(['cos = 가로 그림자',B],['sin = 세로 높이',O]);
  return `지금 각도는 ${f(v.t*360,0)}°입니다. cos = ${f(cos(a))}, sin = ${f(sin(a))}.`}},
ortho:{c:[['a','첫 번째 주파수',1,6,.5,2],['b','두 번째 주파수',1,6,.5,3],['q','Phase 차이',0,180,15,0,'°']],p:[{x:[0,1],y:[-1.2,1.2],xl:'시간',h:210},{x:[0,1],y:[-1.2,1.2],xl:'시간',h:210}],draw(v,p,q){
  const g=t=>sin(2*PI*v.a*t),h=t=>sin(2*PI*v.b*t+v.q*PI/180),m=t=>g(t)*h(t),I=sum(range(0,1,2000).slice(0,-1).map(m))/2000;
  p.fn(g,B).fn(h,O).leg(['첫 번째',B],['두 번째',O]);q.fill(t=>max(0,m(t)),0,1,G,.45);const xs=range(0,1,300);q.add(`<path d="M${q.X(0)} ${q.Y(0)}L${xs.map(x=>q.X(x)+' '+q.Y(min(0,m(x)))).join('L')}L${q.X(1)} ${q.Y(0)}z" fill="${R}" opacity=".45"/>`).fn(m,W,1.6).leg(['곱의 + 넓이',G],['곱의 − 넓이',R]);
  return `곱을 적분한 값 = ${f(I,3).replace('-0.000','0.000')}. ${abs(I)<.002?'양과 음이 정확히 상쇄되어 서로 직교합니다.':'0이 아니므로 직교하지 않고 서로 섞입니다.'}`}},
dft:{c:[['f0','신호 주파수',0,8,.25,3],['N','샘플 개수 N',8,32,8,16]],p:v=>[{x:[0,v.N],y:[-1.3,1.3],xl:'샘플 번호 n'},{x:[-.5,v.N-.5],y:[0,1.1],xl:'주파수 번호 k',yl:'크기'}],draw(v,p,q){
  const x=range(0,v.N-1,v.N-1).map(n=>cos(2*PI*v.f0*round(n)/v.N));p.fn(n=>cos(2*PI*v.f0*n/v.N),'#666',1.5);x.forEach((y,n)=>p.stem(n,y,B));
  for(let k=0;k<v.N;k++){let a=0,b=0;x.forEach((y,n)=>{a+=y*cos(2*PI*k*n/v.N);b-=y*sin(2*PI*k*n/v.N)});q.stem(k,hypot(a,b)/v.N,k<=v.N/2?O:'#8a6a45')}
  return v.f0%1?'주파수가 정수가 아니면 한 칸에 딱 맞지 않아 옆 칸으로 번집니다(leakage).':`k = ${v.f0}${v.f0&&v.f0*2!=v.N?`과 그 거울 위치 k = ${v.N-v.f0}`:''}에만 값이 나타납니다. 실수 신호는 양쪽에 대칭으로 나옵니다.`}},
fftfly:{c:[['s','계산한 단계',0,3,1,3],['k','따라가 볼 출력 X[k]의 k',0,7,1,1]],p:()=>[{x:[0,innerWidth<700?320:700],y:[-318,0],bare:1,h:330}],draw(v,p){
  const N=innerWidth<700,C=N?[52,120,188,268]:[80,250,420,610],Y=i=>-40-i*36,rev=[0,4,2,6,1,5,3,7],sup='⁰¹²³',on=[];on[3]=new Set([v.k]);
  for(let s=3;s>0;s--){const h=2**(s-1);on[s-1]=new Set();on[s].forEach(i=>{on[s-1].add(i);on[s-1].add(i^h)})}
  ['입력','1단계','2단계','3단계'].forEach((t,i)=>p.txt(C[i],-10,t,i<=v.s?'#fff':'#777','middle',4));
  for(const pass of[0,1])for(let s=1;s<=3;s++){const h=2**(s-1);for(let i=0;i<8;i++)for(const j of[i,i^h]){const hot=s<=v.s&&on[s].has(i);if(+hot==pass)p.ln(C[s-1]+4,Y(j),C[s]-4,Y(i),hot?O:s<=v.s?B:'#3d3d3d',hot?2.4:1.3)}}
  for(let s=1;s<=3;s++){const h=2**(s-1);for(let i=0;i<8;i++)if(i&h)p.txt(C[s-1]+(N?8:12),Y(i)-12,'W₈'+sup[(i%h)*(4/h)],s<=v.s?G:'#666','start',4)}
  for(let c=0;c<4;c++)for(let i=0;i<8;i++)p.dot(C[c],Y(i),c>v.s?'#555':on[c].has(i)?O:B,4);
  rev.forEach((n,i)=>{p.txt(C[0]-9,Y(i),`x[${n}]`,n%2?R:T,'end',4);p.txt(C[3]+9,Y(i),`X[${i}]`,v.s==3?i==v.k?O:'#fff':'#666','start',4)});
  return ['먼저 순서를 바꿉니다. 짝수 번째와 홀수 번째로 나누기를 끝까지 반복하면 0, 4, 2, 6, 1, 5, 3, 7 순서가 됩니다.','두 개씩 묶어 크기 2인 DFT를 네 번 합니다.','크기 2인 결과를 둘씩 합쳐 크기 4인 DFT 두 개를 만듭니다. 위쪽 네 줄이 짝수 샘플의 E, 아래쪽 네 줄이 홀수 샘플의 O입니다.',`마지막으로 E와 O를 합칩니다. X[${v.k%4}] = E[${v.k%4}] + W₈${sup[v.k%4]}·O[${v.k%4}], X[${v.k%4+4}] = E[${v.k%4}] − W₈${sup[v.k%4]}·O[${v.k%4}]. 같은 두 값을 한 번 더 쓰므로 출력 두 개가 한꺼번에 나옵니다.`][v.s]}},
fftcount:{c:[['m','크기 N = 2의',3,12,1,6,'제곱']],p:[{x:[8,4096],y:[10,3e7],logx:1,logy:1,xl:'N',yl:'곱셈 횟수'}],draw(v,p){
  const N=2**v.m;p.fn(x=>x*x,R).fn(x=>x/2*log2(x),G).dot(N,N*N,R,5).dot(N,N/2*v.m,G,5).leg(['DFT를 그대로',R],['FFT',G]);
  return `N = ${N}이면 DFT는 ${(N*N).toLocaleString()}번, FFT는 ${(N/2*v.m).toLocaleString()}번 곱합니다. 약 ${round(N*N/(N/2*v.m))}배 차이입니다.`}},
/* ---- 디지털 통신 ---- */
constel:{c:[['m','Modulation',['BPSK','QPSK','16-QAM','64-QAM']],['s','Symbol당 SNR',0,30,1,14,' dB'],['again','다시 뽑기']],p:[{x:[-1.7,1.7],y:[-1.7,1.7],eq:1,h:320,xl:'실수부 (I)',yl:'허수부 (Q)'}],draw(v,p){
  const L=[0,2,4,8][v.m],r=rng(9+v.again*37),g=gauss(r),a=L?range(-(L-1),L-1,L-1):[-1,1],pts=[];a.forEach(x=>L?a.forEach(y=>pts.push([x,y])):pts.push([x,0]));
  const e=sqrt(sum(pts.map(z=>z[0]**2+z[1]**2))/pts.length),s=sqrt(1/lin(v.s)/2),C=pts.map(z=>[z[0]/e,z[1]/e]);let er=0;const n=700;
  for(let i=0;i<n;i++){const t=floor(r()*C.length),y=[C[t][0]+s*g(),C[t][1]+s*g()];let b=0,d=9;C.forEach((z,j)=>{const q=hypot(z[0]-y[0],z[1]-y[1]);if(q<d){d=q;b=j}});er+=b!=t;p.dot(y[0],y[1],b==t?B:R,1.8,.75)}
  C.forEach(z=>p.dot(z[0],z[1],W,3.2));p.leg(['보낸 점',W],['맞게 판정',B],['틀리게 판정',R]);
  return `Symbol 하나에 ${[1,2,4,6][v.m]} bit를 싣습니다. ${n}개 중 ${er}개를 잘못 판정했습니다. 점이 많을수록 촘촘해져서 더 높은 SNR이 필요합니다.`}},
pi2:{c:[['k','방식',['BPSK','π/2-BPSK']]],p:[{x:[-1.2,1.2],y:[-1.2,1.2],eq:1,h:280,xl:'I',yl:'Q'}],draw(v,p){
  const b=[0,1,0,0,1,1,1,0,1,1,0,1],a=1/sqrt(2),z=b.map((x,i)=>{const s=1-2*x;return v.k&&i%2?[-s*a,s*a]:[s*a,s*a]});p.pts(z,O,1.6);z.forEach(q=>p.dot(q[0],q[1],W,5));p.dot(0,0,R,4);
  return v.k?'이동 경로가 원점(빨간 점)을 지나지 않습니다. 신호 크기가 0으로 떨어지지 않아 PAPR이 작습니다.':'부호가 바뀔 때마다 원점(빨간 점)을 지나갑니다. 그 순간 신호 크기가 0으로 떨어집니다.'}},
noisewave:{c:[['s','SNR',-10,20,1,5,' dB']],p:[{x:[0,60],y:[-4,4],xl:'샘플'}],draw(v,p){
  const g=gauss(rng(4)),s=sqrt(1/lin(v.s)),b=[1,-1,-1,1,1,-1],a=[],c=[];for(let i=0;i<60;i++){const x=b[floor(i/10)];c.push([i,x],[i+1,x]);a.push([i+.5,x+s*g()])}
  p.pts(a,B,1.4).pts(c,W,2.4).leg(['보낸 신호',W],['Noise가 섞인 신호',B]);return `신호 전력이 1일 때 noise 전력은 ${f(lin(-v.s),3)}, 표준편차는 ${f(s,3)}입니다.`}},
berpdf:{c:[['s','Eb/N0',-4,12,.5,3,' dB']],p:[{x:[-4,4],y:[0,1.8],xl:'수신값 y',yl:'Probability density'}],draw(v,p){
  const s=sqrt(.5/lin(v.s));p.s.y;p.fill(y=>pdf(y,1,s),-4,0,R,.8).fn(y=>pdf(y,-1,s),B).fn(y=>pdf(y,1,s),O).vl(0).leg(['−1을 보냈을 때',B],['+1을 보냈을 때',O],['+1을 −1로 틀리는 부분',R]);
  return `Noise의 표준편차 σ = ${f(s,3)}, 오류 확률 = ${pct(Q(1/s))}. 두 산이 겹치는 만큼 틀립니다.`}},
ber:{c:[['s','평균 SNR',0,30,1,10,' dB'],['L','Diversity 가지 수 L',1,4,1,1]],p:[{x:[0,30],y:[1e-6,1],logy:1,xl:'평균 SNR (dB)',yl:'Bit error rate',h:300}],draw(v,p){
  const a=s=>Q(sqrt(2*lin(s))),r=L=>s=>rayBer(lin(s),L);p.fn(a,W,2,'5 4').fn(r(1),R);if(v.L>1)p.fn(r(v.L),G,2.6);p.vl(v.s,'#777').dot(v.s,max(1e-6,a(v.s)),W,4).dot(v.s,r(v.L)(v.s),v.L>1?G:R,5);
  p.leg(['Noise만 있을 때 (AWGN)',W],['Rayleigh fading',R],...(v.L>1?[['Rayleigh + MRC '+v.L+'개',G]]:[]));
  return `SNR ${v.s} dB에서 AWGN은 ${pct(a(v.s))}, Rayleigh는 ${pct(r(1)(v.s))}입니다.`+(v.L>1?` 안테나 ${v.L}개를 MRC로 합치면 ${pct(r(v.L)(v.s))}까지 줄어듭니다.`:' L을 늘려 보세요.')}},
chain:{c:[['m','보낼 bit (눌러서 바꾸기)','bits',v=>v.m.map(b=>[b,''])],['g','CRC',['없음','CRC 3 bit (D³ + D + 1)','CRC 6 bit (D⁶ + D⁵ + 1, 5G)'],1],['k','Channel coding',['없음','3번 반복','Hamming (7,4)'],2],['n','Noise variance σ²',0,2,.05,.4],['again','다시 보내기 (noise 새로 뽑기)']],
 init:{m:[1,0,1,1,0,0,1,0]},p:v=>{const r=linkSim(v),n=innerWidth<700?14:21;return[{x:[-.6,n-.4],y:[-linkRows(r,n).h,0],bare:1,h:linkRows(r,n).h*21},{x:[-2,2],y:[-2,2],eq:1,xl:'I',yl:'Q',h:innerWidth<700?250:300}]},draw(v,p,q){
  const r=linkSim(v),n=innerWidth<700?14:21,cw=(p.X(1)-p.X(0))*.44;
  for(const o of linkRows(r,n).rows){p.txt(-.5,-o.y-.6,o.t,'#e6e6e6','start',4);o.a.forEach(([b,c],i)=>{const x=p.X(i%n),y=p.Y(-o.y-1.55-1.1*floor(i/n)),w=min(cw,11);p.add(`<rect x="${f(x-w,1)}" y="${f(y-10,1)}" width="${f(2*w,1)}" height="20" rx="3" fill="${c}" fill-opacity=".28" stroke="${c}"/><text x="${f(x,1)}" y="${f(y+4.5,1)}" text-anchor="middle" class="t" fill="#fff">${b}</text>`)})}
  q.ln(0,-2,0,2,'#666').ln(-2,0,2,0,'#666');r.y.forEach(([a,b,bad])=>q.dot(a,b,bad?R:B,4.5,.9));for(const a of[-1,1])for(const b of[-1,1])q.dot(a/sqrt(2),b/sqrt(2),W,4);q.leg(['보낸 위치',W],['도착한 위치',B],['잘못 판정',R]);
  const e=r.rx.filter((b,i)=>b!=r.tx[i]).length,z=r.out.filter((b,i)=>b!=v.m[i]).length,A=(v.n?`σ² = ${f(v.n,2)}이면 SNR은 ${f(-dB(v.n),1)} dB입니다. `:'Noise가 없어 보낸 위치에 그대로 도착합니다. ')+`보낸 ${r.tx.length} bit 중 ${e}개가 뒤집혔습니다. `,K=v.k?(z||r.left?'Channel coding으로도 다 고치지 못했습니다. ':e?'Channel coding이 모두 고쳤습니다. ':''):'';
  return A+K+(v.g?(r.ok?(z?'그런데 CRC가 통과해서 틀린 줄 모릅니다!':'CRC도 통과했습니다. 받은 bit가 보낸 bit와 같습니다.'):'CRC가 맞지 않아 오류를 알아챘습니다. 다시 보내 달라고 요청합니다.'):z?`받은 bit ${z}개가 틀렸지만, CRC가 없어 틀린 줄 모릅니다.`:'받은 bit가 맞지만, CRC가 없어 맞는지 확인할 수는 없습니다.')}},
crc:{c:[['g','Generator polynomial',['D³ + D + 1  (1011)','D⁴ + D + 1  (10011)','D⁶ + D⁵ + 1  (1100001, 5G)']],['m','보낼 bit (눌러서 바꾸기)','bits',v=>v.m.map(b=>[b,''])],['e','받은 bit (눌러서 틀리게 만들기)','bits',v=>{const L=CRCG[v.g].length-1,t=[...v.m,...crcDiv([...v.m,...Array(L).fill(0)],CRCG[v.g]).rem];return t.map((b,i)=>[b^(v.e[i]||0),(v.e[i]?'bad':'')+(i>=8?' tail':'')])}]],
 init:{m:[1,1,0,1,0,0,1,1],e:Array(14).fill(0)},p:v=>{const L=CRCG[v.g].length-1,z=Array(L).fill(0),a=crcDiv([...v.m,...z],CRCG[v.g]),t=[...v.m,...a.rem].map((b,i)=>b^v.e[i]),n=8+L;return[a,crcDiv(t,CRCG[v.g])].map(d=>({x:[-.7,n-.3],y:[-(d.steps.length*2+2.1),.6],bare:1,h:30+(d.steps.length*2+2.4)*18}))},draw(v,p,q){
  const g=CRCG[v.g],L=g.length-1,a=crcDiv([...v.m,...Array(L).fill(0)],g),sent=[...v.m,...a.rem],got=sent.map((b,i)=>b^v.e[i]),b=crcDiv(got,g),n=8+L,bad=b.rem.some(x=>x),err=sent.some((x,i)=>v.e[i]);
  const show=(P,first,d,c,title)=>{P.txt(-.5,.1,title,'#bdbdbd','start');let y=-1;first.forEach((x,i)=>P.txt(i,y,x,i>=8?c:v.e[i]&&P==q?R:W));for(const[k,r]of d.steps){y--;g.forEach((x,i)=>P.txt(k+i,y,x,O));P.ln(k-.4,y-.32,k+L+.4,y-.32,'#777',1);y--;r.forEach((x,i)=>{if(i>k&&i<=k+L+1&&i<n)P.txt(i,y,x,y<-d.steps.length*2+.5-1&&i>=8?c:'#d5d5d5')})}if(d.steps.length)d.rem.forEach((x,i)=>P.txt(8+i,y,x,c));};
  show(p,[...v.m,...Array(L).fill(0)],a,G,'송신기: 나머지 구하기');show(q,got,b,bad?R:G,'수신기: 다시 나누기');p.leg(['Generator',O],['나머지 = CRC',G]);q.leg(['Generator',O],[bad?'나머지가 0이 아님':'나머지 0',bad?R:G]);
  return `CRC는 ${a.rem.join('')}이고, 보내는 bit는 ${sent.join('')}입니다. `+(bad?`받은 bit를 나누면 나머지가 ${b.rem.join('')}라서 오류가 있다는 것을 알아챘습니다.`:err?'오류가 있는데도 나머지가 0입니다. 오류 모양이 generator로 나누어 떨어져 놓쳤습니다!':'받은 bit의 나머지가 0이라 오류가 없다고 판단합니다.')}},
crcmiss:{c:[['L','CRC 길이 L',3,24,1,16,' bit']],p:[{x:[3,24],y:[1e-8,1],logy:1,xl:'CRC 길이 (bit)',yl:'놓칠 확률'}],draw(v,p){p.fn(L=>2**-L,B,2.6).vl(v.L,'#777');for(const L of[6,11,16,24])p.dot(L,2**-L,O,5);p.dot(v.L,2**-v.L,W,6);p.leg(['2의 −L제곱',B],['5G가 쓰는 길이',O]);return `마구 뒤섞인 블록이 CRC ${v.L} bit를 우연히 통과할 확률은 약 ${(2**v.L).toLocaleString()}번에 1번입니다.`}},
mapml:{c:[['p','+1을 보낼 확률',.05,.95,.05,.7],['s','Noise 표준편차',.3,1.5,.05,.8]],p:[{x:[-4,4],y:[0,1],xl:'수신값 y',yl:'Prior × likelihood'}],draw(v,p){
  const a=y=>v.p*pdf(y,1,v.s),b=y=>(1-v.p)*pdf(y,-1,v.s),t=v.s**2/2*Math.log((1-v.p)/v.p),e=t=>v.p*Q((1-t)/v.s)+(1-v.p)*Q((1+t)/v.s);
  p.fn(b,B).fn(a,O).vl(0,M).vl(t,G,'').leg(['−1일 때',B],['+1일 때',O],['ML 경계',M],['MAP 경계',G]);
  return `MAP 경계는 ${f(t)}입니다. 오류 확률은 ML ${pct(e(0))}, MAP ${pct(e(t))}입니다. ${abs(v.p-.5)<.01?'두 symbol이 똑같이 자주 나오면 둘은 같습니다.':'자주 나오는 쪽의 구역을 넓혀 오류를 줄입니다.'}`}},
lmmse:{c:[['h','채널 h',.1,1.5,.05,.5],['n','Noise 전력 σ²',.02,1,.02,.3]],p:v=>[{x:[0,min(10,2.2/v.h)],y:[0,2.2],xl:'곱하는 값 w',yl:'오차 전력'}],draw(v,p){
  const a=w=>(w*v.h-1)**2,b=w=>w*w*v.n,m=v.h/(v.h**2+v.n),z=1/v.h;p.fn(a,B,1.8).fn(b,R,1.8).fn(w=>a(w)+b(w),W,2.8).vl(z,O).vl(m,G).dot(m,a(m)+b(m),G,5).dot(z,b(z),O,5);
  p.leg(['신호 왜곡',B],['커진 noise',R],['둘의 합',W],['ZF',O],['LMMSE',G]);return `ZF는 w = ${f(z)}이고 오차 ${f(b(z),3)}, LMMSE는 w = ${f(m)}이고 오차 ${f(a(m)+b(m),3)}입니다. h가 작을수록 차이가 커집니다.`}},
repvote:{c:[['p','한 번 보낼 때 틀릴 확률',1,40,1,15,'%'],['n','반복 횟수 n',1,15,2,3]],p:[{x:[0,16],y:[0,.42],xl:'반복 횟수 n',yl:'다수결 후 틀릴 확률',h:270}],draw(v,p){
  const P=v.p/100,e=n=>{let t=0;for(let k=(n+1)/2;k<=n;k++)t+=comb(n,k)*P**k*(1-P)**(n-k);return t};
  p.hl(P,'#888');for(let n=1;n<=15;n+=2)p.box(n-.6,0,n+.6,e(n),n==v.n?O:B,n==v.n?1:.5);
  p.txt(v.n,e(v.n),pct(e(v.n)),O,'middle',-9);
  return v.n==1?`반복하지 않으면 틀릴 확률은 그대로 ${pct(P)}입니다.`:`${v.n}번 가운데 ${(v.n+1)/2}번 이상 틀려야 다수결이 틀립니다. 틀릴 확률이 ${pct(P)}에서 ${pct(e(v.n))}로 줄지만, 속도는 1/${v.n}이 됩니다.`}},
interleave:{c:[['k','보내는 순서',['Interleaving 없음','Interleaving 사용'],1],['q','골의 위치',0,22,1,8],['w','골에 빠진 subcarrier 수',1,12,1,4]],p:()=>[{x:[0,24],y:[0,1.5],bare:1,h:210},{x:[0,24],y:[-.2,4.6],bare:1,h:210}],draw(v,p,q){
  const col=[B,G,V,T,O,'#d98ad0','#c9c34f','#9aa7b5'],a=min(v.q,24-v.w),b=a+v.w,m=(a+b)/2,H=x=>1.12-.9*exp(-(((x-m)/(v.w/2*1.12))**6)),src=i=>v.k?[i%8,floor(i/8)]:[floor(i/3),i%3],bad=i=>i>=a&&i<b,err=Array(8).fill(0);
  p.box(a,.12,b,1.42,R,.16);
  for(let i=0;i<24;i++){const[c]=src(i);p.box(i+.08,.12,i+.92,.12+H(i+.5)*.8,col[c],bad(i)?.45:.75).txt(i+.5,.2,c+1,'#fff','middle',2)}
  p.fn(x=>.12+H(x),W,2,'',400).txt(m,1.34,'골','#ff9aa6','middle',4).txt(12,0,'주파수 (subcarrier 24개)','#bbb','middle',-1);
  for(let i=0;i<24;i++){const[c,j]=src(i),x=4+c*2.45,y=3.2-j*.95,e=bad(i);err[c]+=e;q.box(x+.12,y-.38,x+2.3,y+.38,e?R:col[c],e?.9:.55);q.txt(x+1.21,y,e?'✕':'○','#fff','middle',4)}
  ['첫째','둘째','셋째'].forEach((t,j)=>q.txt(3.7,3.2-j*.95,t,'#ccc','end',4));q.txt(3.7,4.15,'Bit','#ccc','end',4);q.txt(3.7,.25,'다수결','#ccc','end',4);
  err.forEach((e,c)=>{const x=5.21+c*2.45;q.txt(x,4.15,c+1,col[c],'middle',4);q.txt(x,.25,e>1?'✕':'○',e>1?'#ff9aa6':'#7fdc9f','middle',4)});
  const n=err.filter(e=>e>1).length;
  return (v.k?'같은 bit 세 개를 8칸씩 떨어뜨려 실었습니다. ':'같은 bit 세 개를 나란히 실었습니다. ')+(n?`Bit ${n}개는 셋 중 둘 이상이 틀려 다수결로도 고치지 못합니다.`:'셋 중 하나만 틀린 bit는 다수결로 모두 고칩니다.')+(v.k&&n?' 골이 떨어뜨린 간격 8칸보다 넓으면 interleaving을 해도 부족합니다.':'')}},
repeat:{c:[['n','같은 신호를 더한 횟수',1,8,1,2]],p:[{x:[0,3],y:[0,66],yl:'한 번 보낸 신호 전력 = 1',xt:[[.5,'신호 전력'],[1.5,'Noise 전력'],[2.5,'SNR']]}],draw(v,p){
  [[v.n**2,B],[v.n,R],[v.n,G]].forEach(([y,c],i)=>p.box(i+.25,0,i+.75,y,c).txt(i+.5,y,'×'+y,c,'middle',-6));return `신호는 방향이 같아 크기가 ${v.n}배, 전력이 ${v.n**2}배가 됩니다. Noise는 제각각이라 전력이 ${v.n}배만 됩니다. SNR은 ${v.n}배(${f(dB(v.n),1)} dB) 좋아집니다.`}},
stack:{c:[],p:()=>innerWidth<700?[{x:[0,300],y:[-452,0],bare:1,h:460}]:[{x:[0,700],y:[-318,0],bare:1,h:330}],draw(v,p){
  const N=innerWidth<700,k=(p.X(1)-p.X(0)),cx=N?[52,248]:[52,648],bw=N?92:84,bh=34,A='#8fb8d8',box=(x,y,t,c=B,w=bw)=>{p.add(`<rect x="${f(p.X(x-w/2),1)}" y="${f(p.Y(y)-bh/2,1)}" width="${f(w*k,1)}" height="${bh}" rx="7" fill="${c}" fill-opacity=".2" stroke="${c}"/>`);p.txt(x,y,t,'#fff','middle',4)};
  const note=(x,y,t,c,a='start')=>t.forEach((s,i)=>p.txt(x,y-i*17,s,c,a,4));
  const up=['TCP','IP','Link layer ARQ','MAC'],L=N?104:104;
  up.forEach((t,i)=>{for(const s of[0,1]){box(cx[s],-22-i*54,t,V,L);if(i<3)s?p.ar(cx[s],-22-(i+1)*54+18,cx[s],-22-i*54-20,A,1.6):p.ar(cx[s],-22-i*54-18,cx[s],-22-(i+1)*54+20,A,1.6)}});
  if(N){const y=[-250,-304,-358,-425];['FEC','OFDM','CP 추가'].forEach((t,i)=>{box(cx[0],y[i],t,[O,B,B][i],L);p.ar(cx[0],(i?y[i-1]:-184)-18,cx[0],y[i]+20,A,1.6)});['Decode','Demodulation','CP 제거'].forEach((t,i)=>{box(cx[1],y[i],t,[O,B,B][i],L);p.ar(cx[1],y[i]+18,cx[1],(i?y[i-1]:-184)-20,A,1.6)});box(150,y[3],'Channel',R,92);p.ln(cx[0],y[2]-18,cx[0],y[3],A,1.6).ar(cx[0],y[3],101,y[3],A,1.6).ln(199,y[3],cx[1],y[3],A,1.6).ar(cx[1],y[3],cx[1],y[2]-20,A,1.6);
    [[-217,O,'Data rate'],[-277,V,'Coded bit rate'],[-388,G,'Symbol rate']].forEach(([y,c,t])=>{p.dot(cx[0],y,c,5);p.ln(cx[0]+6,y,cx[0]+46,y,c,1.4,'3 3');p.txt(cx[0]+50,y,t,c,'start',4)})}
  else{const y=-250,xs=[52,152,252,352,452,556,648],w=[84,74,74,84,80,104,78];['FEC','OFDM','CP 추가','Channel','CP 제거','Demodulation','Decode'].forEach((t,i)=>{box(xs[i],y,t,i==3?R:i==0||i==6?O:B,w[i]);if(i)p.ar(xs[i-1]+w[i-1]/2+1,y,xs[i]-w[i]/2-2,y,A,1.6)});p.ar(52,-202,52,-230,A,1.6).ar(648,-232,648,-204,A,1.6);
    p.dot(52,-216,O,5).ln(58,-216,112,-216,O,1.4,'3 3');note(118,-216,['Data rate'],O);
    p.dot(104,y,V,5).ln(104,y-6,104,-284,V,1.4,'3 3');note(104,-296,['Coded bit rate'],V,'middle');
    p.dot(299,y,G,5).ln(299,y-6,299,-284,G,1.4,'3 3');note(299,-296,['Symbol rate'],G,'middle');
    note(116,-24,['계층마다 header가 붙는다'],'#c9bfff');note(584,-130,['틀린 packet은 다시 보낸다'],'#c9bfff','end');note(584,-184,['Header를 확인한다'],'#c9bfff','end')}
  return '왼쪽이 송신기, 오른쪽이 수신기입니다. Data rate는 FEC에 들어가기 전, coded bit rate는 FEC가 여분을 붙인 뒤, symbol rate는 CP까지 붙여 내보낼 때의 속도입니다. Throughput은 맨 위 TCP에서 본 속도입니다.'}},
rate:{c:[['m','Modulation',['BPSK','QPSK','16-QAM','64-QAM'],3],['r','Code rate',['1/2','2/3','3/4'],2],['cp','CP 길이',.4,1.6,.4,.8,' μs']],p:[{x:[0,75],y:[0,2],noy:1,h:150,xl:'Mbps'}],draw(v,p){
  const b=[1,2,4,6][v.m],c=[1/2,2/3,3/4][v.r],s=48*b/(3.2+v.cp),d=s*c;[[s,V,'Coded bit rate'],[d,O,'Data rate']].forEach(([x,k,n],i)=>p.box(0,1.15-i,x,1.75-i,k).txt(.8,1.45-i,`${n} ${f(x,1)}`,x>28?'#000':'#fff','start',4));
  return `Symbol rate는 ${f(3.2+v.cp,1)} μs마다 1개, 곧 초당 ${round(1e6/(3.2+v.cp)).toLocaleString()}개입니다. 데이터 subcarrier 48개 × ${b} bit × code rate ${['1/2','2/3','3/4'][v.r]} ÷ ${f(3.2+v.cp,1)} μs = ${f(d,1)} Mbps.`}},
tput:{c:[['h','Header가 차지하는 비율',0,60,1,25,'%'],['m','MAC contention (충돌)',0,60,1,35,'%'],['a','ARQ 재전송',0,60,1,20,'%'],['t','TCP 재전송',0,30,1,5,'%']],p:[{x:[0,58],y:[0,5],noy:1,h:270,xl:'Mbps'}],draw(v,p){
  let x=54;const L=[['Data rate',x,O]];for(const[k,n]of[['h','Header를 빼면'],['m','Contention을 빼면'],['a','ARQ 재전송을 빼면'],['t','TCP 재전송을 빼면 = Throughput']]){x*=1-v[k]/100;L.push([n,x,k=='t'?G:B])}
  L.forEach(([n,y,c],i)=>p.box(0,4.12-i,y,4.88-i,c,i==0||i==4?1:.55).txt(.7,4.5-i,n,'#fff','start',4).txt(57.5,4.5-i,f(y,1),'#fff','end',4));
  return `54 Mbps × ${f(1-v.h/100)} × ${f(1-v.m/100)} × ${f(1-v.a/100)} × ${f(1-v.t/100)} = ${f(x,1)} Mbps. 최대 속도의 ${f(x/.54,0)}%만 사용자에게 전달됩니다.`}},
/* ---- 채널 ---- */
fspl:{c:[['d','거리 d',100,36000,100,600,' km'],['q','Carrier frequency f',.5,40,.5,2,' GHz']],p:[{x:[100,40000],y:[120,220],logx:1,xl:'거리 (km)',yl:'Free space path loss (dB)',h:290}],draw(v,p){
  const L=(d,q)=>20*log10(d)+20*log10(q)+92.45,l=L(v.d,v.q);
  p.fn(d=>L(d,2),M,1.8,'5 4').fn(d=>L(d,v.q),B,2.8).vl(v.d,'#777').dot(v.d,l,O,6);
  if(v.d*2<=40000)p.dot(v.d*2,l+20*log10(2),G,5);
  p.leg([`${v.q} GHz`,B],['비교: 2 GHz',M],['지금 거리',O],['거리 2배 (+6 dB)',G]);
  return `파장은 ${f(29.9792/v.q,1)} cm이고, ${v.d.toLocaleString()} km에서 손실은 ${f(l,1)} dB입니다. 거리나 주파수가 2배가 될 때마다 6 dB씩 커집니다.`}},
pathloss:{c:[['n','Path loss 지수',2,5,.1,3],['s','Shadowing 표준편차',0,12,1,6,' dB']],p:[{x:[10,1000],y:[-160,-20],logx:1,xl:'거리 (m)',yl:'수신 전력 (dB)'}],draw(v,p){
  const g=gauss(rng(3)),a=d=>-20-10*v.n*log10(d/10)-10;let s=0;const q=range(1,3,220).map(k=>{s=.93*s+sqrt(1-.93**2)*g();return[10**k,a(10**k)+v.s*s]}),r=range(1,3,700).map((k,i)=>{const u=q[min(220,floor(i/700*220))];return[10**k,u[1]+dB(-Math.log(1-rng(i+50)())+.01)*.8]});
  p.pts(r,'#5b5b5b',1).pts(q,O,2).fn(a,W,2.4,'6 4').leg(['거리만 (path loss)',W],['+ shadowing',O],['+ multipath',M]);return `거리가 10배가 되면 평균 ${f(10*v.n,0)} dB 줄어듭니다. 자유공간은 지수가 2, 건물이 많은 곳은 4 정도입니다.`}},
twotap:{c:[['t','두 경로의 시간 차이',.02,2,.02,.5,' μs'],['a','둘째 경로의 크기',0,1,.05,.9],['w','신호 bandwidth',.1,10,.1,1,' MHz']],p:[{x:[-.2,2.4],y:[0,1.2],xl:'시간 (μs)',yl:'크기',h:230},{x:[-5,5],y:[0,2.1],xl:'주파수 (MHz)',yl:'|H(f)|',h:230}],draw(v,p,q){
  p.stem(0,1,B).stem(v.t,v.a,O);q.box(-v.w/2,0,v.w/2,2.1,G,.18).fn(x=>sqrt(1+v.a**2+2*v.a*cos(2*PI*x*v.t)),W,2,'',700).leg(['채널',W],['신호가 쓰는 대역',G]);const b=1/v.t;
  return `주파수 간격 1/τ = ${f(b,2)} MHz마다 골이 반복됩니다. Bandwidth가 ${v.w<b/5?'이보다 훨씬 좁아 거의 평탄합니다(flat).':v.w<b?'이와 비슷해지기 시작해 안에서 조금 달라집니다.':'이보다 넓어 신호 안에 골이 생깁니다(frequency selective).'}`}},
classify:{c:[['v','이동 속도',1,500,1,60,' km/h'],['fc','Carrier 주파수',.7,30,.1,3.5,' GHz'],['t','Delay spread',.01,5,.01,.5,' μs'],['w','Bandwidth',.01,20,.01,1,' MHz']],p:[{x:[1e-4,1e3],y:[1e-7,1e2],logx:1,logy:1,xl:'Bandwidth × delay spread',yl:'Symbol 시간 ÷ T_c',h:320}],draw(v,p){
  const fm=v.v/3.6*v.fc*1e9/3e8,Tc=1/(2*fm),Ts=1/(v.w*1e6),x=v.w*v.t,y=Ts/Tc;p.box(1e-4,1e-7,1,1,B,.16).box(1,1e-7,1e3,1,G,.16).box(1e-4,1,1,1e2,O,.2).box(1,1,1e3,1e2,R,.22);
  p.txt(1e-2,1e-6,'flat · slow',B).txt(30,1e-6,'selective · slow',G).txt(1e-2,30,'flat · fast',O).txt(30,30,'selective · fast',R).dot(x,y,W,7);
  return `Doppler ${f(fm,0)} Hz, coherence time ${Tc<.01?f(Tc*1e3,2)+' ms':f(Tc,3)+' s'}, coherence bandwidth ${f(1/v.t,2)} MHz. 이 채널은 ${x>1?'frequency selective':'flat'}, ${y>1?'fast':'slow'} fading입니다. 경계는 실제로는 칼같이 나뉘지 않습니다.`}},
doppler:{c:[['v','속도',0,500,10,100,' km/h'],['fc','Carrier 주파수',.7,30,.1,3.5,' GHz'],['a','움직이는 방향과 신호 방향의 각도',0,180,5,0,'°']],p:[{x:[-4,4],y:[-2.2,2.2],eq:1,bare:1,h:240},{x:[-1.1,1.1],y:[0,1.3],noy:1,h:240,xl:'Doppler shift ÷ 최대 Doppler'}],draw(v,p,q){
  const m=v.v/500*.8;for(let i=1;i<6;i++)p.add(`<circle cx="${p.X(-i*.42*m*1)}" cy="${p.Y(0)}" r="${i*.42*(p.X(1)-p.X(0))}" fill="none" stroke="${B}" stroke-width="1.6" opacity="${1-i*.13}"/>`);p.dot(0,0,W,6);if(v.v)p.ar(.1,0,.4+m,0,O,3);const a=v.a*PI/180;p.ln(0,0,3.4*cos(a),3.4*sin(a),G,1.8,'5 4').dot(min(3.4,3.4)*cos(a),2*sin(a)>2?2:3.4*sin(a),G,1).txt(cos(a)*2.9,min(1.9,sin(a)*2),'수신기 쪽',G,'middle',-5);
  const fm=v.v/3.6*v.fc*1e9/3e8,s=cos(a);q.ln(0,0,0,1,M,2,'5 4').ln(s,0,s,1,O,4).txt(s*.86,1,f(fm*s,0)+' Hz',O,'middle',-8);
  return `최대 Doppler는 v/λ = ${f(fm,0)} Hz입니다. 각도 ${v.a}°에서는 cos ${v.a}° = ${f(s)}배인 ${f(fm*s,0)} Hz가 됩니다.`}},
fadetime:{c:[['v','속도',1,300,1,30,' km/h'],['fc','Carrier 주파수',.7,30,.1,3.5,' GHz']],p:[{x:[0,100],y:[-30,10],xl:'시간 (ms)',yl:'채널 세기 (dB)'}],draw(v,p){
  const fm=v.v/3.6*v.fc*1e9/3e8,r=rng(12),k=range(0,23,23).map(()=>[cos(2*PI*r()),2*PI*r()]),h=t=>{let a=0,b=0;k.forEach(([c,q])=>{const w=2*PI*fm*c*t/1e3+q;a+=cos(w);b+=sin(w)});return dB((a*a+b*b)/24)};p.fn(h,B,1.6,'',1400);const Tc=1e3/(2*fm);if(Tc<100)p.box(0,-30,Tc,10,O,.3);
  return `최대 Doppler ${f(fm,0)} Hz, coherence time은 약 1/(2f_m) = ${f(Tc,2)} ms입니다. 주황색 폭만큼은 채널이 거의 그대로입니다.`}},
phasor:{c:[['n','경로 개수',1,40,1,8],['again','다시 뽑기']],p:[{x:[-2.4,2.4],y:[-2.4,2.4],eq:1,h:290,xl:'I',yl:'Q'},{x:[0,3],y:[0,1],xl:'합의 크기 |h|',yl:'Probability density',h:290}],draw(v,p,q){
  const r=rng(21+v.again*13),A=1/sqrt(v.n);let x=0,y=0;for(let i=0;i<v.n;i++){const a=2*PI*r(),X=x+A*cos(a),Y=y+A*sin(a);p.ln(x,y,X,Y,B,1.8);x=X;y=Y}p.ar(0,0,x,y,O,3).leg(['경로 하나하나',B],['모두 더한 채널 h',O]);
  const H=Array(24).fill(0),K=6000,z=rng(77);for(let i=0;i<K;i++){let a=0,b=0;for(let j=0;j<v.n;j++){const t=2*PI*z();a+=cos(t);b+=sin(t)}const c=floor(hypot(a,b)*A/.125);if(c<24)H[c]++}H.forEach((c,i)=>q.box(i*.125,0,(i+1)*.125-.01,c/K/.125,B,.55));q.fn(t=>2*t*exp(-t*t),O,2.6).leg(['6,000번 뽑은 결과',B],['Rayleigh 분포',O]);
  return `이번에 나온 채널 크기는 ${f(hypot(x,y))}입니다. 경로가 많아지면 막대가 주황색 Rayleigh 곡선에 맞아 갑니다.`}},
rician:{c:[['k','K-factor (직접파 ÷ 산란파)',0,20,.5,3]],p:[{x:[-2,2],y:[-2,2],eq:1,h:290,xl:'I',yl:'Q'},{x:[0,2.6],y:[0,2.8],xl:'|h|',yl:'Probability density',h:290}],draw(v,p,q){
  const g=gauss(rng(6)),K=v.k,m=sqrt(K/(K+1)),s=sqrt(.5/(K+1));for(let i=0;i<350;i++)p.dot(m+s*g(),s*g(),B,1.8,.7);p.ar(0,0,m,0,O,3);const F=r=>{const u=2*r*sqrt(K*(K+1));return 2*r*(K+1)*exp(-K-(K+1)*r*r)*I0(min(u,60))};q.fn(r=>2*r*exp(-r*r),M,1.8,'5 4').fn(F,B,2.6).leg(['Rayleigh (K = 0)',M],['Rician',B]);
  const P=sum(range(0,.316,200).map(F))*.316/200;return `채널 전력이 평균보다 10 dB 넘게 떨어질 확률은 ${pct(P)}입니다. 직접파가 강할수록 구름이 원점에서 멀어져 깊은 fading이 줄어듭니다.`}},
/* ---- 다중 안테나 ---- */
divtime:{c:[['L','가지 수 L',1,4,1,2],['m','합치는 방법',['가장 좋은 것 고르기 (SC)','모두 합치기 (MRC)']]],p:[{x:[0,100],y:[-30,12],xl:'시간',yl:'세기 (dB)'}],draw(v,p){
  const C=[B,O,G,V],h=[];for(let l=0;l<v.L;l++){const r=rng(100+l*17),k=range(0,15,15).map(()=>[cos(2*PI*r()),2*PI*r()]);h.push(t=>{let a=0,b=0;k.forEach(([c,q])=>{const w=.45*c*t+q;a+=cos(w);b+=sin(w)});return(a*a+b*b)/16});p.fn(t=>dB(h[l](t)),C[l],1.1,'',600)}
  const z=t=>{const a=h.map(g=>g(t));return v.m?sum(a):max(...a)};if(v.L>1)p.fn(t=>dB(z(t)),W,2.8,'',600);p.hl(-5,R);const n=range(0,100,2000),a=n.filter(t=>dB(h[0](t))<-5).length/2001,b=n.filter(t=>dB(z(t))<-5).length/2001;
  p.leg(...h.map((_,i)=>['가지 '+(i+1),C[i]]),...(v.L>1?[['합친 결과',W]]:[]),['끊김 기준',R]);return `이 구간에서 기준 아래로 떨어진 시간은 가지 하나 ${pct(a)}${v.L>1?`, 합친 뒤 ${pct(b)}`:''}입니다. ${v.L>1?'여러 가지가 동시에 나빠지는 일은 드뭅니다.':'가지를 늘려 보세요.'}`}},
stbc:{c:[['s','SNR',0,24,1,12,' dB']],p:[{x:[0,24],y:[1e-6,1],logy:1,xl:'전체 송신 SNR (dB)',yl:'Bit error rate',h:290}],draw(v,p){
  const a=s=>rayBer(lin(s),1),b=s=>rayBer(lin(s)/2,2),c=s=>rayBer(lin(s),2);p.fn(a,R).fn(b,O).fn(c,G).vl(v.s,'#777').dot(v.s,a(v.s),R,4).dot(v.s,b(v.s),O,4).dot(v.s,c(v.s),G,4).leg(['안테나 1개',R],['Alamouti 2×1',O],['MRT 2×1 또는 MRC 1×2',G]);
  return `${v.s} dB에서 하나 ${pct(a(v.s))}, Alamouti ${pct(b(v.s))}, MRT/MRC ${pct(c(v.s))}. 아래 두 곡선은 기울기가 같고 3 dB만 떨어져 있습니다.`}},
beam:{c:[['N','안테나 개수',1,16,1,6],['a','빔 방향',0,180,5,60,'°'],['d','안테나 간격 ÷ 파장',.25,1.5,.05,.5]],p:[{x:[-1.15,1.15],y:[-.12,1.12],eq:1,bare:1,h:300}],draw(v,p){
  const af=t=>{const u=2*PI*v.d*(cos(t)-cos(v.a*PI/180));const s=sin(u/2);return abs(s)<1e-6?1:abs(sin(v.N*u/2)/(v.N*s))},P=k=>range(0,PI,90).map(t=>[k*cos(t),k*sin(t)]);[.25,.5,.75,1].forEach(k=>p.pts(P(k),'#303030',1));p.ln(-1.1,0,1.1,0,'#555');[0,30,60,90,120,150,180].forEach(t=>p.txt(1.07*cos(t*PI/180),1.07*sin(t*PI/180),t+'°','#aaa','middle',4));
  const z=range(0,PI,900).map(t=>[af(t)*cos(t),af(t)*sin(t)]);p.add(`<path d="M${z.map(q=>p.X(q[0])+' '+p.Y(q[1])).join('L')}z" fill="${B}" fill-opacity=".28" stroke="${B}" stroke-width="2"/>`).ln(0,0,cos(v.a*PI/180),sin(v.a*PI/180),O,1.8,'5 4');
  let g=0;for(let i=1;i<1800;i++){const t=i*PI/1800;if(af(t)>.999&&abs(t-v.a*PI/180)>.2)g=1}return v.N<2?'안테나가 하나면 모든 방향으로 똑같이 나갑니다.':`전력을 방향으로 모아 이 방향의 이득이 ${v.N}배(${f(dB(v.N),1)} dB)입니다. ${g?'간격이 넓어 원하지 않는 방향에도 똑같이 큰 빔(grating lobe)이 생겼습니다.':'안테나를 늘리면 빔이 좁아집니다. 간격을 반 파장보다 넓혀 보세요.'}`}},
svd:{c:[['r','안테나끼리 비슷한 정도',0,1,.05,.4],['s','SNR',0,30,1,15,' dB']],p:[{x:[0,2],y:[0,2.1],yl:'singular value',xt:[[.5,'통로 1'],[1.5,'통로 2']],h:230},{x:[0,1],y:[0,22],xl:'비슷한 정도',yl:'Capacity (bit/s/Hz)',h:230}],draw(v,p,q){
  const S=lin(v.s),C=r=>log2(1+S/2*(1+r)**2)+log2(1+S/2*(1-r)**2);p.box(.25,0,.75,1+v.r,B).box(1.25,0,1.75,1-v.r,O).txt(.5,1+v.r,f(1+v.r),B,'middle',-6).txt(1.5,1-v.r,f(1-v.r),O,'middle',-6);q.fn(C,W).fn(r=>log2(1+S*(1+r)**2),G,1.8,'5 4').dot(v.r,C(v.r),W,5).leg(['두 통로에 나눠 보내기',W],['좋은 통로에 몰아주기',G]);
  const o=log2(1+S*(1+v.r)**2);return `채널 행렬 [1 r; r 1]의 두 통로는 1+r과 1−r입니다. 나눠 보내면 ${f(C(v.r),1)}, 몰아주면 ${f(o,1)} bit/s/Hz로 ${C(v.r)>o?'나눠 보내는':'몰아주는'} 쪽이 낫습니다.`}},
outage:{c:[['N','SIMO의 수신 안테나 수',2,4,1,3],['s','SNR',0,24,1,8,' dB']],p:[{x:[0,24],y:[1e-7,1],logy:1,xl:'SNR (dB)',yl:'끊길 확률 (outage)',h:290}],draw(v,p){
  const m=s=>gamCdf(2/lin(s),4),a=s=>gamCdf(1/lin(s),v.N);p.fn(m,B).fn(a,O).vl(v.s,'#777').dot(v.s,m(v.s),B,5).dot(v.s,a(v.s),O,5).leg(['2×2 MIMO (경로 4개)',B],['1×'+v.N+' SIMO (경로 '+v.N+'개)',O]);
  return `${v.s} dB에서 MIMO ${pct(m(v.s))}, SIMO ${pct(a(v.s))}. `+['','','경로가 2개뿐인 SIMO는 기울기가 작아 높은 SNR에서 크게 뒤집니다.','낮은 SNR에서는 SIMO가, 높은 SNR에서는 기울기가 큰 MIMO가 좋습니다.','경로 수가 같아 기울기도 같습니다. MIMO는 전력을 둘로 나눠 3 dB 뒤집니다.'][v.N]}},
/* ---- 광대역 ---- */
isi:{c:[['a','늦게 온 경로의 크기',0,1,.05,.5],['n','Noise 표준편차',0,.6,.05,.1]],p:[{x:[0,16],y:[-2.4,2.4],xl:'Symbol 번호',yl:'값'}],draw(v,p){
  const b=[1,-1,-1,1,1,1,-1,1,-1,-1,1,-1,1,1,-1,-1],g=gauss(rng(8));let e=0;const s=[];b.forEach((x,i)=>s.push([i,x],[i+1,x]));p.pts(s,'#777',1.6);b.forEach((x,i)=>{const y=x+v.a*(i?b[i-1]:0)+v.n*g(),k=y*x>0;e+=!k;p.dot(i+.5,y,k?B:R,5)});p.hl(0,'#999').leg(['보낸 symbol',M],['받은 값 (맞음)',B],['받은 값 (틀림)',R]);
  return `받은 값은 지금 symbol + ${f(v.a)}×앞 symbol입니다. 16개 중 ${e}개를 틀렸습니다. 앞 symbol과 부호가 다르면 값이 0에 가까워집니다.`}},
viterbi:{c:[['k','진행한 단계',0,5,1,2]],p:[{x:[-.5,5.9],y:[-.75,1.75],bare:1,h:270}],draw(v,p){
  const h=[1,.5],y=[1.3,-.4,-1.6,.6,1.2],st=[1,-1];let c=[0,Infinity],P=[[0],[]];const E=[];
  p.txt(-.35,1,'+1',B,'middle',4).txt(-.35,0,'−1',O,'middle',4);
  for(let t=0;t<5;t++)p.txt(t+1,1.6,'y = '+String(y[t]).replace('-','−'),'#ccc');
  for(let t=0;t<v.k;t++){const n=[Infinity,Infinity],q=[];for(let j=0;j<2;j++)for(let i=0;i<2;i++){if(c[i]==Infinity)continue;const m=c[i]+(y[t]-h[0]*st[j]-h[1]*st[i])**2;p.ln(t,1-i,t+1,1-j,'#4a4a4a',1.4);if(m<n[j]){n[j]=m;q[j]=[...P[i],j]}}c=n;P=q;n.forEach((m,j)=>E.push([t+1,1-j,m]))}
  const w=c[0]<=c[1]?0:1;[1-w,w].forEach(k=>{if(P[k]&&P[k].length>1)p.pts(P[k].map((j,t)=>[t,1-j]),k==w?G:'#9a9a9a',k==w?4:2.4)});for(let t=0;t<=v.k;t++)[0,1].forEach(j=>{if(t||!j)p.dot(t,1-j,W,5)});E.forEach(([a,b,m])=>p.txt(a,b,f(m),b?'#fff':'#fff','middle',b?-11:20));
  p.leg(['지금까지 가장 좋은 경로',G],['다른 생존 경로',M]);return v.k?`${v.k}단계까지 누적 거리가 가장 작은 값은 ${f(min(...c))}이고, 판정은 ${P[w].slice(1).map(j=>j?'−1':'+1').join(', ')}입니다.`:'처음에는 직전 symbol을 +1로 알고 시작합니다. 막대를 오른쪽으로 옮겨 보세요.'}},
spread:{c:[['s','Spreading factor',1,32,1,8],['i','좁은 interference의 세기',0,2,.1,1]],p:[{x:[-32,32],y:[0,2.2],xl:'주파수 · 전송 중',noy:1,h:220},{x:[-32,32],y:[0,2.2],xl:'주파수 · despreading 뒤',noy:1,h:220}],draw(v,p,q){
  const S=v.s;p.box(-S,0,S,1/S,B,.8).box(5,0,7,v.i,R,.8);q.box(-S+6,0,S+6,v.i/S,R,.6).box(-1,0,1,1,B,.9);p.leg(['내 신호',B],['Interference',R]);
  return `Spreading factor ${S}: 전송 중에는 내 신호가 ${S}배 넓고 낮게 깔립니다. Despreading하면 내 신호는 다시 모이고 interference는 ${S}배로 퍼져, 신호 대역 안의 interference가 약 1/${S}로 줄어듭니다.`}},
subsum:{c:[['N','Subcarrier 개수',1,16,1,4],['again','Symbol 바꾸기']],p:[{x:[0,1],y:[-1.3,1.3],xl:'한 symbol 시간 · subcarrier 하나하나',h:220},{x:[0,1],y:[-4.2,4.2],xl:'한 symbol 시간 · 모두 더한 신호',h:220}],draw(v,p,q){
  const r=rng(3+v.again*7),b=range(0,15,15).map(()=>r()<.5?-1:1).slice(0,v.N),C=[B,O,G,R,V,T];b.forEach((s,k)=>p.fn(t=>s*cos(2*PI*(k+1)*t),C[k%6],1.5));const x=t=>sum(b.map((s,k)=>s*cos(2*PI*(k+1)*t)))/sqrt(v.N/2)/sqrt(2)*1.4;q.fn(x,W,2,'',600);
  const e=range(0,1,1200).map(t=>x(t)**2),P=max(...e)/(sum(e)/e.length);return `Symbol [${b.map(s=>s>0?'+1':'−1').slice(0,8).join(' ')}${v.N>8?' …':''}]을 한꺼번에 보냅니다. 더한 신호의 최대 전력은 평균의 ${f(P,1)}배(${f(dB(P),1)} dB)입니다.`}},
ofdmspec:{c:[['e','주파수가 어긋난 정도 (간격 대비)',0,.5,.01,0]],p:[{x:[-4,4],y:[-.35,1.15],xl:'주파수 (subcarrier 간격)',h:270}],draw(v,p){
  const C=[B,O,G,R,V];[-2,-1,0,1,2].forEach((k,i)=>p.fn(x=>sinc(x-k-v.e),C[i],k?1.5:2.8,'',500));p.vl(0,'#aaa');let I=0;for(let k=-30;k<=30;k++)if(k)I+=sinc(k+v.e)**2;const S=sinc(v.e)**2;[-2,-1,1,2].forEach((k,i)=>p.dot(0,sinc(-k-v.e),C[k<0?k+2:k+2],4));p.dot(0,sinc(v.e),G,6);
  return v.e?`가운데 subcarrier를 읽을 때 옆 신호가 섞입니다(ICI). 신호 대 interference 비율은 ${f(dB(S/I),1)} dB입니다.`:'가운데 주파수에서 다른 subcarrier는 모두 정확히 0입니다. 겹쳐 있어도 섞이지 않습니다. 막대를 움직여 어긋나게 해 보세요.'}},
cp:{c:[['c','CP 길이',0,40,1,16],['d','늦은 경로의 delay',0,40,1,10]],p:[{x:[-46,232],y:[-.5,3.2],bare:1,h:220}],draw(v,p){
  const N=100,c=v.c,d=v.d,S=N+c,row=(y,o,t)=>{for(let k=-1;k<3;k++){const a=k*S+o,C=[R,B,G,O][k+1];if(c)p.box(a,y,a+c,y+.8,C,.35,C);p.box(a+c,y,a+S,y+.8,C,.75,C);if(k==0){p.txt(a+c+N/2,y+.4,'Symbol 1','#fff','middle',4);if(c>9)p.txt(a+c/2,y+.4,'CP','#fff','middle',4)}}p.o.push(`<rect x="0" y="${p.Y(y+.95)}" width="${p.X(-6)}" height="${p.Y(y-.05)-p.Y(y+.95)}" fill="#0e0e0e"/>`);p.txt(-44,y+.4,t,'#ddd','start',4)};
  row(1.7,0,'빠른 경로');row(.5,d,'늦은 경로');p.o.push(`<rect x="${p.X(c)}" y="${p.Y(2.75)}" width="${p.X(c+N)-p.X(c)}" height="${p.Y(.25)-p.Y(2.75)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 5"/>`);p.txt(c+N/2,2.75,'수신기가 읽는 구간 (FFT window)','#fff','middle',-7);
  return `${d<=c?'Delay가 CP 안에 들어와 읽는 구간에는 symbol 1만 있습니다. ISI가 없습니다.':`Delay가 CP보다 ${d-c}만큼 길어 앞 symbol이 섞입니다(ISI).`} CP에 쓰는 시간은 전체의 ${f(c/(N+c)*100,0)}%입니다.`}},
papr:{c:[['N','Subcarrier 개수',4,128,4,32],['m','방식',['OFDM','DFT-s-OFDM']],['again','Symbol 바꾸기']],p:[{x:[0,1],y:[0,12],xl:'한 symbol 시간',yl:'순간 전력 ÷ 평균'}],draw(v,p){
  const r=rng(40+v.again*11),N=v.N;let a=range(0,N-1,N-1).map(()=>[r()<.5?-1:1,r()<.5?-1:1]);if(v.m)a=a.map((_,k)=>{let x=0,y=0;a.forEach(([c,d],n)=>{const w=-2*PI*k*n/N;x+=c*cos(w)-d*sin(w);y+=c*sin(w)+d*cos(w)});return[x/sqrt(N),y/sqrt(N)]});
  const M1=min(1024,N*8),z=range(0,1,M1).map(t=>{let x=0,y=0;a.forEach(([c,d],k)=>{const w=2*PI*k*t;x+=c*cos(w)-d*sin(w);y+=c*sin(w)+d*cos(w)});return[t,(x*x+y*y)/(2*N)]}),P=max(...z.map(q=>q[1]))/(sum(z.map(q=>q[1]))/z.length);p.fill(t=>z[round(t*M1)][1],0,1,B,.3).pts(z,B,1.6).hl(1,W).hl(P,R);
  return `PAPR = ${f(P,1)}배 (${f(dB(P),1)} dB). ${v.m?'먼저 DFT로 퍼뜨리면 봉우리가 낮아집니다.':'Subcarrier의 phase가 우연히 맞는 순간 봉우리가 생깁니다. DFT-s-OFDM으로 바꿔 보세요.'}`}},
/* ---- 정보이론 ---- */
entropy:{c:[['p','앞면이 나올 확률',0,1,.01,.5]],p:[{x:[0,1],y:[0,1.08],xl:'앞면이 나올 확률 p',yl:'Entropy (bit)'}],draw(v,p){
  const H=x=>x<=0||x>=1?0:-x*log2(x)-(1-x)*log2(1-x);p.fn(H,B).vl(v.p,'#777').dot(v.p,H(v.p),O,6);return `H = ${f(H(v.p),3)} bit. ${v.p==.5?'가장 예측하기 어려울 때 1 bit로 최대입니다.':v.p==0||v.p==1?'결과를 이미 알기 때문에 정보가 없습니다.':'한쪽으로 쏠릴수록 예측이 쉬워 정보가 줄어듭니다.'}`}},
capacity:{c:[['s','SNR',-10,40,1,10,' dB'],['w','Bandwidth',1,100,1,20,' MHz']],p:[{x:[-10,40],y:[0,14],xl:'SNR (dB)',yl:'bit/s/Hz'}],draw(v,p){
  const C=s=>log2(1+lin(s)),c=C(v.s);p.fn(C,B).vl(v.s,'#777').dot(v.s,c,O,6);return `1 Hz마다 초당 ${f(c)} bit, bandwidth ${v.w} MHz면 최대 ${f(c*v.w,1)} Mbps입니다. Bandwidth를 두 배로 하면 capacity도 두 배지만, SNR을 두 배로 하면 높은 SNR에서는 1 bit/s/Hz만 늘어납니다. (여기서는 SNR을 고정하고 비교했습니다.)`}},
secrecy:{c:[['b','정상 수신자 SNR',-5,30,1,15,' dB'],['e','Eavesdropper SNR',-5,30,1,5,' dB']],p:[{x:[-5,30],y:[0,10.5],xl:'Eavesdropper SNR (dB)',yl:'bit/s/Hz'}],draw(v,p){
  const C=s=>log2(1+lin(s)),b=C(v.b),e=C(v.e);p.fill(x=>max(0,b-C(x)),-5,30,G,.18).hl(b,B).fn(C,R).fn(x=>max(0,b-C(x)),G,3).vl(v.e,'#777').dot(v.e,max(0,b-e),G,6).leg(['정상 링크 capacity',B],['도청 링크 capacity',R],['Secrecy capacity',G]);
  return b>e?`Secrecy capacity = ${f(b)} − ${f(e)} = ${f(b-e)} bit/s/Hz. 이 속도까지는 eavesdropper가 알 수 없게 보낼 수 있습니다.`:'Eavesdropper의 채널이 더 좋거나 같아서 secrecy capacity가 0입니다.'}},
/* ---- 위성 ---- */
satlink:{c:[['h','위성 고도',300,36000,100,600,' km'],['e','올려다보는 각도',5,90,5,30,'°'],['b','주파수',['S-band (2.2 GHz)','Ka-band (26 GHz)']]],p:[{x:[-1.5,1.5],y:[-.25,1.35],eq:1,bare:1,h:260}],draw(v,p){
  const Re=6378,a=v.e*PI/180,r=Re+v.h,d=sqrt(r*r-(Re*cos(a))**2)-Re*sin(a),fc=[2.2e9,26e9][v.b],L=20*log10(4*PI*d*1e3*fc/3e8),t=d/299792.458*1e3;
  p.add(`<circle cx="${p.X(0)}" cy="${p.Y(-3)}" r="${3*(p.X(1)-p.X(0))}" fill="#16283a" stroke="${B}"/>`);const k=.35+.65*(log10(v.h)-log10(300))/(log10(36000)-log10(300)),x=1.2*k*cos(a),y=k*1.2*sin(a);p.ar(0,.02,x*.94,y*.94,O,2.4).ar(x*.94+.05,y*.94,.05,.02,G,2.4);p.box(x-.05,y-.04,x+.05,y+.04,W).box(x-.17,y-.025,x-.06,y+.025,B).box(x+.06,y-.025,x+.17,y+.025,B).dot(0,0,W,5).txt(0,0,'지상국','#fff','middle',22);p.leg(['명령 (TC)',O],['보고 (TM)',G]);
  return `위성까지 거리는 ${round(d).toLocaleString()} km, 신호가 가는 데 ${f(t,1)} ms, 왕복 ${f(2*t,1)} ms입니다. 자유공간 손실은 ${f(L,1)} dB입니다. (그림의 거리는 비례하지 않습니다.)`}},
wolf:{c:[['N','도청 위성 수 N',1,9,1,5],['h','도청 위성 고도',500,15000,100,2000,' km']],p:[{x:[500,15000],y:[0,4],xl:'도청 위성 고도 (km)',yl:'Secrecy capacity (bit/s/Hz)',h:290}],draw(v,p){
  const nu=h=>lin(23+30-20*log10(4*PI*h*1e3*2e9/3e8)+174-60),mean=.835+.252,s=nu(600)*mean,C=(h,N)=>{const e=nu(h)*mean,n=500;let t=0;for(let i=0;i<n;i++){const u=(i+.5)/n,x=s*10*u/(1-u*.96),dx=s*10*(1+u*.96/(1-u*.96))/(1-u*.96)/n;t+=gamCdf(x/e,N)/(1+x)*exp(-x/s)*dx}return t/Math.LN2};
  const q=range(500,15000,60);p.pts(q.map(h=>[h,C(h,v.N)]),O,2.8);let m=0;for(let i=0;i<4000;i++){const x=s*12*(i+.5)/4000;m+=exp(-x/s)/(1+x)*s*12/4000}m/=Math.LN2;p.hl(m,B).vl(v.h,'#777').dot(v.h,C(v.h,v.N),W,6).leg(['Secrecy capacity',O],['Eavesdropper가 없을 때',B]);
  return `도청 위성 ${v.N}기가 ${v.h.toLocaleString()} km에 있으면 secrecy capacity는 ${f(C(v.h,v.N))} bit/s/Hz로, eavesdropper가 없을 때(${f(m)})의 ${f(C(v.h,v.N)/m*100,0)}%입니다.`}},
/* ---- SSO ---- */
ssotop:{c:[['d','지난 날짜',0,365,1,45,'일'],['k','J2 precession',['켜기 (SSO)','끄기 (궤도면 고정)']]],p:()=>[{x:[-1.5,1.5],y:[-1.32,1.32],eq:1,bare:1,h:innerWidth<700?320:420}],draw(v,p){
  const C=range(0,2*PI,120).map(t=>[cos(t),sin(t)]);p.pts(C,'#555',1.3,'5 5').dot(0,0,'#ffcf4d',15).txt(0,0,'Sun','#ffcf4d','middle',32);
  const earth=(l,on,o)=>{const x=cos(l),y=sin(l),r=on?.12:.075,L=on?.27:.17,n=v.k?0:l,ex=-sin(n),ey=cos(n);p.dot(x,y,B,r*(p.X(1)-p.X(0)),o);const s=range(-PI/2,PI/2,20).map(t=>[x+r*cos(l+t),y+r*sin(l+t)]);p.add(`<path d="M${s.map(q=>p.X(q[0])+' '+p.Y(q[1])).join('L')}z" fill="#000" opacity="${o*.62}"/>`);p.add(`<ellipse cx="${p.X(x)}" cy="${p.Y(y)}" rx="${L*(p.X(1)-p.X(0))}" ry="${L*.13*(p.X(1)-p.X(0))}" transform="rotate(${-(n*180/PI+90)} ${p.X(x)} ${p.Y(y)})" fill="none" stroke="${v.k?R:G}" stroke-width="${on?3:1.6}" opacity="${o}"/>`)};
  for(let k=0;k<8;k++)earth(k*PI/4,0,.4);const l=2*PI*v.d/YR;p.ln(0,0,cos(l)*.86,sin(l)*.86,'#ffcf4d',1.5,'4 4');earth(l,1,1);p.leg(['궤도면 (옆에서 본 모습)',v.k?R:G],['태양 방향','#ffcf4d']);
  const t=v.d*360/YR;let a=v.k?abs(90-abs(t%180)):90;if(v.k)a=Math.asin(abs(cos(t*PI/180)))*180/PI;return v.k?`궤도면이 별을 기준으로 고정되어 있습니다. ${v.d}일이 지나면 태양과 궤도면의 각도가 ${f(a,0)}°가 되어 햇빛 조건이 계속 달라집니다.`:`${v.d}일 동안 궤도면이 ${f(t,1)}° 돌았습니다. 지구가 태양을 돈 만큼 따라 돌기 때문에 태양과 궤도면의 각도가 90°로 그대로입니다.`}},
ssoincl:{c:[['h','Altitude h',200,5950,25,600,' km']],p:v=>[{x:[0,6000],y:[90,180],xl:'Altitude (km)',yl:'Inclination (°)'},{x:[0,6000],y:[5,17],xl:'Altitude (km)',yl:'하루 공전 횟수'}],draw(v,p,q){
  const o=sso(v.h),xs=[...range(200,5900,100),...range(5905,5973,17)],n=h=>1440/sso(h).T;p.pts(xs.map(h=>[h,sso(h).i*180/PI]),G,2.8).vl(v.h,'#777').dot(v.h,o.i*180/PI,W,6);q.pts(xs.map(h=>[h,n(h)]),O,2.8).vl(v.h,'#777').dot(v.h,n(v.h),W,6);
  return `${v.h.toLocaleString()} km에서 SSO가 되려면 inclination이 ${f(o.i*180/PI,1)}°여야 합니다. 한 바퀴에 ${f(o.T,1)}분, 하루에 약 ${f(1440/o.T,1)}바퀴를 돕니다.`}},
ssolight:{drag:['az','el'],c:[['d','날짜 (춘분부터)',0,365,1,277,'일'],['h','Altitude h',400,1600,10,600,' km'],['l','LTAN',0,23.5,.5,6,'시'],['az','보는 방향',-180,180,5,-30,'°'],['el','보는 높이',-60,80,5,20,'°']],p:()=>[{x:[-1.95,1.95],y:[-1.5,1.5],eq:1,bare:1,h:innerWidth<700?290:350},{x:[0,365],y:[0,40],xl:'춘분부터 지난 날',yl:'한 바퀴당 eclipse (분)',h:innerWidth<700?250:350}],draw(v,p,q){
  const g=PI/180,e=eclipse(v.d,v.h,v.l),S=e.a/RE,s=e.s,w=view(p,v.az*g,v.el*g),tr=range(0,2*PI,240).map(u=>mul(S,e.q(u))),dark=a=>{const c=dot3(a,s);return c<0&&dot3(a,a)-c*c<1};
  w.seg(tr,a=>w.far(a),'#5c5470',1.6,'3 4');p.dot(0,0,'#3f86bd',p.X(1)-p.X(0));
  // night half of the visible disc
  const f0=Math.atan2(dot3(s,w.up),dot3(s,w.rt)),lim=t=>[cos(t),sin(t)],d1=mix([cos(f0+PI/2),w.rt],[sin(f0+PI/2),w.up]);let e2=cross(s,d1);if(dot3(e2,w.to)<0)e2=mul(-1,e2);
  w.poly([...range(0,PI,40).map(t=>w.P(mix([cos(t),d1],[sin(t),e2]))),...range(f0+PI*1.5,f0+PI/2,40).map(lim)],'#050a12',.74);
  w.seg(range(0,2*PI,90).map(eq),a=>!w.far(a),'#9ed0f2',1,'4 3');w.line([[0,0,-1.3],[0,0,-1]],'#cfcfcf',2);w.line([[0,0,1],[0,0,1.3]],'#cfcfcf',2);
  w.seg(tr,a=>!w.far(a)&&!dark(a),'#ffcf4d',3.2);w.seg(tr,a=>!w.far(a)&&dark(a),V,3.6);
  w.arrow(mul(1.85,s),mul(1.3,s),'#ffcf4d',2.6);w.tag(mul(1.62,s),'Sunlight','#ffcf4d',0,-10);w.tag([0,0,1.33],'N','#f2f2f2',0,-3);const an=mul(S,e.q(0));p.dot(...w.P(an),G,5,w.far(an)?.4:1);w.tag(an,'Ascending node',G,0,20);
  p.leg(['햇빛을 받는 구간','#ffcf4d'],['Eclipse',V],['적도','#9ed0f2']);
  const Y=range(0,365,146).map(d=>[d,eclipse(d,v.h,v.l).min]);q.pts(Y,V,2.8).vl(v.d,'#777').dot(v.d,e.min,W,6);const z=Y.filter(a=>a[1]<=0).length/Y.length;
  return `${dayName(v.d)}, 태양과 궤도면의 각도(β)는 ${f(abs(e.b)/g,1)}°입니다. ${e.min>0?`한 바퀴 ${f(e.T,1)}분 중 ${f(e.min,1)}분은 그림자 속입니다.`:`한 바퀴 ${f(e.T,1)}분 내내 햇빛을 받습니다.`} 이 조건이면 1년 중 ${z==1?'하루도 그림자에 들어가지 않습니다.':z==0?'매일 그림자를 지납니다.':`약 ${f(z*100,0)}%의 날에 그림자가 없습니다.`}`}},
raandrift:{c:[['r','상대 precession 속도',.05,1,.05,.2,'°/일'],['a','처음 RAAN 차이',5,90,5,20,'°']],p:[{x:[0,500],y:[-60,90],xl:'지난 날',yl:'RAAN 차이 (°)'}],draw(v,p){
  const t=v.a/v.r;p.hl(0,'#888').fn(d=>v.a-v.r*d,O,2.8);if(t<=500)p.vl(t,G).dot(t,0,G,7);p.leg(['두 궤도면의 RAAN 차이',O],['궤도면이 겹치는 때',G]);return `처음에 ${v.a}° 벌어져 있어도 하루 ${f(v.r)}°씩 좁혀지면 ${f(t,0)}일 뒤에 두 궤도면의 RAAN이 같아집니다.${t>500?' (그림의 범위 밖입니다.)':''}`}},
orbit3d:{drag:['az','el'],c:[['k','대형',['둘 다 보기','일렬 (linear)','원형 (circular)']],['N','위성 수 N',3,9,2,7],['c','무리의 크기 θ_c',8,35,1,22,'°'],['u','궤도 위의 위치 u',0,360,5,75,'°'],['O','RAAN Ω',0,355,5,305,'°'],['i','Inclination ψ',10,90,5,55,'°'],['az','보는 방향',-180,180,5,-85,'°'],['el','보는 높이',5,80,5,20,'°']],p:()=>[{x:[-2.45,2.45],y:[-2.05,2.15],eq:1,bare:1,h:innerWidth<700?330:480}],draw(v,p){
  // Orthographic view of the Earth-centred frame: x points to the vernal point, z to the north pole. Earth radius 1, orbit radius S.
  const S=1.95,g=PI/180,A=v.az*g,E=v.el*g,Om=v.O*g,I=v.i*g,U=v.u*g,TH=v.c*g,RED='#ff5a6a';
  const{rt,P,far,line,poly,seg,arrow,arc,tag}=view(p,A,E),orb=orbit(Om,I);
  const O0=[0,0,0],Z=orb(U),L=mul(S,Z),node=mul(S,eq(Om)),Y=cross(orb(0),orb(PI/2)),X=cross(Y,Z),cap=(t,a)=>mul(S,mix([cos(t),Z],[sin(t)*cos(a),X],[sin(t)*sin(a),Y])),full=range(0,2*PI,180);
  const track=full.map(u=>mul(S,orb(u)));
  // below the equatorial plane, the plane, then the part of the orbit hidden by the Earth
  seg(track,q=>q[2]<=.02,'#a0424c',1.8);poly(full.map(t=>P(mul(S,eq(t)))),'#9aa4ad',.2,'#7d868e');seg(track,q=>q[2]>=-.02&&far(q),'#7a3a42',1.6,'4 4');
  // northern half of the Earth
  const fa=Math.atan2(rt[1],rt[0]);poly([...range(0,PI,60).map(t=>[cos(t),sin(t)]),...range(PI,2*PI,60).map(t=>P(eq(fa+t)))],'#24506f',.62,'#7fb4dc');
  for(let k=0;k<12;k++)seg(range(0,PI/2,24).map(t=>[cos(t)*cos(k*PI/6),cos(t)*sin(k*PI/6),sin(t)]),q=>!far(q),'#4d7fa3',.7);for(const l of[PI/6,PI/3])seg(full.map(t=>[cos(l)*cos(t),cos(l)*sin(t),sin(l)]),q=>!far(q),'#4d7fa3',.7);seg(full.map(eq),far,'#7fb4dc',1,'4 4');
  // orbit plane swept from the ascending node to the leader
  poly([[0,0],...range(0,U,90).map(u=>P(mul(S,orb(u))))],RED,.1);seg(track,q=>q[2]>=-.02&&!far(q),RED,2.4);
  arrow(O0,[S*1.2,0,0],'#c9c9c9',1.5);line([O0,node],'#c9c9c9',1.5);
  // cluster surface: outline of the spherical cap
  const ring=full.map(a=>cap(TH,a)),pt=[...ring,...[.25,.5,.75].flatMap(k=>range(0,2*PI,48).map(a=>cap(TH*k,a)))].map(P).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),half=q=>{const h=[];for(const c of q){while(h.length>1){const[a,b]=h.slice(-2);if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=0)h.pop();else break}h.push(c)}return h.slice(0,-1)};
  poly([...half(pt),...half([...pt].reverse())],'#ffd9b8',.24,'#ffd9b8');line(ring,'#ffd9b8',1.2,'4 3');for(const a of[0,PI/4,PI/2,PI*3/4])line(range(-TH,TH,20).map(t=>cap(t,a)),'#ffd9b8',.6);
  // angles
  const l2=P(L),side=a=>{const q=P(cap(TH,a));return l2[0]*q[1]-l2[1]*q[0]},ea=full.reduce((a,b)=>side(b)<side(a)?b:a),eg=a=>mul(1/S,cap(a,ea));
  arrow(O0,L,W,1.8);arrow(O0,cap(TH,ea),W,1.3);arc(range(0,TH,14).map(t=>mul(1.4,eg(t))),'#ffd9b8');
  if(v.O>4)arc(range(0,Om,60).map(t=>mul(.42,eq(t))),T);if(v.u>4)arc(range(0,U,60).map(t=>mul(.78,orb(t))),V);
  const tn=[-sin(Om),cos(Om),0],pa=range(0,I,16).map(t=>mix([1,node],[.5*cos(t),tn],[.5*sin(t),[0,0,1]]));line([node,mix([1,node],[.62,tn])],'#c9c9c9',1.2,'3 3');line([node,mix([1,node],[.62*cos(I),tn],[.62*sin(I),[0,0,1]])],G,1.2,'3 3');arc(pa,G);
  // terminal (Seoul's latitude), satellites
  const tl=37*g,to0=125*g,term=[cos(tl)*cos(to0),cos(tl)*sin(to0),sin(tl)];arrow(O0,term,B,1.5);p.dot(...P(term),B,6,far(term)?.5:1);
  const sats=[];if(v.k!=2)for(let j=0;j<v.N;j++)if(j!=(v.N-1)/2)sats.push([mul(S,orb(U-TH+2*TH*j/(v.N-1))),0]);if(v.k!=1)for(let j=0;j<v.N-1;j++)sats.push([cap(TH,PI/(v.N-1)+2*PI*j/(v.N-1)),1]);
  for(const[q,k]of sats){const[x,y]=P(q),a=p.X(x),b=p.Y(y),o=far(q)?.35:1;p.add(k?`<path d="M${a} ${b-6.5}l6 11h-12z" fill="${G}" stroke="#131313" opacity="${o}"/>`:`<circle cx="${a}" cy="${b}" r="5.5" fill="${O}" stroke="#131313" opacity="${o}"/>`)}
  const[lx,ly]=[p.X(l2[0]),p.Y(l2[1])];p.add(`<path d="M${range(0,9,9).map(i=>{const r=i%2?4:9.5,a=-PI/2+i*PI/5;return f(lx+r*cos(a),1)+' '+f(ly+r*sin(a),1)}).join('L')}z" fill="${R}" stroke="#131313" opacity="${far(L)?.4:1}"/>`);p.dot(0,0,W,3);const nq=P(node);p.dot(...nq,W,4);
  tag(L,'Leader',R,15,-6,'start');tag(node,'Ascending node','#f2f2f2',0,20);tag([S*1.2,0,0],'Vernal point','#f2f2f2',0,-9,P([1,0,0])[0]>.3?'end':'middle');tag(term,'단말',B,-10,-8,'end');
  tag(mul(1.56,eg(TH/2)),'θ_c','#ffd9b8',4,4);if(v.O>4)tag(mul(.6,eq(Om*.62)),'Ω',T,0,4);if(v.u>4)tag(mul(.94,orb(U*.42)),'u',V,0,4);tag(mix([1,node],[.68*cos(I/2),tn],[.68*sin(I/2),[0,0,1]]),'ψ',G,0,4);tag(mul(.55,term),'r_E',B,-6,-4,'end');tag(mul(.6,L),'r_E + a',W,-8,-4,'end');
  p.leg(['Leader',R],...(v.k!=2?[['일렬 follower',O]]:[]),...(v.k!=1?[['원형 follower',G]]:[]),['기준 궤도',RED],['무리의 표면','#ffd9b8']);
  const la=Math.asin(sin(I)*sin(U))/g;return `Leader는 ascending node에서 궤도를 따라 ${v.u}° 간 곳, ${abs(la)<.5?'적도':(la>0?'북위 ':'남위 ')+f(abs(la),0)+'°'} 위에 있습니다. `+(v.k==0?`일렬은 궤도를 따라 ${f(2*v.c/(v.N-1),1)}° 간격으로, 원형은 무리의 가장자리를 ${f(360/(v.N-1),0)}°씩 나눠 섭니다.`:v.k==1?`Follower ${v.N-1}기가 같은 궤도에서 ${f(2*v.c/(v.N-1),1)}° 간격으로 leader의 앞뒤에 섭니다.`:`Follower ${v.N-1}기가 무리의 가장자리를 ${f(360/(v.N-1),0)}°씩 나눠 서고, leader와의 거리는 모두 같습니다.`)}},
formation:{c:[['k','대형',['일렬 (linear)','원형 (circular)']],['N','위성 수 N',3,9,2,5],['c','무리의 크기 θ_c',.2,3,.1,1,'°'],['w','궤도 방향',0,180,5,30,'°']],p:[{x:[-3.4,3.4],y:[-3.2,3.2],eq:1,bare:1,h:320}],draw(v,p){
  const a=v.w*PI/180;p.pts(range(0,2*PI,90).map(t=>[v.c*cos(t),v.c*sin(t)]),'#555',1.4,'4 4').ln(-9*cos(a),-9*sin(a),9*cos(a),9*sin(a),'#a0424c',1.6);const z=[];if(!v.k)for(let j=0;j<v.N;j++){const u=-v.c+2*v.c*j/(v.N-1);z.push([u*cos(a),u*sin(a)])}else{z.push([0,0]);for(let j=0;j<v.N-1;j++){const t=a+2*PI*j/(v.N-1);z.push([v.c*cos(t),v.c*sin(t)])}}
  z.forEach(([x,y])=>{const L=hypot(x,y)<1e-6;p.dot(x,y,L?R:v.k?G:O,L?8:6)});p.leg(['Leader',R],['Follower',v.k?G:O],['기준 궤도','#a0424c']);const km=v.c*PI/180*(6378+800);return `아래에서 올려다본 모습입니다. 고도 800 km에서 θ_c = ${f(v.c,1)}°이면 leader와 가장 먼 위성은 약 ${round(km)} km 떨어져 있습니다. 궤도 방향을 돌리면 ${v.k?'원형은 배치가 비교적 고르게 유지됩니다.':'일렬은 배치 방향이 통째로 바뀝니다.'}`}},
/* ---- AFDM ---- */
chirp:{c:[['c','chirp 기울기 (2N·c₁)',0,4,.5,1],['d','Delay',0,30,1,10]],p:[{x:[0,100],y:[0,130],xl:'시간',yl:'주파수',noy:0,h:260}],draw(v,p){
  const b=22,g=t=>b+v.c*t*.26,s=v.c*v.d*.26;p.fn(g,B,3).pts([[v.d,b],[100,g(100-v.d)]],R,2.6,'8 5').leg(['송신',B],['늦게 도착한 신호',R]);if(s>1)p.ar(70,g(70),70,g(70-v.d),W,2);
  return v.c?`같은 순간의 주파수가 delay × 기울기만큼 밀립니다. 지금 이동량은 ${f(v.c*v.d/10,1)}칸입니다(delay 10마다 ${f(v.c,1)}칸).`:'기울기가 0이면 OFDM의 사인파입니다. 아무리 늦어도 주파수는 그대로라 delay를 구별할 수 없습니다.'}},
afdmgrid:{c:[['k','2N·c₁',0,7,1,1],['a','최대 Doppler α_max',0,2,1,1],['l','최대 delay l_max',1,3,1,2]],p:v=>[{x:[-3,23],y:[-.9,v.l+1],bare:1,h:60+(v.l+1)*46}],draw(v,p){
  const C=[B,R,G,O],H={};for(let l=0;l<=v.l;l++)for(let a=-v.a;a<=v.a;a++){const x=v.k*l+a;H[x]=(H[x]||0)+1}for(let x=-2;x<23;x++){p.ln(x+.5,-.4,x+.5,v.l+1,'#262626',1);if(x%2==0)p.txt(x,-.75,String(x).replace('-','−'),'#aaa')}
  for(const x in H)if(H[x]>1)p.box(+x-.5,-.4,+x+.5,v.l+1,W,.14);for(let l=0;l<=v.l;l++){const y=v.l-l;for(let a=-v.a;a<=v.a;a++)p.box(v.k*l+a-.42,y,v.k*l+a+.42,y+.7,C[l],a?.45:1);}
  p.leg(...range(0,v.l,v.l).map(l=>['Delay '+l,C[l]]),['겹친 칸','#666']);const o=Object.values(H).filter(n=>n>1).length,n=2*v.a+1;return o?`${o}개 칸에서 경로가 겹칩니다. 2N·c₁을 2α_max + 1 = ${n} 이상으로 올려 보세요.`:`겹치지 않습니다. 필요한 최소값은 ${n}이고, 이때 쓰는 칸은 ${(v.l+1)*n}개입니다. 더 크게 하면 빈칸이 생겨 N이 더 커야 합니다.`}},
};

function mount(host){
  const d=D[host.dataset.demo];if(!d){host.textContent='그림을 찾을 수 없습니다: '+host.dataset.demo;return}
  const v={again:0,...JSON.parse(JSON.stringify(d.init||{}))},bits=[],ctl=document.createElement('div'),pl=document.createElement('div'),out=document.createElement('p');ctl.className='ctl';pl.className='plots';out.className='read';out.setAttribute('aria-live','polite');
  const fmt=(x,c)=>{const s=(String(c[4]).split('.')[1]||'').length;return Number(x).toFixed(s).replace('-','−')+(c[6]||'')};
  let timer=0;const draw=()=>{const ps=typeof d.p=='function'?d.p(v):d.p;while(pl.children.length<ps.length)pl.append(document.createElement('div'));pl.className='plots n'+ps.length;const P=ps.map((s,i)=>new Plot(pl.children[i],s));out.textContent=d.draw(v,...P).replace(/_max/g,'max').replace(/f_m/g,'fm');P.forEach(p=>p.end());bits.forEach(b=>b())};
  const go=()=>{cancelAnimationFrame(timer);timer=requestAnimationFrame(draw)};
  for(const c of d.c){const k=c[0],id='i'+(++uid);
    if(c.length==2){const b=document.createElement('button');b.type='button';b.textContent=c[1];b.onclick=()=>{v[k]++;go()};ctl.append(b);continue}
    const w=document.createElement('div');w.className='c';
    if(c[2]==='bits'){w.classList.add('bits');w.innerHTML=`<span id="${id}">${c[1]}</span><div role="group" aria-labelledby="${id}"></div>`;const g=w.lastChild;bits.push(()=>{const a=c[3](v);while(g.children.length<a.length){const i=g.children.length,b=document.createElement('button');b.type='button';b.onclick=()=>{v[k][i]^=1;go()};g.append(b)}[...g.children].forEach((b,i)=>{b.hidden=i>=a.length;if(a[i]){b.textContent=a[i][0];b.className=a[i][1];b.setAttribute('aria-label',`${i+1}번째 bit ${a[i][0]}${a[i][1].includes('bad')?', 뒤집힘':''}`)}})});ctl.append(w);continue}
    if(Array.isArray(c[2])){v[k]=c[3]||0;w.innerHTML=`<label for="${id}">${c[1]}</label><select id="${id}">${c[2].map((o,i)=>`<option value="${i}"${i==v[k]?' selected':''}>${o}</option>`).join('')}</select>`;w.querySelector('select').onchange=e=>{v[k]=+e.target.value;go()}}
    else{v[k]=c[5];w.innerHTML=`<label for="${id}">${c[1]}</label><output for="${id}">${fmt(c[5],c)}</output><input id="${id}" type="range" min="${c[2]}" max="${c[3]}" step="${c[4]}" value="${c[5]}">`;w.querySelector('input').oninput=e=>{v[k]=+e.target.value;w.querySelector('output').textContent=fmt(v[k],c);go()}}
    ctl.append(w)}
  if(d.drag){let q=null;const mv=(k,x)=>{const c=d.c.find(c=>c[0]==k),i=ctl.querySelectorAll('.c')[d.c.indexOf(c)].querySelector('input'),n=c[3]-c[2];if(n>=360)x=((x-c[2])%360+360)%360+c[2];v[k]=max(c[2],min(c[3],x));i.value=v[k];i.previousElementSibling.textContent=fmt(round(v[k]),c)};
    pl.classList.add('drag');pl.style.touchAction='pan-y';pl.style.cursor='grab';pl.onpointerdown=e=>{q=[e.clientX,e.clientY,v[d.drag[0]],v[d.drag[1]]];pl.setPointerCapture(e.pointerId)};pl.onpointermove=e=>{if(!q)return;mv(d.drag[0],q[2]-(e.clientX-q[0])*.45);if(e.pointerType=='mouse')mv(d.drag[1],q[3]+(e.clientY-q[1])*.35);go()};pl.onpointerup=pl.onpointercancel=()=>{q=null}}
  host.append(ctl,pl,out);draw();let lw=host.clientWidth;new ResizeObserver(()=>{if(abs(host.clientWidth-lw)>4){lw=host.clientWidth;go()}}).observe(host);
}
window.DEMOS=Object.keys(D);
document.querySelectorAll('[data-demo]').forEach(h=>{try{mount(h)}catch(e){console.error(h.dataset.demo,e);h.textContent='그림을 그리지 못했습니다.'}});
})();
