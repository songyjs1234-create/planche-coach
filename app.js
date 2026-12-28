{
const $=i=>document.getElementById(i),DAY=864e5;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()},md=t=>{const d=new Date(t);return d.getMonth()+1+'/'+d.getDate()},ago=t=>Math.round((day(Date.now())-day(t))/DAY);
const ls={g(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const DEF={days:3,mins:45,rest:120,snd:1,pace:3,hand:'o',ob:0,cm:172,eq:{},adj:{},swap:{},fav:{},b:{m:[],list:[]},rt:[],start:0,mode:'',lv:0,kg:70};
let col=null,ready=false,recs=[],stage=0,view=0,pf={...DEF},T=null,ac=null,cur=null,bs=0,shown=12,saveT=0,chain=Promise.resolve(),dr;
let auto=false,lock=null;
const fresh=()=>{if(!auto&&dr?.day!==day(Date.now()))dr={day:day(Date.now()),done:{},pain:dr?.pain||''}};
let who='',lgn=0,off=null;const dk=()=>who==='guest'?'pl-draft-g':'pl-draft',loadDr=()=>{dr=ls.g(dk());fresh();if(dr.pain&&!PAIN[dr.pain])dr.pain='wrist'};loadDr();
const keep=()=>ls.s(dk(),dr);
const tests=i=>recs.filter(r=>r.type==='test'&&r.stage===i&&r.sec>0).sort((a,b)=>a.at-b.at),best=i=>Math.max(0,...tests(i).map(r=>+r.sec));
const sess=()=>recs.filter(r=>r.type==='session').sort((a,b)=>b.at-a.at);
const clean=r=>r.form==null||r.form===3; // 예전 기록에는 자세 점수가 없다
const passed=i=>new Set(tests(i).filter(r=>r.sec>=S[i].g&&clean(r)).map(r=>day(r.at))).size;
const hard=()=>sess().filter(r=>!r.easy&&!r.custom&&!r.beg);
const kind=()=>hard().filter(r=>ago(r.at)>0).length%2;
const week=()=>{const f=pf.start||hard().at(-1)?.at||Date.now();return Math.floor(Math.max(0,ago(f))/7)%4};
const tired=()=>{const l=hard().filter(r=>r.rpe&&ago(r.at)>0).slice(0,2);return l.length===2&&l.every(r=>r.rpe>=9)};
const easy=()=>pf.mode?pf.mode==='easy':!stage&&recs.every(r=>r.beg||r.custom);
const begDays=()=>new Set(sess().filter(r=>r.beg===pf.lv+1).map(r=>day(r.at))).size;
const key=()=>'v2-'+(dr.pain||(easy()?'b'+pf.lv:stage+'-'+kind()));
const has=id=>X[id]&&(!X[id].q||pf.eq[X[id].q]);
const pick=id=>{const w=pf.swap[id];if(w&&has(w))return w;return has(id)?id:(X[id].alt||[]).find(has)||id};
const opts=id=>[id,...(X[id].alt||[])].filter(has);
const gap=()=>{const l=sess().find(r=>ago(r.at)>0);return l?ago(l.at):0},back=()=>gap()>=10;
// 카메라가 찾은 약점: 가장 최근 측정이 28일 안이고 약점이 남아 있을 때만 보강 운동 하나를 넣는다
const WK={el:$t('팔꿈치 펴기'),hip:$t('엉덩이 높이'),line:$t('몸 일직선'),open:$t('무릎 떼기'),lean:$t('어깨 기울기')};
const fixOf=()=>{const t=tests(stage).at(-1);if(!t||!WK[t.weak]||ago(t.at)>28||dr.pain||easy())return null;const id={el:stage?'st0':'scap',hip:'lean2',line:'hollow',open:'ext',lean:stage?'st0':'lean2'}[t.weak];return{t,k:t.weak,id,off:pf.nofix===t.id}};
function plan(){
 const bk=back()&&!dr.pain?.8:1,tune=(id,n,v)=>({id,n:bk<1&&n>2?n-1:n,v:Math.max(1,Math.round((v+(pf.adj[id]||0))*bk))});
 if(dr.pain)return PAIN[dr.pain][1].map(a=>({...tune(...a),light:1}));
 if(easy())return BEG[pf.lv].l.map(a=>({...tune(...a),light:1}));
 const s=S[stage],w=WEEK[week()],m=best(stage)||s.g*.4,sec=Math.max(2,Math.round(m*(w[1]-(tired()?.1:0))));
 const n=Math.min(7,Math.max(3,Math.round(45/sec)+w[2]));
 let ac=(kind()?s.b:s.a).map(([id,n,v])=>{const o=id,r=pick(id);let val=X[r].k===X[o].k?v:X[r].k==='h'?12:6;
  const st=/^st\d$/.test(r)&&best(+r[2]);if(st)val=Math.max(2,Math.round(st*.6));return{...tune(r,week()===3?Math.max(2,n-1):n,val),from:o}});
 const fx=fixOf(),fe=fx&&!fx.off&&week()!==3?tune(fx.id,2,X[fx.id].k==='r'?(fx.id==='scap'?10:4):fx.id==='hollow'?20:fx.id==='st0'&&best(0)?Math.max(3,Math.round(best(0)*.6)):10):null;
 if(pf.mins<45)ac=[ac[0],ac.at(-1)];if(fe&&fe.id!=='scap'&&!ac.some(a=>a.id===fe.id))ac.splice(1,0,{...fe,fix:1});
 const all=[{...tune('wrist',2,10),light:1},...(ac.some(a=>a.id==='scap')?[]:[{...tune('scap',2,10),light:1}]),{...tune('st'+stage,n,sec),main:1},...ac];
 if(pf.mins>45)all.push({...tune('wcurl',2,15),light:1});all.push({...tune('cool',2,30),light:1});
 return all.filter((e,i)=>all.findIndex(x=>x.id===e.id)===i);
}
const restOf=e=>e.light?30:e.main?+pf.rest:Math.min(90,+pf.rest);
function fig(s,guide){ // 굵기가 줄어드는 마디로 옆모습 실루엣을 그린다
 const F='var(--fig)',B='var(--far)',P=(x,y)=>({x,y}),n=v=>v.toFixed(1);
 const seg=(a,b,p,q,c)=>{const t=Math.atan2(b.y-a.y,b.x-a.x),X=-Math.sin(t),Y=Math.cos(t);return `<path fill="${c}" d="M${n(a.x+X*p)} ${n(a.y+Y*p)}L${n(b.x+X*q)} ${n(b.y+Y*q)}A${q} ${q} 0 0 0 ${n(b.x-X*q)} ${n(b.y-Y*q)}L${n(a.x-X*p)} ${n(a.y-Y*p)}A${p} ${p} 0 0 0 ${n(a.x+X*p)} ${n(a.y+Y*p)}Z"/>`};
 const h=P(...(s.h||[160,225])),sh=P(...s.s),hip=P(...s.p),e=s.e?P(...s.e):P((h.x+sh.x)/2,(h.y+sh.y)/2),w=P(sh.x+(hip.x-sh.x)*.62,sh.y+(hip.y-sh.y)*.62),hd=P(...(s.hd||[sh.x-29,sh.y-9]));
 const leg=(l,c)=>{const k=P(l[0],l[1]),f=P(l[2],l[3]),d=Math.hypot(f.x-k.x,f.y-k.y),t=s.ft?P(f.x+s.ft*20,f.y+3):P(f.x+(f.x-k.x)/d*(f.y>212?4:17),f.y+(f.y-k.y)/d*(f.y>212?4:17));return seg(hip,k,11.5,7.5,c)+seg(k,f,7.5,4.3,c)+seg(f,t,4.3,2.4,c)};
 return `<path d="M-300 231H800" stroke="var(--floor)" stroke-width="1.5"/>${s.wall?`<path d="M${s.wall} -300V231" stroke="var(--floor)" stroke-width="3"/>`:''}${s.bar?`<circle cx="${h.x}" cy="${h.y-3}" r="7" fill="var(--floor)"/>`:''}`+(s.l[1]?leg(s.l[0],B):'')+leg(s.l[1]||s.l[0],F)+seg(sh,w,13.5,9.5,F)+seg(w,hip,9.5,12,F)+seg(sh,hd,7,6,F)+`<ellipse cx="${hd.x}" cy="${hd.y}" rx="12" ry="13.5" fill="${F}"/>`
 +`<g stroke="var(--soft)" stroke-width="0">${seg(sh,e,8.5,6,B)+seg(e,h,6,4,B)}</g>`+seg(P(h.x+3,h.y+2),P(h.x-9,h.y+3),3,2,B)
 +(guide&&!s.h?`<path d="M${sh.x} ${sh.y+20}V231M${sh.x} 231H${h.x}" fill="none" stroke="var(--hot)" stroke-width="2"/>`:'')}
const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),mix=(p,t)=>{const b=p.b,L=(x,y)=>x.map((v,i)=>v+(y[i]-v)*t),h=p.h||[160,225],H=b.h||h,o={...p,h:L(h,H),s:L(p.s,b.s),p:L(p.p,b.p),l:p.l.map((x,i)=>L(x,b.l[i]))};if(p.e||b.e)o.e=L(p.e||mid(h,p.s),b.e||mid(H,b.s));const d=q=>q.hd||[q.s[0]-29,q.s[1]-9];o.hd=L(d(p),d(b));return o};
let lastF=0;const still=matchMedia('(prefers-reduced-motion:reduce)');
function anim(now){requestAnimationFrame(anim);if(still.matches||now-lastF<33)return;lastF=now;for(const v of document.querySelectorAll('svg[data-an]')){if(T&&v.id!=='tf'||!v.getClientRects().length)continue;const r=v.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const t=v.id==='tf'&&T?el():now/1000;v.innerHTML=fig(mix(POSE[v.dataset.an],(1-Math.cos(t*Math.PI*2/3))/2))}}
requestAnimationFrame(anim);
// 3D: 보이는 캔버스만 그리고, 밀면 돌아간다
let last3=0;
// 구워 둔 그림은 화면이 뜬 뒤에 받는다. 그동안은 하늘빛만 보이고, 다 오면 부드럽게 나타난다
const gfxOK=()=>document.documentElement.classList.add('gfx');
if(Fig3){const s=document.createElement('script');s.src='gfx.js';s.onerror=gfxOK;s.onload=()=>Promise.all([Fig3.load(GFX),World.load(GFX)]).then(()=>{for(const k in thC)delete thC[k];drK=-1;mapK='';for(const e of document.querySelectorAll('img[data-ok]'))delete e.dataset.ok;for(const c of document.querySelectorAll('canvas.c3')){c._k='';c._nx=0}if(ready)draw();setTimeout(gfxOK,120)},gfxOK);document.head.append(s);setTimeout(gfxOK,6000)}else gfxOK();
if(Fig3){for(const i of['fig','sfig','tf','gf','lab','lf']){const o=$(i),c=document.createElement('canvas');c.id=i;c.className=(o.getAttribute('class')||'')+' c3';c.setAttribute('role','img');o.replaceWith(c)}
 let g=null;addEventListener('pointerdown',e=>{const c=e.target.closest?.('canvas.c3');if(c)g={c,x:e.clientX,y0:c._y??.55}});addEventListener('pointermove',e=>{if(g){g.c._y=g.y0+(e.clientX-g.x)*.012;g.c._u=1}});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>g=null);
 let gap=33;const loop=now=>{requestAnimationFrame(loop);if(document.hidden||now-last3<32)return;const dt=now-last3;if(dt<400)gap=gap*.95+dt*.05;last3=now;const top=T||$('sum').open||$('dlg').open;let nT=0;if(!T&&$('gate').hidden)for(const e of document.querySelectorAll('img[data-th]:not([data-ok])')){const b=e.getBoundingClientRect();if(!b.height||b.bottom<-200||b.top>innerHeight+300)continue;const u=thumb(e.dataset.th);if(u){e.src=u;e.dataset.ok=''}if(++nT>1)break}
  for(const c of document.querySelectorAll('canvas.c3')){if(top&&c.id!=='tf')continue;if(!$('gate').hidden!==(c.id==='gf')||!$('lift').hidden!==(c.id==='lf'))continue;const p=c._p||POSE[c.dataset.po],Wd=c._w;if(!p||!c.clientWidth||Wd&&now<(c._nx||0))continue;const b=c.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)continue;
   if(Wd){const d=Wd.to-Wd.a;Wd.a=still.matches||Math.abs(d)<.004?Wd.to:Wd.a+Math.sign(d)*Math.min(Math.abs(d)*.09,Wd.sp||.07);Wd.f?.(Wd.a,now/1000)}
   const dk=Wd?false:isDark(c),q=Math.min(c._q??2.6,devicePixelRatio||1),w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q),t=c.id==='tf'&&T?el():now/1000,yaw=(c._y??.55)+(still.matches||c._u?0:Math.sin(now/2600)*.22),k=[dk,w,h,p.s,yaw,c._g,Fig3.hand,Fig3.v,still.matches||!p.b&&!Wd?0:t,Wd?.a,Wd?.mo,Wd?.lab?.a,Wd?.lab?.tilt].join();if(k===c._k)continue;
   if(Fig3.render(c,p,p.b&&!still.matches?mix(p,(1-Math.cos(t*Math.PI*2/(c.id==='tf'&&T?.s.pc||3)))/2):p,{yaw,guide:c._g,w,h,dark:dk,...(Wd?{alt:Wd.a,mo:Wd.mo?Wd.a:null,fy:Wd.fy,zoom:Wd.zoom,t:still.matches?0:now/1000,lab:Wd.lab||null}:{})}))c._k=k;
   if(Wd){const ms=performance.now()-now;c._nx=ms>24?now+ms*3:0;c._ms=(c._ms??ms)*.9+ms*.1;if((c._ms>30||gap>52)&&(c._n=(c._n||0)+1)>30){c._n=0;c._ms=15;gap=33;c._q=Math.max(1.6,Math.min(c._q??2.6,devicePixelRatio||1)-.35)}}}};
 requestAnimationFrame(loop);
 let was=isDark(document.body);const chk=()=>setTimeout(()=>{const d=isDark(document.body);if(d!==was){was=d;draw();drawLib()}},60);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',chk);const thO=new MutationObserver(chk);thO.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}
