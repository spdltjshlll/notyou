/* ---------- 결과 ---------- */
function score(){
  const N=S.nights,t=N.length,ok=N.filter(n=>n.ok).length,acc=t?Math.round(ok/t*100):0,c=f=>N.filter(f).length;
  const letIn=c(n=>!n.ok&&n.open),leftOut=c(n=>!n.ok&&!n.open),op=c(n=>n.open),asks=t?N.reduce((a,n)=>a+n.used,0)/t:0;
  const kind=S.end==='H'?'거울에 비치지 않는 사람':S.kicked?'진짜를 제 손으로 쫓아낸 사람':t>=5&&acc===100?'눈 감고도 알아보는 사람':S.lived>=3?'가짜랑 더 잘 지낸 사람':S.end==='S'&&acc>=60?'알아보느라 밥을 굶은 사람':c(n=>n.late)>=2?'망설이다 밤을 새운 사람':letIn>=2?'얼굴만 보면 열어주는 사람':leftOut>=2?'진짜도 못 믿는 사람':t>=4&&op===t?'일단 열고 보는 사람':t>=4&&!op?'누가 와도 안 열어주는 사람':t>=3&&asks<1?'감으로 고르는 사람':acc>=70?'웬만하면 안 속는 사람':acc>=40?'반은 알고 반은 속은 사람':'얼굴밖에 모르는 사람';
  return{acc,ok,t,kind};
}
const site=()=>window.claude||!/^https?:$/.test(location.protocol)||location.hostname==='localhost'?'':(location.host+location.pathname).replace(/index\.html$/,'').replace(/\/$/,'');
const FONT='-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
function grade(x,W,H,{sat=1,con=1,bri=1,grain=8}){
  let d;try{d=x.getImageData(0,0,W,H)}catch{return}const a=d.data;
  for(let i=0;i<a.length;i+=4){const l=.3*a[i]+.59*a[i+1]+.11*a[i+2],z=(Math.random()-.5)*grain;for(let k=0;k<3;k++)a[i+k]=((l+(a[i+k]-l)*sat-128)*con+128)*bri+z}
  x.putImageData(d,0,0);
}
function card(){
  const W=1080,H=1350,M=72,c=sheet(W,H),x=c.getContext('2d',{willReadFrequently:true}),e=END[S.end],r=score(),w=S.p[e.w],say=Array.isArray(w)?w[0]:w;
  const PH=1010,at={ty:.42,fw:.25,end:.86};
  x.fillStyle='#08080a';x.fillRect(0,0,W,H);
  const pl=PLACE[e.at]||PLACE.dark,lit=GLOW[pl.g],sc=sheet(W,PH),q=sc.getContext('2d');
  if(e.at==='door'){backdrop(q,W,PH,[['home',1.0],['gap',1]],{oy:-.17})}else backdrop(q,W,PH,pl.L,e.g==='real'?{z:1.42,ox:-.2,oy:-.60}:{oy:-.30}); // 살아남은 날에는 복도 끝 창으로 드는 아침 해가 보이게
  if(e.g==='real')figure(q,W,PH,{...at,tx:.67,lit:{...lit,d:-1}});
  else if(e.g==='fake'){ // 나란히 선 둘
    const b=sheet(W,PH);figure(b.getContext('2d'),W,PH,{...at,tx:.68,flip:1,lit:{...lit,c:'#7d7a7c'}});q.globalAlpha=.84;q.drawImage(b,0,0);q.globalAlpha=1;figure(q,W,PH,{...at,tx:.34,lit});
  }else{ // 초점이 나간 채 멀어지는 사람
    const b=sheet(W/11,PH/11);figure(b.getContext('2d'),b.width,b.height,{...at,fw:.22,lit,shadow:0});q.imageSmoothingQuality='high';q.drawImage(b,0,0,W,PH);q.globalAlpha=1;
  }
  x.drawImage(sc,0,0);grade(x,W,PH,e.g==='real'?{sat:.96,con:1.05,bri:1.04,grain:10}:{sat:.62,con:1.12,bri:.94,grain:15});
  let g=x.createLinearGradient(0,0,0,250);g.addColorStop(0,'#08080aa6');g.addColorStop(1,'#08080a00');x.fillStyle=g;x.fillRect(0,0,W,250);
  g=x.createLinearGradient(0,430,0,PH);for(const[p,a]of[[0,0],[.35,.3],[.68,.82],[.9,.98],[1,1]])g.addColorStop(p,`rgba(8,8,10,${a})`);x.fillStyle=g;x.fillRect(0,430,W,PH-429);
  const text=(s,px,py,size,weight,color='#f4f2ef',max=W-M*2,align='left')=>{x.textAlign=align;x.fillStyle=color;let z=size;do x.font=`${weight} ${z}px ${FONT}`;while(x.measureText(s).width>max&&--z>18);x.fillText(s,px,py);return x.measureText(s).width};
  // 제목이 곧 결과: 진짜면 NOT이 꺼지고, 속았으면 NOT이 빨갛게 켜지고, 혼자면 YOU가 꺼진다
  const on='#fff',off='#ffffff4d',nw=text('NOT ',M,112,46,900,e.g==='real'?off:e.g==='fake'?'#ff5449':on);
  text('YOU',M+nw,112,46,900,e.g==='alone'?off:on);
  text(e.t,M-4,868,94,800);
  // 마지막 말은 두 줄까지
  x.font=`500 38px ${FONT}`;const words=say.split(' '),lines=[''];for(const q of words){const l=lines[lines.length-1];if(x.measureText(l+' '+q).width>W-M*2&&l)lines.push(q);else lines[lines.length-1]=l?l+' '+q:q}
  if(lines.length>2){let l=lines[1];while(x.measureText(l+'…').width>W-M*2||/[\s.,]$/.test(l))l=l.slice(0,-1);lines[1]=l+'…';lines.length=2}
  lines.forEach((l,i)=>text(l,M,936+i*54,38,500,'#d8d5d2'));
  const y=1046;x.fillStyle='#ffffff2e';x.fillRect(M,y,W-M*2,2);
  const pw=text(String(r.acc),M-6,1192,140,200);text('%',M+pw+2,1192,56,300);
  const tx=M+Math.max(330,pw+110);
  text(`${S.p.이름} 식별률${level()===1?'':', '+LV[level()].n}`,tx,1118,32,400,'#a19e9b',W-M-tx);
  text(r.kind,tx,1178,44,700,'#f4f2ef',W-M-tx);
  // 일곱 밤: 알아본 밤은 흰색, 속은 밤은 빨강
  const bw=(W-M*2-6*12)/7;for(let i=0;i<7;i++){const n=S.nights[i],bx=M+i*(bw+12);x.fillStyle=!n?'#ffffff1f':n.ok?'#eef2f1':'#ff5449';x.beginPath();x.roundRect?x.roundRect(bx,1250,bw,28,5):x.rect(bx,1250,bw,28);x.fill()}
  return c;
}
let cardBlob=null,cardUrl='',dl=null;
Promise.resolve(window.claude?.use?.('downloads')).then(d=>{dl=d||null}).catch(()=>{});
function showEnd(){
  stop();stageKey='';$('stage').innerHTML='';mood(.02);store.set('save5',null);show('end');urge(0);
  const e=END[S.end],r=score(),c=card(),im=$('shot');
  im.alt=`${e.t}. ${S.p.이름} 식별률 ${r.acc}퍼센트. ${r.kind}.`;
  const keep=c=>c.toBlob(b=>{cardBlob=b;URL.revokeObjectURL(cardUrl);cardUrl=URL.createObjectURL(b);im.src=cardUrl},'image/png');
  try{keep(c)}catch{const q=rooms;rooms=null;try{keep(card())}finally{rooms=q}} // 배경 때문에 막히면 배경 없이 만든다
  // 거짓말에서 바뀐 낱말만 빨갛게
  const red=(f,r)=>{const a=f.split(' '),b=r.split(' ');return a.length===b.length&&a.some((w,i)=>w===b[i])?a.map((w,i)=>w===b[i]?esc(w):`<em>${esc(w)}</em>`).join(' '):`<em>${esc(f)}</em>`};
  $('truth').innerHTML=(S.log.length?`<h2>그날 밤의 진실</h2><ol>${S.log.map(([d,t,ok])=>`<li class="${ok?'':'x'}"><span>${d}</span><p>${esc(t)}</p></li>`).join('')}</ol>`:'')
    +(S.lies?.length?`<h2>가짜가 한 거짓말</h2><ol class="lie">${S.lies.map(([d,q,f,r])=>`<li><span>${d}</span><p><small>${esc(q)}</small>${red(f,r)}<small>진짜는 “${esc(r)}”</small></p></li>`).join('')}</ol>`:'');
  $('endEnds').textContent=endsText();$('saveTip').textContent='저장이 안 되면 이미지를 길게 눌러보세요.';
}
async function saveCard(){
  if(!cardBlob)return;const tip=$('saveTip'),name=`NOT YOU ${S.p.이름}.png`.replace(/[\\/:*?"<>|]/g,'');
  if(dl){try{await dl.save({filename:name,data:cardBlob});tip.textContent='저장했어요.'}catch(e){tip.textContent=e?.code==='declined'?'저장을 취소했어요.':'여기서는 바로 저장이 안 돼요. 이미지를 길게 눌러보세요.'}return}
  const file=new File([cardBlob],name,{type:'image/png'});
  if(navigator.maxTouchPoints>0&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
  if(window.claude){tip.textContent='여기서는 바로 저장이 안 돼요. 이미지를 길게 눌러보세요.';return}
  const a=document.createElement('a');a.href=cardUrl;a.download=name;a.click();tip.textContent='저장했어요. 안 보이면 이미지를 길게 눌러보세요.';
}
const endText=()=>{const r=score(),u=site();return`NOT YOU | ${S.p.이름}${level()===1?'':` (${LV[level()].n})`}\n엔딩: ${END[S.end].t}\n식별률 ${r.acc}%, ${r.kind}\n${S.nights.map(n=>n.ok?'⬜':'🟥').join('')}${u?'\nhttps://'+u:''}`};
const seen=()=>(store.get('ends')||[]).filter(k=>k in END);
const endsText=()=>`엔딩 ${seen().length}/${Object.keys(END).length}`;
function openEnds(){
  const g=seen();$('sheetH').textContent=endsText();
  $('sheetL').innerHTML=Object.entries(END).map(([k,e])=>g.includes(k)?`<li><b>${e.t}</b><span>${e.h}</span></li>`:`<li class="no"><b>아직 못 본 엔딩</b><span>${e.h}</span></li>`).join('');
  $('sheet').hidden=false;$('sheet').scrollTop=0;$('sheetX').focus({preventScroll:true});
}

/* ---------- 준비 화면 ---------- */
const saveP=()=>store.set('p',P);
function msg(t,bad){$('msg').textContent=t;$('msg').className=bad?'bad':''}
function drawMine(open=-1){
  $('mine').hidden=!P;if(!P)return;
  $('nick').value=P.이름;$('evs').hidden=!P.사건.length;
  $('oldQ').hidden=!P.기억.length;$('oldQ').textContent=`예전 양식으로 넣은 질문 ${P.기억.length}개가 들어 있어요.${P.사건.length?'':' 새 OOC로 다시 뽑으면 사건으로 바뀌고, 질문도 훨씬 많아져요.'}`;
  const label=['어디였는지','왜 그렇게 됐는지',`${P.이름||'최애'}의 말이나 행동`,'내 말이나 행동','어떻게 끝났는지'];
  $('evs').innerHTML=P.사건.map((e,i)=>`<li><details${i===open?' open':''}><summary><span>${i+1}</span>${esc(e.t)}</summary><div class="f"><div><label for="e${i}t">사건 이름</label><input type="text" id="e${i}t" data-e="${i}" data-k="t" value="${esc(e.t)}"></div>${label.map((l,k)=>`<div><label for="e${i}${k}">${esc(l)}</label><textarea id="e${i}${k}" rows="2" data-e="${i}" data-k="${k}">${esc(e.c[k])}</textarea></div>`).join('')}<button data-del="${i}">이 사건 빼기</button></div></details></li>`).join('');
}
function take(){
  const v=$('paste').value.trim();if(!v)return;
  const q=parse(v),n=q.사건.length+q.기억.length,extra=Object.keys(q).some(k=>k in BASE);
  if(!n&&!(P&&extra))return msg('사건을 못 찾았어요. 메시지를 통째로 복사했는지 봐주세요.',1);
  if(q.이름||!P){P=q;const w=q.사건.length?'사건 '+q.사건.length:'질문 '+q.기억.length;msg(q.이름?w+'개를 읽었어요.':w+'개를 읽었는데 이름이 없어요. 아래에 이름을 적어주세요.',!q.이름)}
  else{ // 끊긴 답의 뒷부분이나 추가 사건
    const top=Math.max(-1,...P.사건.map(e=>e.b)),add=q.사건.filter(e=>!P.사건.some(o=>o.t===e.t)).map(e=>({...e,b:top+1+e.b}));
    P.사건.push(...add);P.기억.push(...q.기억.filter(m=>!P.기억.some(o=>o.q===m.q)));
    for(const k in BASE)if(q[k])P[k]=q[k];
    msg(add.length?`사건 ${add.length}개를 더했어요.`:'뒷부분을 이어 붙였어요.');
  }
  if(P.이름&&!ready(P))msg(`사건이 ${P.사건.length}개뿐이에요. 4개부터 시작할 수 있어요. 답이 끊겼다면 이어서 써달라고 한 뒤, 나온 걸 여기에 또 붙여넣으세요.`,1);
  $('paste').value='';saveP();drawMine();
}
let wt;
const KEY=['','2'];
function cropDraw(){
  const{pic,raw,face}=shots[slot],alt=slot&&shots[0].pic;
  document.querySelectorAll('#slots button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===slot);b.lastChild.textContent=shots[i].pic?'사진 있음':i?'안 넣어도 돼요':'사진 없음'});
  $('cropBox').hidden=!pic;$('noPhoto').hidden=!pic;$('keep').hidden=!raw||!pic||pic.own;$('keep').textContent=pic?.cut?'배경 되살리기':'배경 지우고 방 안에 세우기';$('fileText').textContent=pic?'다른 사진 고르기':slot?'문밖 사진 고르기':'사진 고르기';
  $('faceTip').textContent=pic?(slot?'문구멍으로 볼 때 나와요. ':'')+'얼굴을 원 안에 맞춰주세요. 사진을 끌어서 옮기고, 아래 막대로 크기를 바꿔요.':alt?'문구멍으로 볼 때만 나오는 사진이에요. 안 넣으면 곁에 있을 때 사진이 똑같이 나와요.':slot?'문구멍으로 볼 때 나오는 사진이에요. 사진은 이 기기 밖으로 나가지 않아요.':shots[1].pic?'은신처에 같이 있을 때 나오는 사진이에요. 안 넣으면 문밖 사진이 여기서도 똑같이 나와요.':'사진은 이 기기 밖으로 나가지 않아요. 없으면 실루엣으로 나와요.';
  if(!pic)return;
  const c=$('cropC'),w=c.clientWidth;if(!w)return;const d=Math.min(2,devicePixelRatio||1),F=c.width=c.height=Math.round(w*d),x=c.getContext('2d');
  const z=.42*F/(face.s*pic.width);x.imageSmoothingQuality='high';
  x.drawImage(pic,.5*F-face.x*pic.width*z,.46*F-face.y*pic.height*z,pic.width*z,pic.height*z);
  $('zoom').value=Math.log(face.s/.95)/Math.log(.06/.95)*100;
}
const saveFace=()=>{const n=slot;clearTimeout(wt);wt=setTimeout(()=>store.set('face'+KEY[n],shots[n].face),250)};
$('slots').onclick=e=>{const b=e.target.closest('button');if(b){slot=+b.dataset.n;freshPick();cropDraw()}};
{ // 끌기, 두 손가락 확대
  const el=$('crop'),pts=new Map();
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])};
  el.onpointermove=e=>{
    const{pic,face}=shots[slot],p=pts.get(e.pointerId);if(!p||!pic)return;
    const F=el.clientWidth,z=.42*F/(face.s*pic.width),now=[e.clientX,e.clientY],gapOf=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1};
    const before=pts.size>1?gapOf():0;pts.set(e.pointerId,now);
    face.x=lim(face.x-(now[0]-p[0])/pts.size/(pic.width*z),0,1);face.y=lim(face.y-(now[1]-p[1])/pts.size/(pic.height*z),0,1);
    if(before)face.s=lim(face.s*before/gapOf(),.06,.95);
    cropDraw();saveFace();
  };
  el.onpointerup=el.onpointercancel=e=>pts.delete(e.pointerId);
}
$('zoom').oninput=e=>{shots[slot].face.s=.95*Math.pow(.06/.95,e.target.value/100);cropDraw();saveFace()};
// 고른 사진을 다듬고, 저장 공간에 들어갈 때까지 조금씩 줄여 담는다
const fits=()=>{const ok=store.set('pad','0'.repeat(9e4));store.set('pad',null);return ok}; // 게임을 저장할 자리는 남겨둔다
function usePhoto(n,o){
  const t=shots[n],pic=t.pic=trim(t.raw,o);t.face=o&&t.face||guess(pic);
  for(const side of[1000,800,600,440]){t.photo=pack(pic,side);if(store.set('photo'+KEY[n],t.photo)&&fits())break}
  store.set('face'+KEY[n],t.face);repaint();
}
$('keep').onclick=()=>{const n=slot;if(shots[n].pic.cut)return usePhoto(n,{keep:true});$('keep').textContent='지우는 중…';setTimeout(()=>usePhoto(n,{}),60)};
const freshPick=()=>{const o=$('photo'),i=o.cloneNode();i.value='';i.onchange=picked;o.replaceWith(i)};
function picked(e){
  const n=slot,f=e.target.files[0];if(!f)return;setTimeout(freshPick,0);const u=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{shots[n].raw=im;usePhoto(n);URL.revokeObjectURL(u)};
  im.onerror=()=>{$('faceTip').textContent='이 사진은 열 수 없어요. 다른 사진으로 해주세요.'};im.src=u;
}
$('photo').onchange=picked;
$('noPhoto').onclick=()=>{const t=shots[slot];t.raw=null;store.set('photo'+KEY[slot],null);store.set('face'+KEY[slot],null);setPhoto(t,null,null)};
const drawMode=()=>document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.h===lv));
$('mode').onclick=e=>{const b=e.target.closest('button');if(b){lv=+b.dataset.h;store.set('lv',lv);drawMode()}};

