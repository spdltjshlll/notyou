/* ---------- 그리기: 배경 ---------- */
// notyou-bg.webp 한 장에, 같은 장면을 조명 하나씩만 켜고 찍은 여러 칸이 있다. 겹치면 조명을 켜고 끄는 것과 같다
const TILE=['sky','sun','lamp','tube','exit','dawn','home','gap','radio'],TW=720,TH=1100,GAPY=446;
const TILE2=['lock','leak','noon','flat','moon','','tsky','tsun','tlamp'];
const SPR={barN:[0,3300,800,160],barD:[800,3300,800,160],holdN:[0,3460,720,160],holdD:[720,3460,720,160],lev1:[1600,3300,240,160],lev2:[1840,3300,240,160],lev3:[1440,3460,240,160],lev4:[1680,3460,240,160],lev5:[1920,3460,240,160],lev6:[0,3620,240,160],desk:[1440,1780,720,420]};
let rooms=null,rooms2=null;
// 그림을 못 불러왔을 때 대신 칠할 빛: 가운데 x, y, 퍼지는 거리, 색
const SPARE={sky:[250,470,620,'#787f86'],sun:[330,560,520,'#8a6d45'],lamp:[600,470,560,'#7a5230'],tube:[360,330,700,'#8d9895'],exit:[620,380,420,'#6b1712'],dawn:[360,480,520,'#d8ba8c'],home:[360,330,620,'#33302d'],radio:[420,470,460,'#6b4a2a'],gap:[360,450,420,'#8b9390'],lock:[150,760,760,'#5a3a1f'],leak:[333,325,60,'#dfeee8'],noon:[260,420,900,'#74898c'],flat:[330,480,720,'#8d7a5c'],moon:[120,520,800,'#33435f'],tsky:[200,150,620,'#787f86'],tsun:[250,150,520,'#8a6d45'],tlamp:[630,430,520,'#7a5230']};
function cell(x,k,dx,dy,dw,dh,sx=0,sy=0,sw=TW,sh=TH){
  const im=TILE2.includes(k)?rooms2:rooms,i=(im===rooms?TILE:TILE2).indexOf(k),j=Math.floor(i/3);
  if(im&&i>=0)return x.drawImage(im,i%3*TW+sx+1,j*TH+sy+1,sw-2,sh-2,dx,dy,dw,dh);
  const[a,b,r,c]=SPARE[k];x.save();x.beginPath();x.rect(dx,dy,dw,dh);x.clip();x.translate(dx,dy);x.scale(dw/sw,dh/sh);x.translate(-sx,-sy);
  const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,TW,TH);
  if(k==='gap'){x.fillStyle='#000';x.fillRect(0,0,TW,GAPY-6);x.fillStyle='#eef2f1';x.fillRect(201,GAPY-6,318,9)}x.restore();
}
// 움직이는 부품: 빗장, 고리, 손잡이. 그림이 없으면 모양만 칠한다
function sprite(x,k,W,H){
  x.clearRect(0,0,W,H);const r=SPR[k];if(!r)return;if(rooms2)return x.drawImage(rooms2,r[0]+.5,r[1]+.5,r[2]-1,r[3]-1,0,0,W,H);
  if(k[0]==='l')return;x.fillStyle=k[0]==='b'?'#3a332c':'#6b655e';if(k[0]==='b'){x.fillRect(0,H*.32,W*.865,H*.36);x.fillStyle='#c9c4bb';x.beginPath();x.arc(W*.567,H*.5,H*.12,0,7);x.fill()}else for(const p of[.055,.69])x.fillRect(W*p,H*.2,W*.055,H*.6);
}
// 빈집에 놓인 물건. 물건이 있는 그림을 그 자리만 덮어 그린다
const patch=(x,f)=>{if(rooms2)x.drawImage(rooms2,...f.s,f.w,f.h,f.x,f.y,f.w,f.h);else{x.fillStyle='#b98a3a';x.fillRect(f.X-14,f.Y-18,28,36)}};
const FLAT=[{k:"cell",x:461,y:593,w:210,h:175,X:579,Y:688,s:[1442,1102]},{k:"can",x:152,y:519,w:172,h:143,X:248,Y:596,s:[1655,1102]},{k:"aid",x:67,y:793,w:146,h:122,X:149,Y:859,s:[1830,1102]},{k:"can",x:359,y:793,w:147,h:122,X:441,Y:859,s:[1979,1102]},{k:"can",x:593,y:463,w:127,h:114,X:669,Y:524,s:[1442,1280]},{k:"can",x:454,y:752,w:134,h:111,X:529,Y:812,s:[1572,1280]},{k:"aid",x:624,y:444,w:96,h:102,X:692,Y:499,s:[1709,1280]},{k:"can",x:131,y:406,w:117,h:97,X:196,Y:458,s:[1808,1280]},{k:"can",x:62,y:649,w:116,h:97,X:127,Y:701,s:[1928,1280]},{k:"cell",x:5,y:322,w:113,h:94,X:68,Y:373,s:[1442,1397]},{k:"can",x:286,y:398,w:108,h:91,X:346,Y:447,s:[1558,1397]},{k:"can",x:0,y:220,w:100,h:90,X:53,Y:269,s:[1669,1397]},{k:"can",x:201,y:220,w:108,h:90,X:261,Y:268,s:[1772,1397]},{k:"can",x:104,y:132,w:107,h:89,X:164,Y:180,s:[1883,1397]}];
// L: [칸, 세기, 색]. z 확대, oy 위아래 위치(너비의 몇 배)
function backdrop(x,W,H,L,{z=1,ox=0,oy=0}={}){
  const w=W*z,h=w*TH/TW,l=(W-w)/2+ox*W,t=oy*W;x.fillStyle='#050506';x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';
  for(const[k,a,c]of L){
    const s=sheet(W,H),y=s.getContext('2d');y.imageSmoothingQuality='high';cell(y,k,l,t,w,h);
    if(c){y.globalCompositeOperation='multiply';y.fillStyle=c;y.fillRect(0,0,W,H)}
    x.globalCompositeOperation='screen';x.globalAlpha=a;x.drawImage(s,0,0);drop(s);
  }
  x.globalCompositeOperation='source-over';x.globalAlpha=1;
}
// 날마다 다른 방의 빛
const LIGHT=[
 [['sky',1],['sun',1]],                                    // 맑은 아침
 [['sky',1,'#dbe4ee']],                                    // 흐린 날
 [['sky',.9,'#fff3e2'],['sun',1,'#ffeed6']],
 [['sky',.75,'#d5e2da'],['lamp',.25]],                     // 안개
 [['sky',.5,'#b4c8e6'],['lamp',.75]],                      // 비 오는 날
 [['sky',.85],['sun',.7,'#fff0dc']],
 [['sky',.62,'#c6d6f4'],['sun',.6,'#ffd3bd']]              // 구조대가 오는 새벽
];
const DUSK=[['sky',.32,'#c7b2dc'],['sun',1,'#ff9b5e'],['lamp',.55]];
// 사람에게 닿는 빛: c 전체 색, d 빛이 오는 쪽(-1 왼쪽, 1 오른쪽, 0 뒤), r 테두리에 걸리는 빛
const GLOW={day:{c:'#d8d1c4',d:-1,r:'#fff2dc'},gray:{c:'#b3babe',d:-1,r:'#e2ebf3'},dusk:{c:'#bd9074',d:-1,r:'#ffb680'},lamp:{c:'#8f6d53',d:1,r:'#ffbb7a'},tube:{c:'#aab6b2',d:0,r:'#f0fff9'},dawn:{c:'#c4b198',d:0,r:'#fff0cf'},exit:{c:'#5a393a',d:1,r:'#ff7a68'},door:{c:'#54483f',d:1,r:'#dcebe7'}};
// 엔딩이 벌어지는 곳
const PLACE={dawn:{L:[['dawn',1],['exit',.25]],g:'dawn'},lamp:{L:[['lamp',1]],g:'lamp'},hall:{L:[['tube',.75],['exit',1]],g:'tube'},dark:{L:[['exit',1],['tube',.10]],g:'exit'},dusk:{L:DUSK,g:'dusk'},bare:{L:LIGHT[6],g:'gray'}};
const here=()=>S.end?PLACE[END[S.end].at]:S.night?PLACE.lamp:S.late?PLACE.dusk:{L:LIGHT[S.day-1],g:LIGHT[S.day-1].some(l=>l[0]==='sun')?'day':'gray'};