// 하늘 위 그림. to: 고도, mo: 단계 자세로 이어 움직임
const sky=(id,o)=>{const c=$(id);if(c.tagName!=='CANVAS'){c.style.background=World.grad(o.to);o.f?.(o.to,0);return}c._w={a:c._w?.a??o.from??o.to,...o}};
const setFig=(el,p,l)=>{if(!el)return;if(el.tagName==='CANVAS'){el._p=p;el._g=l;return}if(p.b&&!l){if(el.dataset.an===p.k)return;el.dataset.an=p.k}else delete el.dataset.an;el.setAttribute('viewBox',p.vb||'30 60 380 185');el.innerHTML=fig(p,l)};
function isDark(e){const m=getComputedStyle(e).color.match(/[\d.]+/g)||[0];return +m[0]>120}
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',thC={},thumb=po=>{const dk=isDark(document.body),k=po+dk+Fig3.hand;if(k in thC)return thC[k];const p=POSE[po],c=document.createElement('canvas');return thC[k]=Fig3.render(c,p,p.b?mix(p,.8):p,{yaw:.5,w:480,h:355,dark:dk,zoom:.92})?c.toDataURL():''};
const TC=['#ffd79a,#ffb566','#ffab8a,#f2704c','#ffc6b8,#f08a76','#a5e2f7,#5bb6ea','#79b4f7,#2f6fd6','#b5c1ff,#7286ec','#d4f0ff,#9fd3f5','#ffe59f,#f6bd45','#e3ebf6,#b7c9e0','#ffc2b6,#ee8272','#f7d0a8,#dc9560'],TN=[...new Set(Object.values(X).map(x=>x.t))],tint=id=>/^st\d$/.test(id)?World.grad(+id[2]):`linear-gradient(${TC[TN.indexOf(X[id].t)%TC.length]})`;
const th=id=>{const p=POSE[X[id].po];if(p&&Fig3){const u=thC[X[id].po+isDark(document.body)+Fig3.hand];return `<img class="th" style="background:${tint(id)}" alt="" data-th="${X[id].po}" src="${u||BLANK}"${u?' data-ok':''}>`}return p?`<svg class="th" viewBox="${p.vb?'40 -105 320 340':'30 60 380 185'}" aria-hidden="true">${fig(p.b&&!X[id].po.startsWith('raise')?mix(p,.75):p.b||p)}</svg>`:'<span class="th" style="margin:0"></span>'};
const how=id=>{const x=X[id],p=POSE[x.po];return $t`<div class="how ${p?'':'no'}">${p&&Fig3?$t`<canvas class="c3" data-po="${x.po}" role="img" aria-label="${x.n} 3D 자세"></canvas>`:p?$t`<svg ${p.b?`data-an="${p.k}"`:''} viewBox="${p.vb||'30 60 380 185'}" role="img" aria-label="${x.n} 자세">${fig(p,0)}</svg>`:''}<div><ol>${x.how.map(h=>`<li>${h}</li>`).join('')}</ol><p><b>주의</b> ${x.err}</p><p><b>쉽게</b> ${x.dn}<br><b>어렵게</b> ${x.up}</p><a class="yt" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(x.n+$t(' 자세'))}">유튜브에서 영상 찾기</a></div></div>`};
const html=(id,h)=>{if($(id)._h!==h){$(id).innerHTML=h;$(id)._h=h}};
const ladder=()=>{const E=easy(),n=E?4:7,at=E?pf.lv:stage,k=E?Math.min(1,begDays()/3):passed(stage)>1?1:Math.min(.95,best(stage)/S[stage].g);return{n,at,k,p:Math.round((at+k)/n*100),E}};
// 공중에 뜬 시간: 발이 바닥에서 떨어지는 단계(프로그부터)만 더한다
const airOf=r=>r.type==='test'?(r.stage>0?+r.sec||0:0):Object.entries(G(r)).reduce((a,[i,v])=>a+(/^st[1-6]$/.test(i)?v.reduce((x,y)=>x+(+y||0),0):0),0);
const air=()=>Math.round(recs.reduce((a,r)=>a+airOf(r),0)),dur=s=>s<60?$t`${s}초`:$t`${Math.floor(s/60)}분 ${s%60}초`;
let pre=null,preT=0;const mine=()=>easy()?0:stage;
const lite=(e,a)=>e.classList.toggle('lite',World.lite(a));
function scrub(a){pre=a===null?null:Math.max(0,Math.min(6,a));heroSky();heroText()}
function heroSky(){const m=pre!==null||!easy();sky('fig',{to:pre??(easy()?pf.lv*.22:stage),from:0,mo:m,fy:.55,zoom:.9,f:a=>{lite($('v-today'),a);$('alt').style.setProperty('--a',m?a/6:0)}})}
function heroText(){const E=easy()&&pre===null,i=pre===null?mine():Math.round(pre),s=S[i],kg=World.each(i,pf.kg),R=ladder();
 if(!E){$('nm').textContent=s.n;$('gl').textContent=pre!==null&&i!==stage?$t`통과 기준 ${s.g}초`:$t`최고 ${best(i)||0}초, 목표 ${s.g}초`}
 $('back0').hidden=pre===null;$('back0').textContent=$t('내 단계로 돌아가기');
 const A=$('alt');A.setAttribute('aria-valuenow',i+1);A.setAttribute('aria-valuetext',s.n);html('altt',S.map((x,j)=>`<i style="bottom:${j/6*100}%" class="${j<=mine()&&!easy()?'on':''}"></i>`).join(''));
 html('grav',`<a href="#step" data-g="1"><b>${kg}<small>kg</small></b><span>${$t`${E?S[0].n:s.n}에서 어깨가 견디는 힘. 팔을 앞으로 뻗어 한 손에 ${kg}kg씩 든 것과 같습니다.`}</span></a><a href="#log"><b>${dur(air())}</b><span>${$t('지금까지 공중에 뜬 시간')}</span></a><a href="#stage"><b>${R.p}<small>%</small></b><span>${R.E?$t('플란체 훈련까지'):$t('풀 플란체까지')}</span></a>`)}
{const A=$('alt'),y=e=>{const r=A.getBoundingClientRect();return(1-(e.clientY-r.top)/r.height)*6};let on=0;A.onpointerdown=e=>{on=1;A.setPointerCapture(e.pointerId);scrub(y(e));e.preventDefault()};A.onpointermove=e=>{if(on)scrub(y(e))};A.onpointerup=A.onpointercancel=()=>{if(!on)return;on=0;scrub(Math.round(pre))};
 A.onkeydown=e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();scrub(Math.round(pre??mine())+d)}};$('grav').onclick=e=>{if(e.target.closest('[data-g]')){view=pre===null?mine():Math.round(pre);drawStage();toG=1}};$('back0').onclick=()=>{scrub(null);drawToday()}}
function drawToday(){
 const s=S[stage],w=week();
 setFig($('fig'),POSE['st'+stage]);heroSky();heroText();$('fig').setAttribute('aria-label',s.n+$t(' 옆모습'));
 $('pain').value=dr.pain;$('tt').textContent=dr.pain?$t('오늘은 회복 훈련'):kind()?$t('근력 중심 훈련'):$t('홀드 중심 훈련');
 const E=easy()&&!dr.pain,B=BEG[pf.lv];for(const b of $('mode').children){b.setAttribute('aria-pressed',(b.dataset.mode==='easy')===easy());b.disabled=!ready}
 if(easy()&&pre===null){$('nm').textContent=B.n;$('gl').textContent=$t`${pf.lv+1}/4단계, ${Math.min(3,begDays())}/3번 완료`;setFig($('fig'),POSE[X[B.l[1][0]].po]);$('fig').setAttribute('aria-label',X[B.l[1][0]].n+$t(' 시범'));if(!dr.pain)$('tt').textContent=$t('오늘 할 운동')}
 html('lvup',E?(begDays()>2?$t`<p style="margin-top:14px">3번을 채웠습니다. 편하게 느껴졌다면 올라가세요.</p>`:'')+`<div class="row" style="margin-top:12px">${pf.lv?$t('<button data-lv="-1">더 쉽게</button>'):''}<button data-lv="1" ${begDays()>2?'class="go"':''}>${pf.lv<3?(begDays()>2?BEG[pf.lv+1].n+$t(' 단계로'):$t('더 어렵게')):$t('플란체 훈련으로')}</button></div>`:fixRow());
 const last=sess().find(r=>!r.easy&&(!r.custom||r.hold>0)),g=last?ago(last.at):9,wkN=hard().filter(r=>ago(r.at)<7).length,pl=plan();
 const min=Math.round(pl.reduce((a,e)=>a+e.n*((X[e.id].k==='h'?e.v+5:e.v*pf.pace)+restOf(e)),0)/60);
 $('note').textContent=back()&&g>0&&!dr.pain?$t`${gap()}일 만에 돌아왔습니다. 다시 온 것이 가장 중요합니다. 오늘은 양을 줄여 가볍게 시작합니다. 약 ${min}분.`:dr.pain?PAIN[dr.pain][2]+$t(' 아래 동작도 아프면 쉬세요.'):E?(g===0?$t('오늘 운동을 마쳤습니다. 잘했습니다. '):'')+B.d+$t` 약 ${min}분.`:(!last?$t('첫 훈련입니다. 끝까지 못 해도 한 만큼 저장됩니다. '):g===0?$t('오늘 훈련을 이미 저장했습니다. 내일은 쉬세요.'):g===1?$t('어제 훈련했습니다. 오늘은 쉬는 편이 좋습니다.'):wkN>=pf.days?$t`최근 7일 동안 ${wkN}번 훈련해 목표를 채웠습니다. 쉬어도 됩니다.`:tired()?$t('최근 두 번이 모두 한계에 가까웠습니다. 오늘은 버티는 시간을 줄였습니다.'):'')+(dr.pain||E?'':$t` ${w+1}주차 ${WEEK[w][0]}. ${WEEK[w][3]}`)+$t` 약 ${min}분.`;
 const d=dr.done[key()]||{},tot=pl.reduce((a,e)=>a+e.n,0),dn=pl.reduce((a,e)=>a+Array.from({length:e.n},(_,j)=>e.id+'-'+j in d).filter(Boolean).length,0);$('auto').textContent=dn===tot?$t('오늘 훈련 완료'):dn?$t`이어서 자동 진행 (${dn}/${tot}세트 완료)`:E?$t('운동 시작'):$t('자동으로 훈련 시작');$('auto').disabled=!ready||dn===tot;
 const open=new Set([...document.querySelectorAll('#ex details[open]')].map(e=>e.dataset.i));
 html('ex',pl.map(e=>{const x=X[e.id],u=x.k==='h'?$t('초'):$t('회'),o=e.from?opts(e.from):[];const c=Array.from({length:e.n},(_,j)=>e.id+'-'+j in d).filter(Boolean).length;return $t`<details class="ex${e.main?' main':''}" data-i="${e.id}"${open.has(e.id)?' open':''}><summary>${th(e.id)}${x.n}<span class="${c===e.n?'ok':''}">${c===e.n?$t('완료'):c?$t`${c}/${e.n}세트`:`${e.v}${u} × ${e.n}`}</span></summary><div class="sets">${Array.from({length:e.n},(_,j)=>{const k=e.id+'-'+j;return $t`<button data-s="${k}" class="${k in d?'on':''}" aria-pressed="${k in d}" aria-label="${x.n} ${j+1}세트">${k in d?d[k]+u:j+1}</button>`}).join('')}</div>${how(e.id)}<div class="row" style="margin-top:12px"><button data-adj="${e.id}" data-by="-1">${x.k==='h'?$t('1초'):$t('1회')} 줄이기</button><button data-adj="${e.id}" data-by="1">${x.k==='h'?$t('1초'):$t('1회')} 늘리기</button>${o.length>1?$t`<button data-swap="${e.from}">다른 동작으로</button>`:''}</div></details>`}).join(''));
}
const fixRow=()=>{const f=fixOf();if(!f||week()===3)return '';if(!f.off&&!plan().some(e=>e.fix))return `<div id="fix"><p><b>${$t('약점 보강')}</b><span class="dim">${$t`지난 카메라 측정에서 ${$t(WK[f.k])} 점수가 가장 낮았습니다. 오늘 들어 있는 ${X[f.id].n} 동작에 집중하세요.`}</span></p></div>`;return `<div id="fix"><p><b>${$t('약점 보강')}</b><span class="dim">${f.off?$t`${$t(WK[f.k])} 보강을 뺐습니다.`:$t`지난 카메라 측정에서 ${$t(WK[f.k])} 점수가 가장 낮아 ${X[f.id].n} 동작을 넣었습니다.`}</span></p><button data-fix="${f.off?'':esc(f.t.id)}">${f.off?$t('다시 넣기'):$t('빼기')}</button></div>`};
const mapY=i=>1290-i*188;let mapK='';
function drawMap(){const m=$('steps'),c=$('sky7');if(!c||!m.clientWidth)return;const w=m.clientWidth,h=1440,dn=easy()?0:stage,k=[w,dn,Fig3?.hand,Fig3?.v].join();if(k===mapK&&c.width>300)return;mapK=k;const q=Math.min(2.5,devicePixelRatio||1);c.width=w*q;c.height=h*q;World.tall(c.getContext('2d'),w*q,h*q,S.map((_,i)=>[(i%2?.7:.3)*w*q,mapY(i)*q]),dn);
 if(Fig3){const l=[...m.querySelectorAll('[data-m]')].sort((a,b)=>Math.abs(a.dataset.m-dn)-Math.abs(b.dataset.m-dn)),f=()=>{const e=l.shift();if(!e||!e.isConnected)return;const i=+e.dataset.m,o=document.createElement('canvas');if(Fig3.render(o,POSE['st'+i],POSE['st'+i],{yaw:.5,w:720,h:450,mo:i,zoom:.92}))e.src=o.toDataURL();requestAnimationFrame(f)};f()}}