async function copy(text,b,pre){
  const old=b.dataset.old??=b.textContent;
  try{await navigator.clipboard.writeText(text);b.textContent='복사했어요'}
  catch(e){if(pre){pre.closest('details').open=true;getSelection().selectAllChildren(pre);b.textContent='아래 글을 길게 눌러 복사해주세요'}else b.textContent='복사가 막혀 있어요'}
  setTimeout(()=>b.textContent=old,2500);
}
$('ooc').textContent=OOC;$('more').textContent=MORE;
$('copyOoc').onclick=e=>copy(OOC,e.currentTarget,$('ooc'));
$('copyMore').onclick=e=>copy(MORE,e.currentTarget,$('more'));
$('paste').oninput=()=>{clearTimeout(wt);wt=setTimeout(take,400)};
$('nick').oninput=e=>{P.이름=e.target.value.trim();saveP()};
$('evs').oninput=e=>{const d=e.target.dataset,v=P.사건[d.e];if(!v)return;const s=e.target.value.replace(/\s*\n\s*/g,' ').trim();d.k==='t'?v.t=s:v.c[+d.k]=s;saveP()};
$('evs').onclick=e=>{const i=e.target.dataset.del;if(i!=null){P.사건.splice(+i,1);saveP();drawMine();msg(`사건 ${P.사건.length}개가 남았어요.`)}};
$('wipe').onclick=()=>{P=null;saveP();store.set('text','');drawMine();msg('지웠어요.')};
$('start').onclick=()=>{
  if($('paste').value.trim())take();
  if(!ready(P)){if(!P)msg('둘의 서사를 먼저 넣어주세요. OOC로 나온 답을 위 칸에 붙여넣으면 돼요.',1);else if(!P.이름)msg('게임에서 부를 이름을 적어주세요.',1);else msg(`사건이 ${P.사건.length}개뿐이에요. 4개부터 시작할 수 있어요.`,1);$('msg').scrollIntoView({block:'center'});return}
  enter(P,lv);
};