// 문틈에 선 발이 빛을 가린 자국. 문에서 멀어질수록 번진다. feet: 발 위치(m), open: 남은 빛의 폭
const soft=u=>1/(1+Math.exp(-u));
const dim=(feet,open)=>open*(1-.05*feet.length);
let shadeC;
function shade(feet,open){
  const w=120,h=96,c=shadeC??=sheet(w,h),x=c.getContext('2d'),d=x.createImageData(w,h),e=.53*open,all=dim(feet,open);
  for(let j=0;j<h;j++){
    const py=GAPY-8+(TH-GAPY+8)*(j/(h-1))**1.7,z=lim(2.45-656/(py-178),0,2.4),s=.007+.085*z,q=2.6/(2.6+z);
    for(let i=0;i<w;i++){
      const X=((i+.5)/w*TW-360)*(2.45-z)/820*q;let v=open>=1?1:lim(soft((X+e)/(s+.03))-soft((X-e)/(s+.03)),0,1);
      for(const f of feet)v*=1-.98*(soft((X-f+.052)/s)-soft((X-f-.052)/s));
      const out=soft((Math.abs(X)-.60)/.03),o=(j*w+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=(v+(all-v)*out)*255;d.data[o+3]=255; // 문 바깥쪽은 전체 밝기만 따른다
    }
  }
  x.putImageData(d,0,0);return c;
}
// 문틈의 빛을 그린다. 칸의 (sx,sy)부터 sw 너비만큼을 캔버스 너비에 맞춘다
function gapLight(x,W,H,feet,{open=1,a=1,sx=0,sy=0,sw=TW}={}){
  const k=W/sw,Y=v=>(v-sy)*k;x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';
  cell(x,'gap',-sx*k,-sy*k,TW*k,TH*k);x.globalCompositeOperation='multiply';
  const m=shade(feet,open),v=Math.round(255*a*dim(feet,open));x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(0,0,W,Math.max(0,Y(GAPY-8)));
  // 세로 줄 간격이 문 쪽으로 촘촘하므로 줄마다 옮긴다
  const h=m.height,at=j=>Y(GAPY-8+(TH-GAPY+8)*(j/(h-1))**1.7);
  for(let j=0;j<h-1;j++){const p=Math.floor(at(j)),q=Math.floor(at(j+1));if(q>p)x.drawImage(m,0,j,m.width,1,-sx*k,p,TW*k,q-p)}
  if(a<1){const g=Math.round(255*a);x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(0,Y(GAPY-8),W,H)}
  x.globalCompositeOperation='source-over';
}
const standing=()=>{const n=S?.n;return!n?[]:n.type==='two'||n.type==='end'?[-.23,.23]:[0]}; // 문밖에 선 사람들의 자리
const PACE=[[[0,-.95],[.22,-.5],[.4,-.5],[.62,-.1],[.8,-.1],[1,0]],[[0,-.95],[.12,-.95],[.38,-.27],[.58,-.27],[.8,0],[1,0]]]; // 두 발이 번갈아 내딛는 때
const pace=(k,t)=>{const a=PACE[k];let i=1;while(i<a.length-1&&a[i][0]<t)i++;const[u,p]=a[i-1],[v,q]=a[i],s=lim((t-u)/(v-u),0,1);return p+(q-p)*s*s*(3-2*s)};
let walk=1,walkId;
function gapNow(){
  const c=$('stage').querySelector('[data-p=gap]');if(!c||!c.width)return;
  const t=0,feet=standing().flatMap(p=>[0,1].map(k=>{const s=p>0?-1:1;return p+s*(pace(k,walk)+(k?.085:-.085))}));
  gapLight(c.getContext('2d'),c.width,c.height,feet,{open:1-.86*t,a:1-.4*t});
}
function arrive(){cancelAnimationFrame(walkId);const t0=performance.now();walk=0;const go=now=>{walk=lim((now-t0)/2100,0,1);gapNow();if(walk<1)walkId=requestAnimationFrame(go)};walkId=requestAnimationFrame(go)}

/* ---------- 그리기: 사람 ---------- */
// 배경이 투명하거나 한 가지 색이면 사람만 오려내고, 아니면 가장자리를 풀어서 방에 스며들게 한다
function trim(im,{keep,f}={}){
  const k=Math.min(1,1100/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),n=w*h,c=sheet(w,h),x=c.getContext('2d',{willReadFrequently:true});
  x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);const D=x.getImageData(0,0,w,h),p=D.data;let A=new Uint8ClampedArray(n),clear=0;
  for(let i=0;i<n;i++)if((A[i]=p[i*4+3])<20)clear++;
  c.cut=c.own=clear>n*.02;
  if(!c.cut&&!keep){const m=f?carve(c,f):flood(p,w,h);if(m){A=m;c.cut=true}}
  const least=(a,r)=>shrink(a,r,w,h);
  const ramp=(v,t)=>{v=lim(v/t,0,1);return v*v*(3-2*v)};
  if(c.cut){
    // 테두리에 남은 원래 배경색을 한두 점 깎고, 안쪽 색으로 덮는다
    if(!c.own){const r=Math.max(2,Math.round(w/330)),neg=a=>a.map(v=>255-v),core=neg(least(neg(least(A,r)),r+1));for(let i=0;i<n;i++)if(core[i]<A[i])A[i]=core[i]} // 실처럼 남은 배경 조각을 지운다
    if(!c.own){ // 사람과 떨어진 부스러기를 지운다. 직접 오려온 사진은 그대로 믿는다
      const lab=new Int32Array(n),size=[0];let top=0;for(let s=0;s<n;s++){if(lab[s]||A[s]<90)continue;const id=size.length,q=[s];lab[s]=id;let m=0;while(q.length){const o=q.pop(),i=o%w;m++;for(const t of[i?o-1:-1,i<w-1?o+1:-1,o-w,o+w])if(t>=0&&t<n&&!lab[t]&&A[t]>=90){lab[t]=id;q.push(t)}}size.push(m);top=Math.max(top,m)}
      const near=new Uint8Array(n);for(let o=0;o<n;o++)if(size[lab[o]]>=top*.02)for(const t of[o,o-1,o+1,o-w,o+w,o-2,o+2,o-2*w,o+2*w])if(t>=0&&t<n)near[t]=1;for(let o=0;o<n;o++)if(!near[o])A[o]=0;
    }
    A=least(A,Math.max(1,Math.round(w/620)));const deep=least(A,3),B=A.slice();
    for(let y=1;y<h-1;y++)for(let i=1;i<w-1;i++){const o=y*w+i;if(deep[o]<255&&A[o])B[o]=(A[o]*4+(A[o-1]+A[o+1]+A[o-w]+A[o+w])*2+A[o-w-1]+A[o-w+1]+A[o+w-1]+A[o+w+1])/16}
    const src=p.slice();
    for(let y=0;y<h;y++)for(let i=0;i<w;i++){const o=y*w+i;if(!A[o]||deep[o]===255)continue;let r=0,g=0,b=0,m=0;for(let v=Math.max(0,y-4);v<=Math.min(h-1,y+4);v++)for(let u=Math.max(0,i-4);u<=Math.min(w-1,i+4);u++){const q=v*w+u;if(deep[q]===255){r+=src[q*4];g+=src[q*4+1];b+=src[q*4+2];m++}}if(m){const t=.8;p[o*4]+=(r/m-p[o*4])*t;p[o*4+1]+=(g/m-p[o*4+1])*t;p[o*4+2]+=(b/m-p[o*4+2])*t}}
    A=B;
    const run=(from,step,len)=>{let a=-1,b=-1,m=0;for(let i=0;i<len;i++)if(A[from+i*step]>128){if(a<0)a=i;b=i;m++}return{a,b,m}},top=run(2*w,1,w),low=run((h-3)*w,1,w),l=run(2,w,h),r=run(w-3,w,h);
    c.low=low.m>w*.05;
    c.high=top.m>w*.06; // 머리 위가 잘린 사진: 사람은 건드리지 않고, 세울 때 잘린 곳을 화면 밖으로 내보낸다
    if(c.low)for(let y=Math.floor(h*.84);y<h;y++){const v=ramp(h-1-y,h*.16);for(let i=0;i<w;i++)A[y*w+i]*=v}
    const side=w*.07;if(l.m>h*.03||r.m>h*.03)for(let y=0;y<h;y++)for(let i=0;i<side;i++){const v=ramp(i,side);if(l.m>h*.03)A[y*w+i]*=v;if(r.m>h*.03)A[y*w+w-1-i]*=v}
  }else{
    c.all=sheet(w,h);c.all.getContext('2d').drawImage(im,0,0,w,h);
    c.low=true;for(let y=0;y<h;y++){const v=Math.min(ramp(y,h*.16),ramp(h-1-y,h*.22));for(let i=0;i<w;i++)A[y*w+i]=A[y*w+i]*v*Math.min(ramp(i,w*.17),ramp(w-1-i,w*.17))}
  }
  for(let i=0;i<n;i++)p[i*4+3]=A[i];x.putImageData(D,0,0);return c;
}
// 밝은 곳을 r점씩 깎는다
function shrink(a,r,w,h){for(;r-->0;){const b=a.slice();for(let y=0;y<h;y++)for(let i=0;i<w;i++){const o=y*w+i;let v=a[o];if(i&&a[o-1]<v)v=a[o-1];if(i<w-1&&a[o+1]<v)v=a[o+1];if(y&&a[o-w]<v)v=a[o-w];if(y<h-1&&a[o+w]<v)v=a[o+w];b[o]=v}a=b}return a}
// 가장자리와 같은 색으로 이어진 곳을 배경으로 본다. 좁은 틈으로는 새지 않게 해서, 배경과 비슷한 살색이 뚫리는 걸 막는다. 단색 배경이 아니면 null
function flood(p,w,h){
  const n=w*h,seed=[];for(let i=0;i<w;i++)seed.push(i);for(let y=1;y<h*.55;y++)seed.push(y*w,y*w+w-1);
  const mid=k=>{const a=seed.map(o=>p[o*4+k]).sort((a,b)=>a-b);return a[a.length>>1]},m=[mid(0),mid(1),mid(2)],off=o=>{const r=p[o*4]-m[0],g=p[o*4+1]-m[1],b=p[o*4+2]-m[2];return Math.max(Math.abs(r),Math.abs(g),Math.abs(b),2.2*Math.abs(r-g),2.2*Math.abs(g-b))};
  if(seed.filter(o=>off(o)<24).length<seed.length*.72)return null;
  const like=new Uint8ClampedArray(n);for(let o=0;o<n;o++)like[o]=off(o)<32?255:0;
  const r=Math.max(2,Math.round(w/260)),core=shrink(like,r,w,h),out=new Uint8ClampedArray(n).fill(255),q=new Int32Array(n);let a=0,b=0;for(const o of seed)if(core[o]&&out[o]){out[o]=0;q[b++]=o}
  while(a<b){const o=q[a++],i=o%w;for(const t of[i?o-1:-1,i<w-1?o+1:-1,o-w,o+w])if(t>=0&&t<n&&core[t]&&out[t]){out[t]=0;q[b++]=t}}
  if(b<n*.08||b>n*.93)return null;
  const A=shrink(out,r+2,w,h);for(let o=0;o<n;o++)if(!like[o])A[o]=255;return A;
}
// 배경이 복잡한 사진: 얼굴 자리를 기준으로 사람 색과 배경 색을 번갈아 배우며 경계를 찾는다(GrabCut)
function carve(c,f){
  const w=c.width,h=c.height,q=Math.min(1,Math.sqrt(34000/(w*h))),W=Math.round(w*q),H=Math.round(h*q),n=W*H,t=sheet(W,H),tx=t.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(c,0,0,W,H);
  const p=tx.getImageData(0,0,W,H).data,fix=new Uint8Array(n),seg=new Uint8Array(n),near=new Float32Array(n),fw=f.s*W,K=5; // fix 1 틀림없는 사람, 2 틀림없는 배경
  for(let y=0,o=0;y<H;y++)for(let x=0;x<W;x++,o++){
    const u=(x-f.x*W)/fw,v=(y-f.y*H)/fw,a=Math.abs(u);
    seg[o]=(u/.92)**2+((v+.14)/1.1)**2<1||(v>.75&&a<.45+1.45*lim((v-.75)/.85,0,1))?1:0;
    // 머리와 어깨가 있을 만한 자리일수록 사람 쪽으로 조금 기울인다
    const e=v<.72?Math.sqrt((u/.86)**2+((v+.12)/1.02)**2):a/(.5+1.5*lim((v-.72)/.9,0,1));near[o]=e<.8?3:e<1.1?1:-Math.min(26,(e-1.1)*(v<.72?34:16));
    if((u/.44)**2+(v/.62)**2<1||(v>.6&&v<2.2&&a<.24))fix[o]=seg[o]=1;
    else if(v<.75&&(u/1.5)**2+((v+.15)/1.75)**2>1)fix[o]=2;
  }
  // 이웃한 점끼리 색이 비슷할수록 떼어놓기 어렵게 한다. 방향 d의 반대는 d^1
  const off=[1,-1,W,-W,W+1,-W-1,W-1,1-W],link=new Float32Array(n*8),dif=(a,b)=>{const r=p[a*4]-p[b*4],g=p[a*4+1]-p[b*4+1],l=p[a*4+2]-p[b*4+2];return r*r+g*g+l*l};let sum=0,m=0;
  const each=fn=>{for(let y=0,o=0;y<H;y++)for(let x=0;x<W;x++,o++)for(const d of[0,2,4,6]){if((d===0||d===4)&&x===W-1||d>=2&&y===H-1||d===6&&x===0)continue;fn(o,o+off[d],d)}};
  each((a,b)=>{sum+=dif(a,b);m++});const beta=m/(2*sum+1e-6);each((a,b,d)=>{link[a*8+d]=link[b*8+d+1]=50*Math.exp(-beta*dif(a,b))/(d>2?1.414:1)});
  const part=new Uint8Array(n);let M=null;
  for(let it=0;it<6;it++){
    // 색 묶음 다섯 개씩으로 사람과 배경을 설명한다
    if(!M)for(const s of[0,1]){const list=[];for(let o=0;o<n;o+=2)if(seg[o]===s)list.push(o);let C=[];const far=o=>C.reduce((m,z)=>Math.min(m,(p[o*4]-z[0])**2+(p[o*4+1]-z[1])**2+(p[o*4+2]-z[2])**2),1e9);
      while(C.length<K){let b=list[list.length>>1]||0,bd=-1;if(C.length)for(const o of list){const e=far(o);if(e>bd){bd=e;b=o}}C.push([p[b*4],p[b*4+1],p[b*4+2]])} // 서로 가장 먼 색부터
      for(let r=0;r<7;r++){const S=C.map(()=>[0,0,0,0]);for(let o=0;o<n;o++){if(seg[o]!==s)continue;let b=0,bd=1e9;for(let i=0;i<K;i++){const e=(p[o*4]-C[i][0])**2+(p[o*4+1]-C[i][1])**2+(p[o*4+2]-C[i][2])**2;if(e<bd){bd=e;b=i}}part[o]=b;const z=S[b];z[0]+=p[o*4];z[1]+=p[o*4+1];z[2]+=p[o*4+2];z[3]++}C=S.map((z,i)=>z[3]?[z[0]/z[3],z[1]/z[3],z[2]/z[3]]:C[i])}}
    else for(let o=0;o<n;o++){let b=0,bd=-1e9;const G=M[seg[o]];for(let i=0;i<K;i++){const e=logp(G[i],o);if(e>bd){bd=e;b=i}}part[o]=b}
    const S=[0,1].map(()=>Array.from({length:K},()=>new Float64Array(10))),N=[0,0];
    for(let o=0;o<n;o++){const z=S[seg[o]][part[o]],r=p[o*4],g=p[o*4+1],l=p[o*4+2];z[0]++;z[1]+=r;z[2]+=g;z[3]+=l;z[4]+=r*r;z[5]+=r*g;z[6]+=r*l;z[7]+=g*g;z[8]+=g*l;z[9]+=l*l;N[seg[o]]++}
    M=S.map((G,s)=>G.map(z=>{const k=z[0];if(k<4)return null;const a=z[1]/k,b=z[2]/k,c2=z[3]/k,A=z[4]/k-a*a+4,B=z[5]/k-a*b,C=z[6]/k-a*c2,D=z[7]/k-b*b+4,E=z[8]/k-b*c2,F=z[9]/k-c2*c2+4,det=A*(D*F-E*E)-B*(B*F-C*E)+C*(B*E-C*D);
      return{a,b,c:c2,i:[(D*F-E*E)/det,(C*E-B*F)/det,(B*E-C*D)/det,(A*F-C*C)/det,(B*C-A*E)/det,(A*D-B*B)/det],k:Math.log(k/N[s])-.5*Math.log(det)}}));
    const tr=new Float32Array(n),all=(G,o)=>{let s=0;for(let i=0;i<K;i++)s+=Math.exp(logp(G[i],o));return-Math.log(s+1e-30)};
    for(let o=0;o<n;o++)tr[o]=fix[o]===1?900:fix[o]===2?-900:lim(all(M[0],o)-all(M[1],o),-60,60)+near[o];
    seg.set(mincut(n,off,link.slice(),tr));
  }
  function logp(g,o){if(!g)return-1e9;const r=p[o*4]-g.a,s=p[o*4+1]-g.b,l=p[o*4+2]-g.c,i=g.i;return g.k-.5*(r*(i[0]*r+2*i[1]*s+2*i[2]*l)+s*(i[3]*s+2*i[4]*l)+i[5]*l*l)}
  // 얼굴과 이어진 덩어리만 남기고 작은 구멍은 메운다
  const mark=(v,from)=>{const s=new Uint8Array(n),k=[...from].filter(o=>seg[o]===v);k.forEach(o=>s[o]=1);while(k.length){const o=k.pop(),x=o%W;for(const j of[x?o-1:-1,x<W-1?o+1:-1,o-W,o+W])if(j>=0&&j<n&&!s[j]&&seg[j]===v){s[j]=1;k.push(j)}}return s};
  const me=mark(1,[Math.round(f.y*H)*W+Math.round(f.x*W)]);seg.set(me);const edge=[];for(let i=0;i<W;i++)edge.push(i,n-1-i);for(let y=0;y<H;y++)edge.push(y*W,y*W+W-1);const air=mark(0,edge);for(let o=0;o<n;o++)if(!seg[o]&&!air[o])seg[o]=1;
  // 원본 크기로 키우면서 머리카락 같은 경계를 사진의 결에 맞춘다
  for(let o=0;o<n;o++){p[o*4]=p[o*4+1]=p[o*4+2]=seg[o]*255;p[o*4+3]=255}
  {const d=tx.createImageData(W,H);d.data.set(p);tx.putImageData(d,0,0)}
  const big=sheet(w,h),bx=big.getContext('2d');bx.imageSmoothingQuality='high';bx.drawImage(t,0,0,w,h);const g=c.getContext('2d').getImageData(0,0,w,h).data,s=bx.getImageData(0,0,w,h).data,n2=w*h,r=Math.max(3,Math.round(w/95)),P=new Float32Array(n2),out=new Float32Array(n2);for(let i=0;i<n2;i++)P[i]=s[i*4]/255;
  const box=a=>{const b=new Float32Array(n2),e=new Float32Array(n2);for(let y=0;y<h;y++){let v=0;for(let x=-r;x<w;x++){if(x+r<w)v+=a[y*w+x+r];if(x-r-1>=0)v-=a[y*w+x-r-1];if(x>=0)b[y*w+x]=v/(Math.min(w-1,x+r)-Math.max(0,x-r)+1)}}const col=new Float32Array(w);for(let y=-r;y<h;y++){const i=(y+r)*w,j=(y-r-1)*w,k=Math.min(h-1,y+r)-Math.max(0,y-r)+1;for(let x=0;x<w;x++){if(y+r<h)col[x]+=b[i+x];if(j>=0)col[x]-=b[j+x];if(y>=0)e[y*w+x]=col[x]/k}}return e};
  const mP=box(P);for(let k=0;k<3;k++){const I=new Float32Array(n2),X=new Float32Array(n2),Y=new Float32Array(n2);for(let i=0;i<n2;i++){I[i]=g[i*4+k]/255;X[i]=I[i]*P[i];Y[i]=I[i]*I[i]}const mI=box(I),cX=box(X),cY=box(Y);for(let i=0;i<n2;i++){X[i]=(cX[i]-mI[i]*mP[i])/(cY[i]-mI[i]*mI[i]+1e-3);Y[i]=mP[i]-X[i]*mI[i]}const a=box(X),b=box(Y);for(let i=0;i<n2;i++)out[i]+=(a[i]*I[i]+b[i])/3}
  const A=new Uint8ClampedArray(n2);for(let i=0;i<n2;i++)A[i]=lim((out[i]-.22)/.58,0,1)*255;return A;
}
// 가장 싼 경계를 찾는다(Boykov-Kolmogorov). tr이 양수면 사람 쪽, 음수면 배경 쪽
function mincut(n,off,cap,tr){
  const par=new Int8Array(n).fill(-1),tree=new Uint8Array(n),nx=new Int32Array(n).fill(-1),ts=new Int32Array(n),ds=new Int32Array(n),E=1e-3;let head=-1,tail=-1,now=0,cur=-1;const orph=[];
  const add=i=>{if(nx[i]<0){if(tail>=0)nx[tail]=i;else head=i;tail=i;nx[i]=i}},take=()=>{for(;;){const i=head;if(i<0)return-1;if(nx[i]===i)head=tail=-1;else head=nx[i];nx[i]=-1;if(tree[i])return i}};
  for(let i=0;i<n;i++)if(tr[i]){tree[i]=tr[i]>0?1:2;par[i]=-2;ds[i]=1;add(i)}
  for(;;){
    let i=cur>=0&&tree[cur]?cur:-1;if(i<0&&(i=take())<0)break;let s=-1,d0=0;const T=tree[i];
    for(let d=0;d<8;d++){const j=i+off[d],a=T===1?i*8+d:j*8+(d^1);if(!(cap[a]>E))continue;
      if(!tree[j]){tree[j]=T;par[j]=d^1;ts[j]=ts[i];ds[j]=ds[i]+1;add(j)}
      else if(tree[j]!==T){if(T===1){s=i;d0=d}else{s=j;d0=d^1}break}
      else if(ts[j]<=ts[i]&&ds[j]>ds[i]){par[j]=d^1;ts[j]=ts[i];ds[j]=ds[i]+1}}
    now++;if(s<0){cur=-1;continue}cur=i;
    const e=s+off[d0];let b=cap[s*8+d0],k;
    for(k=s;par[k]>=0;){const d=par[k],q=k+off[d];b=Math.min(b,cap[q*8+(d^1)]);k=q}b=Math.min(b,tr[k]);
    for(k=e;par[k]>=0;){const d=par[k];b=Math.min(b,cap[k*8+d]);k+=off[d]}b=Math.min(b,-tr[k]);
    cap[s*8+d0]-=b;cap[e*8+(d0^1)]+=b;
    for(k=s;par[k]>=0;){const d=par[k],q=k+off[d];cap[k*8+d]+=b;if((cap[q*8+(d^1)]-=b)<=E){par[k]=-3;orph.push(k)}k=q}if((tr[k]-=b)<=E&&par[k]===-2){par[k]=-3;orph.push(k)}
    for(k=e;par[k]>=0;){const d=par[k],q=k+off[d];cap[q*8+(d^1)]+=b;if((cap[k*8+d]-=b)<=E){par[k]=-3;orph.push(k)}k=q}if((tr[k]+=b)>=-E&&par[k]===-2){par[k]=-3;orph.push(k)}
    while(orph.length){
      const o=orph.pop(),U=tree[o];let best=-1,bd=1e9;
      for(let d=0;d<8;d++){const j=o+off[d];if(!((U===1?cap[j*8+(d^1)]:cap[o*8+d])>E)||tree[j]!==U||par[j]===-1)continue;
        let l=0,z=j;for(;;){if(ts[z]===now){l+=ds[z];break}const q=par[z];l++;if(q===-2){ts[z]=now;ds[z]=1;break}if(q<0){l=1e9;break}z+=off[q]}
        if(l<1e9){if(l<bd){bd=l;best=d}for(z=j;ts[z]!==now;z+=off[par[z]]){ts[z]=now;ds[z]=l--}}}
      if(best>=0){par[o]=best;ts[o]=now;ds[o]=bd+1;continue}
      for(let d=0;d<8;d++){const j=o+off[d];if(!(cap[j*8+(d^1)]>=0)||tree[j]!==U||j<0||j>=n)continue;if((U===1?cap[j*8+(d^1)]:cap[o*8+d])>E)add(j);if(par[j]>=0&&j+off[par[j]]===o){par[j]=-3;orph.push(j)}}
      tree[o]=0;par[o]=-1;
    }
  }
  return tree.map(v=>v===1?1:0);
}
// 오려낸 사람이면 어깨 위로 가장 넓은 곳과 목을 찾아 얼굴 자리를 짐작한다
function guess(c){
  const w=c.width,h=c.height;if(!c.cut)return w>h?{x:.5,y:.43,s:.34}:{x:.5,y:.3,s:.34};
  const k=160/w,H=Math.round(h*k),t=sheet(160,H),x=t.getContext('2d');x.drawImage(c,0,0,160,H);const a=x.getImageData(0,0,160,H).data,R=[];
  for(let y=0;y<H;y++){let l=-1,r=-1;for(let i=0;i<160;i++)if(a[(y*160+i)*4+3]>120){if(l<0)l=i;r=i}R.push(l<0?null:[l,r-l+1])}
  const t0=R.findIndex(r=>r&&r[1]>5);if(t0<0)return{x:.5,y:.3,s:.3};
  let wide=0,neck=-1,thin=1e9;for(let y=t0;y<H;y++){const v=R[y]?.[1]||0;if(neck<0||y<neck+4)wide=thin>wide*.8?Math.max(wide,v):wide;if(v<wide*.8&&v<thin){thin=v;neck=y}if(neck>0&&v>thin*1.5)break}
  if(neck<0||thin<8)return{x:.5,y:Math.min(.45,(t0+wide*.62)/H),s:lim(wide*.58/160,.06,.6)};
  const s=R.slice(t0,neck).filter(Boolean),cx=s.reduce((u,r)=>u+r[0]+r[1]/2,0)/s.length;return{x:cx/160,y:(t0+(neck-t0)*.66)/H,s:lim(wide*.6/160,.06,.6)};
}
// 문밖 사진이 없으면 곁에 있을 때 사진을, 그 반대도 마찬가지로 같이 쓴다
const shotOf=out=>shots[1].pic&&(out||!shots[0].pic)?shots[1]:shots[0];
let ghost;
function who(out){
  const{pic,face}=shotOf(out);if(pic)return{p:pic,f:face};
  if(!ghost){ // 사진이 없으면 초점이 나간 어두운 사람
    const s=sheet(720,900),x=s.getContext('2d'),f=176;x.translate(360,232);x.scale(f,f);x.fillStyle='#fff';
    for(const k of[1,-1]){x.beginPath();x.moveTo(0,-.80);x.bezierCurveTo(k*.33,-.83,k*.55,-.62,k*.535,-.24);x.lineTo(k*.525,-.1);x.bezierCurveTo(k*.60,-.13,k*.60,.12,k*.505,.17);x.bezierCurveTo(k*.485,.36,k*.42,.47,k*.335,.57);x.bezierCurveTo(k*.315,.72,k*.32,.80,k*.36,.86);x.bezierCurveTo(k*.55,1.0,k*.95,1.02,k*1.2,1.2);x.bezierCurveTo(k*1.48,1.4,k*1.5,1.9,k*1.56,4);x.lineTo(0,4);x.closePath();x.fill()}x.fillRect(-.1,-.7,.2,5);
    const c=ghost=sheet(720,900),y=c.getContext('2d'),m=30;y.globalCompositeOperation='lighter';y.globalAlpha=1/m+.002;for(let i=0;i<m;i++){const r=9*Math.sqrt(i/m);y.drawImage(s,r*Math.cos(i*2.4),r*Math.sin(i*2.4))}drop(s); // 조금씩 비켜 겹쳐서 번지게
    const fill=(op,g,...a)=>{a.forEach(([p,v])=>g.addColorStop(p,v));y.globalAlpha=1;y.globalCompositeOperation=op;y.fillStyle=g;y.fillRect(0,0,720,900)};
    fill('source-in',y.createRadialGradient(360,250,20,360,300,420),[0,'#26282d'],[1,'#0b0b0e']);fill('destination-in',y.createLinearGradient(0,600,0,900),[0,'#000'],[1,'#0000']);c.cut=c.low=true;
  }
  return{p:ghost,f:{x:.5,y:.258,s:.245}};
}
// 얼굴이 칸의 (tx,ty)에 오게 세우고, 그 자리의 빛을 입힌다. fw 칸 너비에 대한 얼굴 너비, end 몸이 여기까지는 내려와야 한다
function figure(x,W,H,{tx=.5,ty=.42,fw=.34,flip,end=.92,lit,shadow=1,full,big=1.22,near=1.4,veil,out}={}){
  const{p:own,f}=who(out),p=full&&own.all||own,iw=p.width,ih=p.height;if(flip)tx=1-tx;let k=fw*W/(f.s*iw);if(!p.cut)k=Math.max(k,W*(full?1:1.16)/iw,H*(full?1:.8)/ih);
  const up=f.y*ih,down=(1-f.y)*ih,sunk=veil&&p.high;if(sunk){k=Math.max(k,p.low?veil[1]*H/ih:0);const v=lim(ih*k/H,veil[1],.8);veil=[Math.max(.05,veil[0]-(v-veil[1])*.55),v,veil[2]];ty=veil[0]+up*k/H}
  else if(!full&&p.high&&ty*H>up*k){k=Math.max(k,p.low?end*H/ih:0,Math.min(ty*H/up,k*near));ty=Math.min(ty,up*k/H-.004)}
  else if(!full&&p.low&&ty*H+down*k<end*H){k=Math.min(Math.max(k*(p.cut?big:1.6),(end-ty-.1)*H/down),(end-ty)*H/down);ty=Math.max(ty,end-down*k/H)}
  let l=tx*W-f.x*iw*k,t=ty*H-f.y*ih*k;if(full){l=lim(l,W-iw*k,0);t=lim(t,H-ih*k,0)}
  const c=sheet(W,H),y=c.getContext('2d');
  const put=(g,ox=0,oy=0)=>{g.save();g.imageSmoothingQuality='high';g.translate(ox,oy);if(flip){g.translate(W,0);g.scale(-1,1)}g.drawImage(p,l,t,iw*k,ih*k);g.restore()};
  put(y);
  if(lit){
    const mul=s=>{y.globalCompositeOperation='multiply';y.fillStyle=s;y.fillRect(0,0,W,H)};mul(lit.c);
    const cx=(flip?1-tx:tx)*W,u=fw*W*1.5;let g;
    if(lit.d){g=y.createLinearGradient(cx+lit.d*u,0,cx-lit.d*u,0);g.addColorStop(0,'#fff');g.addColorStop(.42,'#e6e6e8');g.addColorStop(1,'#5d5d66')}
    else{g=y.createRadialGradient(cx,ty*H,u*.25,cx,ty*H,u*1.7);g.addColorStop(0,'#fff');g.addColorStop(1,'#77777f')}mul(g);
    g=y.createLinearGradient(0,ty*H,0,H);g.addColorStop(0,'#fff');g.addColorStop(1,'#6d6d74');mul(g);
    y.globalCompositeOperation='destination-in';put(y);
    if(p.cut){ // 빛이 닿는 쪽 테두리
      const s=sheet(W,H),r=s.getContext('2d'),q=Math.max(1,W*.0042);
      for(const d of lit.d?[lit.d]:[-1,1]){const e=sheet(W,H),z=e.getContext('2d');put(z);z.globalCompositeOperation='source-in';z.fillStyle=lit.r;z.fillRect(0,0,W,H);z.globalCompositeOperation='destination-out';for(let i=1;i<5;i++){z.globalAlpha=.42;put(z,-d*q*i,q*i*.45)}r.drawImage(e,0,0);drop(e)}
      y.globalCompositeOperation='screen';y.globalAlpha=(lit.d?.5:.32);y.drawImage(s,0,0);y.globalAlpha=1;drop(s);
    }
  }
  x.save();if(shadow&&p.cut){x.shadowColor='#000000a8';x.shadowBlur=W*.09}x.drawImage(c,0,0);x.restore();drop(c);
  if(sunk){const g=x.createLinearGradient(0,0,0,H),b=veil[0]+veil[1];for(const[q,a]of[[0,1],[veil[0]+.01,1],[veil[0]+.045,.72],[veil[0]+.10,.25],[veil[0]+.16,0],...(veil[3]?[]:[[b-.15,0],[b-.07,.5],[b,1]])])g.addColorStop(lim(q,0,1),`rgba(8,8,10,${a})`);x.globalCompositeOperation=veil[2]?'source-atop':'source-over';x.fillStyle=g;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}
}
const drop=c=>{c.width=c.height=0}; // 다 쓴 캔버스는 바로 비운다. 아이폰은 캔버스 메모리가 넉넉하지 않다
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
// 다른 주소에서 온 그림이 섞이면 브라우저가 점을 못 읽게 막는다. 그럴 땐 null
const pixels=(x,w,h)=>{try{return x.getImageData(0,0,w,h).data}catch{return null}};
// 문구멍 렌즈: 복도는 둥글게 휘지만, 앞에 선 사람은 휘지 않는다
function lens(c){
  const n=c.width,x=c.getContext('2d',{willReadFrequently:true}),{pic}=shotOf(1),man=!!S?.n,two=S?.n?.type==='two',full=man&&!two&&pic&&!pic.cut; // 배경이 딸린 사진은 그대로 렌즈를 꽉 채운다
  if(!full){
    const m=Math.round(n*1.4),src=sheet(m,m),sx=src.getContext('2d',{willReadFrequently:true});backdrop(sx,m,m,[['tube',1],['exit',1],['tube',.35]],{z:.98,oy:-.20});
    const a=pixels(sx,m,m);if(!a)x.drawImage(src,m*.05,m*.05,m*.9,m*.9,0,0,n,n);drop(src);
    const o=a&&x.createImageData(n,n),b=o?.data;
    if(a)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=(i+.5)/n*2-1,v=(j+.5)/n*2-1,r=Math.hypot(u,v);if(r>1)continue;
      const k=.5+.49*r*r,s=((((v*k+1)/2*m)|0)*m+(((u*k+1)/2*m)|0))*4,q=(j*n+i)*4;b[q]=a[s];b[q+1]=a[s+1];b[q+2]=a[s+2];b[q+3]=255;
    }
    if(a)x.putImageData(o,0,0);
  }
  const lit=pic?{c:'#e9e8e1',d:0,r:'#f0fff9'}:{c:'#59615f',d:0,r:'#5f6d69'};
  if(two)for(const flip of[0,1])figure(x,n,n,{out:1,tx:flip?.72:.28,ty:.46,fw:.20,end:.88,flip,lit});
  else if(man)figure(x,n,n,{out:1,ty:.47,fw:.30,end:.97,full,lit});
  else if(S?.day===3||S?.day===5)stranger(x,n*.5,n*.455,n*.16);
  // 유리: 테두리만 어둡고, 그 언저리에서 빛이 살짝 갈라진다
  const a=pixels(x,n,n);
  if(!a){const g=x.createRadialGradient(n/2,n/2,n*.33,n/2,n/2,n*.5);g.addColorStop(0,'#0000');g.addColorStop(.6,'#0008');g.addColorStop(1,'#000e');x.fillStyle=g;x.fillRect(0,0,n,n);x.globalCompositeOperation='destination-in';x.fillStyle='#000';x.beginPath();x.arc(n/2,n/2,n/2,0,7);x.fill();x.globalCompositeOperation='source-over';return}
  const o=x.createImageData(n,n),b=o.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=(i+.5)/n*2-1,v=(j+.5)/n*2-1,r=Math.hypot(u,v),q=(j*n+i)*4;if(r>1)continue;
    const f=.016*r**5,at=z=>((lim((v*z+1)/2,0,.999)*n|0)*n+(lim((u*z+1)/2,0,.999)*n|0))*4;
    const R=a[at(1-f)],G=a[q+1],B=a[at(1+f)+2],l=.3*R+.59*G+.11*B,e=lim((1-r)/.3,0,1),d=.06+1.0*e*e*(3-2*e),z=(Math.random()-.5)*7;
    b[q]=(l+(R-l)*.93)*d+z;b[q+1]=(l+(G-l)*.93)*d+z;b[q+2]=(l+(B-l)*.93)*d+z;b[q+3]=255;
  }
  x.putImageData(o,0,0);
}
// 노트 종이: 구겼다 편 자국, 얼룩, 뜯어낸 윗변. 오른쪽 위에서 등불이 비친다
function paper(c){
  const w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);if(!w||(c.width===W&&c.height===H&&c.dataset.ok))return;
  c.width=W;c.height=H;c.dataset.ok=1;const x=c.getContext('2d');x.fillStyle='#d9cfb6';x.fillRect(0,0,W,H);
  // 구김: 울퉁불퉁한 면마다 밝기가 조금씩 다르다
  const nx=5,ny=Math.round(5*H/W),P=[],k=6,s=sheet(W/k,H/k),y=s.getContext('2d'),g=(i,j)=>P[j*(nx+1)+i];y.fillStyle='#808080';y.fillRect(0,0,s.width,s.height);
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([(i+(Math.random()-.5)*.8*(i%nx?1:0))/nx*s.width,(j+(Math.random()-.5)*.8*(j%ny?1:0))/ny*s.height]);
  const tri=(...t)=>{const v=128+(Math.random()-.5)*74;y.fillStyle=y.strokeStyle=`rgb(${v},${v},${v})`;y.beginPath();t.forEach(([a,b],i)=>i?y.lineTo(a,b):y.moveTo(a,b));y.closePath();y.fill();y.stroke()};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=g(i,j),b=g(i+1,j),e=g(i,j+1),f=g(i+1,j+1);if(chance(.5)){tri(a,b,e);tri(b,f,e)}else{tri(a,b,f);tri(a,f,e)}}
  x.imageSmoothingQuality='high';x.globalCompositeOperation='soft-light';x.globalAlpha=.5;x.drawImage(s,0,0,W,H);
  for(let i=0;i<9;i++){const a=one(P),b=P.filter(q=>q!==a).sort((p,q)=>Math.hypot(p[0]-a[0],p[1]-a[1])-Math.hypot(q[0]-a[0],q[1]-a[1]))[rnd(3)];for(const[o,q]of[[0,'#fff'],[1.2*d,'#4a3c22']]){x.globalAlpha=.42;x.strokeStyle=q;x.lineWidth=d*.8;x.beginPath();x.moveTo(a[0]*k+o,a[1]*k+o);x.lineTo(b[0]*k+o,b[1]*k+o);x.stroke()}}
  drop(s);x.globalCompositeOperation='multiply';x.globalAlpha=1;
  // 얼룩과 등불 빛
  const spot=(a,b,r,st)=>{const z=x.createRadialGradient(a,b,0,a,b,r);st.forEach(([p,q])=>z.addColorStop(p,q));x.fillStyle=z;x.fillRect(0,0,W,H)};
  spot(W*.94,H*.965,W*.2,[[0,'#f8f1e1'],[.86,'#f3e8cf'],[.93,'#dcc59a'],[.97,'#f4ecd9'],[1,'#fff']]);spot(W*.06,H*.30,W*.17,[[0,'#f6eedd'],[.8,'#f0e6cf'],[1,'#fff']]);
  spot(W*.78,-H*.04,H*1.18,[[0,'#fff'],[.45,'#eee6d8'],[1,'#8f8371']]);
  // 종이 결
  const t=sheet(160,160),q=t.getContext('2d'),e=q.createImageData(160,160);for(let i=0;i<e.data.length;i+=4){const v=128+(Math.random()-.5)*88;e.data[i]=e.data[i+1]=e.data[i+2]=v;e.data[i+3]=255}q.putImageData(e,0,0);
  x.globalCompositeOperation='soft-light';x.globalAlpha=.55;x.fillStyle=x.createPattern(t,'repeat');x.fillRect(0,0,W,H);
  // 여백 줄
  x.globalCompositeOperation='multiply';x.globalAlpha=.5;x.strokeStyle='#c2564a';x.lineWidth=d;x.beginPath();x.moveTo(30*d,0);x.lineTo(30*d,H);x.stroke();
  // 뜯긴 가장자리와 스프링 구멍
  x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.fillStyle='#000';
  const rag=(n,f)=>{x.beginPath();f(x,0);for(let i=0;i<=n;i++)f(x,1,i/n);f(x,2);x.closePath();x.fill()};
  rag(W/(3*d),(x,s,u)=>s===1?x.lineTo(u*W,(2.4+Math.random()*2.2)*d):x.lineTo(s?W:0,-9));rag(W/(9*d),(x,s,u)=>s===1?x.lineTo(u*W,H-(.4+Math.random()*1.3)*d):x.lineTo(s?W:0,H+9));
  for(let i=14*d;i<W;i+=21*d){const r=3.7*d,o=(Math.random()-.5)*d;x.beginPath();x.arc(i+o,12*d,r,0,7);x.fill();if(chance(.55)){x.beginPath();x.moveTo(i+o-r*.8,12*d);x.lineTo(i+o-r*(.3+Math.random()),0);x.lineTo(i+o+r*(.5+Math.random()),0);x.lineTo(i+o+r*.8,12*d);x.fill()}}
  x.globalCompositeOperation='source-over';
}
function paint(c){
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;if(c.dataset.p==='paper')return paper(c);
  const k=c.dataset.p,own=/^(fig|side|lens|scare)$/.test(k),d=k==='gap'&&!c.dataset.hi?.9:Math.min(2,devicePixelRatio||1,k==='lens'?560/w:own?2:Math.max(1,760/w));c.width=Math.round(w*d);c.height=Math.round(h*d);
  const x=c.getContext('2d'),W=c.width,H=c.height;
  if(k==='lens')lens(c);
  else if(k==='gap')gapNow();
  else if(k==='room')backdrop(x,W,H,here().L.map(([a,b,q])=>[/^(sky|sun|lamp)$/.test(a)?'t'+a:a,b,q]));
  else if(SPR[k])sprite(x,k,W,H);
  else if(k==='lever')return;
  else if(k==='noon')backdrop(x,W,H,[['noon',.92,(LIGHT[S.day-1].find(l=>l[0]==='sky')||[])[2]]]);
  else if(TILE.includes(k)||TILE2.includes(k))backdrop(x,W,H,[[k,1]]);
  else if(k==='side')figure(x,W,H,{tx:.4,ty:.40,fw:.33,end:.9,lit:GLOW.door});
  else if(k==='scare'){x.fillStyle='#000';x.fillRect(0,0,W,H);figure(x,W,H,{out:S?.night,ty:.46,fw:.62,end:1,shadow:0})}
  else if(!/^(sky|sun|lamp)$/.test(here().L[0][0]))figure(x,W,H,{ty:.465,fw:.245,end:.9,veil:[.23,.56],lit:GLOW[here().g]});
  else{ // 테이블 건너편에 앉은 사람. 테이블과 그 위의 물건이 앞을 가린다
    const b=c.closest('.view,#stage').querySelector('.set'),s=b.clientHeight/TH*d,l=b.offsetLeft*d,e=525*s,top=90*d/H;
    figure(x,W,H,{ty:.365,fw:.245,end:.84,veil:[top,(e+7*d)/H-top,0,1],lit:GLOW[here().g]}); // 사진 아래쪽 끝이 테이블 뒤로 막 숨을 만큼만 키운다
    x.globalCompositeOperation='destination-out';const m=sheet(720,420);sprite(m.getContext('2d'),'desk',720,420);if(rooms2&&SPR.desk){x.drawImage(m,l,220*s,720*s,420*s);x.fillRect(0,630*s,W,H)}else x.fillRect(0,e,W,H);drop(m);
    x.globalCompositeOperation='destination-over';const g=x.createRadialGradient(W/2,0,0,W/2,0,W*.42);g.addColorStop(0,'#000000a6');g.addColorStop(1,'#0000');x.save();x.translate(0,e);x.scale(1,.075);x.fillStyle=g;x.fillRect(0,0,W,W);x.restore();x.globalCompositeOperation='source-over';
  }
}
// 복도 저 끝에 서 있는 사람. t 머리끝 높이, h 키
function stranger(x,cx,t,h){
  x.save();x.translate(cx,t);x.scale(h,h);x.fillStyle=x.shadowColor='#040506';x.shadowBlur=h*.03;x.globalAlpha=.94;x.beginPath();x.ellipse(0,.072,.05,.07,0,0,7);x.fill();
  x.beginPath();x.moveTo(-.026,.12);x.bezierCurveTo(-.03,.17,-.11,.165,-.13,.21);x.bezierCurveTo(-.15,.3,-.15,.42,-.147,.53);x.lineTo(-.112,.53);x.lineTo(-.098,.36);x.lineTo(-.092,.56);x.lineTo(-.085,1);x.lineTo(-.012,1);x.lineTo(0,.6);x.lineTo(.012,1);x.lineTo(.085,1);x.lineTo(.092,.56);x.lineTo(.098,.36);x.lineTo(.112,.53);x.lineTo(.147,.53);x.bezierCurveTo(.15,.42,.15,.3,.13,.21);x.bezierCurveTo(.11,.165,.03,.17,.026,.12);x.fill();x.restore();
}
// 첫 화면: 복도에 선 쌍둥이. 왼쪽이 먼저 있고, NOT이 켜질 때 오른쪽이 나타난다. 문 안쪽 바닥에는 발 그림자
function twins(){
  const{pic}=shotOf();
  const fit=(id,f)=>{const c=$(id),w=c.clientWidth,h=c.clientHeight;if(!w)return;const d=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*d);c.height=Math.round(h*d);f(c.getContext('2d'),c.width,c.height)};
  const at={ty:.335,fw:.205,end:.69,big:1.7,near:1.15,lit:GLOW.tube};
  // 사진을 넣기 전에는 빈 복도. NOT이 켜질 때 저 끝에 누가 서 있다
  fit('tw1',(x,W,H)=>{backdrop(x,W,H,[['tube',.8],['exit',1]],{z:1.02,oy:H/W*(pic?.40:.27)-.70});if(pic)figure(x,W,H,{...at,tx:.265,veil:[.09,.53]})});
  fit('tw2',(x,W,H)=>pic?figure(x,W,H,{...at,tx:.735,flip:1,veil:[.09,.53,1]}):stranger(x,W*.5,H*.27-W*.036,W*.25));
  const see={sx:184,sy:GAPY-10,sw:352};
  fit('fl1',(x,W,H)=>gapLight(x,W,H,[-.32,-.15],see));fit('fl2',(x,W,H)=>gapLight(x,W,H,[-.32,-.15,.15,.32],see));
}
function repaint(){document.body.style.setProperty('--w',(document.querySelector('main:not([hidden])')?.clientWidth||390)+'px');document.querySelectorAll('canvas[data-p]').forEach(c=>{try{paint(c)}catch(e){console.error(e)}});if(!$('home').hidden)twins();if(!$('setup').hidden)cropDraw()}
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(repaint,120)});
const load=(u,own)=>new Promise((ok,no)=>{const i=new Image();if(own)i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=u});
// 나루는 그림을 다른 주소로 넘겨준다. 점을 읽을 수 있게 허락을 받아 부르고, 막히면 새로 받아서, 그래도 안 되면 그냥 부른다
const sheetFrom=u=>load(u,1).catch(()=>fetch(u,{cache:'reload'}).then(r=>r.ok?r.blob():Promise.reject()).then(b=>load(URL.createObjectURL(b)))).catch(()=>load(u));
const both=n=>sheetFrom(n).catch(()=>sheetFrom('/'+n));
both('notyou-bg.webp').then(i=>{rooms=i;repaint()}).catch(()=>{});both('notyou-bg2.webp').then(i=>{rooms2=i;repaint()}).catch(()=>{}); // 못 찾으면 SPARE로 칠한다
// 저장할 때는 색(jpg)과 투명도(png)를 나눠 담는다
function pack(c,side){
  const k=Math.min(1,side/Math.max(c.width,c.height)),w=c.width*k,h=c.height*k,a=sheet(w,h),x=a.getContext('2d'),t=sheet(20,20*h/w),m=sheet(w,h),y=m.getContext('2d');
  x.imageSmoothingQuality=y.imageSmoothingQuality='high';t.getContext('2d').drawImage(c,0,0,t.width,t.height);for(let i=0;i<5;i++)x.drawImage(t,0,0,a.width,a.height);for(let i=0;i<3;i++)x.drawImage(c,0,0,a.width,a.height);
  x.globalCompositeOperation='destination-over';x.fillStyle='#777';x.fillRect(0,0,a.width,a.height);
  y.drawImage(c,0,0,m.width,m.height);y.globalCompositeOperation='source-in';y.fillStyle='#000';y.fillRect(0,0,m.width,m.height);
  return{u:a.toDataURL('image/jpeg',.9),m:m.toDataURL('image/png'),cut:c.cut,low:c.low,high:c.high};
}
async function setPhoto(o,v,f){
  o.photo=v;o.face=f;o.pic=null;
  if(v)try{
    const a=await load(v.u||v);let pic;
    if(v.m){const m=await load(v.m),c=sheet(a.width,a.height),x=c.getContext('2d');x.drawImage(a,0,0);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0,c.width,c.height);c.cut=v.cut;c.low=v.low;c.high=v.high;if(!c.cut)c.all=a;pic=c}
    else pic=trim(a); // 예전에 넣은 사진
    o.face=f||guess(pic);o.pic=pic;
  }catch(e){o.photo=null}
  repaint();
}