addEventListener('resize',()=>drawMap());
// 균형 실험실: 어깨를 민 만큼 무게중심이 손 위로 온다
const LB={a:0,tilt:0,com:0,ok:false,err:0};let labV=-1;
function lab(){const v=Math.max(2,view),cm=+$('cm').value,L=(.062+.32*S[v].x)/.95*cm,arm=.33*cm,e=$('ls');if(labV!==v){labV=v;e.value=Math.round(L*.35);LB.tilt=0}e.max=Math.round(cm*.3);const s=+e.value;LB.a=Math.asin(Math.min(.98,s/arm));LB.err=s-L;LB.com=(L-s)*109/arm;const was=LB.ok;LB.ok=Math.abs(LB.err)<=cm*.016;
 $('lsv').textContent=s+'cm';$('lbs').className=LB.ok?'ok':'';$('lbs').textContent=LB.ok?$t`균형이 잡혔습니다. ${S[v].n}에서 어깨는 손목보다 ${s}cm 앞에 있어야 합니다.`:LB.err<0?$t('엉덩이가 떨어집니다. 어깨를 더 앞으로 미세요.'):$t('앞으로 쏠립니다. 어깨를 조금 뒤로 빼세요.');if(LB.ok&&!was)buzz(30);
 setFig($('lab'),POSE['st'+v],1);if(Fig3)$('lab')._g=0;sky('lab',{to:v,mo:1,fy:.54,zoom:.84,lab:LB,f:()=>{const t=LB.ok?0:Math.max(-.55,Math.min(.5,-LB.err*.028));LB.tilt=still.matches||Math.abs(t-LB.tilt)<.002?t:LB.tilt+(t-LB.tilt)*.13}})}
$('ls').oninput=lab;
// 단계를 통과하면 다음 하늘로 올라간다
function lift(i){const n=Math.min(6,i+1),t=(a,b,c)=>{$('l0').textContent=a;$('l1').textContent=b;$('l2').textContent=c};$('lift').hidden=false;for(const e of[document.querySelector('main'),$('tabs')])e.inert=true;document.documentElement.classList.add('gated');t($t('통과했습니다'),S[i].n,$t`공중에 뜬 시간 모두 ${dur(air())}`);setFig($('lf'),POSE['st'+i]);
 $('lgo').hidden=i===6;$('lgo').textContent=i<6?$t`${S[n].n} 시작`:'';const c=$('lf');delete c._w;let up=0;sky('lf',{to:i,from:i,mo:1,fy:.56,zoom:.9,sp:.014,f:a=>{lite($('lift'),a);if(i<6&&!up&&a>i+.85){up=1;t($t('다음 단계'),S[n].n,$t`어깨가 견딜 힘 한 손에 ${World.each(n,pf.kg)}kg씩, 목표 ${S[n].g}초`)}}});if(i<6)setTimeout(()=>{if(c._w)c._w.to=n;else t($t('다음 단계'),S[n].n,$t`어깨가 견딜 힘 한 손에 ${World.each(n,pf.kg)}kg씩, 목표 ${S[n].g}초`)},1500);
 try{ac??=new AudioContext();if(+pf.snd)[392,494,587,784].forEach((f,k)=>setTimeout(()=>beep(f),k*170))}catch{}buzz([60,60,60,60,200]);$('lno').focus();$('lgo').onclick=()=>{unlift();setStage(n,$('lgo'),'tmsg');location.hash='today'};$('lno').onclick=unlift}
function unlift(){$('lift').hidden=true;for(const e of[document.querySelector('main'),$('tabs')])e.inert=false;document.documentElement.classList.remove('gated')}
const passUp=(i,was)=>{if(was>1||passed(i)<2)return;const go=()=>$('cam')?.hidden===false?setTimeout(go,150):lift(i);setTimeout(go,60)};
// 내 단계의 하늘을 모든 화면에 입힌다
let drK=-1;function dress(){const a=mine();if(a===drK)return;drK=a;const r=document.documentElement;r.classList.toggle('sklite',World.lite(a));r.style.setProperty('--skimg',World.img(a));r.style.setProperty('--skc',World.deep(a));r.style.setProperty('--skg',World.grad(Math.min(a,4)));r.style.setProperty('--skb',World.pale(Math.min(a,3)))}
function drawStage(){
 const v=S[view];$('snm').textContent=v.n;$('sds').textContent=v.d;setFig($('sfig'),POSE['st'+view],1);sky('sfig',{to:view,mo:1,fy:.5,zoom:.86});$('sfig').setAttribute('aria-label',v.n+$t(' 옆모습'));
 $('sgl').textContent=$t`${Fig3?$t('그림을 옆으로 밀면 돌아갑니다. 붉은 곳이 힘을 쓰는 근육입니다. '):''}통과 기준은 깨끗한 자세로 ${v.g}초, 서로 다른 날 2번입니다.`;
 $('pick').textContent=view===stage?$t('지금 훈련 중인 단계'):$t('이 단계로 훈련하기');$('pick').disabled=view===stage||!ready;
 const x=$('steps').scrollLeft;html('steps','<canvas id="sky7" aria-hidden="true"></canvas>'+S.map((s,i)=>`<button data-v="${i}" aria-pressed="${i===view}" class="${i===mine()&&!easy()?'on':''}${World.lite(i)?' lite':''}" style="top:${mapY(i)-96}px;${i%2?'right':'left'}:0">${Fig3?`<img alt="" src="${BLANK}" data-m="${i}">`:th('st'+i)}<b>${s.n}</b><span>${i===stage?$t('훈련 중'):passed(i)>1?$t('통과'):$t`목표 ${s.g}초`}</span><u><i style="width:${passed(i)>1||i<stage?100:Math.min(100,best(i)/s.g*100)}%"></i></u></button>`).join(''));drawMap();
 html('hand',Object.entries(HAND).map(([k,h])=>`<button data-h="${k}" aria-pressed="${k===(HAND[pf.hand]?pf.hand:'o')}">${h[1]}</button>`).join(''));$('handt').textContent=(HAND[pf.hand]||HAND.o)[2];
 $('need').textContent=$t('먼저 갖출 것: ')+v.need;html('ss',v.ss.map((t,i)=>`<div class="step"><b>${i+1}</b><span>${t}</span></div>`).join(''));
 html('bad',v.bad.map(b=>`<div class="fix"><b>${b[0]}</b>${b[1]}</div>`).join(''));html('cue',v.c.map(c=>`<li>${c}</li>`).join(''));$('stuck').textContent=v.stuck;lean();lab();
}
function lean(){ // 손을 축으로 한 무게중심 균형: 머리 8%, 몸통 50%, 팔 10%, 다리 32%
 const cm=+$('cm').value,v=S[view],kg=+$('kg').value;$('cmv').textContent=cm+'cm';$('kgv').textContent=kg+'kg';
 html('gbar',S.map((s,i)=>`<div class="gb${i===view?' on':''}"><span>${s.n}</span><i><u style="width:${World.pct(i)}%;background:${World.grad(i)}"></u></i><b>${World.each(i,kg)}kg</b></div>`).join(''));$('gtx').textContent=$t`${v.n}의 어깨 부담은 풀 플란체의 약 ${World.pct(view)}%입니다. 팔을 앞으로 곧게 뻗어 한 손에 ${World.each(view,kg)}kg씩 들고 버티는 힘과 같습니다.`+(view===1?$t(' 무릎을 팔에 기대면 실제로는 더 가볍습니다.'):'');
 if(v.x===null){$('lt').textContent=$t('플란체 린은 발이 체중을 나눠 받으므로 필요한 기울기가 정해져 있지 않습니다. 어깨를 손끝보다 앞으로 보내는 것부터 시작하세요.');setFig($('lean'),POSE.st0,1);return}
 const f=x=>(-.008+.07+.32*x)/.95,L=f(v.x)*cm,arm=.33*cm,a=Math.round(Math.asin(Math.min(1,L/arm))*180/Math.PI);
 $('lt').innerHTML=view===1?$t`어깨가 손목보다 약 <b>${Math.round(L)}cm</b> 앞에 와야 균형이 잡힙니다. 팔을 굽히는 자세라 실제 위치는 차이가 클 수 있습니다.`:$t`어깨가 손목보다 약 <b>${Math.round(L)}cm</b> 앞, 팔은 수직에서 약 <b>${a}도</b> 기울어야 균형이 잡힙니다.${view<6?$t` 다음 단계는 약 ${Math.round((f(S[view+1].x)-f(v.x))*cm)}cm 더 필요합니다.`:''}`;
 const p=POSE['st'+view],r=109*Math.PI/180;if(view===1)return setFig($('lean'),p,1);
 const nx=160-109*Math.sin(a*Math.PI/180),ny=225-109*Math.cos(a*Math.PI/180),dx=nx-p.s[0],dy=ny-p.s[1],mv=q=>q.map((c,i)=>c+(i%2?dy:dx));setFig($('lean'),{s:mv(p.s),p:mv(p.p),l:p.l.map(mv)},1);
}
function drawLib(){const of=$('onlyf').checked,op=new Set([...document.querySelectorAll('#lib details[open]')].map(e=>e.dataset.i));const q=$('find').value.trim().toLowerCase(),t=$('part').value;html('lib',Object.keys(X).filter(i=>(!t||X[i].t===t)&&X[i].n.toLowerCase().includes(q)&&(!of||pf.fav[i])).map(i=>$t`<details class="fix" data-i="${i}"${op.has(i)?' open':''}><summary>${th(i)}${X[i].n}<span>${pf.fav[i]?$t('즐겨찾기'):X[i].t}</span></summary>${how(i)}<p class="dim" style="margin-top:10px">쓰는 근육: ${X[i].m.map(m=>MU[m]).join(', ')}</p><div class="row" style="margin-top:10px"><button data-fav="${i}">${pf.fav[i]?$t('즐겨찾기 빼기'):$t('즐겨찾기')}</button><button data-put="${i}">운동에 넣기</button></div></details>`).join('')||$t('<p>맞는 동작이 없습니다. 이름을 바꾸거나 즐겨찾기 표시를 확인하세요.</p>'))}
function line2(t,g){const W=340,H=150,L=8,R=30,T=14,B=22,mx=Math.max(g,...t.map(r=>+r.sec))*1.12,a=t[0].at,z=t.at(-1).at,x=r=>t.length<2||z===a?W/2:L+(r.at-a)/(z-a)*(W-L-R),y=v=>H-B-v/mx*(H-B-T),pt=t.map(r=>x(r).toFixed(1)+' '+y(r.sec).toFixed(1)),l=t.at(-1);
 return `<svg viewBox="0 0 ${W} ${H}" class="gr" role="img" aria-label="${t.map(r=>md(r.at)+' '+$t`${+r.sec}초`).join(', ')}"><path class="g" d="M0 ${y(g).toFixed(1)}H${W}"/><text x="0" y="${(y(g)-5).toFixed(1)}">${$t`목표 ${g}초`}</text>${t.length>1?`<path class="f" d="M${pt.join('L')}L${x(l).toFixed(1)} ${H-B}L${x(t[0]).toFixed(1)} ${H-B}Z"/><path class="l" d="M${pt.join('L')}"/>`:''}${t.map((r,i)=>`<circle cx="${x(r).toFixed(1)}" cy="${y(r.sec).toFixed(1)}" r="${i===t.length-1?4.5:3}" class="${r.sec>=g&&clean(r)?'ok':''}"/>`).join('')}<text class="v" x="${Math.min(W-2,x(l)+16).toFixed(1)}" y="${(y(l.sec)-10).toFixed(1)}" text-anchor="end">${$t`${+l.sec}초`}</text><text x="${x(t[0]).toFixed(1)}" y="${H-5}" text-anchor="${t.length>1?'start':'middle'}">${md(a)}</text>${t.length>1&&md(a)!==md(z)?`<text x="${x(l).toFixed(1)}" y="${H-5}" text-anchor="middle">${md(z)}</text>`:''}</svg>`}
