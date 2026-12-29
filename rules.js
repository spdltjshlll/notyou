if(typeof gapLight==='undefined'&&!/[?&]v=/.test(location.search))location.replace(location.pathname+'?v=29'); // 옛 화면이 남아 있던 브라우저는 새로 받는다
/* ---------- 도구 ---------- */
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n),one=a=>a[rnd(a.length)],chance=p=>Math.random()<p;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){try{return JSON.parse(localStorage.getItem('door-'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('door-'+k,JSON.stringify(v));return true}catch(e){return false}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 이름 뒤 조사: josa('이안','이','가')
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return w+((c>=0&&c<11172?c%28>0:/[lmn013678]$/i.test(w))?a:b)};

function parse(t){
  const p={이름:'',기억:[],사건:[]};let batch=0,prev=0;
  const bare=s=>s.trim().replace(/^["“”]|["“”]$/g,'').trim();
  t=t.replace(/\[OOC[^\]]*\]/g,'').replace(/<br\s*\/?>|<\/(div|p|li)>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')
    .replace(/(이름|호칭|(?:기억|사건)\s*\d+|(?:진짜노크|가짜노크|낮대사|환영)\s*\d+|원망|구출|둘중진짜|둘중가짜|열지마|생존|이별)\s*[::]/g,'\n$1:');
  for(let l of t.split(/\r?\n/)){
    l=l.replace(/\*\*|`/g,'').replace(/^[\s>\-*•]+/,'').trim();
    if(l.endsWith(']')&&!l.includes('['))l=l.slice(0,-1);
    const m=l.match(/^([가-힣]+)\s*(\d*)\s*[::]\s*(.+)$/);
    if(!m||/\{n?pc\}/.test(m[3]))continue;
    const k=m[1],v=bare(m[3]),a=v.split(/[||]/).map(bare);
    if(k==='사건'){
      if(+m[2]<=prev)batch++;prev=+m[2];
      if(a.length>=4&&a[0]&&!p.사건.some(e=>e.t===a[0]))p.사건.push({t:a[0],c:[0,1,2,3,4].map(i=>a[i+1]||''),b:batch});
    }else if(k==='기억'){ // 예전 양식
      if(/^\d{1,3}$/.test(a[0])&&a.length>=4){const n=+a.shift();if(n%2===0)[a[1],a[2]]=[a[2],a[1]]}
      if(a.length>=3&&a[0]&&a[1]&&a[2]&&a[1]!==a[2]&&!p.기억.some(x=>x.q===a[0]))p.기억.push({q:a[0],r:a[1],f:a[2]});
    }else if(LISTS.includes(k))(p[k]??=[]).push(v);
    else if(k in BASE||k==='이름'||k==='호칭')p[k]=v;
  }
  return p;
}
const ready=p=>!!p&&!!p.이름&&(p.사건.length>=4||p.기억.length>=5);

/* ---------- 상태 ---------- */
let S=null,P=null,slot=0,shots=[{},{}],sound=store.get('snd')!==false,lv=store.get('lv')??(store.get('hard')?2:1),noteOpen=false;
const T=t=>({t}),Say=(s,who,n)=>({s,who,n}),Q=q=>({q}),Fx=e=>({fx:e});
const act=(a,t,d,x)=>({a,t,d,...x});
const he=(a,b)=>josa(S.p.이름,a,b);
const tpl=s=>s.replace(/\{npc\}/g,S.p.이름).replace(/\{이\}/g,he('이','가')).replace(/\{은\}/g,he('은','는')).replace(/\{을\}/g,he('을','를'));
const clampS=()=>{S.hp=lim(S.hp,0,100);S.tr=lim(S.tr,0,100);S.food=Math.max(0,S.food)};
const apply=e=>{for(const k in e)S[k]+=e[k];clampS();return Fx(e)};
// 난이도: 0 쉬움, 1 기본, 2 악몽. left 확인 횟수, sec 첫날 밤의 제한 시간(0이면 없음)
// 제한 시간은 하루에 less초씩 줄고, min초 밑으로는 안 내려간다
const LV=[{n:'쉬움',left:3,sec:0,hp:100,food:3},{n:'기본',left:3,sec:60,less:5,min:35,hp:100,food:2},{n:'악몽',left:2,sec:30,less:2,min:20,hp:80,food:2}];
const secs=()=>{const l=LV[level()];return l.sec&&Math.max(l.min,l.sec-l.less*(S.day-1))};
const level=()=>S.lv??(S.hard?2:1);
// 이번 확인에서 가짜가 틀리는가. 새로운 걸로 끝까지 확인하면 그 밤에 한 번은 반드시 틀리고, 몇 번째일지는 매번 다르다
const sign=()=>one(S.swap?chance([.55,.4,.25][level()])?HARD:chance(.6)?SOFT:CALM:chance(.3)?SOFT:CALM);
const extra=()=>S.day===1?.4:[.5,.18,.1][level()]; // 한 번 틀린 뒤에 또 틀릴 확률
function slips(known){
  const n=S.n;if(known)return false;
  const rest=(!n.see&&(n.type==='one'||n.type==='two')?1:0)+n.opts.filter(x=>!n.known.includes(x)).length,m=Math.min(n.left,rest)+1; // 이번까지 남은 기회
  const yes=chance(n.slip?extra():Math.max(1/m,level()?0:.5));if(yes)n.slip=true;return yes;
}
const truth=(t,ok=true,day)=>S.log.push([S.day+'일차 '+(day?'낮':'밤'),t,ok]);
const told=m=>(S.lies??=[]).push([S.day+'일차 '+(S.night?'밤':'낮'),asked(m),m.f+(m.n?' 했다':''),m.r+(m.n?' 했다':'')]);
const lieOf=m=>{const d=S.day;if(d<3&&m.o&&level()<2&&chance(.6))m.f=m.o;else if(d>3&&m.z)m.f=m.z;return m.f};
const mem=i=>typeof i==='string'?S.g[+i.slice(1)]:S.p.기억[i];
const asked=m=>m.a?`${m.a}, ${m.q}`:m.q;
const heard=i=>{if(!S.heard.includes(i))S.heard.push(i)};
const reply=(m,x,who)=>Say(m.n?`${x} 대답한다.`:x,who,m.n);
// 게임 속에서 겪은 일. 가짜와 사는 동안의 일은 진짜가 모르니 넣지 않는다
const keep=(a,q,r,f)=>{if(S.swap)return-1;S.g.push({a,q,r:tpl(r),f:tpl(f),n:1,d:S.day});return S.g.length-1};
const line=(k,i)=>S.p[k][(i%S.p[k].length+S.p[k].length)%S.p[k].length];

function begin(src,v=1,guide=false){
  const p={...src};for(const k in BASE)if(!p[k]||!p[k].length)p[k]=BASE[k];
  p.직접=src.직접||src.기억;p.기억=p.사건.length>=4?build(p,v):p.직접;
  const o=mix(p.기억.map((_,i)=>i)),cut=o.length>11?-5:-3;
  S={v:5,p,lv:v,guide,day:1,hp:LV[v].hp,food:LV[v].food,tr:50,wound:0,fooled:0,lived:0,kicked:false,mirror:false,swap:false,together:false,heard:[],asked:[],note:[],g:[],log:[],nights:[],
    pool:o.slice(0,cut),keep:o.slice(cut),looks:mix(LOOK.map((_,i)=>i)),events:mix(EVENT.map((_,i)=>i)),lines:mix(NIGHT.map((_,i)=>i)),dl:rnd(4),kl:rnd(5),
    night:false,n:null,left:0,max:1,story:[],acts:[],end:null};
  if(guide){const at=m=>{const e=p.사건.findIndex(e=>e.t===m.a);return e<0?999:e*10+m.k};S.note=p.기억.map((m,i)=>({i,x:m.r})).sort((a,b)=>at(p.기억[a.i])-at(p.기억[b.i]))} // 남의 최애로 해볼 때는 노트에 정답을 적어둔다
  noteOpen=false;lastKey=stageKey='';view=1;eye=false;day();
}

/* ---------- 낮 ---------- */
function day(){
  const s=[T(MORN[S.day-1])];S.night=S.late=false;S.n=null;if(S.swap)S.lived++;
  if(S.day>1){
    if(S.food>0)S.food--;else s.push(T('먹을 게 없다. 손이 떨린다.'),apply({hp:-25}));
    if(S.swap||chance(.25))s.push(T('분명히 잤는데 더 피곤하다. 목 뒤가 차갑다.'),apply({hp:-10}));
  }
  if(S.hp<=0)return finish('S',s);
  if(S.day===7){S.story=[...s,T('해가 지고, 둘이서 문만 바라본다.')];S.late=true;S.acts=[act('night','기다린다')];return draw()}
  if(S.day===3||S.day===5)return doubted(s);
  if(S.day>1){
    const e=EVENT[S.ev=S.events[S.day/2-1]];
    s.push(T(tpl(e.s)));S.story=s;S.acts=e.o.map((o,i)=>act('ev:'+i,o[0]));return draw();
  }
  plan(s);
}
// 내가 의심받는 날. 고르는 건 전부 내가 하는 말이라, 최애의 말을 내 입장으로 바꿔서 보여준다. 나와 너를 맞바꾼 보기는 헷갈리기만 해서 되도록 안 쓴다
function doubted(s){
  const p=S.p,E=p.사건,made=S.pool.map(i=>{
    const m=p.기억[i];if(m.n||!m.a)return{m,r:m.r+(m.n?' 답한다':''),f:m.f+(m.n?' 답한다':''),w:m.n?1:0};
    const e=E.findIndex(e=>e.t===m.a),a=mine(m.r,m.k,p);if(!a||e<0)return null;
    const one=level()&&tweak(m.r,level(),shun(p,E[e]),m.k),fs=[one,other(E,e,m.k)];if(chance(.3))fs.reverse();
    for(const f of[...fs,m.f]){const b=f&&f!==m.r&&mine(f,m.k,p);if(b&&b.s!==a.s)return{m,r:`“${a.s}”`,f:`“${b.s}”`,w:Math.min(a.w,b.w),fine:f===one}}
    return null;
  }).filter(Boolean),top=Math.max(...made.map(x=>x.w)),best=made.filter(x=>x.w===top),fine=best.filter(x=>x.fine),pick=fine.length&&chance(.7)?fine:best;
  const q=pick.length?one(pick):(m=>({m,r:m.r,f:m.f}))(p.기억[one(S.pool)]),m=q.m;
  s.push(T('이번엔 내가 의심받는 쪽이다. '+(m.n?`${he('이','가')} ‘${m.a.replace(', ','’, ‘')}’ 중에 뭐가 먼저였는지 묻는다.`:m.a?`${he('이','가')} ‘${m.a}’ 이야기를 꺼내더니, ${['거기가 어디였는지','왜 그렇게 됐는지','자기가 뭘 했는지','그때 내가 뭘 했는지','어떻게 끝났는지'][m.k]} 말해보라고 한다.`:`${he('이','가')} 갑자기 묻는다. “${m.q}”`)));
  S.story=s;S.acts=[{cap:'내가 할 대답'},{talk:mix([0,1]).map(k=>act('quiz:'+k,k?q.f:q.r))}];draw();
}
function plan(s){
  if(S.hp<=0)return finish('S',s);
  if(S.day>1)s.push(Say(line('낮대사',S.dl+S.day)));
  else if(S.guide)s.push(T(`노트에 ${josa(S.p.이름,'과','와')} 있었던 일이 적혀 있다. 헷갈리면 위의 ‘노트’를 펼쳐본다.`));
  S.story=s;
  const g=[act('talk','옛날이야기를 듣는다','기억 두 개 적기, 신뢰 +5'),act('search','빈집을 뒤진다','식량 +2, 다칠 수 있음'),act('rest','쉰다','체력 +20')];
  if(S.day>2)g.push(act('doubt',`${he('을','를')} 떠본다`,'진짜인지 확인, 신뢰 −10'));
  if(S.day===4)g.push(act('mirror','욕실 거울을 닦는다','아까부터 신경 쓰인다'));
  S.acts=[{grid:g}];
  draw();
}
function event(i){
  const e=EVENT[S.ev],o=e.o[i],id=keep(e.q[0],e.q[1],e.q[2+i],e.q[3-i]);let end=tpl(o[2]);
  if(e.code){ // 암호는 반반으로 새어 나간다
    const leak=chance(.5);end=leak?'작게 따라 말했다. 그 순간 문밖에서 뭔가 똑같이 따라 말했다.':'입 모양으로만 한 번 더 확인했다. 아는 건 우리 둘뿐이다.';
    if(leak&&id>=0)heard('g'+id);
  }
  plan([T(end),apply(o[1])]);
}
function quiz(k){
  // 곁에 있는 게 가짜면, 맞게 골라도 틀렸다고 할 때가 있다
  const lie=S.swap&&chance(.6),ok=(k===0)!==lie,said=S.acts.flatMap(x=>x.talk||x).find(x=>x.a==='quiz:'+k)?.t||'',me=Q('나: '+said.replace(/^“|”$/g,''));
  if(lie&&k===0)truth('맞는 답을 골랐는데, 가짜가 틀렸다고 했다',true,1);
  plan(ok?[me,T(`${he('이','가')} 천천히 숨을 내쉰다. 믿어주는 눈치다.`),apply({tr:10})]:[me,T(`${S.p.이름}의 표정이 굳는다. 한 발 물러나더니, 한참 등을 보이지 않았다.`),apply({tr:-15,hp:-10})]);
}
function dayAct(a,r){
  const s=[],p=S.p;keep(S.day+'일차 낮','우리 뭐 했지?',DID[a],DID[one(['talk','search','rest'].filter(x=>x!==a))]);
  if(a==='talk'){
    const left=mix(p.기억.map((_,i)=>i).filter(i=>!S.note.some(x=>x.i===i))).slice(0,2);
    s.push(T(left.length?'나란히 앉아 옛날이야기를 들었다. 잊지 않으려고 적어둔다.':'이미 다 아는 이야기를 또 들었다.'));
    for(const i of left){const m=p.기억[i],x=S.swap&&chance(.65)?lieOf(m):m.r;if(x!==m.r)told(m);S.note.push({i,x});s.push(reply(m,x,asked(m)))}
    s.push(apply({tr:5}));
  }else if(a==='search'){
    r??={can:2,aid:0,cell:0,why:chance(.5)?'cut':'out'};let hp=0;const n=['','하나','두 개','세 개','네 개'],drop=r.why==='caught'&&r.can>1;if(drop)r.can--;
    const L=[r.can&&'통조림 '+n[r.can],r.aid&&'구급상자',r.cell&&'건전지'].filter(Boolean);
    if(r.why==='caught'){hp-=15;s.push(T(`나오려는데 발소리가 바로 등 뒤에서 멎었다. 옷을 붙잡는 손을 뿌리치고 뛰었다.${drop?' 통조림 하나를 떨어뜨렸다.':''}`))}
    if(r.why==='face'){hp-=25;s.push(T(`손전등 바로 앞에 ${S.p.이름}의 얼굴이 있었다. 어떻게 빠져나왔는지 기억나지 않는다.`))}
    s.push(T(L.length?`빈집에서 ${josa(L.join(', '),'을','를')} 챙겨 왔다.`:'빈손으로 돌아왔다.'));
    if(r.why==='cut'){hp-=15;s.push({t:'나오다가 깨진 유리에 손을 베였다.',k:1})}
    if(r.aid){hp+=15;s.push({t:'구급상자로 상처를 싸맸다.',k:1})}
    if(r.saw){S.saw=S.day;s.push(T(`빈집 문간에 서 있던 건 분명 ${S.p.이름}의 얼굴이었다. 그런데 돌아와 보니, ${he('은','는')} 자리에 그대로 앉아 있다.`))}
    if(r.cell){S.cell=1;s.push(T('손전등에 새 건전지를 넣었다. 오늘 밤에는 한 번 더 확인할 수 있다.'))}
    const e={};if(r.can)e.food=r.can;if(hp)e.hp=hp;if(r.saw)e.tr=-5;if(Object.keys(e).length)s.push(apply(e));
  }
  else if(a==='rest')s.push(T('기대서 잠깐 잠들었다. 깨니까 담요가 덮여 있다.'),apply({hp:20}));
  else if(a==='mirror'){S.mirror=true;s.push(T(`김 서린 거울을 손으로 문질렀다. 닦아도, 닦아도 내 얼굴이 선명해지지 않는다.\n등 뒤에서 ${he('이','가')} 조용히 거울을 가렸다.`))}
  else if(a==='doubt'){
    const f=S.pool.filter(i=>!S.heard.includes(i)),i=one(f.length?f:S.pool),m=p.기억[i];heard(i);if(S.swap){lieOf(m);told(m)}
    S.story=[T('아무렇지 않은 척 물어본다.'),apply({tr:-10}),Q(asked(m)),reply(m,S.swap?m.f:m.r),{t:'저 대답을 믿을까?',k:1}];
    S.acts=[act('believe','믿는다'),act('expel','문밖으로 내쫓는다','진짜였다면 크게 다친다')];return draw();
  }
  dusk(s);
}
function expel(){
  if(S.swap){S.swap=false;truth('곁에 있던 가짜를 내쫓았다',true,1);return dusk([T('문밖으로 밀어내자 그것이 웃는 얼굴 그대로 굳었다. 가짜였다.\n복도 끝에서, 엉망이 된 진짜가 걸어온다.'),apply({tr:20}),Say(S.p.구출)])}
  S.wound++;S.kicked=true;truth('곁에 있던 진짜를 내쫓았다',false,1);
  const s=[T('문이 닫히고, 비명이 들렸다. 급히 다시 문을 열었다. 진짜였다.'),apply({tr:-25}),Say(S.p.원망)];
  if(S.wound>=2)return finish('L');
  dusk(s);
}
function dusk(s){
  if(S.hp<=0)return finish('S',s);
  S.late=true;S.together=S.swap||(S.day>1&&S.day<6&&chance(.35));
  if(S.together)s.push(T(`해가 진다. ${he('은','는')} 오늘 나가지 않겠다고 한다. 문을 잠그고 나란히 앉았다.`));
  else{
    const L=mix(LOOK[S.looks[S.day-1]]);S.det={ok:L[0],no:L[1],k:2+rnd(3)};
    keep(`${S.day}일차 밤에 나갈 때`,'네 차림이 뭐였지?',josa(L[0],'이라고','라고'),josa(L[2],'이라고','라고'));
    s.push(T(`해가 진다. ${he('이','가')} 밖을 살피러 나간다. 밤이 되면 다시 볼 수 없으니 외워둔다.`),{memo:[['차림',L[0]],['노크',['두','세','네'][S.det.k-2]+' 번']]});
  }
  S.story=s;S.acts=[act('night','밤을 맞는다')];draw();
}

/* ---------- 밤 ---------- */
function options(){
  const d=S.day,used=x=>S.heard.includes(x),old=mix(S.heard.filter(x=>typeof x==='number'));
  // 오늘 차림은 문구멍으로만 확인하게 뺀다
  const g=mix(S.g.map((m,i)=>'g'+i).filter(i=>!S.asked.includes(i)&&!(mem(i).d===d&&/차림/.test(mem(i).q))));
  const k=S.keep.length>3?3:2;
  if(d===7)return[...S.keep.slice(k),...g.slice(0,1),...old.slice(0,1)].slice(0,4);
  const fresh=d===6?S.keep.slice(0,k):mix(S.pool.filter(i=>!used(i))).slice(0,3);
  return[...fresh,...g.slice(0,d>2?2:1),...old].slice(0,5);
}
const twins2=()=>{const p=S.p,a=p.둘중진짜,b=mix([...p.진짜노크,p.열지마].filter(x=>x&&x!==a))[0]||a,s=mix([a,b]);return[T(`노크가 두 군데서 들린다. 문 앞에 ${he('이','가')} 둘 서 있다.`),Say(s[0],'왼쪽'),Say(s[1],'오른쪽')]};
const fade=()=>[1,1,.85,.6,.4,.3,.3][S.day-1];
function night(){
  S.night=true;const p=S.p,d=S.day,out='문밖의 목소리';
  const n=S.n={type:d===7?'end':S.together?'both':d===6?'two':'one',left:(d===7?1:LV[level()].left)+(S.cell?1:0),opts:options(),see:false,known:[...S.heard],used:0,fresh:true};
  S.cell=0;n.opts=mix(n.opts.slice(0,{one:5,two:3}[n.type]||4));
  // 새로운 질문이 모자라면, 오늘은 가짜가 못 들은 걸로 친다
  let fresh=n.opts.filter(i=>!n.known.includes(i)).length+(n.type==='one'||n.type==='two'?1:0);
  for(const i of n.opts)if(fresh<n.left&&n.known.includes(i)){n.known=n.known.filter(x=>x!==i);fresh++}
  if(n.type==='end'){
    n.fake=S.swap; // 곁에 있는 쪽
    n.k=3;S.story=[Say('구조대입니다. 생존자 계십니까? 문 여세요.',out),Say(p.열지마,'손목을 붙잡는 '+p.이름),T('둘 중 하나는 거짓말이다.')];
  }else if(n.type==='both'){
    n.fake=!S.swap; // 문밖에 있는 쪽
    n.k=3;S.story=[T(`${NIGHT[S.lines[d]]} 그런데 ${he('은','는')} 지금 내 옆에 있다.`),Say(line('진짜노크',S.kl+d),out),Say(p.열지마,'옆에 있는 '+p.이름)];
  }else if(n.type==='two'){
    n.side=rnd(2); // side 0이면 왼쪽이 가짜
    n.k=4;S.story=twins2();n.even=1;
  }else{
    n.k=S.det.k;n.fake=chance(S.saw===d?.8:.6);n.tell=chance(n.fake?[.85,.6,.4][level()]*fade():level()?.12+d*.02:0);
    if(n.fake&&chance(d===1?.4:[.5,.25,.15][level()]*fade()))n.k=n.k===4?3:n.k+1;
    const odd=n.fake&&!S.odd&&chance(([.6,.5,.2][d-1]||0)*[1,.8,.5][level()]);if(odd)S.odd=1;
    S.story=[T(NIGHT[S.lines[d]]),Say(odd?line('가짜노크',S.kl+d):line('진짜노크',S.kl+d),out)];
  }
  S.max=S.left=secs();nightActs();draw();
}
function nightActs(){
  const n=S.n,a=[{count:n.left}],g=[];
  if(n.left>0){
    if(!n.see&&(n.type==='one'||n.type==='two'))g.push(act('peek','문구멍으로 본다','차림 확인'));
    n.opts.forEach(i=>{const m=mem(i);g.push(act('ask:'+i,m.a||m.q,m.a?m.q:'',{warn:n.known.includes(i)&&level()<2?'가짜도 아는 답':''}))});
    a.push({grid:g});
  }
  if(n.type==='end')a.push({pair:[act('rescue','문을 연다','구조대를 믿는다'),act('trust','열지 않는다',`${he('을','를')} 믿는다`)]});
  else if(n.type==='two')a.push({pair:[act('side:0','왼쪽을 들인다'),act('side:1','오른쪽을 들인다')],none:act('none','둘 다 들이지 않는다')});
  else if(n.type==='both')a.push({pair:[act('open','문을 연다','문밖이 진짜'),act('shut','열지 않는다','옆이 진짜')]});
  else a.push({pair:[act('open','문을 연다'),act('shut','열지 않는다')]});
  S.acts=a;
}
function ask(i){
  const n=S.n,m=mem(i),me=S.p.이름;n.fresh=false;n.left--;n.used++;n.opts=n.opts.filter(x=>x!==i);S.asked.push(i);
  const bad=(n.type==='both'||n.type==='two'||n.fake)&&slips(n.known.includes(i)),lie=bad?lieOf(m):m.r;heard(i);if(bad)told(m);
  S.story=[Q('나: '+asked(m))];
  if(n.type==='two'||n.type==='both'){
    const first=n.type==='two'?!!n.side:n.fake; // 첫 번째로 답하는 쪽이 진짜인지
    const L=first?m.r:lie,R=first?lie:m.r,w=n.type==='two'?['왼쪽','오른쪽']:['옆에 있는 '+me,'문밖의 목소리'];
    S.story.push(reply(m,L,w[0]),reply(m,R,w[1]));if(L===R)S.story.push(T('둘이 동시에, 똑같이 대답했다.'));
  }else S.story.push(reply(m,n.fake?lie:m.r,n.type==='end'?me:'문밖의 목소리'));
  if(!n.left)S.story.push(T('더 확인할 시간이 없다. 이제 골라야 한다.'));
  nightActs();draw();
}
function peek(){
  const n=S.n;n.fresh=false;n.left--;n.used++;n.see=true;
  n.look=(n.type==='two'||n.fake)&&slips(false)?S.det.no:S.det.ok;
  const s=[T(`숨을 참고 문구멍에 눈을 댄다.${n.type==='two'?'':' '+one(HAZY)}`)];
  s.push({memo:n.type==='two'?[['왼쪽',n.side?S.det.ok:n.look],['오른쪽',n.side?n.look:S.det.ok]]:[['차림',n.look]]});
  if(!n.left)s.push(T('이제 골라야 한다.'));S.story=s;nightActs();draw();
}
function result(s,fx='shut',dead='X'){
  S.fx=fx;S.dark=fx==='shut';S.n=null;
  if(S.hp<=0)return finish(dead);if(S.wound>=2)return finish(S.swap?'N':'L');
  S.story=s;S.acts=[act('next','아침이 온다')];draw();
}
function attack(){
  S.fooled++;const e=apply({hp:-50,tr:-15});
  result([T('문이 열리는 순간, 그것이 웃었다. 입이 너무 많이 벌어졌다. 정신을 잃기 직전에 누군가 그것을 떼어낸다.'),Say(S.p.구출),T('가짜였다.'),e],'attack');
}
function decide(a,late){
  const p=S.p,n=S.n,w=late?'망설이는 사이 문틈의 빛이 꺼졌다. ':'',opened=a==='open'||a.startsWith('side');
  const mark=ok=>S.nights.push({ok,open:opened,late:!!late,used:n.used});
  const come=()=>[T('문을 열었다. 익숙한 얼굴이 들어와 곁에 앉는다. 아무 일도 일어나지 않았다. 아직은.'),Say(line('환영',S.day)),apply({tr:10})];
  if(n.type==='both'){
    mark((a==='open')!==n.fake);
    if(a==='open'){
      if(n.fake){truth('옆에 있던 진짜를 의심하고 가짜에게 문을 열었다',false);return attack()}
      S.swap=false;truth('문밖의 진짜를 알아보고 구했다');
      return result([T('문을 열자 옆에 있던 것이 비명을 지르며 창밖으로 사라진다. 며칠째 같이 지낸 게 가짜였다.'),Say(p.구출),apply({tr:20})],'open');
    }
    if(n.fake)truth('옆에 있는 진짜를 믿고 문밖의 가짜를 버텼다');else{S.wound++;truth('가짜 옆에 앉아 문밖의 진짜를 외면했다',false)}
    return result([T(w+'문밖의 목소리가 밤새 이름을 부르다가, 새벽에 끊겼다. 옆에 앉은 쪽이 손을 꼭 잡는다.')]);
  }
  if(n.type==='two'){
    if(a==='none'){mark(false);S.wound++;truth('둘 다 들이지 않았다',false);return result([T(w+'밤새 두 목소리가 번갈아 이름을 불렀다. 해가 뜨자 하나만 남아 있다. 많이 다쳤지만, 진짜다.'),Say(p.원망),apply({tr:-15})])}
    const ok=+a.slice(5)===(n.side?0:1);mark(ok);S.swap=!ok;if(!ok)S.fooled++;truth(ok?'둘 중 진짜를 골랐다':'둘 중 가짜를 골랐다',ok);
    return result([T('한 명을 끌어당기고 문을 닫았다. 바깥에서 남은 하나가 문을 두드리다가, 조용해진다.'),Say(line('환영',0)),T('곁에 앉은 숨소리를 듣는다. 맞게 고른 걸까.')],'open');
  }
  mark((a==='open')!==n.fake);
  if(a==='open'){
    if(!n.fake){truth('진짜에게 문을 열었다');return result(come(),'open')}
    if(S.day===1||chance(.3)){truth('가짜에게 문을 열었다가 습격당했다',false);return attack()}
    S.swap=true;S.fooled++;truth('가짜를 집에 들였다. 이때부터 같이 살았다',false);return result(come(),'open');
  }
  if(n.fake){truth('가짜를 돌려보냈다');return result([T(w+`한참 뒤, 긁는 소리가 나다가 멀어진다. 새벽에 진짜 ${he('이','가')} 돌아왔다.`),Say(line('환영',S.day+1)),apply({tr:5})])}
  S.wound++;truth('진짜를 밖에 세워뒀다',false);
  result([T(w+`아침에 문을 여니 ${he('이','가')} 벽에 기대 있다. 진짜였다. 옷이 피로 젖어 있다.`),Say(p.원망),apply({tr:-20}),T('한 번 더 이러면 버티지 못할 것 같다.')]);
}
function last(open,late){
  const ok=S.swap===open;S.nights.push({ok,open,late:!!late,used:S.n.used});
  truth(S.swap?(open?'곁의 가짜를 뿌리치고 진짜 구조대에게 문을 열었다':'곁의 가짜를 믿고 진짜 구조대를 돌려보냈다'):open?'곁의 진짜를 두고 가짜 구조대에게 문을 열었다':'곁의 진짜를 믿고 가짜 구조대를 버텼다',ok);
  S.fx=open?'open':'shut';
  finish(S.swap?(open?'R':'D'):open?'W':S.mirror&&!S.fooled&&!S.wound?'H':'A');
}
function finish(k,before=[]){
  const e=END[k],w=S.p[e.w];S.end=k;S.n=null;
  const g=store.get('ends')||[];if(!g.includes(k)){g.push(k);store.set('ends',g)}
  S.story=[...before,{h:e.t},T(tpl(e.d)),Say(Array.isArray(w)?w[0]:w)];S.acts=[act('result','결과 보기')];draw();
}
function run(a){
  if(a in DID)dayAct(a);
  else if(a==='believe')dusk([T('고개를 끄덕였다. 서로 웃었는데, 어느 쪽도 눈은 웃지 않았다.')]);
  else if(a==='expel')expel();
  else if(a.startsWith('ev:'))event(+a[3]);
  else if(a.startsWith('quiz:'))quiz(+a[5]);
  else if(a==='night')night();
  else if(a==='next'){S.day++;day()}
  else if(a.startsWith('ask:'))ask(a[4]==='g'?a.slice(4):+a.slice(4));
  else if(a==='peek')peek();
  else if(a==='rescue'||a==='trust')last(a==='rescue');
  else if(a==='result')showEnd();
  else decide(a);
}

/* ---------- 소리 ---------- */
let ac,out,bed,noise;
function audio(){
  if(!sound)return null;
  try{
    if(!ac){
      ac=new(window.AudioContext||window.webkitAudioContext)();
      const lm=ac.createDynamicsCompressor();lm.threshold.value=-12;lm.ratio.value=12;lm.attack.value=.002;lm.release.value=.2;
      const post=ac.createGain();post.gain.value=.7;out=ac.createGain();out.connect(lm).connect(post).connect(ac.destination);
      noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+(Math.random()*2-1)*.12)/1.02;d[i]=v*3}
      // 복도에 깔리는 바람과 형광등 소리
      bed=ac.createGain();bed.gain.value=0;bed.connect(out);
      const w=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain();w.buffer=noise;w.loop=true;f.type='bandpass';f.frequency.value=360;f.Q.value=1.3;l.frequency.value=.08;lg.gain.value=160;l.connect(lg).connect(f.frequency);w.connect(f).connect(bed);w.start();l.start();
      for(const[q,g0]of[[98,.08],[101.2,.08],[196.5,.03]]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=q;g.gain.value=g0;o.connect(g).connect(bed);o.start()}
    }
    ac.resume?.();return ac;
  }catch(e){return null}
}
const renew=()=>{const o=ac;ac=out=bed=noise=null;try{o?.close()}catch(e){}return audio()};
let loud=!navigator.audioSession;
const louder=()=>{loud=true;try{navigator.audioSession.type='playback'}catch(e){}renew()};
addEventListener('click',()=>{if(sound&&ac&&ac.state!=='running')ac.resume()},true);
function shape(t,peak,len,rise=.005){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+rise+len);g.connect(out);return g}
function tone(t,a,b,peak,len,type='sine'){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len*.8);o.connect(shape(t,peak,len));o.start(t);o.stop(t+len+.1)}
function hiss(t,a,b,peak,len,q=1,rise=.005){const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noise;s.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+rise+len);s.connect(f).connect(shape(t,peak,len,rise));s.start(t,Math.random());s.stop(t+rise+len+.1)}
// 휴대폰 스피커는 낮은 소리를 못 내서, 중간 음역을 꼭 섞는다
const SFX={
  knock(t){tone(t,176,104,.8,.2);tone(t,322,262,.4,.1);tone(t,540,470,.12,.05);hiss(t,900,420,1,.05,.8);tone(t+.05,92,58,.25,.3)},
  beat(t){for(const[d,g]of[[0,1],[.22,.7]]){tone(t+d,116,64,.5*g,.17,'triangle');hiss(t+d,300,190,.9*g,.08,1.2)}},
  open(t){hiss(t,2600,2200,.3,.02,2);tone(t+.03,220,160,.2,.07);hiss(t+.08,220,900,.42,.5,.7,.25)},
  page(t){hiss(t,2400,5200,.5,.10,.7,.03);hiss(t+.09,4600,1900,.42,.16,.7,.04)},
  // 라디오: 주파수 맞추는 소리, 지직거림, 웅얼거리는 아나운서
  tune(t){hiss(t,700,2600,1.3,.5,.8,.05);hiss(t+.45,3000,900,1.1,.5,.9,.05);tone(t+.1,1900,420,.10,.5);tone(t+.55,520,1500,.07,.35);for(let i=0;i<3;i++)tone(t+1.05+i*.22,1000,1000,.16,.1)},
  static(t){hiss(t,1800,2600,1.5,.16,.6);hiss(t+.2,2400,1200,1.7,.3,.6);tone(t+.1,2300,300,.10,.35)},
  voice(t){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=shape(t,.34,.075,.012),b=104+Math.random()*34;o.type='sawtooth';o.frequency.setValueAtTime(b,t);o.frequency.linearRampToValueAtTime(b*(.86+Math.random()*.2),t+.09);f.type='bandpass';f.Q.value=2.4;f.frequency.value=[620,900,1250,1700][Math.floor(Math.random()*4)];o.connect(f).connect(g);o.start(t);o.stop(t+.12);hiss(t,2600,2200,.22,.07,.7)},
  shut(t){tone(t+.18,150,58,.7,.36,'triangle');hiss(t+.18,560,200,1.1,.16,.7);hiss(t+.3,2400,2000,.2,.02,2)},
  scare(t){for(const q of[466,493.9,523,739,784,1108,1480])tone(t,q*1.01,q*.93,.17,1.05,'sawtooth');hiss(t,2400,500,3,.8,.5);tone(t,150,40,.8,.95,'triangle')},
  step(t,v=1){tone(t,104,56,.5*v,.12,'triangle');hiss(t,520,190,.9*v,.08,1);hiss(t+.07,1500,900,.3*v,.04,1.5)},
  grip(t){hiss(t,2200,1500,1.1,.05,2)},
  scrape(t,v=1){hiss(t,1350+Math.random()*500,2100,1.5*v,.12,3.2,.015);tone(t,300+Math.random()*40,270,.11*v,.10,'sawtooth')},
  bolt(t){tone(t,205,118,.8,.12,'triangle');hiss(t,2700,1200,2.2,.06,1.4);tone(t+.06,92,58,.5,.22);hiss(t+.10,3200,2600,.9,.04,3)},
  clank(t){hiss(t,3000,2100,1.8,.06,2.6);tone(t,430,300,.30,.12,'triangle')},
  lever(t){hiss(t,900,1900,1.5,.36,5,.14);tone(t+.08,620,930,.06,.34,'sawtooth');hiss(t+.52,2600,2000,1.4,.04,3);hiss(t+1.05,1700,900,1.0,.26,5,.08)},
  scratch(t,v=1){for(let i=0;i<5;i++)hiss(t+i*.14+Math.random()*.05,2400,3600,1.3*v,.10,4,.02)},
  breath(t,v=1){hiss(t,700,1150,.6*v,.7,1.4,.35);hiss(t+1.15,950,500,.55*v,.9,1.4,.3)},
  pick(t){hiss(t,3300,2600,1.1,.04,3);tone(t+.02,784,1175,.26,.18,'triangle')},
  tick(t){hiss(t,2700,2300,.9,.02,2.5)},
  blip(t,v=1){const o=ac.createOscillator(),f=ac.createBiquadFilter(),b=112+Math.random()*26;o.type='sawtooth';o.frequency.setValueAtTime(b,t);o.frequency.linearRampToValueAtTime(b*.9,t+.06);f.type='bandpass';f.Q.value=2;f.frequency.value=v<.7?430:[560,760,980][rnd(3)];o.connect(f).connect(shape(t,.42*v,.055,.008));o.start(t);o.stop(t+.1)},
  hurt(t){tone(t,185,66,.7,.24,'triangle');hiss(t,900,280,1.5,.15,.8)},
  gain(t){tone(t,587,587,.19,.11,'triangle');tone(t+.09,880,880,.20,.20,'triangle')},
  sting(t){for(const q of[220,233,440,466,932])tone(t,q,q*1.015,.13,1.1,'sawtooth');tone(t,74,48,.8,.9,'triangle');hiss(t,1800,700,1.1,.5,.7)}
};
const sfx=(k,d=0,v=1)=>{if(audio())try{SFX[k](ac.currentTime+.02+d,v)}catch(e){}};
const mood=v=>{if(audio())bed.gain.setTargetAtTime(v,ac.currentTime,.9)};
function knock(n){
  for(let i=0;i<n;i++){
    sfx('knock',i*.46);
    setTimeout(()=>{const s=$('stage');s.classList.remove('hit');s.offsetWidth;s.classList.add('hit');setTimeout(()=>s.classList.remove('hit'),280);try{navigator.vibrate?.(40)}catch(e){}},50+i*460);
  }
}

