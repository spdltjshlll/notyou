/* ---------- 그리기: 게임 ---------- */
const SCREENS=['home','setup','intro','game','end'];
function show(id){for(const i of SCREENS)$(i).hidden=i!==id;document.body.className=id==='game'?'play':id==='home'?'home':id==='intro'?'air':'';scrollTo(0,0)}
const layer=(k,c='')=>`<canvas data-p="${k}"${c&&` class="${c}"`}></canvas>`;
const set=(ls,c='')=>`<div class="set ${c}">${ls}</div>`;
const near=(c='')=>`<div class="fig ${c==='odd'?'" data-odd="1':c}">${layer('fig')}</div>`;
const spot=(id,t,x,y,c='')=>`<button class="spot ${c} ${S.done?.[id]===S.day?'done':''}" data-s="${id}" style="left:${x}%;top:${y}%"><i></i>${t}</button>`;
// 문 앞: 빗장을 밀면 a가 일어난다
const lockset=(N,a,hint,more='',man='')=>`<div class="lockset">${set(layer(N?'lock':'noon')+(N?layer('leak','add leak'):'')+layer(N?'barN':'barD','bar')+layer(N?'holdN':'holdD','clasp')+(N?layer('lever','lever'):''))}${man}${set(`<button class="bolt" data-bolt="${a}" aria-label="${hint}"><span></span><b>${hint}</b></button>`+more,'over')}</div>`;
const HOLD={one:'숨죽이고 버틴다',both:'옆을 믿고 버틴다',two:'둘 다 들이지 않는다'};
const PULL={one:'밀어서 문을 연다',both:'밀어서 연다. 문밖이 진짜',two:'밀어서 문을 연다',end:'밀어서 연다. 구조대를 믿는다'};
function stage(){
  const n=S.n,e=S.end&&END[S.end];
  if(e)return(e.at==='door'?set(layer('home')+layer('gap','add flick'),'air'):e.at==='hall'?set(layer('exit')+layer('tube','add flick'),'air'):set(layer('room'),'air'))+(e.v?near(e.v):'');
  if(n){
    const beside=n.type==='both'||n.type==='end',kn=c=>`<p class="kn${c}" aria-hidden="true">${Array.from({length:n.k},(_,i)=>`<b style="--i:${i}">쿵</b>`).join('')}</p>`;
    return(n.fresh&&!calm?`<div class="shot wide">${set(layer('home')+layer('gap','add'))}${kn('')}</div>`:'')
      +`<div class="shot near">${lockset(1,n.type==='end'?'rescue':'open',PULL[n.type],beside?'':spot('peep','문구멍',46.2,29.5),beside?`<div class="fig side">${layer('side')}</div>`:'')}${kn(' old')}</div>`;
  }
  if(S.night)return S.dark?set(layer('home'),'air'):set(layer('room'),'air')+near('come');
  return`<div class="pan" style="--v:${view}"><div class="view d0">${lockset(0,'search','밀면 빈집을 뒤지러 나간다',spot('peep','문구멍',46.2,29.5)+spot('pic','사진',21,19.5)+spot('memo','쪽지',21,58))}</div>`
    +`<div class="view room">${set(layer('room'))}${near(chance((S.swap?.5:.12)*[1,1,.5][level()])?'odd':'')}${set(spot('him','말을 건다',50,40,'big')+spot('win','창문',22,20)+spot('rest','담요',22,38)+spot('book','노트',33,60),'over')}</div>`
    +`<div class="view d2">${set(layer('radio')+spot('radio','라디오',47,38)+spot('food','통조림',49,68)+spot('cal','달력',14,50))}</div></div>`;
}
const NAME={hp:'체력',food:'식량',tr:'신뢰'};
function item(x){
  if(x.h)return`<h2 data-t="${esc(x.h)}"></h2>`;
  if(x.q)return`<p class="q" data-t="${esc(x.q)}"></p>`;
  if(x.s)return`<p class="say${x.n?' n':''}"><small>${esc(x.who||S.p.이름)}</small><span data-t="${esc(x.s)}"></span></p>`;
  if(x.fx)return`<p class="fx">${Object.entries(x.fx).map(([k,v])=>`<span class="${v<0?'m':''}">${NAME[k]} ${v>0?'+':'−'}${Math.abs(v)}</span>`).join('')}</p>`;
  if(x.memo)return`<dl class="memo">${x.memo.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  return`<p data-t="${esc(x.t)}"></p>`;
}
const plain=x=>x.fx?Object.entries(x.fx).map(([k,v])=>`${NAME[k]} ${v}`).join(', '):x.memo?x.memo.map(m=>m.join(' ')).join(', '):x.s?`${x.who||S.p.이름}: ${x.s}`:x.h||x.q||x.t;
const btn=(y,on)=>`<button class="btn${on?' on':''}" data-a="${y.a}">${esc(y.t)}${y.d?`<small>${esc(y.d)}</small>`:''}</button>`;
const choice=(x,i,l)=>x.cap?`<p class="cap">${x.cap}</p>`:x.talk?`<div class="talk">${x.talk.map(y=>`<button data-a="${y.a}">${esc(y.t)}</button>`).join('')}</div>`:btn(x,l.length===1);
const NTH=['첫 번째','두 번째','세 번째','네 번째','다섯 번째','여섯 번째','마지막'];
let oddId,lastKey='',stageKey='',busy=false,tick,typing,view=1,eye=false,pickSide=false,play=0;
const save=()=>{if(S)store.set('save5',S)};
const roaming=()=>!S.n&&!S.night&&!S.end&&!!S.acts[0]?.grid;
function draw(){
  noteOpen=false;$('note').hidden=true;
  const how=S.fx||'';delete S.fx;save();
  const key=S.day+(S.night?'밤':'낮'),turn=key!==lastKey&&!how&&!S.end;if(key!==lastKey)view=1;lastKey=key;
  stop();cover(how||(turn?'cut':''),scene);
}
function stop(){play++;clearInterval(tick);clearInterval(typing);clearTimeout(hauntId);skip=null}
// 전환이 화면을 다 덮은 순간에 장면을 바꾼다
function cover(how,then){
  const o=$('over');if(calm||!how){o.innerHTML='';if(how==='attack')sfx('scare');else if(how&&how!=='cut')sfx(how);return then()}
  busy=true;const at={cut:260,open:400,shut:330,attack:230}[how],len={cut:1550,open:1000,shut:1150,attack:1580}[how];
  if(how==='cut')o.innerHTML=`<div class="cut"><b>${NTH[S.day-1]} ${S.night?'밤':'낮'}</b><small>${S.day<7?`구조까지 ${7-S.day}일`:'구조대가 오는 날'}</small></div>`;
  else if(how==='shut'){sfx('shut');o.innerHTML='<div class="lid"></div>'}
  else{sfx('open');o.innerHTML='<div class="slit"></div>'}
  setTimeout(()=>{
    if(how==='attack'){o.innerHTML='<div class="scare"><canvas data-p="scare"></canvas></div>';paint(o.querySelector('canvas'));sfx('scare');try{navigator.vibrate?.([60,30,200])}catch(e){}}
    then(how==='cut'?900:how==='attack'?1050:350);
  },at);
  setTimeout(()=>{o.innerHTML='';busy=false},len);
}
function scene(wait=0){
  show('game');urge(0);$('hunt')?.remove();const n=S.n,g=$('game'),me=++play;pickSide=false;
  const key=[S.day,S.night,S.late,S.end,S.dark,n?.type].join(),fresh=key!==stageKey||!!n?.fresh;stageKey=key;
  g.className=`${S.late&&!S.night?'late ':''}${S.hp<=30&&!S.end?'weak':''}`;
  $('when').innerHTML=`${S.day}일차${S.end?'':S.night?' 밤':' 낮'}<small>${S.end?'':S.day<7?`구조까지 ${7-S.day}일`:'구조대가 오는 날'}</small>`;
  if(fresh){$('stage').innerHTML=stage();$('stage').className=shotOf().pic?.high?'veil':'';$('stage').style.setProperty('--leak',1)}
  else{$('stage').querySelector('.eye')?.remove();$('stage').querySelectorAll('.lockset').forEach(b=>{b.classList.add('back');b.style.setProperty('--b',0)});$('stage').querySelector('.pan')?.style.setProperty('--v',view)}
  // 글에서 오르내리는 만큼은 글이 나올 때 움직인다
  shown={hp:S.hp,food:S.food,tr:S.tr};for(const x of S.story)if(x.fx)for(const k in x.fx)shown[k]-=x.fx[k];shown.food=Math.max(0,shown.food);stats();
  $('fuse').hidden=!n||!S.max;if(n&&S.max){$('sec').textContent=S.left+'초';$('fuse').className='';$('fuse').style.setProperty('--t',S.left/S.max)}
  $('say').hidden=true;$('acts').innerHTML='';$('acts').className='wait';
  walk=1;if(fresh)repaint();if(eye&&n)look2();
  clearTimeout(oddId);const od=$('stage').querySelector('[data-odd]');if(od&&!calm)oddId=setTimeout(()=>{od.classList.add('odd');setTimeout(()=>od.classList.remove('odd'),340)},wait+3000);
  drawNote();mood(S.end?.03:S.night?.075:.028);
  if(n?.fresh&&!calm)return knocking(me,wait);
  if(calm&&n?.fresh)knock(n.k);
  setTimeout(()=>{if(me===play)read(S.story,controls)},wait);
}

/* 대화창: 한 번에 한 마디씩. 누르면 다음으로 넘어간다 */
let book=[],leaf=0,full=true,after=null,back=null,skip=null,done=null,shown=null;
const pause=ms=>new Promise(r=>{const id=setTimeout(()=>{skip=null;r()},ms);skip=()=>{clearTimeout(id);r()}});
// 같이 봐야 하는 글끼리 묶는다: 질문과 대답, 두 사람의 말, 오르내린 숫자
function bind(st){
  const B=[],n=S.n,late=n&&n.used;
  for(const x of st){
    const l=B[B.length-1],a=l?.[l.length-1];
    if(l&&(late||x.k||x.fx||x.memo||a.h||(x.s&&a.q)||(n&&((x.s&&a.s&&n.type!=='end')||(x.t&&(a.s||a.memo))))))l.push(x);else B.push([x]);
  }
  return B;
}
function read(items,then,ret){book=bind(items);leaf=0;after=then;back=ret||null;if(book.length)write();else{$('say').hidden=true;then()}}
function write(){
  const pg=book[leaf],says=pg.filter(x=>x.s),solo=says.length===1,box=$('story'),say=$('say'),fx=pg.filter(x=>x.fx);
  const who=solo?says[0].who||S.p.이름:'';$('who').hidden=!who;$('who').textContent=who;
  say.hidden=false;say.classList.remove('pop');say.offsetWidth;say.classList.add('pop');$('next').hidden=true;full=false;
  box.className=solo?'solo':'';box.innerHTML=pg.map(item).join('');box.scrollTop=0;$('live').textContent=(S.n?.fresh&&!leaf?'쿵 '.repeat(S.n.k):'')+pg.map(plain).join(' ');
  const T=[...box.querySelectorAll('[data-t]')].map(e=>({e,s:e.dataset.t,v:!!e.closest('.say'),c:-1})),len=T.reduce((a,o)=>a+o.s.length,0);
  const put=k=>{for(const o of T){const c=lim(k,0,o.s.length);k-=o.s.length;if(o.c===c)continue;o.c=c;const r=document.createElement('i');r.textContent=o.s.slice(c);o.e.replaceChildren(o.s.slice(0,c),r)}};
  const at=k=>{for(const o of T){if(k<o.s.length)return[o,o.s[k]];k-=o.s.length}return[{},'']};
  let n=0,hold=0;clearInterval(typing);put(0);
  done=()=>{
    clearInterval(typing);put(len);full=true;box.style.setProperty('--on',1);box.classList.add('full');for(const x of fx)bump(x.fx);
    const last=leaf===book.length-1;$('next').hidden=last&&!back;if(last)after?.();
  };
  if(calm||!len)return done();
  typing=setInterval(()=>{
    if(hold>0){hold--;return}const[o,c]=at(n);n++;put(n);
    if(o.v&&n%2&&/[가-힣]/.test(c))sfx('blip',0,/문밖|왼쪽|오른쪽/.test(who||'')?.55:.8);
    if(/[.?!…]/.test(c))hold=7;else if(c===',')hold=3;
    if(n>=len)done();
  },len>90?17:25);
}
function tap(){
  if(busy)return;
  if(skip){const f=skip;skip=null;return f()}
  if($('say').hidden)return;
  if(!full)return done();
  if(leaf<book.length-1){leaf++;sfx('tick');return write()}
  if(back){const f=back;back=null;sfx('tick');f()}
}
function stats(){
  $('stat').innerHTML=[['hp',shown.hp,30],['food',shown.food*20,0],['tr',shown.tr,25]].map(([k,w,l])=>`<div data-k="${k}" class="${w<=l?'low':''}" style="--w:${lim(w,0,100)}%"><span>${NAME[k]}</span><b>${lim(shown[k],0,999)}</b></div>`).join('');
}
function bump(fx){
  let hurt=0;for(const k in fx)shown[k]+=fx[k];stats();
  for(const k in fx){const v=fx[k],e=document.createElement('em');if(!v)continue;e.textContent=(v>0?'+':'−')+Math.abs(v);if(v<0)e.className='m';$('stat').querySelector(`[data-k=${k}]`)?.append(e);setTimeout(()=>e.remove(),1500);if(k==='hp'&&v<0)hurt=v}
  if(hurt){sfx('hurt');const h=$('hurt');h.classList.remove('on');h.offsetWidth;h.classList.add('on');if(hurt<=-15)jolt('shake',430);try{navigator.vibrate?.(80)}catch(e){}}
  else if(Object.values(fx).some(v=>v>0))sfx('gain');
}
const jolt=(c,ms)=>{const s=$('stage');s.classList.remove(c);s.offsetWidth;s.classList.add(c);setTimeout(()=>s.classList.remove(c),ms)};
// 밤이 시작될 때: 발소리가 다가오고, 문이 울리고, 문 앞으로 다가선다
async function knocking(me,wait){
  const st=$('stage'),n=S.n,ok=()=>me===play;st.classList.add('is-wide');
  await pause(wait);if(!ok())return;
  book=bind(S.story);leaf=0;after=controls;back=null;const intro=!!S.story[0].t;
  if(intro)write();arrive();for(let i=0;i<4;i++)setTimeout(()=>{if(ok()&&walk<1)sfx('step',0,.35+.2*i)},120+i*480);
  await pause(2350);if(!ok())return;
  cancelAnimationFrame(walkId);walk=1;{const c=st.querySelector('[data-p=gap]');c.dataset.hi=1;paint(c)}if(intro&&!full)done();st.querySelector('.wide .kn').classList.add('in');knock(n.k);
  await pause(n.k*460+520);if(!ok())return;
  st.classList.remove('is-wide');await pause(620);if(!ok())return;
  if(intro)leaf=Math.min(1,book.length-1);write();
}
// 글을 다 읽으면 고를 것이 나온다
function controls(){
  shown={hp:S.hp,food:S.food,tr:S.tr};const a=$('acts');
  if(S.n){a.className='';tools();timer();haunt();return}
  if(roaming()){back=roam;$('next').hidden=false;return}
  a.className='';a.innerHTML=S.acts.map(choice).join('');
}

/* 낮: 둘러보기 */
const VIEW=['현관','방','선반'];
function roam(){
  const g=$('game');g.classList.add('roam');$('say').hidden=true;$('stage').querySelector('.eye')?.remove();eye=false;stats();turnBar();$('stage').querySelectorAll('.spot').forEach(b=>b.classList.toggle('done',S.done?.[b.dataset.s]===S.day));
}
function turnBar(){
  const a=$('acts'),m=S.acts[0].grid.find(x=>x.a==='mirror'),tip=!store.get('tip1');a.className='';
  a.innerHTML=(m&&view===1?btn(m):'')+`<div class="turn"><button data-v="-1"${view?'':' disabled'}>‹ ${VIEW[view-1]||''}</button><p>${tip?'반짝이는 곳을 눌러보세요.<br>옆으로 밀면 둘러볼 수 있어요.':['빗장을 왼쪽으로 밀면<br>빈집을 뒤지러 나간다','해가 지기 전에<br>한 가지는 할 수 있다','라디오가 아직 나온다'][view]}</p><button data-v="1"${view<2?'':' disabled'}>${VIEW[view+1]||''} ›</button></div>`;
}
function face2(v){view=lim(v,0,2);const p=$('stage').querySelector('.pan');if(!p)return;p.classList.remove('drag');p.style.setProperty('--dx','0px');p.style.setProperty('--v',view);turnBar()}
// 하던 이야기는 그대로 두고 잠깐 띄우는 글
function bubble(story,acts=[],stay='그만둔다'){
  $('game').classList.remove('roam');$('acts').className='wait';store.set('tip1',1);
  read(story,()=>{const a=$('acts');a.className='';a.innerHTML=acts.length?[...acts.map(x=>btn(x)),btn(act('back',stay))].join(''):''},acts.length?null:roam);
}
const mark=id=>{(S.done??={})[id]=S.day;save()};
function openEye(){
  const s=$('stage');s.querySelector('.eye')?.remove();const two=S.n?.type==='two',d=document.createElement('div');d.className='eye';
  d.innerHTML=`<div class="lens"><div><canvas data-p="lens"></canvas></div></div>${two?'<span class="tag" style="left:29%">왼쪽</span><span class="tag" style="left:71%">오른쪽</span>':''}`;s.append(d);paint(d.querySelector('canvas'));
}
const look2=()=>{openEye();$('game').classList.remove('ready')};
const LOOKS={
  him(){
    const L=[act('talk','옛날이야기를 듣는다','기억 두 개 적기, 신뢰 +5')],d=S.acts[0].grid.find(x=>x.a==='doubt');
    if(S.eyed!==S.day)L.push(act('watch','가만히 살펴본다','하루에 한 번'));if(d)L.push(d);
    bubble([T(`${he('이','가')} 고개를 들고 이쪽을 본다.`)],L);
  },
  rest(){bubble([T('소파에 담요가 그대로 있다. 해가 지기 전에 조금 자둘까.')],[S.acts[0].grid.find(x=>x.a==='rest')])},
  book(){noteOpen=true;sfx('page');drawNote()},
  win(){mark('win');bubble([T(tpl(OUT[S.day-1]))])},
  radio(){mark('radio');sfx('static');bubble([Say(AIR[S.day-1],'라디오')])},
  cal(){mark('cal');bubble([T(`오늘은 ${S.day}일차. 구조대가 오는 날까지 ${7-S.day}일 남았다.`)])},
  food(){
    const can=S.food>0&&S.hp<100&&S.ate!==S.day;
    bubble([T(S.food?`통조림이 ${S.food}개 남았다. 아침마다 하나씩 줄어든다.`:'빈 깡통뿐이다. 먹을 게 하나도 없다.')],can?[act('eat','하나 더 먹는다','체력 +15, 식량 −1')]:[],'아껴둔다');
  },
  memo(){mark('memo');bubble([T(`‘열지 마. 물어보고.’ ${he('이','가')} 붙여둔 쪽지다.`+(S.day>4?' 글씨체가 전보다 반듯해 보인다.':''))])},
  pic(){mark('pic');bubble([T(S.day<4?'둘이 찍은 사진이다. 뒷모습이라 얼굴은 보이지 않는다.':'둘이 찍은 사진이다. 사진 속 둘 사이가 어제보다 멀어진 것 같다.')])},
  peep(){
    const n=S.n;
    if(!n){mark('peep');bubble([T(PEEP[S.day-1])]);openEye();return}
    if(n.see){eye=true;look2();$('acts').className='';return tools()}
    if(n.left){eye=true;stop();run('peek')}
  }
};

/* 밤: 물어보기, 버티기, 빗장 */
function tools(list){
  const n=S.n,a=$('acts'),p=S.acts.find(x=>x.pair);if(!n||!p)return;const no=p.none||p.pair[1],L=S.acts.find(x=>x.grid)?.grid.filter(x=>x.a!=='peek')||[];
  $('game').classList.toggle('ready',!eye&&!pickSide);const ps=$('stage').querySelector('[data-s=peep]');if(ps){ps.hidden=!n.see&&!n.left;ps.lastChild.textContent=n.see?'문구멍':'문구멍으로 본다'}
  $('say').hidden=!!list;
  if(eye)return a.innerHTML='<button class="btn on" data-a="blink">눈을 뗀다</button>';
  if(pickSide)return a.innerHTML=`<div class="tools">${p.pair.map(x=>btn(x)).join('')}</div>${btn(act('relock','다시 잠근다'))}`;
  if(list)return a.innerHTML=`<div class="asks"><header><span>무엇을 물어볼까. ${n.left}번 남았다</span><button data-a="unask">닫기</button></header><div class="grid">${L.map(y=>`<button class="cell" data-a="${y.a}">${esc(y.t)}${y.d||y.warn?`<small>${esc(y.d)}${y.warn?`${y.d?' ':''}<em>${y.warn}</em>`:''}</small>`:''}</button>`).join('')}</div></div>`;
  a.innerHTML=(store.get('tip2')?'':`<p class="cap tip">${ps&&!ps.hidden?'문구멍을 누르면 밖이 보여요. ':''}문을 열려면 빗장을 왼쪽으로 끝까지 미세요.</p>`)+`<div class="tools"><button class="btn" data-a="asks"${n.left&&L.length?'':' disabled style="opacity:.45"'}>물어본다<small>${n.left?`${n.left}번 남음`:'기회를 다 썼다'}</small></button><button class="btn hold" data-hold="${no.a}"><i></i><span>${esc(HOLD[n.type]||`${he('을','를')} 믿고 버틴다`)}<small>꾹 누르기</small></span></button></div>`;
}
const urge=v=>document.body.style.setProperty('--u',v);
function timer(){
  if(!S?.n||!S.max)return;
  const paintT=()=>{const t=S.left/S.max;$('sec').textContent=S.left+'초';$('fuse').style.setProperty('--t',t);$('fuse').className=S.left<=10?'hurry':'';$('stage').style.setProperty('--leak',(.3+.7*t).toFixed(2));$('game').classList.toggle('scared',S.left<=10);clock();urge(lim(1-S.left/(S.max*.6),0,1).toFixed(2))};paintT();
  clearInterval(tick);tick=setInterval(()=>{
    if(document.hidden||$('game').hidden||!$('sheet').hidden)return;
    S.left--;paintT();
    if(S.left<=10||(S.left<S.max/2&&S.left%2===0))sfx('beat');
    if(S.left===Math.floor(S.max/2))knock(4);
    if(S.left<=0){stop();eye=false;S.n.type==='end'?last(false,true):decide(S.n.type==='two'?'none':'shut',true)}
  },1000);
}
// 기다리는 동안 문밖에서 벌어지는 일. 손잡이를 돌려보는 건 대개 가짜다
let hauntId;
function haunt(){
  clearTimeout(hauntId);const n=S.n,me=play;if(!n)return;const first=n.tell&&!n.shook;
  hauntId=setTimeout(()=>{
    if(me!==play||S.n!==n)return;if(document.hidden||busy||noteOpen||eye)return haunt();
    if(first){n.shook=1;save();turnLever()}else{const k=one(['dark','scratch','breath','knock']);if(k==='knock')knock(1);else{if(k!=='scratch')shadeLeak();sfx(k==='scratch'?'scratch':'breath',0,.8)}}
    haunt();
  },first?3200+rnd(4200):8500+rnd(8000));
}
function shadeLeak(){const s=$('stage'),v=s.style.getPropertyValue('--leak')||1;s.style.setProperty('--leak',.06);setTimeout(()=>s.style.setProperty('--leak',v),1700)}
function turnLever(){
  const c=$('stage').querySelector('.lever'),F=[1,2,3,4,5,6,6,6,6,5,6,6,4,2,1,0];if(!c||!c.width)return;sfx('lever');let i=0;
  const go=()=>{const f=F[i++];if(f==null||!c.isConnected)return;c.style.opacity=f?1:0;if(f){const x=c.getContext('2d');sprite(x,'lev'+f,c.width,c.height)}setTimeout(go,f===6?150:75)};go();
}

/* 빈집: 손전등으로 비춰서 찾는다. 오래 있을수록, 많이 집을수록 발소리가 가까워진다 */
// 문간에 선 것의 자리: 그림 속 얼굴 위치와 너비. 비추고 있지 않으면 한 칸씩 다가온다
const STEP=[[507,232,58],[498,240,92],[432,276,168]];
function shadeOf(w){ // 어둠 속에 선 사람. 가장자리와 아래는 어둠에 묻힌다
  const W=360,H=470,c=sheet(W,H),x=c.getContext('2d'),f=.34;figure(x,W,H,{out:1,ty:.36,fw:f,end:1,shadow:0,lit:{c:'#86918a',d:1,r:'#b4c2ba'}});
  x.globalCompositeOperation='destination-in';let g=x.createLinearGradient(0,0,0,H);for(const[p,a]of[[0,0],[.10,.9],[.18,1],[.52,.95],[.92,0]])g.addColorStop(p,`rgba(0,0,0,${a})`);x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createLinearGradient(0,0,W,0);for(const[p,a]of[[0,0],[.14,1],[.86,1],[1,0]])g.addColorStop(p,`rgba(0,0,0,${a})`);x.fillStyle=g;x.fillRect(0,0,W,H);
  const k=w/(f*W);return{c,w:W*k,h:H*k};
}
function hunt(end){
  const g=$('game'),W=g.clientWidth,H=g.clientHeight,lv=level(),Z=Math.max(H/TH,W/TW)*1.12,R=Math.min(W*.36,H*.24),q=Math.min(1.3,devicePixelRatio||1),el=document.createElement('div'),me=++play;
  const KIND={can:'통조림',aid:'구급상자',cell:'건전지'},by=k=>mix(FLAT.filter(f=>f.k===k));
  const left=[];for(const[k,m]of[['aid',chance(.7)?1:0],['cell',chance(.6)?1:0],['can',4]])for(const f of by(k))if(left.filter(o=>o.k===k).length<m&&!left.some(o=>Math.hypot(o.X-f.X,o.Y-f.Y)<62))left.push(f); // 겹쳐 놓이지 않게
  const got={can:0,aid:0,cell:0};
  el.id='hunt';el.innerHTML='<canvas class="dark"></canvas><canvas class="beam"></canvas><div class="ring"></div><header><div><b>발소리</b><span></span></div><div class="near2"></div></header><p class="tip">화면을 문질러 비춰보세요.<br>물건을 잠깐 비추고 있으면 챙겨요.</p><footer><button class="btn on" data-h="out">집으로 돌아간다</button><button class="btn" data-h="skip">대충 훑고 나오기</button></footer>';
  g.append(el);const $c=s=>el.querySelector(s),dark=$c('.dark'),beam=$c('.beam'),ring=$c('.ring'),tipEl=$c('.tip'),bx2=beam.getContext('2d'),lit=sheet(TW,TH),lx=lit.getContext('2d');
  dark.width=TW;dark.height=TH;backdrop(dark.getContext('2d'),TW,TH,[['moon',.2,'#b9cdf0']]);beam.width=beam.height=Math.round(R*2*q);beam.style.width=beam.style.height=R*2+'px';
  // 두 번째 날부터, 문간에 누가 서 있을 때가 있다
  const him=S.day>1&&chance([.35,.45,.55][lv])?{at:4+Math.random()*5,step:-1,seen:false,wait:0}:null,GAP=[4.4,3.3,2.5][lv],LONG=[30,23,18][lv];
  const compose=()=>{backdrop(lx,TW,TH,[['flat',1]]);for(const f of left)patch(lx,f);if(him&&him.step>=0){const[a,b,w]=STEP[him.step],s=shadeOf(w),g=lx.createRadialGradient(0,0,0,0,0,1);for(const[p,v]of[[0,.94],[.55,.86],[1,0]])g.addColorStop(p,`rgba(4,5,7,${v})`);lx.save();lx.translate(a,b+w*1.1);lx.scale(w*1.9,w*3.1);lx.fillStyle=g;lx.fillRect(-1,-1,2,2);lx.restore();lx.globalAlpha=.94;lx.drawImage(s.c,a-s.w/2,b-s.h*.36,s.w,s.h);lx.globalAlpha=1;drop(s.c)}};compose();
  const tip=t=>{tipEl.innerText=t;tipEl.style.opacity=t?1:0};let tipT=6;
  const bag=()=>{$c('header span').textContent=Object.entries(got).filter(e=>e[1]).map(([k,n])=>KIND[k]+(n>1||k==='can'?' '+n:'')).join(', ')||'빈손'};bag();
  // 빛의 테두리는 한 번만 그려두고 계속 쓴다
  const cone=sheet(beam.width,beam.width);{const c=cone.getContext('2d'),n=cone.width,g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);for(const[p,v]of[[0,1],[.46,.97],[.62,.72],[.76,.30],[.9,.07],[1,0]])g.addColorStop(p,`rgba(0,0,0,${v})`);c.fillStyle=g;c.fillRect(0,0,n,n)}
  let x=W*.5,y=H*.46,tx=x,ty=y,near=0,beat=1.2,held=null,hold=0,last=performance.now(),over=false,flick=1,touched=false,sway=0;
  const off=()=>[-(TW*Z-W)*lim(x/W,0,1),-(TH*Z-H)*lim(y/H,0,1)];
  const finish=(why)=>{if(over)return;over=true;end({...got,why,saw:!!him?.seen})};
  const frame=now=>{
    if(over||me!==play&&!el.isConnected)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return requestAnimationFrame(frame);
    sway+=dt;if(!touched){tx=W*(.5+.24*Math.sin(sway*.9));ty=H*(.44+.07*Math.sin(sway*1.7))}
    const e=1-Math.exp(-dt*13);x+=(tx-x)*e;y+=(ty-y)*e;const[ox,oy]=off(),X=(x-ox)/Z,Y=(y-oy)/Z;
    dark.style.transform=`translate(${ox}px,${oy}px) scale(${Z})`;beam.style.transform=`translate(${x-R}px,${y-R}px)`;
    // 손전등 빛: 발소리가 가까울수록 자주 깜빡인다
    const scary=Math.max(near,him?.seen?.6:0);flick+=((Math.random()<scary*.05?.25:1)-flick)*Math.min(1,dt*22);
    const n=beam.width,sx=(x-R-ox)/Z,sy=(y-R-oy)/Z,sw=2*R/Z,a=Math.max(0,sx),b=Math.max(0,sy),c=Math.min(TW,sx+sw),d=Math.min(TH,sy+sw),m=n/sw;
    bx2.globalCompositeOperation='source-over';bx2.globalAlpha=1;bx2.clearRect(0,0,n,n);bx2.globalAlpha=lim(flick,0,1);if(c>a&&d>b)bx2.drawImage(lit,a,b,c-a,d-b,(a-sx)*m,(b-sy)*m,(c-a)*m,(d-b)*m);
    bx2.globalAlpha=1;bx2.globalCompositeOperation='destination-in';bx2.drawImage(cone,0,0);
    // 가운데로 비춘 물건을 집는다
    let best=null,bd=46;for(const f of left){const v=Math.hypot(f.X-X,f.Y-Y)*Z;if(v<bd){bd=v;best=f}}
    if(best!==held){held=best;hold=0}ring.classList.toggle('on',!!held&&touched);
    if(held&&touched){hold+=dt/.55;ring.style.transform=`translate(${held.X*Z+ox}px,${held.Y*Z+oy}px)`;ring.style.setProperty('--p',lim(hold,0,1));
      if(hold>=1){got[held.k]++;left.splice(left.indexOf(held),1);near+=.07;sfx('pick');const f=document.createElement('b');f.className='float';f.textContent=KIND[held.k];f.style.left=lim(held.X*Z+ox,60,W-60)+'px';f.style.top=held.Y*Z+oy-34+'px';el.append(f);setTimeout(()=>f.remove(),1300);held=null;hold=0;bag();compose();if(!him?.seen)tip(left.length?'':'더는 보이는 게 없다.')}}
    if(him){
      const[a1,b1,w]=STEP[Math.max(0,him.step)],on=Math.hypot(a1-X,b1-Y)*Z<w*Z*.8+50;
      if(him.step<0){him.at-=dt;if(him.at<=0&&!on){him.step=0;compose()}}
      else if(on){him.wait=0;if(!him.seen){him.seen=true;sfx('sting');jolt2();tip('누가 서 있다.\n비추고 있는 동안에는 움직이지 않는다.');tipT=5}}
      else if(him.seen){him.wait+=dt;if(him.wait>GAP){him.wait=0;if(++him.step>2)return finish('face');sfx('step',0,1.2);sfx('breath',.1,.5);compose()}}
    }
    near+=dt/LONG;$c('.near2').style.setProperty('--n',lim(near,0,1).toFixed(3));beat-=dt;if(beat<=0){sfx('step',0,.25+near*.9);beat=1.25-.85*lim(near,0,1)}
    if(tipT>0&&(tipT-=dt)<=0)tip('');if(near>=1)return finish('caught');
    requestAnimationFrame(frame);
  };
  const jolt2=()=>{el.animate?.([{transform:'none'},{transform:'translate(-7px,3px)'},{transform:'translate(6px,-4px)'},{transform:'none'}],{duration:260})};
  const aim=e=>{const r=el.getBoundingClientRect();if(!touched){touched=true;tipT=Math.min(tipT,3.5)}tx=lim(e.clientX-r.left,0,W);ty=lim(e.clientY-r.top-(e.pointerType==='mouse'?0:62),20,H-20)};
  el.onpointerdown=e=>{if(!e.target.closest('footer')){try{el.setPointerCapture(e.pointerId)}catch(_){}aim(e)}};el.onpointermove=e=>{if(e.pointerType==='mouse'?!e.target.closest('footer'):e.buttons||e.pressure)aim(e)};
  el.onclick=e=>{const b=e.target.closest('[data-h]');e.stopPropagation();if(!b||busy)return;if(b.dataset.h==='skip'){if(over)return;over=true;end({can:1+rnd(2),aid:0,cell:0,why:chance(.5)?'cut':'out',saw:false})}else finish('out')};
  requestAnimationFrame(frame);
}
function search(){ // 빗장이 풀리면 빈집으로 나간다
  $('game').classList.remove('roam');stop();mood(.09);
  cover('open',()=>hunt(r=>{S.fx=r.why==='face'?'attack':'shut';dayAct('search',r)}));
}

/* 손으로 하는 것: 빗장 밀기, 꾹 눌러 버티기, 옆으로 둘러보기 */
{
  const g=$('game');let pull=null,hold=null,swipe=null,swiped=0;
  const setB=(b,v)=>b.style.setProperty('--b',v),slack=b=>{b.classList.add('back');setB(b,0)};
  const opened=b=>{
    const a=b.dataset.bolt,L=b.closest('.lockset');if(busy)return;store.set('tip2',1);L.classList.add('back');setB(L,1);sfx('bolt');
    if(a==='search'){setTimeout(search,260);busy=true;setTimeout(()=>{busy=false},250);return}
    if(!S.n)return;if(S.n.type==='two'){pickSide=true;return tools()}
    stop();setTimeout(()=>run(a),240);$('game').classList.remove('ready');$('acts').className='wait';
  };
  g.addEventListener('pointerdown',e=>{
    if(busy||e.button>0)return;const b=e.target.closest('.bolt'),h=e.target.closest('.hold');audio();
    if(b){const L=b.closest('.lockset');L.classList.remove('back');b.classList.add('held');pull={b,L,id:e.pointerId,x:e.clientX,w:L.querySelector('.set').clientWidth*.35,p:0,last:0,max:0};try{b.setPointerCapture(e.pointerId)}catch(_){}sfx('grip');e.preventDefault();return}
    if(h){h.classList.add('on2');sfx('breath',0,.7);const b0=h;hold={h,t:setTimeout(()=>{hold=null;if(b0.isConnected&&!busy){store.set('tip2',1);stop();run(b0.dataset.hold)}},860)};return}
    if(g.classList.contains('roam')&&!e.target.closest('#hunt,.hud,.turn'))swipe={x:e.clientX,y:e.clientY,id:e.pointerId,on:false};
  });
  addEventListener('pointermove',e=>{
    if(pull&&e.pointerId===pull.id){
      const d=pull.x-e.clientX;pull.max=Math.max(pull.max,Math.abs(d));pull.p=lim(d/pull.w,0,1);setB(pull.L,pull.p);
      if(Math.abs(pull.p-pull.last)>.075){pull.last=pull.p;sfx('scrape',0,.6+pull.p*.5);try{navigator.vibrate?.(6)}catch(_){}}
      if(pull.p>=.97){const{b}=pull;b.classList.remove('held');pull=null;opened(b)}
    }
    if(swipe&&e.pointerId===swipe.id){
      const d=e.clientX-swipe.x;if(!swipe.on&&Math.abs(d)>14&&Math.abs(d)>Math.abs(e.clientY-swipe.y)){swipe.on=true;$('stage').querySelector('.pan')?.classList.add('drag')}
      if(swipe.on){swipe.d=d;const out=(view===0&&d>0)||(view===2&&d<0);$('stage').querySelector('.pan')?.style.setProperty('--dx',d*(out?.25:1)+'px')}
    }
  });
  const up=e=>{
    if(pull&&e.pointerId===pull.id){const{b,L,p,max}=pull;pull=null;b.classList.remove('held');slack(L);if(p>.1)sfx('clank');else if(max<8){const h=b.querySelector('b'),o=h.dataset.o??=h.textContent;h.textContent='동그란 손잡이를 왼쪽으로 끝까지 밀어요';setTimeout(()=>{h.textContent=o},1800)}}
    if(hold){clearTimeout(hold.t);hold.h.classList.remove('on2');const s=hold.h.querySelector('small');if(s)s.textContent='조금 더 길게 꾹';hold=null}
    if(swipe&&e.pointerId===swipe.id){const s=swipe;swipe=null;if(s.on){swiped=performance.now();const W=g.clientWidth;sfx('tick');store.set('tip1',1);face2(view+(s.d<-W*.16?1:s.d>W*.16?-1:0))}}
  };
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  g.addEventListener('contextmenu',e=>{if(!e.target.closest('#noteIn'))e.preventDefault()});
  g.addEventListener('click',e=>{
    const t=e.target,key=e.detail===0;if(busy||performance.now()-swiped<80||t.closest('#hunt'))return;
    const b=t.closest('.bolt'),h=t.closest('.hold'),a=t.closest('[data-a]'),s=t.closest('[data-s]'),v=t.closest('[data-v]');
    if(b)return key&&opened(b);              // 키보드나 화면 읽기로 누르면 바로 열린다
    if(h){if(key){stop();run(h.dataset.hold)}return}
    if(v)return sfx('tick'),face2(view+ +v.dataset.v);
    if(s)return sfx('tick'),LOOKS[s.dataset.s]();
    if(a)return a.disabled||go(a.dataset.a);
    if(!t.closest('.hud button,#acts'))tap();
  });
}
// 이야기를 움직이지 않는 단추는 여기서 끝나고, 나머지는 규칙으로 넘어간다
function go(a){
  if(a==='back')return sfx('tick'),roam();
  if(a==='asks')return sfx('tick'),tools(1);
  if(a==='unask')return sfx('tick'),tools();
  if(a==='relock'){pickSide=false;sfx('clank');const L=$('stage').querySelector('.lockset');L.classList.add('back');L.style.setProperty('--b',0);return tools()}
  if(a==='blink'){eye=false;$('stage').querySelector('.eye')?.remove();sfx('tick');return tools()}
  if(a==='watch'){S.eyed=S.day;save();return bubble([T(tpl(sign()))])}
  if(a==='eat'){S.ate=S.day;const s=[T('통조림 하나를 따서 나눠 먹었다. 차갑지만 살 것 같다.'),apply({hp:15,food:-1})];save();return bubble(s)}
  stop();run(a);
}

// 노트: 최애가 들려준 말을 사건별로 묶어 적는다
const CELL=['어디서','왜 그랬나','','내가 한 일','어떻게 끝났나'];
function drawNote(){
  $('noteBtn').setAttribute('aria-expanded',noteOpen);$('note').hidden=!noteOpen;if(!S)return;
  const g=new Map();for(const x of S.note){const m=S.p.기억[x.i],t=m.n?'뭐가 먼저였나':m.a||'';if(!g.has(t))g.set(t,[]);g.get(t).push([m.n?m.a:m.a?CELL[m.k]||he('이','가')+' 한 일':m.q,m.n?x.x+' 했다':`“${x.x}”`])}
  $('noteIn').innerHTML=`<div><h2><span>${esc(he('이','가'))} 들려준 이야기</span><span id="noteSec">${S.day}일차</span></h2>${[...g].map(([t,l])=>`<section>${t?`<h3><span>${esc(t)}</span></h3>`:''}${l.map(([a,b])=>`<p><small>${esc(a)}</small>${esc(b)}</p>`).join('')}</section>`).join('')||'<p>아직 비어 있다. 낮에 옛날이야기를 들으면 여기에 적어둔다.</p>'}</div>`;
  inkNote();if(noteOpen){paint($('note').querySelector('canvas'));$('note').querySelector('.page').focus({preventScroll:true});clock()}
}
const shutNote=()=>{if(!noteOpen)return;noteOpen=false;sfx('page');drawNote();$('noteBtn').focus({preventScroll:true})};
// 손글씨 글꼴(네이버 나눔손글씨, OFL)을 받아온다. 못 받으면 기본 글꼴로 보인다
let ink;
function inkNote(){
  ink??=new Promise(ok=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://cdn.jsdelivr.net/npm/@kfonts/nanum-handwritting-sonpyeonjiche@0.2.0/index.css';l.onload=l.onerror=ok;document.head.append(l)});
  ink.then(()=>document.fonts.load('21px "나눔손글씨 손편지체"',$('noteIn').textContent)).then(f=>{if(f.length)$('note').classList.add('pen')}).catch(()=>{});
}
// 밤에는 노트를 보는 동안에도 시간이 간다
const clock=()=>{const n=$('noteSec');if(n&&S?.n&&S.max){n.textContent=S.left+'초';n.className=S.left<=10?'hurry':''}};