// 카메라로 남긴 사진: 처음과 가장 최근
const urls={};let cmpK='';async function compare(){if(!window.Cam)return;const l=tests(stage).filter(r=>r.shot),k=l.map(r=>r.id).join();if(k===cmpK&&k)return;cmpK=k;const has=[];for(const r of l.length>1?[l[0],l.at(-1)]:l){try{const b=urls[r.id]||await Cam.shots.get(r.id);if(b)has.push([r,urls[r.id]??=URL.createObjectURL(b)])}catch{}}if(cmpK!==k)return;
 html('cmp',has.length?`<h3>${has.length>1?$t('처음과 지금'):$t('첫 사진')}</h3><div>${has.map(([r,u])=>`<figure><img alt="${esc(S[r.stage].n)}" src="${u}"><figcaption>${md(r.at)}<b>${$t`${+r.sec}초`}</b>${r.score?$t`${+r.score}점`:''}</figcaption></figure>`).join('')}</div>${has.length<2?`<p class="dim">${$t('다음에 재면 나란히 비교해 보여 줍니다.')}</p>`:''}`:'')}
function insight(){const o=[],t=tests(stage),s=S[stage],b=best(stage);
 if(!t.length)o.push($t`${s.n} 최대 홀드를 아직 재지 않았습니다. 재고 나면 훈련 시간이 내 기록에 맞춰집니다.`);
 else{if(ago(t.at(-1).at)>=14)o.push($t('마지막 측정이 2주 지났습니다. 쉬고 난 날 다시 재보세요.'));
  const old=t.filter(r=>ago(r.at)>=21);if(old.length&&t.length>=3&&b<=Math.max(...old.map(r=>r.sec))&&passed(stage)<2)o.push($t('3주 넘게 최고 기록이 그대로입니다. ')+s.stuck);
  const f=t[0],l=t.at(-1),dd=(day(l.at)-day(f.at))/DAY;if(dd>=14&&l.sec>f.sec&&l.sec<s.g)o.push($t`${Math.round(dd)}일 동안 ${f.sec}초에서 ${l.sec}초로 늘었습니다. 기준까지 ${+(s.g-l.sec).toFixed(1)}초 남았습니다.`)}
 if(tired())o.push($t('최근 두 번의 훈련이 한계에 가까웠습니다. 하루 더 쉬는 것도 좋습니다.'));
 return o}