/* ---------- 이동 ---------- */
let next=null;
function enter(p,v,guide){renew();next=()=>begin(p,v,guide);opening(v)}
function rules(t,v){clearTimeout(castId);mood(0);$('lock').textContent=t;$('ruleT').hidden=!LV[v].sec;$('ruleL').textContent=v?'다른 날 일을 갖다 대거나, 누가 한 일인지 바꾸거나, 있었던 일을 반대로 말합니다.':'다른 날 일을 갖다 댑니다.';show('intro');$('intro').className='list';$('rules').hidden=false;repaint();scrollTo(0,0)}
// 오프닝: 라디오에서 긴급 방송이 나온다. 누르면 다음 말로 넘어간다
let castId;
function opening(v){
  const say=['긴급 방송입니다. 지금 들리는 곳이 안전하다면, 문부터 잠그십시오.','사람의 얼굴과 목소리를 훔치는 것이 도시에 퍼졌습니다. 아는 얼굴이라고 믿지 마십시오.','구조대는 7일째 되는 날 도착합니다. 그때까지 버티십시오.','그것은 밤마다 문을 두드립니다. 당신이 가장 열어주고 싶은 사람의 목소리로.'];
  show('intro');$('intro').className='';$('rules').hidden=true;repaint();sfx('tune');let i=-1,n=0;
  const put=()=>{const s=say[i],r=document.createElement('i'),h=document.createElement('small');h.textContent='라디오';r.textContent=s.slice(n);$('cast').replaceChildren(h,s.slice(0,n),r)};
  const line=()=>{clearTimeout(castId);if(++i>=say.length){sfx('static');return rules('문을 잠근다',v)}n=0;put();castId=setTimeout(type,i?160:700)};
  const type=()=>{if($('intro').hidden)return;n=calm?say[i].length:n+1;put();if(/[가-힣]/.test(say[i][n-1])&&n%2)sfx('voice');castId=n<say[i].length?setTimeout(type,/[.,]/.test(say[i][n-1])?330:52):setTimeout(line,calm?3200:1500)};
  $('intro').onclick=e=>{if($('intro').className||/^(skip|snd2)$/.test(e.target.id))return;if(n<say[i].length){clearTimeout(castId);n=say[i].length;put();castId=setTimeout(line,1500)}else line()};
  $('skip').onclick=()=>rules('문을 잠근다',v);line();
}
$('lock').onclick=()=>{if(next!==home)sfx('bolt');next?.()};
document.addEventListener('animationend',e=>{if(e.animationName==='neon')e.target.classList.add('lit')});
function home(){
  document.querySelectorAll('.lit').forEach(e=>e.classList.remove('lit'));  stop();save();S=null;noteOpen=false;$('note').hidden=true;$('over').innerHTML='';busy=false;urge(0);lastKey=stageKey='';eye=false;$('hunt')?.remove();$('stage').innerHTML='';if(bed)mood(0);show('home');
  const v=store.get('save5'),ok=v?.v===5;
  $('goMain').textContent=ok?`이어하기 (${v.p.이름}, ${v.day}일차)`:'시작하기';$('goNew').hidden=!ok;$('goEnds').textContent=endsText();$('goEnds').hidden=!seen().length;twins();
}
function setup(){show('setup');msg('');drawMine();drawMode();cropDraw()}
// 하던 판을 연다. 예전에 저장된 의심받는 장면은 내 입장의 보기로 다시 만든다
const resume=v=>{S=v;if(S.n?.type==='two'&&S.n.fresh&&!S.n.even){S.n.even=1;S.story=twins2()}if(S.lie2!==2){S.lie2=2;try{const b=build(S.p,level(),true);S.p.기억.forEach(m=>{if(m.a&&!m.n){const x=b.find(x=>x.a===m.a&&x.k===m.k&&x.r===m.r);if(x){m.f=x.f;m.o=x.o;m.z=x.z}}})}catch(e){}}if(S.acts?.[0]?.a?.startsWith('quiz:'))doubted(S.story.slice(0,-1));else draw()};
$('goMain').onclick=()=>{const v=store.get('save5');if(v?.v===5){renew();lastKey=stageKey='';view=1;eye=false;resume(v)}else setup()};
$('goNew').onclick=setup;
$('goDemo').onclick=()=>enter(parse(DEMO),0,true);
$('goRule').onclick=()=>{next=home;rules('돌아가기',1)};
$('goEnds').onclick=$('endEnds').onclick=openEnds;
$('sheetX').onclick=()=>{$('sheet').hidden=true};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)home()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('sheet').hidden=true;shutNote()}if((e.key===' '||e.key==='Enter')&&!$('game').hidden&&!$('hunt')&&!noteOpen&&!e.target.closest('button,input,textarea')){e.preventDefault();tap()}});
$('noteBtn').onclick=()=>{noteOpen=true;sfx('page');drawNote()};
$('note').onclick=e=>{if(!e.target.closest('.page'))shutNote()};
const sndText=()=>{$('snd').textContent=sound?'소리 켬':'소리 끔';$('snd').setAttribute('aria-pressed',sound);$('snd2').textContent=!sound?'소리 끔':loud?'소리 켬':'소리가 안 나요?'};
$('snd').onclick=()=>{sound=!sound;store.set('snd',sound);if(sound){louder();mood(S?.night?.075:.028)}else ac?.suspend();sndText()};
$('snd2').onclick=()=>{sound=!sound||!loud;store.set('snd',sound);if(sound){louder();sfx('tune')}else ac?.suspend();sndText()};sndText();
$('save').onclick=saveCard;
$('copyEnd').onclick=e=>copy(endText(),e.currentTarget);
$('again').onclick=()=>{const p=S.p;p.기억=p.직접;begin(p,level(),S.guide)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S&&!$('game').hidden)save();if(ac)document.hidden?ac.suspend():sound&&ac.resume()});

/* ---------- 시작 ---------- */
P=store.get('p');
if(!P&&store.get('text')){const q=parse(store.get('text'));if(q.이름){P=q;saveP()}} // 예전에 넣어둔 서사
const hot=window.claude?.hot;
{const c=sheet(150,150),x=c.getContext('2d'),d=x.createImageData(150,150);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}x.putImageData(d,0,0);$('grain').style.backgroundImage=`url(${c.toDataURL()})`}
hot?.snapshot?.(()=>({S:$('end').hidden?S:null,P,shots:shots.map(({photo,face})=>({photo,face}))}));
const boot=d=>{
  if(d?.P)P=d.P;home();
  shots.forEach((t,n)=>setPhoto(t,d?.shots?.[n]?.photo||store.get('photo'+KEY[n]),d?.shots?.[n]?.face||store.get('face'+KEY[n])));
  if(d?.S?.v===5)resume(d.S)
};
hot?.ready?hot.ready(boot):boot(hot?.data);