function drawLog(){
 const c=S[stage],w7=sess().filter(r=>ago(r.at)<7);
 dress();$('airn').textContent=dur(air());
 html('nums',[[w7.length+(LANG==='en'?'':'회'),$t('최근 7일 훈련')],[Math.round(w7.reduce((a,r)=>a+(+r.hold||0),0))+$t('초'),$t('최근 7일 플란체 홀드')],[best(stage)+$t('초'),c.n+$t(' 최고')]].map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join(''));
 html('insight',insight().map(t=>`<p style="margin-top:14px">${esc(t)}</p>`).join(''));
 $('th').textContent=$t`${c.n}. 몸을 푼 뒤 한 번, 목표 ${c.g}초. 영상을 찍으면 자세를 확인하기 쉽습니다.`;$('f1t').textContent=stage===1?$t('두 발이 끝까지 떠 있었다'):$t('팔꿈치가 끝까지 펴져 있었다');
 const t=tests(stage).slice(-8),mx=Math.max(c.g,...t.map(r=>+r.sec));$('ct').textContent=$t`${c.n} 변화 (목표 ${c.g}초)`;
 html('chart',t.length?line2(t,c.g)+$t('<p class="dim" style="margin-top:8px"><small>붉은색은 깨끗한 자세로 기준을 넘긴 기록</small></p>'):$t('<p style="margin-top:8px">첫 기록을 재면 여기에 변화가 쌓입니다.</p>'));
 const p=passed(stage);html('tmsg',p>1&&stage<6?$t`기준을 두 번 넘겼습니다. <button id="up" class="go">${S[stage+1].n} 시작</button>`:p>1?$t('풀 플란체 완성입니다.'):p?$t('기준 통과 1번. 다른 날 한 번 더 넘기면 다음 단계입니다.'):'');
 compare();drawStats();
 html('bests',S.map((s,i)=>$t`<div class="bar" style="grid-template-columns:104px minmax(0,1fr) 72px"><span>${s.n}</span><i class="${passed(i)>1?'ok':''}" style="width:${Math.min(100,best(i)/s.g*100)}%"></i><b>${best(i)}/${s.g}초</b></div>`).join(''));
 const al=[...recs].sort((a,b)=>b.at-a.at);html('log',al.slice(0,shown).map(r=>$t`<div><span>${line(r)}</span><span style="flex:none">${r.type==='session'&&Object.keys(G(r)).length?$t`<button data-again="${esc(r.id)}">다시 하기</button>`:''}<button data-del="${esc(r.id)}">삭제</button></span></div>`).join('')||$t('<p>아직 기록이 없습니다. 오늘 훈련을 저장하면 여기에 남습니다.</p>'));$('more').hidden=al.length<=shown;$('copy').disabled=!al.length;
}
const det=r=>{const g=Object.entries(G(r)).filter(([i])=>X[i]);return g.length?g.map(([i,v])=>X[i].n+' '+v.join('·')+(X[i].k==='h'?$t('초'):$t('회'))).join(', '):r.detail||''};
const hnd=r=>HAND[r.hand]&&r.type==='test'?$t`, 손끝 ${HAND[r.hand][1]}`:'';
const line=r=>`${md(r.at)} ${r.beg?$t('가볍게 ')+esc(BEG[r.beg-1]?.n):r.custom?esc(X[r.cam]?$t`카메라 ${X[r.cam].n}`:r.name||$t('직접 만든')):S[r.stage]?.n||''} ${r.type==='test'?$t`최대 홀드 ${esc(r.sec)}초${r.score?$t`, ${esc(r.score)}점`:r.form>=0&&r.form<3?$t` (자세 ${esc(r.form)}/3)`:''}${hnd(r)}`:$t`${r.easy?$t('회복 훈련'):$t('훈련')} ${esc(r.sets)}세트${r.rpe?$t`, 힘든 정도 ${esc(r.rpe)}`:''}${det(r)?`<br><small class="dim">${esc(det(r))}</small>`:''}${r.memo?`<br><small>${esc(r.memo)}</small>`:''}`}`;
function drawSet(){cal();for(const k of['days','mins','rest','snd','pace'])$(k).value=pf[k];for(const k of['band','bar','pull'])$('q-'+k).checked=!!pf.eq[k];if(document.activeElement!==$('cm'))$('cm').value=pf.cm;if(document.activeElement!==$('kg'))$('kg').value=pf.kg;for(const e of document.querySelectorAll('#v-set select,#v-set .chk input,#cyc,#dgo'))e.disabled=!ready}
const HAND={f:[12,$t('앞'),$t('손목이 가장 많이 꺾입니다. 손목이 뻐근하면 바깥으로 돌리세요.')],o:[75,$t('바깥'),$t('손목이 덜 꺾이고 손바닥 전체로 버틸 수 있습니다. 여기서 시작해 보세요.')],b:[160,$t('뒤'),$t('손목이 뒤집힌 것처럼 보이는 방향입니다. 이두와 팔꿈치 안쪽 힘줄에 부담이 커지니, 턱 플란체가 편해진 뒤 플란체 린으로 5초부터 익히세요.')]};
function draw(){fresh();if(Fig3)Fig3.hand=(HAND[pf.hand]||HAND.o)[0];$('save').disabled=$('add').disabled=!ready;drawSet();drawToday();drawStage();drawLog();drawBuild();inst()}
let toG=0;function tab(){let h=location.hash.slice(1);const sp=h==='step';if(sp)h='stage';if(!$('v-'+h))h='today';$('steps').hidden=sp;$('sdet').hidden=!sp;const nav=h==='moves'?'build':h;$('v-moves').hidden=h!=='moves';for(const a of document.querySelectorAll('#tabs a')){const k=a.hash.slice(1);$('v-'+k).hidden=k!==h;k===nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}if(h==='stage'&&!sp){drawMap();scrollTo(0,Math.max(0,mapY(mine())-innerHeight*.5))}else if(sp&&toG){toG=0;$('gravh').scrollIntoView()}else scrollTo(0,0)}
addEventListener('hashchange',tab);
// 저장
const store=()=>{if(!ls.s('pl-data',{stage,pf,recs}))throw Error()};
const write=f=>{const p=chain.then(f);chain=p.catch(()=>{});return p};
const put=(id,o)=>write(async()=>{if(col)await col.doc(id).set(o);recs=[...recs.filter(x=>x.id!==id),{...o,id}];if(!col)store()});
const FAIL=$t('저장하지 못했습니다. 연결을 확인하고 다시 해보세요.');
const saveProfile=()=>write(async()=>{const o=JSON.parse(JSON.stringify({type:'profile',stage,pf}));if(col)await col.doc('profile').set(o);else store()});
function prefs(){draw();clearTimeout(saveT);$('smsg').textContent='';saveT=setTimeout(()=>saveProfile().then(()=>$('smsg').textContent=$t('저장했습니다.'),()=>$('smsg').textContent=$('msg').textContent=FAIL).finally(()=>saveT=0),600)}
// 닫히기 직전에 미뤄 둔 저장을 끝낸다
const flush=()=>{if(!saveT||!ready)return;clearTimeout(saveT);saveT=0;if(!col)try{store()}catch{}else saveProfile().catch(()=>{})};addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
async function act(b,f,out,m){b.disabled=true;let r=m;try{await f()}catch{r=FAIL}b.disabled=false;draw();if(r)$(out).textContent=r,$(out)._h=null}
const setStage=(i,b,out)=>{const o=stage;return act(b,async()=>{stage=i;pf.mode='pl';try{await saveProfile()}catch(e){stage=o;throw e}view=i},out,out==='dres'?S[i].n+$t(' 단계로 시작합니다.'):'')};
// 타이머: q=[{l이름,s초(null=스톱워치),po자세,c안내,ok(초)}]
function beep(f=880){if(!+pf.snd)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.15;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.18)}catch{}}
// 버티는 동안 음이 올라간다. 바닥을 보고 있어도 얼마나 남았는지 들린다
let tn=null;function tone(k){if(k===null||+pf.snd!==1){if(tn){const t=tn;tn=null;try{t.g.gain.setTargetAtTime(0,ac.currentTime,.05);t.o.stop(ac.currentTime+.3)}catch{}}return}
 try{if(!tn){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';g.gain.value=0;g.gain.setTargetAtTime(.045,ac.currentTime,.3);o.connect(g).connect(ac.destination);o.frequency.value=196;o.start();tn={o,g}}tn.o.frequency.setTargetAtTime(196*2**Math.min(1,k),ac.currentTime,.12)}catch{}}
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
function say(t){if(!+pf.snd)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=LANG==='en'?'en-US':'ko-KR';speechSynthesis.speak(u)}catch{}}
const el=()=>((T.pause||Date.now())-T.at)/1000;
function run(q){try{ac??=new AudioContext();ac.resume()}catch{}clearInterval(T?.id);const s={...q[0]};T={q,s,at:Date.now(),pause:0,old:-1};
 $('tg').textContent=s.g||'';if(s.say)say(s.say);
 $('tm').hidden=false;$('tm').className=s.rest?'rest':s.ok||s.s===null?'work':'rest';$('ts0').innerHTML=s.of?Array.from({length:s.of},(_,i)=>`<i class="${i<s.i||s.rest&&i===s.i?'f':i===s.i?'n':''}"></i>`).join(''):'';buzz(s.rest?60:[40,60,120]);$('tl').textContent=s.l;$('tc').textContent=s.c||'';$('tp').textContent=$t('일시정지');$('tx').textContent=auto?$t('훈련 종료'):$t('그만하기');$('ts').textContent=s.rep?$t('세트 끝내기'):s.s===null||s.ok?$t('내려옴'):$t('건너뛰기');$('t15').hidden=!s.rest;
 const p=POSE[s.po];$('tf').style.display=p?'':'none';if(p)setFig($('tf'),p);{const m=/^st\d$/.exec(s.po),b=m?+s.po[2]:mine();T.sky=b;T.mo=!!m&&b>0;sky('tf',{to:s.rest?Math.max(0,b-.5):b,mo:T.mo,fy:.6,zoom:.94,f:a=>lite($('tm'),a)});if($('tf')._w&&T.mo&&$('tf')._w.a<.03)$('tf')._w.a=.4}T.id=setInterval(tick,100);tick();$('tp').focus()}
function tick(){if(!T||T.pause)return;const e=el(),s=T.s,fr=Math.min(1,e/(s.s||S[stage].g));$('tr').style.strokeDashoffset=s.s===null?100-fr*100:fr*100;$('tbar').style.setProperty('--p',fr);if(!s.rest&&$('tf')._w)$('tf')._w.to=Math.min(6,T.sky+fr*.95);tone(!s.rest&&!s.rep&&(s.ok||s.s===null)?fr:null);if(s.s===null){$('tn').textContent=e.toFixed(1);return}
 const r=Math.max(0,Math.ceil(s.s-e));if(s.rep){const c=Math.min(s.rep,Math.floor(e/s.pc)+1);if(c!==T.old&&e<s.s)beep(600);T.old=c;$('tn').textContent=c}else{if(r!==T.old&&r>0&&r<4)beep(600),buzz(20);if(s.ok&&s.s>=10&&!s.hf&&e>=s.s/2){s.hf=1;say($t('절반'))}if(s.pre&&r!==T.old&&r===5)say($t('준비'));T.old=r;$('tn').textContent=r}if(e>=s.s){beep(1100);next(s.s)}}
function next(sec){const{q,s}=T,ok=s.ok;stop();if(ok&&sec>=1)ok(s.rep?Math.max(1,Math.min(s.rep,Math.round(sec/s.pc))):sec);if(q.length>1)run(q.slice(1));else if(s.end)s.end()}
function stop(){tone(null);clearInterval(T?.id);T=null;$('tm').hidden=true}
$('ts').onclick=()=>{const e=el(),s=T.s;if(s.s===null){$('sec').value=Math.max(.5,Math.floor(e*2)/2);stop();$('tmsg').textContent=$t('시간을 확인하고 자세를 체크한 뒤 기록을 누르세요.');$('tmsg')._h=null}else if(s.ok&&e<1&&!auto)stop();else next(Math.floor(e))};
$('tp').onclick=()=>{if(T.pause){T.at+=Date.now()-T.pause;T.pause=0;$('tp').textContent=$t('일시정지')}else{tone(null);T.pause=Date.now();$('tp').textContent=$t('계속');try{speechSynthesis.cancel()}catch{}}};
$('t15').onclick=()=>{T.s.s+=15;tick()};$('tx').onclick=()=>{const a=auto,s=T.s,e=Math.floor(el());stop();if(s.ok&&e>=1)s.ok(s.rep?Math.max(1,Math.min(s.rep,Math.round(e/s.pc))):e);endAuto();draw();if(a&&Object.keys(dr.done[K()]||{}).length)wrap(false);else cur=null};
function endAuto(){auto=false;try{speechSynthesis.cancel()}catch{}lock?.release?.().catch(()=>{});lock=null}
async function wake(){try{const l=await navigator.wakeLock.request('screen');if(auto)lock=l;else l.release()}catch{}}
document.addEventListener('visibilitychange',()=>{if(auto&&!document.hidden)wake()});
$('auto').onclick=()=>start(null);
$('mode').onclick=e=>{const m=e.target.dataset.mode;if(m&&ready){pf.mode=m;prefs()}};
$('lvup').onclick=e=>{if('fix'in e.target.dataset&&ready){pf.nofix=e.target.dataset.fix;return prefs()}const v=+e.target.dataset.lv;if(!v||!ready)return;if(pf.lv+v>3)pf.mode='pl';else pf.lv=Math.max(0,pf.lv+v);prefs();scrollTo(0,0)};
function start(c){ // 남은 세트를 하나의 타이머 줄로 잇는다. 횟수 운동은 1회 3초 박자
 fresh();cur=c;const k=K(),d=dr.done[k]??={},all=P().flatMap(e=>Array.from({length:e.n},(_,j)=>({e,j}))),todo=all.filter(a=>!(a.e.id+'-'+a.j in d));if(!todo.length)return;
 const name=a=>$t`${X[a.e.id].n} ${a.j+1}세트`,amt=a=>a.e.v+(X[a.e.id].k==='h'?$t('초'):$t('회')),first=todo[0],q=[{l:$t('곧 시작: ')+name(first),s:10,rest:1,pre:1,po:X[first.e.id].po,c:X[first.e.id].how[0],say:`${name(first)}, ${amt(first)}`}];
 todo.forEach((a,i)=>{const m=X[a.e.id],n=todo[i+1],h=m.k==='h',g=$t`전체 ${all.indexOf(a)+1}/${all.length}세트`;
  q.push({l:`${name(a)}, ${amt(a)}`,g,i:all.indexOf(a),of:all.length,s:h?a.e.v:a.e.v*pf.pace,pc:pf.pace,rep:h?0:a.e.v,po:m.po,c:m.how.at(-1),say:$t('시작'),ok:v=>{d[a.e.id+'-'+a.j]=v;keep();draw()},end:n?0:finish});
  if(n)q.push({l:$t('휴식'),g,i:all.indexOf(a),of:all.length,s:restOf(a.e),rest:1,pre:1,po:X[n.e.id].po,c:$t`다음: ${name(n)}, ${amt(n)}. ${X[n.e.id].how[0]}`,say:$t`휴식. 다음은 ${name(n)}, ${amt(n)}`})});
 auto=true;wake();run(q)}
const K=()=>cur?cur.k:key(),P=()=>cur?cur.pl:plan();
const BD=()=>{const l=sess(),ds=[...new Set(l.map(r=>day(r.at)))].sort((a,b)=>a-b),h=l.reduce((a,r)=>a+(+r.hold||0),0),w=Math.max(0,...ds.map(d=>ds.filter(x=>x>=d&&x<d+7*DAY-DAY/2).length)),wk=new Set(ds.map(d=>{const q=new Date(d);return Math.round((day(new Date(q.getFullYear(),q.getMonth(),q.getDate()-q.getDay())))/(7*DAY))})),run=Math.max(0,...[...wk].map(x=>{let n=1;while(wk.has(x+n))n++;return n})),ps=S.filter((_,i)=>passed(i)>1).length;
 return [['1',$t('첫 훈련'),l.length,1],['3',$t('한 주 3일'),w,3],['10',$t('훈련 10번'),l.length,10],[$t('4주'),$t('4주 연속'),run,4],[$t('측정'),$t('첫 측정'),recs.some(r=>r.type==='test')?1:0,1],[$t('10분'),$t('홀드 10분'),Math.floor(h/60),10],[$t('통과'),$t('첫 단계 통과'),ps,1],['50',$t('훈련 50번'),l.length,50]].map(b=>({k:b[0],n:b[1],v:Math.min(b[2],b[3]),g:b[3],ok:b[2]>=b[3]}))};
let lastRec=null;
function confetti(){$('conf').innerHTML=Array.from({length:26},(_,i)=>{const a=Math.PI*(1+i/25),d=110+Math.random()*130;return `<i style="background:${['var(--hot)','var(--ink)','var(--far)'][i%3]};--x:${Math.round(Math.cos(a)*d)}px;--y:${Math.round(Math.sin(a)*d*.7+90)}px;--r:${Math.round(Math.random()*540)}deg"></i>`}).join('')}
const count=(e,to,u)=>{if(still.matches||!to){e.textContent=to+u;return}const t0=performance.now(),f=n=>{const k=Math.min(1,(n-t0)/700);e.textContent=Math.round(to*(1-(1-k)**3))+u;if(k<1)requestAnimationFrame(f)};e.textContent=to+u;requestAnimationFrame(f)};
async function wrap(full){ // 저장한 뒤 요약을 보여준다
 const c=cur,was=BD().filter(b=>b.ok).map(b=>b.n);lastRec=null;await save();cur=null;const o=lastRec;
 $('sh').textContent=!o?$t('저장하지 못했습니다'):full?$t('훈련 완료'):$t('여기까지도 충분합니다');$('sp').textContent=o?(full?$t('끝까지 해냈습니다.'):$t('한 만큼 저장했습니다.')):$t('연결을 확인하고 오늘 화면에서 다시 저장하세요.');$('sq').hidden=!o;
 if(o){const rep=Object.entries(o.g).filter(([i])=>X[i]?.k==='r').reduce((a,[,v])=>a+v.reduce((x,y)=>x+y,0),0),hs=Object.entries(o.g).filter(([i])=>X[i]?.k==='h').reduce((a,[,v])=>a+v.reduce((x,y)=>x+y,0),0),q=[[o.sets,'',$t('세트')],[rep,LANG==='en'?'':'회',$t('반복')],[hs,$t('초'),$t('버틴 시간')]],up=airOf(o),i=o.beg||o.custom&&!up?mine():o.stage;$('sair').hidden=!up;$('sair').textContent=up?$t`공중에 ${dur(Math.round(up))} 떠 있었습니다. 지금까지 모두 ${dur(air())}입니다.`:'';if(Fig3)Fig3.render($('sc'),POSE['st'+i],POSE['st'+i],{yaw:.5,w:720,h:380,alt:i,mo:i,fy:.52,zoom:.82});
  $('sn').innerHTML=q.map(x=>`<div><b></b>${x[2]}</div>`).join('');[...$('sn').querySelectorAll('b')].forEach((e,i)=>count(e,q[i][0],q[i][1]));
  const nw=BD().filter(b=>b.ok&&!was.includes(b.n));$('sb').innerHTML=nw.map(b=>$t`<p>새 배지: ${b.n}</p>`).join('');for(const b of $('sr0').children)b.setAttribute('aria-pressed','false');if(full||nw.length)confetti();else $('conf').innerHTML=''}else{$('sn').innerHTML=$('sb').innerHTML=$('conf').innerHTML=''}
 $('snx').textContent='';$('snd2').textContent=o&&!o.custom?$t`다음 훈련은 ${nextDay()}쯤이 좋습니다.`:'';$('shr').hidden=!o||!navigator.share;$('sum').dataset.c=c?1:'';$('sum').showModal()}
const LIGHT=new Set(['wrist','cool','wcurl','strad']);
function adapt(o,v){ // 다시 고르면 앞의 조절을 되돌리고 새로 계산한다
 for(const[i,d]of Object.entries(o.auto||{}))pf.adj[i]=(pf.adj[i]||0)-d;
 const by=v<=6?1:v>=10?-1:0,a={};if(by&&!o.easy&&!o.custom)for(const[i,l]of Object.entries(o.g)){if(!X[i]||LIGHT.has(i))continue;
  const d=by*(X[i].k==='h'&&!/^st\d$/.test(i)?3:1),now=pf.adj[i]||0,nx=Math.max(-10,Math.min(15,now+d));if(nx!==now&&Math.max(...l)+d>=1){a[i]=nx-now;pf.adj[i]=nx}}
 return a}
const nextDay=()=>{const n=Math.max(2,Math.round(7/pf.days)),d=new Date(Date.now()+(easy()&&pf.days>3?1:n)*DAY);return DN(d.getDay())};
const say2=(o,v)=>{const k=Object.keys(o.auto||{}),up=v<=6;$('snx').textContent=o.custom||o.easy?'':k.length?$t`다음에는 ${k.slice(0,2).map(i=>X[i].n).join(', ')}${k.length>2?$t` 등 ${k.length}가지`:''}를 조금 ${up?$t('늘립니다'):$t('줄입니다')}.`:v?$t('지금 양이 잘 맞습니다. 다음에도 그대로 갑니다.'):''};
$('sr0').onclick=async e=>{const v=+e.target.dataset.rp;if(!v||!lastRec)return;for(const b of $('sr0').children)b.setAttribute('aria-pressed',b===e.target);const au=adapt(lastRec,v);lastRec={...lastRec,rpe:v,auto:au};say2(lastRec,v);prefs();const{id,...o}=lastRec;if(!o.custom)$('rpe').value=v;try{await put(id,o);draw()}catch{$('sp').textContent=FAIL}};
// 공유용 그림
async function poster(o){if(!Fig3)return null;const up=airOf(o),i=o.stage,c=document.createElement('canvas'),F='"Pretendard Variable",Pretendard,"Noto Sans KR",sans-serif';if(!Fig3.render(c,POSE['st'+i],POSE['st'+i],{yaw:.5,w:1080,h:1350,alt:i,mo:i,fy:.68,zoom:.9}))return null;const g=c.getContext('2d');g.fillStyle=World.lite(i)?'#fff':'#1a1420';g.font='800 96px '+F;g.fillText(S[i].n,64,150);g.font='800 190px '+F;g.fillText(up?dur(Math.round(up)):$t`${o.sets}세트`,56,340);g.font='500 40px '+F;g.fillText(up?$t('오늘 공중에 뜬 시간'):$t('오늘 끝낸 세트'),64,410);g.font='600 40px '+F;g.fillText($t('플란체 코치'),64,470);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));return b&&new File([b],'planche.jpg',{type:'image/jpeg'})}
$('shr').onclick=async()=>{const o=lastRec;if(!o)return;const f=o.beg||o.custom?null:await poster(o).catch(()=>null);navigator.share({...(f&&navigator.canShare?.({files:[f]})?{files:[f]}:{}),title:$t('플란체 코치'),text:$t`플란체 코치에서 ${o.sets}세트를 마쳤습니다. ${o.beg?BEG[o.beg-1].n:o.custom?$t('직접 만든 운동'):S[o.stage].n+$t(' 단계')} 훈련 중!`,...(window.BACKEND?{url:location.origin+location.pathname}:{})}).catch(()=>{})};
$('sx0').onclick=()=>$('sum').close();$('sum').onclose=()=>{if($('sum').dataset.c)location.hash='log'};
async function finish(){endAuto();say($t('훈련 끝. 수고했습니다'));await wrap(true)}
if(window.Cam)$('man').open=false;else $('man').querySelector('summary').hidden=true;
if(window.Cam)for(const i of['camb','camb2']){$(i).hidden=false;$(i).onclick=()=>{if(!ready)return;try{ac??=new AudioContext();ac.resume()}catch{}Cam.open(stage,{say,beep,reps:async(i,n)=>{const id='s'+day(Date.now())+'-cam'+Date.now();try{await put(id,{type:'session',at:Date.now(),stage,custom:true,cam:i,g:{[i]:[n]},easy:false,sets:1,hold:0,detail:$t`${KN[i]} ${n}회`,memo:'',rpe:0})}catch{return FAIL}draw();location.hash='log';return ''},save:async(o,ph)=>{const pb=best(o.stage),was=passed(o.stage),id='t'+Date.now();try{if(ph)await Cam.shots.put(id,ph).then(()=>o.shot=1,()=>{});await put(id,{type:'test',at:Date.now(),hand:pf.hand,...o})}catch{return FAIL}draw();location.hash='log';passUp(o.stage,was);if(o.stage!==stage||passed(stage)===was)$('tmsg').textContent=o.form<3&&o.sec>=S[o.stage].g?$t('기록했습니다. 자세 세 가지를 모두 지켜야 통과로 셉니다.'):pb&&o.sec>pb?$t`최고 기록을 ${+(o.sec-pb).toFixed(1)}초 늘렸습니다.`:$t('기록했습니다.'),$('tmsg')._h=null;return ''}})}}
$('sw').onclick=()=>run([{l:$t('준비'),s:5,po:'st'+stage},{l:$t('최대한 버티기'),s:null,po:'st'+stage,c:$t('자세가 무너지면 바로 내려오세요')}]);
$('ex').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{s:id,adj,swap}=b.dataset;
 if(adj&&ready){pf.adj[adj]=Math.max(-20,Math.min(60,(pf.adj[adj]||0)+ +b.dataset.by));return prefs()}
 if(swap&&ready){const o=opts(swap),now=pick(swap);pf.swap[swap]=o[(o.indexOf(now)+1)%o.length];return prefs()}
 if(!id)return;fresh();const pl=plan(),i=pl.findIndex(x=>x.id===id.slice(0,id.lastIndexOf('-'))),x=pl[i],d=dr.done[key()]??={},m=X[x.id];
 if(id in d){delete d[id];keep();return draw()}
 const ok=v=>{d[id]=v;keep();draw()},left=Array.from({length:x.n},(_,j)=>x.id+'-'+j).some(k=>k!==id&&!(k in d)),nx=left?x:pl[i+1],r={l:$t('휴식'),s:restOf(x),rest:1,po:nx&&X[nx.id].po,c:nx?$t('다음: ')+X[nx.id].n:$t('마지막 세트입니다. 수고했습니다.')};
 if(m.k==='h')run([{l:$t('준비: ')+m.n,s:5,po:m.po,c:m.how[0]},{l:m.n,s:x.v,po:m.po,c:m.how.at(-1),ok},r]);else{ok(x.v);run([r])}};
const save=()=>{const c0=cur,k0=K(),d=dr.done[k0]||{},ks=Object.keys(d);if(!ks.length){$('msg').textContent=$t('완료한 세트가 없습니다. 세트 숫자를 먼저 누르세요.');return}
 const g={};for(const k of ks)(g[k.slice(0,k.lastIndexOf('-'))]??=[]).push(d[k]);
 const o={type:'session',at:Date.now(),stage,g,...(c0?{custom:true,name:c0.name||''}:{}),...(!c0&&!dr.pain&&easy()?{beg:pf.lv+1}:{}),easy:!c0&&!!dr.pain,sets:ks.length,hold:Object.entries(g).filter(([i])=>/^st\d$|^bandh$|^lean2$/.test(i)).reduce((a,[,v])=>a+v.reduce((x,y)=>x+y,0),0),detail:Object.entries(g).map(([i,v])=>`${X[i]?.n} ${v.join('·')}${X[i]?.k==='h'?$t('초'):$t('회')}`).join(', '),memo:c0?'':$('memo').value.trim(),rpe:c0?0:+$('rpe').value||0};
 const old=recs.find(x=>x.id==='s'+dr.day+'-'+k0);if(old?.auto)o.auto=old.auto;
 return act($('save'),async()=>{await put('s'+dr.day+'-'+k0,o);lastRec={...o,id:'s'+dr.day+'-'+k0};if(!c0)dr.saved=k0;keep()},'msg',$t('저장했습니다. 힘든 정도나 메모를 바꾸면 함께 저장됩니다.'))};
$('save').onclick=save;$('rpe').onchange=$('memo').onchange=()=>{if(dr.saved===key())save()};
$('add').onclick=e=>{const v=+$('sec').value;if(!(v>=.5&&v<=300)){$('tmsg').textContent=$t('0.5초에서 300초 사이로 입력하세요.');$('tmsg')._h=null;return}
 const pb=best(stage),wasP=passed(stage),form=['f1','f2','f3'].filter(i=>$(i).checked).length;act(e.target,async()=>{await put('t'+Date.now(),{type:'test',at:Date.now(),stage,sec:v,form,hand:pf.hand});$('sec').value='';for(const i of['f1','f2','f3'])$(i).checked=false;passUp(stage,wasP)},'tmsg',form<3&&v>=S[stage].g?$t('기록했습니다. 자세 세 가지를 모두 지켜야 통과로 셉니다.'):passed(stage)?'':pb&&v>pb?$t`최고 기록을 ${+(v-pb).toFixed(1)}초 늘렸습니다.`:$t('기록했습니다.'))};
$('tmsg').onclick=e=>{if(e.target.id==='up')setStage(stage+1,e.target,'tmsg')};
$('steps').onclick=e=>{const b=e.target.closest('[data-v]');if(b){view=+b.dataset.v;drawStage();location.hash='step'}};
$('hand').onclick=e=>{const h=e.target.dataset.h;if(h&&ready){pf.hand=h;prefs();drawLib()}};
$('pick').onclick=e=>setStage(view,e.target,'sgl');
$('pain').onchange=e=>{dr.pain=e.target.value;stop();keep();draw()};
$('cm').oninput=$('kg').oninput=()=>{lean();lab()};$('kg').onchange=()=>{if(ready){pf.kg=+$('kg').value;prefs()}};$('cm').onchange=()=>{if(ready){pf.cm=+$('cm').value;prefs()}};
for(const k of['days','mins','rest','snd','pace'])$(k).onchange=e=>{pf[k]=+e.target.value;prefs()};
for(const k of['band','bar','pull'])$('q-'+k).onchange=e=>{pf.eq[k]=e.target.checked;prefs()};
$('cyc').onclick=()=>{pf.start=Date.now();prefs()};
html('part',$t('<option value="">전체</option>')+[...new Set(Object.values(X).map(x=>x.t))].map(t=>`<option>${t}</option>`).join(''));$('find').oninput=$('part').onchange=$('onlyf').onchange=drawLib;
html('diag',S.map((s,i)=>$t`<label>${s.n} (초) <input id="dg${i}" type="number" inputmode="decimal" min="0"></label>`).join(''));
$('dgo').onclick=e=>{let r=0,any=false;S.forEach((s,i)=>{const v=+$('dg'+i).value;if(v>0)any=true;if(v>=s.g)r=Math.min(6,i+1)});if(!any){$('dres').textContent=$t('한 가지 이상 적어 주세요. 처음이라면 플란체 린부터 재보세요.');return}setStage(r,e.target,'dres')};
$('more').onclick=()=>{shown+=20;drawLog()};
$('copy').onclick=async()=>{const t=[...recs].sort((a,b)=>a.at-b.at).map(r=>[new Date(r.at).toLocaleDateString(LANG),S[r.stage]?.n,r.type==='test'?$t`최대 홀드 ${r.sec}초`:$t`훈련 ${r.sets}세트`,det(r),r.memo].filter(Boolean).join(' | ')).join('\n');try{await navigator.clipboard.writeText(t);$('copy').textContent=$t('복사했습니다')}catch{$('copy').textContent=$t('복사할 수 없습니다')}setTimeout(()=>$('copy').textContent=$t('전체 복사'),2000)};
$('log').onclick=e=>{const ag=e.target.closest('[data-again]');if(ag)return again(ag.dataset.again);const b=e.target.closest('[data-del]');if(!b)return;if(b.textContent!==$t('정말 삭제')){b.textContent=$t('정말 삭제');$('log')._h=null;return}
 const id=b.dataset.del;act(b,()=>write(async()=>{if(col)await col.doc(id).delete();recs=recs.filter(r=>r.id!==id);if(!col)store();window.Cam?.shots.del(id).catch(()=>{})}),'where')};
const F=['sec','memo','rpe','find','rname',...S.map((_,i)=>'dg'+i)];
window.claude?.hot?.snapshot(()=>({f:Object.fromEntries(F.map(i=>[i,$(i).value])),c:['f1','f2','f3'].filter(i=>$(i).checked)}));
window.claude?.hot?.ready?.(d=>{for(const i of F)if(d?.f?.[i])$(i).value=d.f[i];else if(i==='sec'&&d?.sec)$(i).value=d.sec;for(const i of d?.c||[])$(i).checked=true;drawLib()});
// 아래 만들기, 근육 지도, 히트맵, 운동별 통계는 Workout.cool(MIT)의 구성을 옮긴 것
const DW=[...(LANG==='en'?'SMTWTFS':'일월화수목금토')],DN=d=>(LANG==='en'?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:DW.map(x=>x+'요일'))[d];
function bodyMap(el,cls,btn){el.innerHTML=[0,6].map(i=>`<path class="o" d="${BODY.base[i]}"/>`).join('')+BODY.base.map((d,i)=>i%6||i>6?`<path class="z" d="${d}"/>`:'').join('')+Object.entries(BODY.m).map(([m,p])=>`<g data-m="${m}" ${btn?`role="button" tabindex="0" aria-label="${MU[m]}"`:''}>${btn?'':`<title>${MU[m]}</title>`}${p.map(d=>`<path d="${d}"/>`).join('')}</g>`).join('');paint(el,cls)}
const paint=(el,cls)=>{for(const g of el.querySelectorAll('g')){g.setAttribute('class',cls(g.dataset.m));if(g.getAttribute('role'))g.setAttribute('aria-pressed',cls(g.dataset.m)==='on')}};
// 예전 기록은 세부 내용 글에서 세트를 되살린다
const KN=Object.fromEntries(Object.entries(KO_N).map(([n,i])=>[i,n]));
const byName=KO_N,G=r=>{if(r.g)return r.g;const g={};for(const p of (r.detail||'').split(', ')){const m=/^(.+) ([\d·.]+)(초|회)$/.exec(p);if(m&&byName[m[1]])g[byName[m[1]]]=m[2].split('·').map(Number)}return g};
function drawStats(){
 const w=$('v-log').clientWidth?$('heat').clientWidth:0;if(w){const Z=18,M=3,L=20,n=Math.max(10,Math.min(53,Math.floor((w-L)/(Z+M)))),td=new Date(),c={},te=new Set();
  for(const r of recs){const k=day(r.at);r.type==='test'?te.add(k):c[k]=(c[k]||0)+1}let o=DW.map((x,j)=>j%2?`<text x="0" y="${18+j*(Z+M)+13}">${x}</text>`:'').join(''),pm=-1;
  for(let i=0;i<n;i++)for(let j=0;j<7;j++){const d=new Date(td.getFullYear(),td.getMonth(),td.getDate()-td.getDay()-(n-1-i)*7+j),k=d.getTime();if(k>Date.now())continue;const x=L+i*(Z+M);if(!j&&d.getMonth()!==pm){pm=d.getMonth();if(d.getDate()<8||!i&&d.getDate()<20)o+=`<text x="${x}" y="11">${LANG==='en'?d.toLocaleDateString('en',{month:'short'}):pm+1+'월'}</text>`}
   o+=`<rect data-d="${k}" x="${x}" y="${18+j*(Z+M)}" width="${Z}" height="${Z}" rx="5" fill="${te.has(k)?'var(--hot)':c[k]?'var(--ink)':'var(--line)'}"/>`}
  $('heat').setAttribute('height',18+7*(Z+M));html('heat',o)}
 const u={};for(const r of sess().filter(r=>ago(r.at)<7))for(const [i,v] of Object.entries(G(r)))X[i]?.m.forEach((m,j)=>u[m]=(u[m]||0)+v.length*(j?.5:1));
 if(!$('lmap').childNodes.length)bodyMap($('lmap'),()=>'');paint($('lmap'),m=>!u[m]?'':u[m]<4?'l1':u[m]<10?'l2':'l3');
 const top=Object.entries(u).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>MU[x[0]]),no=Object.keys(MU).filter(m=>!u[m]);$('ltxt').textContent=top.length?$t`가장 많이 쓴 곳은 ${top.join(', ')}입니다.${no.length?$t` 쉬고 있는 곳: ${no.slice(0,4).join('|').replace(/\w+/g,m=>MU[m]).replaceAll('|',', ')}.`:''}`:$t('훈련을 저장하면 쓴 근육이 진하게 칠해집니다.');
 const ids=[...new Set(sess().flatMap(r=>Object.keys(G(r))))].filter(i=>X[i]),was=$('sx').value;html('sx',ids.map(i=>`<option value="${i}">${X[i].n}</option>`).join('')||$t('<option value="">기록 없음</option>'));if(ids.includes(was))$('sx').value=was;else if(ids.includes('st'+stage))$('sx').value='st'+stage;bars()}
function bars(){const i=$('sx').value,x=X[i],l=x?sess().filter(r=>G(r)[i]&&ago(r.at)<=+$('sr').value).slice(0,12).reverse().map(r=>({at:r.at,v:G(r)[i].reduce((a,b)=>a+ +b,0),b:Math.max(...G(r)[i])})):[],mx=Math.max(1,...l.map(r=>r.v)),un=x?.k==='h'?$t('초'):$t('회');
 html('sbar',l.length?l.map(r=>`<div class="bar"><span>${md(r.at)}</span><i style="width:${r.v/mx*100}%"></i><b>${esc(r.v)}${un}</b></div>`).join('')+$t`<p class="dim" style="margin-top:10px">하루 합계입니다. 한 세트 최고는 ${esc(Math.max(...l.map(r=>r.b)))}${un}입니다.</p>`:$t('<p class="dim" style="margin-top:12px">이 기간에 저장한 훈련이 없습니다.</p>'))}
$('sx').onchange=$('sr').onchange=bars;
$('heat').onclick=e=>{const k=+e.target.dataset.d;if(!k)return;const l=recs.filter(r=>day(r.at)===k);$('hmsg').innerHTML=l.length?l.map(line).join('<br>'):md(k)+$t(' 기록 없음')};
const EQ=[['band',$t('저항 밴드'),$t('걸 곳이 있을 때')],['bar',$t('딥스바 또는 높은 패럴렛'),''],['pull',$t('철봉'),'']];
const amount=i=>{const x=X[i],st=/^st\d$/.test(i)&&best(+i[2]);return st?Math.max(2,Math.round(st*.6)):/^st\d$/.test(i)?5:x.k==='h'?20:8},item=i=>({id:i,n:3,v:amount(i)});
const okFor=i=>has(i)&&(LV[i]||0)<=stage&&!['cool'].includes(i),rnd=a=>a[Math.floor(Math.random()*a.length)];
const cand=(m,not)=>{const a=Object.keys(X).filter(i=>okFor(i)&&!not.includes(i)&&X[i].m.includes(m)),p=a.filter(i=>X[i].m[0]===m),f=p.filter(i=>pf.fav[i]);return f.length?f:p.length?p:a};
function fill(){const l=[];for(let k=0;k<(pf.b.m.length>4?1:2);k++)for(const m of pf.b.m){const i=rnd(cand(m,l.map(x=>x.id)));if(i)l.push({...item(i),m})}const o=pf.b.m;pf.b.list=l.sort((a,b)=>o.indexOf(a.m)-o.indexOf(b.m))}
function drawBuild(){const b=pf.b;for(let i=0;i<3;i++)$('b'+i).hidden=i!==bs;[...$('stp').children].forEach((x,i)=>{x.className=i<bs?'did':'';i===bs?x.setAttribute('aria-current','step'):x.removeAttribute('aria-current')});
 html('beq',$t`<button aria-pressed="true" disabled style="opacity:1">맨몸<span>항상 포함</span></button>`+EQ.map(q=>`<button data-q="${q[0]}" aria-pressed="${!!pf.eq[q[0]]}">${q[1]}<span>${pf.eq[q[0]]?$t('있음'):q[2]||$t('없음')}</span></button>`).join(''));
 if(!$('bmap').childNodes.length)bodyMap($('bmap'),()=>'',1);paint($('bmap'),m=>b.m.includes(m)?'on':'');html('bchips',Object.keys(MU).map(m=>`<button data-m="${m}" aria-pressed="${b.m.includes(m)}">${MU[m]}</button>`).join(''));
 html('blist',b.list.map((e,i)=>{const x=X[e.id],u=x.k==='h'?$t('초'):$t('회'),n=x.n;return $t`<div class="it"><div class="hd">${th(e.id)}<div><b>${n}</b><p>${x.m.map(m=>MU[m]).join(', ')}${!has(e.id)?$t('. 장비가 필요합니다'):''}${(LV[e.id]||0)>stage?$t('. 지금 단계에는 어렵습니다'):''}</p></div><button class="x" data-c="mix" data-i="${i}">섞기</button><button class="x" data-c="del" data-i="${i}">빼기</button></div><div class="row">${[['n',$t('세트'),e.n],['v',u,e.v]].map(q=>$t`<div class="amt"><button data-c="${q[0]}" data-i="${i}" data-by="-1" aria-label="${n} ${q[1]} 줄이기">−</button><span>${esc(q[2])}${q[1]}</span><button data-c="${q[0]}" data-i="${i}" data-by="1" aria-label="${n} ${q[1]} 늘리기">+</button></div>`).join('')}<button class="mv" style="margin-left:auto" data-c="up" data-i="${i}" aria-label="${n} 위로" ${i?'':'disabled'}>↑</button><button class="mv" aria-label="${n} 아래로" data-c="dn" data-i="${i}" ${i<b.list.length-1?'':'disabled'}>↓</button></div></div>`}).join('')||$t('<p style="margin-top:14px">운동이 없습니다. 근육을 고르거나 직접 추가하세요.</p>'));
 $('bgo').textContent=bs<2?$t('다음'):$t`이 운동 시작 (${b.list.reduce((a,e)=>a+e.n,0)}세트)`;$('bgo').disabled=!ready||(bs===2&&!b.list.length);$('rsave').disabled=$('bre').disabled=$('badd').disabled=!ready;
 html('rts',pf.rt.map((t,i)=>$t`<div class="it"><b>${esc(t.name)}</b><p>${t.list.map(e=>X[e.id]?.n).filter(Boolean).join(', ')}</p><div class="row"><button data-r="${i}" data-c="go">시작</button><button data-r="${i}" data-c="ed">고치기</button><button data-r="${i}" data-c="rm">삭제</button></div></div>`).join('')||$t('<p class="dim" style="margin-top:10px">마음에 드는 구성을 저장하면 여기서 바로 시작할 수 있습니다.</p>'));
 const n=new Date(),D7=Array.from({length:7},(_,i)=>new Date(n.getFullYear(),n.getMonth(),n.getDate()-6+i)),dn=new Set(sess().map(r=>day(r.at))),c=D7.filter(d=>dn.has(d.getTime())).length;const gd=Math.max(1,+pf.days),fr=Math.min(1,c/gd);if(!$('goal').firstChild)$('goal').innerHTML=$t('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="v" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><b></b><span>7일 목표</span>');$('goal').querySelector('.v').style.strokeDashoffset=100-fr*100;$('goal').querySelector('.v').style.opacity=c?1:0;$('goal').querySelector('b').textContent=c+'/'+gd;html('bdg',BD().map(b=>`<div class="${b.ok?'y':''}"><b>${b.ok?b.k:b.v+'/'+b.g}</b>${b.n}</div>`).join(''));html('streak',D7.map((d,i)=>`<span class="${dn.has(d.getTime())?'y':''} ${i===6?'t':''}"><i></i>${DW[d.getDay()]}</span>`).join(''));$('streak').setAttribute('aria-label',$t`최근 7일 중 ${c}일 훈련`)}
const go3=i=>{if(i===2&&!pf.b.list.length&&pf.b.m.length)fill();bs=i;$('bmsg').textContent='';prefs()};
$('stp').onclick=e=>{const p=e.target.dataset.p;if(p&&ready)go3(+p)};
$('beq').onclick=e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(q&&ready){pf.eq[q]=!pf.eq[q];prefs()}};
const tog=e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(!m||!ready)return;const l=pf.b.m;l.includes(m)?l.splice(l.indexOf(m),1):l.push(m);pf.b.list=[];prefs()};
$('bmap').onclick=$('bchips').onclick=tog;$('bmap').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(e)}};
$('bre').onclick=()=>{if(!pf.b.m.length){$('bmsg').textContent=$t('근육을 먼저 고르세요.');return}fill();prefs()};
$('blist').onclick=e=>{const b=e.target.closest('button');if(!b||!ready)return;const{c}=b.dataset,i=+b.dataset.i,l=pf.b.list,x=l[i],by=+b.dataset.by;
 if(c==='n')x.n=Math.max(1,Math.min(10,x.n+by));if(c==='v')x.v=Math.max(1,Math.min(180,x.v+by*(X[x.id].k==='h'&&x.v+Math.min(0,by)>=15?5:1)));if(c==='del')l.splice(i,1);if(c==='up')l.splice(i-1,0,l.splice(i,1)[0]);if(c==='dn')l.splice(i+1,0,l.splice(i,1)[0]);
 if(c==='mix'){const m=x.m||X[x.id].m[0],n=rnd(cand(m,l.map(q=>q.id)));if(!n){$('bmsg').textContent=MU[m]+$t(' 운동은 더 바꿀 것이 없습니다.');return}l[i]={...item(n),m}}$('bmsg').textContent='';prefs()};
const begin=(list,name)=>{const l=list.filter((e,i)=>X[e.id]&&list.findIndex(q=>q.id===e.id)===i);if(l.length)start({k:'c'+Date.now(),pl:l.map(e=>({id:e.id,n:e.n,v:e.v})),name})};
$('bgo').onclick=()=>{if(bs===0)return go3(1);if(bs===1){if(!pf.b.m.length){$('bmsg').textContent=$t('근육을 한 곳 이상 고르세요.');return}return go3(2)}begin(pf.b.list)};
$('rsave').onclick=()=>{const n=$('rname').value.trim();if(!n||!pf.b.list.length){$('bmsg').textContent=n?$t('운동을 먼저 추가하세요.'):$t('루틴 이름을 적어 주세요.');return}const t={name:n,list:JSON.parse(JSON.stringify(pf.b.list))},i=pf.rt.findIndex(x=>x.name===n);i<0?pf.rt.push(t):pf.rt[i]=t;$('rname').value='';prefs();$('bmsg').textContent=$t`'${n}' 루틴을 아래에 추가했습니다.`};
$('rts').onclick=e=>{const b=e.target.closest('button');if(!b||!ready)return;const i=+b.dataset.r,t=pf.rt[i];if(b.dataset.c==='go')return begin(t.list,t.name);if(b.dataset.c==='ed'){pf.b.list=JSON.parse(JSON.stringify(t.list));$('rname').value=t.name;bs=2;prefs();return scrollTo(0,0)}if(b.textContent!==$t('정말 삭제')){b.textContent=$t('정말 삭제');$('rts')._h=null;return}pf.rt.splice(i,1);prefs()};
const again=id=>{const r=recs.find(x=>x.id===id);if(!r||!ready)return;pf.b.list=Object.entries(G(r)).filter(([i])=>X[i]).map(([i,v])=>({id:i,n:v.length,v:Math.max(1,Math.round(Math.max(...v)))}));bs=2;prefs();location.hash='build';$('bmsg').textContent=md(r.at)+$t(' 훈련을 불러왔습니다.')};
const addX=i=>{if(!pf.b.list.some(e=>e.id===i))pf.b.list.push(item(i));bs=2;prefs()};
function drawDlg(){const q=$('dq').value.trim().toLowerCase(),m=pf.b.m;html('dl',Object.keys(X).filter(i=>has(i)&&X[i].n.toLowerCase().includes(q)&&!pf.b.list.some(e=>e.id===i)).sort((a,b)=>(!!pf.fav[b]-!!pf.fav[a])||(m.includes(X[b].m[0])-m.includes(X[a].m[0]))).map(i=>$t`<div class="it row sp" style="flex-wrap:nowrap">${th(i)}<div style="flex:1"><b>${X[i].n}</b><p>${X[i].m.map(k=>MU[k]).join(', ')}${(LV[i]||0)>stage?$t`. ${S[LV[i]].n} 단계부터`:''}</p></div><button data-x="${i}" style="flex:none">추가</button></div>`).join('')||$t('<p style="margin-top:14px">추가할 동작이 없습니다.</p>'))}
$('badd').onclick=()=>{$('dq').value='';drawDlg();$('dlg').showModal()};$('dq').oninput=drawDlg;$('dx').onclick=()=>$('dlg').close();
$('dl').onclick=e=>{const i=e.target.dataset.x;if(i){addX(i);drawDlg()}};
$('lib').onclick=e=>{const{fav,put:p}=e.target.dataset;if(!ready)return;if(fav){pf.fav[fav]=!pf.fav[fav];prefs();drawLib()}if(p){addX(p);e.target.textContent=$t('넣었습니다');$('lib')._h=null}};
for(const b of $('lang').querySelectorAll('button')){b.setAttribute('aria-pressed',b.dataset.l===LANG);b.onclick=()=>b.dataset.l!==LANG&&setLang(b.dataset.l)}$('lng').value=LANG;$('lng').onchange=async e=>{const l=e.target.value;try{if(saveT){clearTimeout(saveT);saveT=0;await saveProfile()}await chain}catch{}setLang(l)};
$('priv').hidden=!window.BACKEND;$('lic').textContent=LICENSE_TXT;addEventListener('hashchange',drawStats);const heatRO=new ResizeObserver(()=>drawStats());heatRO.observe($('v-log'));
const loadPf=p=>{const c=JSON.parse(JSON.stringify(p||{}));pf={...DEF,...c,eq:{...c.eq},adj:{...c.adj},swap:{...c.swap},fav:{...c.fav},b:{m:[],list:[],...c.b},rt:c.rt||[]}};
function local(){const d=ls.g('pl-data')||{};stage=view=S[d.stage]?d.stage:0;loadPf(d.pf);recs=d.recs||[];ready=true;draw()}
// 처음 온 사람에게 네 가지만 묻고 시작점을 정한다
const OB=[{k:'p',q:$t('푸시업을 몇 개 할 수 있나요?'),d:$t('바닥에서 자세를 지키며 할 수 있는 만큼입니다.'),o:[['0',$t('아직 어렵습니다')],['1',$t('1~4개')],['2',$t('5~14개')],['3',$t('15개 이상')]]},
 {k:'s',q:$t('이 중 해낸 자세가 있나요?'),d:$t('가장 어려운 것 하나를 고르세요.'),if:a=>a.p==='3',o:[['',$t('아직 없습니다')],['1',$t('플란체 린 30초')],['2',$t('프로그 스탠드 30초')],['3',$t('턱 플란체 15초')]]},
 {k:'d',q:$t('일주일에 며칠 할까요?'),d:$t('지킬 수 있는 만큼이 가장 좋습니다. 나중에 바꿀 수 있습니다.'),o:[['2',$t('2일, 가볍게')],['3',$t('3일, 추천')],['4',$t('4일, 열심히')]]},
 {k:'e',q:$t('집에 있는 장비를 고르세요'),d:$t('없어도 됩니다. 있는 장비에 맞춰 동작을 바꿉니다.'),m:1,o:[['pull',$t('철봉')],['bar',$t('딥스바 또는 높은 패럴렛')],['band',$t('저항 밴드')]]},
 {k:'h',q:$t('지금 아픈 곳이 있나요?'),d:$t('그곳에 부담이 되는 동작을 오늘 훈련에서 뺍니다.'),o:[['',$t('없습니다')],['wrist',$t('손목')],['elbow',$t('팔꿈치')],['shoulder',$t('어깨')]]}];
let ob=null;const obs=()=>OB.filter(q=>!q.if||q.if(ob.a));
function drawOb(){const l=obs(),q=l[ob.i],oa=Math.min(6,ob.i*1.3);$('ob').style.background=World.grad(oa);lite($('ob'),oa);$('obp').innerHTML=l.map((_,i)=>`<i class="${i<=ob.i?'on':''}"></i>`).join('');$('obb').hidden=!ob.i;
 if(!q){const pl=plan(),min=Math.max(1,Math.round(pl.reduce((a,e)=>a+e.n*((X[e.id].k==='h'?e.v+5:e.v*pf.pace)+restOf(e)),0)/60));$('obq').textContent=$t('준비됐습니다');$('obd').textContent=dr.pain?$t`오늘은 ${PAIN[dr.pain][0]}에 부담이 없는 회복 훈련입니다. 아프면 바로 멈추세요.`:$t('처음에는 쉽게 느껴지는 정도가 맞습니다. 끝나고 힘든 정도를 고르면 다음 양이 바뀝니다.');
  $('obo').innerHTML=$t`<dl><div><dt>시작점</dt><dd>${easy()?BEG[pf.lv].n:S[stage].n}</dd></div><div><dt>목표</dt><dd>일주일에 ${pf.days}일</dd></div><div><dt>오늘</dt><dd>${pl.length}가지, 약 ${min}분</dd></div></dl>`;$('obn').textContent=$t('첫 훈련 시작');$('obn').hidden=false;$('obs').textContent=$t('먼저 둘러보기');$('obq').focus();return}
 $('obq').textContent=q.q;$('obd').textContent=q.d;$('obs').textContent=$t('건너뛰기');$('obo').innerHTML=q.o.map(([v,t])=>`<button data-o="${v}" aria-pressed="${q.m?(ob.a[q.k]||[]).includes(v):ob.a[q.k]===v}">${t}</button>`).join('');$('obn').hidden=!q.m;$('obn').textContent=$t('다음');$('obq').focus()}
function obApply(){const a=ob.a,p=+a.p;if(p<3||!a.s){pf.mode='easy';pf.lv=p;stage=view=0}else{pf.mode='pl';stage=view=+a.s}pf.days=+a.d;pf.eq={};for(const k of a.e||[])pf.eq[k]=true;pf.ob=1;dr.pain=a.h||'';keep();prefs();drawLib()}
const obStep=()=>{ob.i++;if(ob.i>=obs().length)obApply();drawOb()};
const obClose=()=>{pf.ob=1;ob=null;$('ob').hidden=true;for(const e of[document.querySelector('main'),$('tabs')])e.inert=false;document.documentElement.classList.remove('gated');prefs()};
function welcome(){if(pf.ob||recs.length||stage||pf.mode||$('gate').hidden===false)return;ob={i:0,a:{}};$('ob').hidden=false;for(const e of[document.querySelector('main'),$('tabs')])e.inert=true;document.documentElement.classList.add('gated');drawOb()}
$('obo').onclick=e=>{const b=e.target.closest('[data-o]');if(!b||!ob)return;const q=obs()[ob.i],v=b.dataset.o;if(q.m){const s=new Set(ob.a[q.k]);s.has(v)?s.delete(v):s.add(v);ob.a[q.k]=[...s];b.setAttribute('aria-pressed',s.has(v))}else{ob.a[q.k]=v;if(q.k==='p'&&v!=='3')delete ob.a.s;obStep()}};
$('obb').onclick=()=>{ob.i--;drawOb()};$('obs').onclick=()=>{obClose();scrollTo(0,0)};$('obn').onclick=()=>{if(ob.i<obs().length)return obStep();obClose();location.hash='today';start(null)};
// 캘린더 앱이 알림을 맡는다
function cal(){const D={2:[1,4],3:[1,3,5],4:[1,2,4,5]}[pf.days]||[1,3,5],n=new Date();while(!D.includes(n.getDay())||n<=Date.now())n.setDate(n.getDate()+1);const z=(h,m)=>`${n.getFullYear()}${String(n.getMonth()+1).padStart(2,'0')}${String(n.getDate()).padStart(2,'0')}T${h}${m}00`;
 $('cal').href='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:$t('플란체 훈련'),dates:z('19','00')+'/'+z('19','30'),recur:'RRULE:FREQ=WEEKLY;BYDAY='+D.map(d=>['SU','MO','TU','WE','TH','FR','SA'][d]).join(','),details:window.BACKEND?location.origin+location.pathname:$t('플란체 코치를 열고 오늘 훈련을 시작하세요.')});$('cald').textContent=$t`${D.map(DN).join(', ')} 저녁 7시로 채워집니다. 저장하기 전에 바꿀 수 있습니다.`}
// 첫 화면: 로그인하면 내 계정에, 게스트면 이 기기에만 저장한다
const gate=on=>{$('gate').hidden=!on;for(const e of[document.querySelector('main'),$('tabs')])e.inert=on;document.documentElement.classList.toggle('gated',on)};
const gmsg=(t,busy)=>{$('gmsg').textContent=t;$('gin').disabled=!!busy;$('gin').textContent=busy?$t('로그인하는 중'):window.BACKEND?.label||$t('로그인')};
const seat=(w,m)=>{who=w;loadDr();$('who').textContent=w==='guest'?$t('게스트'):$t('로그인됨');$('where').textContent=m;$('out').textContent=w==='guest'?$t('로그인하기'):$t('로그아웃');wipeL();move()};
const guestRecs=()=>{const h=new Set(recs.map(x=>x.id));return who==='me'&&ready?(ls.g('pl-data')?.recs||[]).filter(x=>x?.id&&!h.has(x.id)):[]};
function move(){const n=guestRecs().length;$('mv').hidden=!n;$('mv').textContent=$t`게스트 기록 ${n}개를 내 계정으로 가져오기`}
function guest(){lgn++;off?.();off=null;col=null;ls.s('pl-in','guest');local();seat('guest',$t('기록이 이 기기의 브라우저에만 저장됩니다.'));view=stage;gmsg('');gate(false);draw();tab();welcome()}
async function login(auto){
 const me=++lgn,live=()=>me===lgn,fail=t=>{if(!live())return;lgn++;off?.();off=null;gmsg(t);gate(true)};
 gmsg('',true);const slow=setTimeout(()=>{if(live())$('gmsg').textContent=$t('연결이 오래 걸리고 있습니다. 기다리거나 게스트로 시작할 수 있습니다.')},8000);
 const use=n=>window.BACKEND?window.BACKEND.use(n,auto===true):window.claude?.use?window.claude.use(n):null,bad=$t('기록을 불러오지 못했습니다. 연결을 확인하고 다시 로그인하세요.');
 try{const [db,u]=await Promise.all([use('db'),use('user')]);const id=u&&await u.id();if(!live())return;
  if(auto===true&&window.BACKEND&&!id)return fail('');if(!db||!id)return fail($t('여기서는 로그인할 수 없습니다. Claude 앱에서 열거나 게스트로 시작하세요.'));
  const c=db.collection('data/users/'+id);let first=true;
  const un=c.onSnapshot(s=>{if(!live()||first&&s.metadata?.fromCache)return;clearTimeout(slow);const a=s.docs.map(d=>({...d.data(),id:d.id})),p=a.find(x=>x.id==='profile');
   if(first||!saveT){stage=S[p?.stage]?p.stage:0;loadPf(p?.pf)}recs=a.filter(x=>x.type==='test'||x.type==='session');col=c;ready=true;
   if(first){first=false;view=stage;ls.s('pl-in','me');seat('me',$t('기록은 내 계정에 비공개로 저장됩니다.'));gmsg('');gate(false);tab();draw();welcome()}else{move();draw()}},()=>{clearTimeout(slow);if(first)fail(bad);else if(live())$('where').textContent=$('msg').textContent=$t('연결이 끊겼습니다. 페이지를 다시 열어 주세요.')});
  if(live())off=un;else un?.();
 }catch(e){fail(e?.say??bad)}finally{if(!live())clearTimeout(slow)}}
// 기록과 계정 지우기. 두 번 눌러야 지운다
let wipeT=0;$('wipe').onclick=async e=>{const b=e.target;if(!wipeT){b.textContent=$t('한 번 더 누르면 모두 지웁니다');wipeT=setTimeout(()=>{wipeT=0;wipeL()},5000);return}clearTimeout(wipeT);wipeT=0;b.disabled=true;$('omsg').textContent=$t('지우는 중입니다.');
 try{clearTimeout(saveT);saveT=0;const ids=recs.map(r=>r.id);if(col){if(!navigator.onLine)throw{say:$t('인터넷에 연결한 뒤 다시 해보세요.')};const c=col,all=async()=>{for(const i of[...ids,'profile'])await c.doc(i).delete()};if(window.BACKEND)await window.BACKEND.wipe(all);else await all();ls.s('pl-draft',null)}else for(const k of['pl-data','pl-draft-g'])localStorage.removeItem(k);
  for(const i of ids)await window.Cam?.shots.del(i).catch(()=>{});b.disabled=false;ready=false;await logout();gmsg($t('모두 지웠습니다.'))}catch(x){b.disabled=false;wipeL();$('omsg').textContent=x?.say||$t('지우지 못했습니다. 잠시 뒤 다시 해보세요.')}};
const wipeL=()=>$('wipe').textContent=who==='guest'?$t('이 기기의 기록 모두 지우기'):window.BACKEND?$t('기록과 계정 모두 지우기'):$t('기록 모두 지우기');
// 홈 화면에 설치
let ask=null;const solo=matchMedia('(display-mode:standalone)').matches||navigator.standalone,ios=/iPhone|iPad/.test(navigator.userAgent);
function inst(){const can=window.BACKEND&&!solo&&(ask||ios);$('inst').hidden=!can;$('ban').hidden=!(can&&sess().length&&!ls.g('pl-ban'));for(const i of['insd','band'])$(i).textContent=ios?$t('Safari 아래쪽 공유 버튼을 누르고 홈 화면에 추가를 고르세요.'):$t('주소를 치지 않고 아이콘으로 바로 열고, 인터넷이 없어도 쓸 수 있습니다.');for(const i of['insb','banb'])$(i).hidden=ios}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;inst()});addEventListener('appinstalled',()=>{ask=null;inst()});$('insb').onclick=$('banb').onclick=async()=>{const a=ask;ask=null;await a?.prompt();inst()};$('banx').onclick=()=>{ls.s('pl-ban',1);inst()};
async function logout(){
 $('out').disabled=true;$('omsg').textContent='';try{if(saveT){clearTimeout(saveT);saveT=0;await saveProfile()}await chain}catch{$('out').disabled=false;$('omsg').textContent=FAIL;return}$('out').disabled=false;
 lgn++;off?.();off=null;await window.BACKEND?.signOut().catch(()=>{});col=null;ready=false;recs=[];stage=view=0;loadPf();who='';cur=null;lastRec=null;bs=0;shown=12;dr={day:day(Date.now()),done:{},pain:''};
 for(const e of document.querySelectorAll('main input:not([type=checkbox]),main textarea,#rpe'))e.value='';for(const e of document.querySelectorAll('main input[type=checkbox]'))e.checked=false;for(const e of document.querySelectorAll('main [role=status]'))e.textContent='';
 ls.s('pl-in','');gmsg('');location.hash='today';draw();drawLib();gate(true);$('gin').focus()}
$('gin').onclick=login;$('gguest').onclick=guest;$('out').onclick=logout;
$('mv').onclick=async()=>{const b=$('mv'),l=guestRecs(),d=ls.g('pl-data')||{},empty=!recs.length;b.disabled=true;$('omsg').textContent=$t('가져오는 중입니다.');try{for(const{id,...o}of l)await put(id,o);if(empty&&S[d.stage]&&d.stage>stage){stage=view=d.stage;await saveProfile()}$('omsg').textContent=$t`${l.length}개를 가져왔습니다.`}catch{$('omsg').textContent=FAIL}b.disabled=false;move();draw()};
// 폰 상태줄 색을 하늘에 맞춘다
{const old=[...document.querySelectorAll('meta[name=theme-color]')],m=document.createElement('meta');if(old.length){for(const e of old)e.remove();m.name='theme-color';document.head.append(m);const f=()=>{const a=T?$('tf')._w?.a:!$('gate').hidden?$('gf')._w?.a:!$('ob').hidden?null:!$('v-today').hidden&&scrollY<300?$('fig')._w?.a:!$('v-log').hidden&&scrollY<120?mine():null,c=a==null?getComputedStyle(document.body).backgroundColor:World.top(a);if(m.content!==c)m.content=c};f();setInterval(f,400)}}
setFig($('gf'),POSE.st6);{let g0=0;sky('gf',{to:0,from:0,mo:1,fy:.46,zoom:.92,f:(a,t)=>{lite($('gate'),a);const c=$('gf');if(!c._w)return;g0||=t;const u=(t-g0-.8)%19;c._w.to=still.matches?6:u<0?0:u<14?Math.min(6,Math.floor(u/2)+Math.max(0,Math.min(1,(u%2-.7)/1.1))):u<16?6:Math.max(0,6-(u-16)*2.6)}})}$('gf').setAttribute('aria-label',$t('플란체 자세'));loadPf();draw();drawLib();tab();gate(true);{const w=ls.g('pl-in');if(w==='guest')guest();else if(w==='me')login(true)}
}
