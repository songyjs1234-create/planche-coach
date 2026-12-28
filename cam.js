// 카메라로 플란체 자세를 재고 채점한다. 영상은 기기 안에서만 처리한다.
// 관절 찾기: MediaPipe Pose Landmarker(Apache-2.0), 필요할 때만 불러온다
window.Cam=(()=>{
const $=i=>document.getElementById(i),R=180/Math.PI,ramp=(v,bad,good)=>Math.max(0,Math.min(1,(v-bad)/(good-bad)));
const ang=(a,b,c)=>{const x=Math.atan2(a.y-b.y,a.x-b.x)-Math.atan2(c.y-b.y,c.x-b.x),d=Math.abs(x*R)%360;return d>180?360-d:d};
// lm: 0~1로 정규화된 관절 33개. 화면 비율을 되돌린 뒤 옆모습 각도를 잰다
function measure(lm,w,h,st){
 if(!lm)return{see:0};const P=i=>({x:lm[i].x*w,y:lm[i].y*h,v:lm[i].visibility??1}),side=[0,1].map(o=>[11,13,15,23,25,27].map(i=>P(i+o))),vis=l=>l.reduce((a,p)=>a+p.v,0);
 const L=vis(side[0])>=vis(side[1])?side[0]:side[1],O=L===side[0]?side[1]:side[0],[S,E,W,H,K,A]=L;
 if(Math.min(S.v,E.v,W.v,H.v)<.4||(K.v+A.v)/2<.3)return{see:0};
 const torso=Math.hypot(S.x-H.x,S.y-H.y);if(torso<h*.06)return{see:1};
 const inside=[S,E,W,H,K,A].every(p=>p.x>-w*.02&&p.x<w*1.02&&p.y>-h*.02&&p.y<h*1.02);if(!inside)return{see:1};
 const front=Math.abs(side[0][0].x-side[1][0].x)/torso>.85,tilt=Math.atan2(H.y-S.y,Math.abs(H.x-S.x))*R; // +면 엉덩이가 낮다
 const dir=Math.sign(S.x-H.x)||1,arm=Math.hypot(S.x-E.x,S.y-E.y)+Math.hypot(E.x-W.x,E.y-W.y),lean=Math.asin(Math.max(-1,Math.min(1,(S.x-W.x)*dir/arm)))*R;
 const el=ang(S,E,W),leg=l=>Math.min(ang(l[0],l[3],l[4]),ang(l[3],l[4],l[5])),hipA=ang(S,H,K),line=st===4?Math.max(leg(side[0]),leg(side[1])):st===0?Math.min(leg(L),ang(S,H,A)):leg(L);
 const low=Math.max(...[27,28,31,32].map(i=>P(i)).filter(p=>p.v>.3).map(p=>p.y),A.y),up=W.y-S.y>torso*.35&&Math.abs(tilt)<50;
 const on=up&&!front&&(st===0?low>W.y-torso*.4&&lean>6:low<W.y-torso*.12&&(st===1||el>95));
 const sc={};if(st!==1)sc.el=ramp(el,138,162);sc.hip=st===1?ramp(Math.abs(tilt),50,32):st===0?1:ramp(Math.abs(tilt),36,14);if(st===0){sc.line=ramp(line,140,164);sc.lean=ramp(lean,8,22);delete sc.hip}if(st===3)sc.open=ramp(hipA,48,78);if(st>3)sc.line=ramp(line,128,158);
 const v=Object.values(sc);return{see:2,front,on,el,tilt,lean,line,sc,score:v.reduce((a,b)=>a+b,0)/v.length,pts:[S,E,W,H,K,A],opp:O.map(p=>p.v>.5?p:null)}}
// 버틴 구간을 찾는다. 짧은 흔들림(0.5초)은 끊지 않는다
function holder(){let h=null;return{get cur(){return h&&h.last-h.t0>=.3?h.last-h.t0:0},get data(){return h},push(t,m){if(m.on){h??={t0:t,last:t,fr:[]};h.last=t;h.fr.push(m);return null}if(h&&t-h.last>.5){const d=h;h=null;return d.last-d.t0>=1?d:null}return null},end(){const d=h;h=null;return d&&d.last-d.t0>=1?d:null}}}
const avg=(f,k)=>f.reduce((a,m)=>a+m.sc[k],0)/f.length,NAME={el:'팔꿈치 펴기',hip:'엉덩이 높이',line:'몸 일직선',open:'무릎 떼기',lean:'어깨 기울기'};
const CUE={el:()=>'팔꿈치를 끝까지 펴세요',hip:m=>m.tilt>0?'엉덩이를 조금 올리세요':'엉덩이를 조금 내리세요',line:(m,s)=>s?'다리를 더 길게 펴세요':'몸을 일직선으로 펴세요',open:()=>'무릎을 가슴에서 더 떼세요',lean:()=>'어깨를 더 앞으로 기울이세요'};
const worst=sc=>Object.entries(sc).sort((a,b)=>a[1]-b[1])[0];
function sum(d,st){const k=Object.keys(d.fr[0].sc),s=Object.fromEntries(k.map(i=>[i,avg(d.fr,i)])),w=worst(s),m=d.fr.reduce((a,b)=>b.sc[w[0]]<a.sc[w[0]]?b:a);return{sec:Math.floor((d.last-d.t0)*2)/2,s,score:Math.round(k.reduce((a,i)=>a+s[i],0)/k.length*100),lean:Math.round(d.fr.reduce((a,m)=>a+m.lean,0)/d.fr.length),cue:w[1]<.8?CUE[w[0]](m,st):''}}
let LM=null,loading=null,api,st=0,stream=null,loop=0,hold,shot,res,face='user',cueT=0,cnt=0,file='',gen=0,lock=null;
const msg=t=>$('cmsg').textContent=t;
function load(){return loading??=(async()=>{
 const r=await fetch('mp/pose.task');if(!r.ok)throw Error('model');const n=+r.headers.get('content-length')||9398198,rd=r.body.getReader(),b=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)break;b.push(value);got+=value.length;if($('cam')&&!LM)msg($t`처음 한 번만 준비합니다. ${Math.min(99,Math.round(got/n*100))}%`)}
 const buf=new Uint8Array(got);let o=0;for(const x of b){buf.set(x,o);o+=x.length}
 const V=await import(new URL('mp/vision_bundle.mjs',document.baseURI).href),fs={wasmLoaderPath:'mp/vision_wasm_internal.js',wasmBinaryPath:'mp/vision_wasm_internal.wasm'};
 const mk=delegate=>V.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:buf.slice(),delegate},runningMode:'VIDEO',numPoses:1});
 try{LM=await mk('GPU')}catch{LM=await mk('CPU')}return LM})().catch(e=>{loading=null;throw e})}
function build(){if($('cam'))return;const e=document.createElement('div');e.id='cam';e.hidden=true;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',$t('카메라 자세 채점'));
 e.innerHTML=$t`<div id="ctop"><select id="cst" aria-label="재는 자세"></select><button id="cx">닫기</button></div>
<div id="cin"><h1>카메라로 자세 재기</h1><svg viewBox="0 0 320 130" aria-hidden="true"><rect x="58" y="8" width="204" height="114" rx="12"/><path d="M70 98H250M50 65v0"/><g class="b"><path d="M130 96 118 62 178 58M178 58 236 56"/><circle cx="106" cy="54" r="8"/></g></svg><ol><li>폰을 바닥 가까이 세우고 2~3m 떨어집니다.</li><li>카메라에 몸 옆면이 보이게 섭니다.</li><li>자세를 잡으면 저절로 재고, 내려오면 끝납니다.</li></ol><p class="dim">영상은 이 기기 안에서만 분석합니다. 어디에도 보내거나 저장하지 않습니다.</p></div>
<div id="clive" hidden><div id="cbox"><video id="cv" playsinline muted></video><canvas id="co"></canvas></div><div id="chud"><b id="csec">0.0</b><p id="ccue" role="status"></p></div></div>
<div id="cres" hidden><canvas id="cshot" role="img" aria-label="가장 좋았던 순간"></canvas><div class="nums" id="cnum"></div><div id="cbar"></div><p id="ctip"></p><label class="chk"><input type="checkbox" id="cscap"><span>어깨를 누르고 날개뼈를 벌렸다<small class="dim">카메라로는 알 수 없어 직접 확인합니다</small></span></label></div>
<p id="cmsg" role="status"></p><div id="cbtn"><button id="cgo" class="go">카메라 켜기</button><label id="cfl" class="btn">찍어둔 영상으로 재기<input id="cf" type="file" accept="video/*"></label><button id="cflip" hidden>카메라 바꾸기</button><button id="cend" hidden>그만하기</button><button id="csave" class="go" hidden>기록 저장</button><button id="cagain" hidden>다시 하기</button><button id="cshare" hidden>사진 공유</button></div>`;document.body.append(e);
 $('cst').onchange=e=>{st=+e.target.value};$('cx').onclick=close;$('cgo').onclick=()=>live();$('cend').onclick=()=>finish(hold?.end());$('cagain').onclick=()=>file?page('in'):live();$('cflip').onclick=()=>{face=face==='user'?'environment':'user';live()};
 $('cf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)clip(f)};$('csave').onclick=async()=>{const s=res.s,ok=$('cscap').checked,b=$('csave');b.disabled=true;const form=[st===1||s.el>=.7,ok,['hip','line','open'].every(k=>!(k in s)||s[k]>=.6)].filter(Boolean).length;const err=await api.save({stage:st,sec:Math.min(300,res.sec),form,score:res.score});b.disabled=false;err?msg(err):close()};$('cshare').onclick=share;
 e.addEventListener('keydown',e=>{if(e.key==='Escape')close()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)page('in')})}
const show=(...a)=>{for(const i of['cgo','cfl','cflip','cend','csave','cagain','cshare'])$(i).hidden=!a.includes(i)};
function halt(){gen++;cancelAnimationFrame(loop);stream?.getTracks().forEach(t=>t.stop());stream=null;const v=$('cv');v.pause();v.srcObject=null;if(file){v.removeAttribute('src');v.load();URL.revokeObjectURL(file)}lock?.release?.().catch(()=>{});lock=null}
function page(p){halt();if(p==='in')file='';$('cin').hidden=p!=='in';$('clive').hidden=p!=='live';$('cres').hidden=p!=='res';$('cst').disabled=p!=='in';msg('');$('cam').scrollTop=0;if(p==='in')show('cgo','cfl')}
async function live(){page('live');file='';show('cflip','cend');const me=gen;msg($t('카메라를 켜는 중입니다.'));
 try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'None'});const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:face,width:{ideal:960},height:{ideal:720}}});if(me!==gen)return s.getTracks().forEach(t=>t.stop());stream=s;$('cv').srcObject=s;$('clive').classList.toggle('mir',(s.getVideoTracks()[0].getSettings().facingMode||face)==='user');await $('cv').play()}
 catch(e){if(me!==gen)return;page('in');return msg(e.name==='NotAllowedError'?$t('카메라가 막혀 있습니다. 브라우저 주소창 옆 설정에서 카메라를 허용해 주세요.'):e.name==='None'?$t('이 브라우저에서는 카메라를 쓸 수 없습니다. 찍어둔 영상으로 재보세요.'):$t('카메라를 켜지 못했습니다. 다른 앱이 쓰고 있는지 확인하세요.'))}
 try{lock=await navigator.wakeLock?.request('screen')}catch{}
 watch(me,()=>performance.now()/1000)}
async function clip(f){page('live');show('cend');file=URL.createObjectURL(f);const me=gen,v=$('cv');$('clive').classList.remove('mir');v.src=file;msg($t('영상을 여는 중입니다.'));
 try{await new Promise((y,n)=>{v.onloadeddata=y;v.onerror=n;v.load()});if(me!==gen)return}catch{if(me!==gen)return;page('in');return msg($t('이 영상은 열 수 없습니다. 다른 영상으로 해보세요.'))}
 watch(me,()=>v.currentTime)}
async function watch(me,clock){let lm;try{lm=await load()}catch{if(me===gen){page('in');msg($t('자세 인식을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 해보세요.'))}return}
 if(me!==gen)return;hold=holder();shot={n:-1};cueT=cnt=0;let best=null,last=-1,ts=0,begun=false,seen=performance.now();const v=$('cv'),o=$('co');try{lm.detectForVideo(v,ts=performance.now())}catch{}if(me!==gen)return;msg('');if(file)await v.play().catch(()=>{});
 const step=()=>{if(me!==gen)return;if(file&&v.ended){const d=hold.end();if(d&&(!best||d.last-d.t0>best.last-best.t0))best=d;return finish(best)}
  loop=requestAnimationFrame(step);if(v.readyState<2||v.currentTime===last)return;last=v.currentTime;const w=v.videoWidth,h=v.videoHeight;if(o.width!==w||o.height!==h){o.width=w;o.height=h}
  ts=Math.max(ts+1,performance.now());let r;try{r=lm.detectForVideo(v,ts).landmarks[0]}catch{return}const m=measure(r,w,h,st),now=clock();draw(o.getContext('2d'),m,w);const d=hold.push(now,m),c=hold.cur;
  if(c&&!begun){begun=true;cnt=0;shot={n:-1};if(!file){api.beep(1100);api.say($t('시작'))}}
  if(c>.4&&m.on&&m.score>shot.n+.03)snap(v,m,w,h);
  $('csec').textContent=c.toFixed(1);const bad=m.on&&worst(m.sc),cue=bad&&bad[1]<.5?CUE[bad[0]](m,st):'';if(m.see>1)seen=performance.now();
  $('ccue').textContent=$t(m.on?cue||'좋습니다. 그대로 버티세요':m.see<2?(performance.now()-seen>1500||m.see?'머리부터 발끝까지 화면에 들어오게 하세요':''):m.front?'몸 옆면이 보이게 돌아 주세요':'자세를 잡으면 시작합니다');
  if(!file&&c){const n=Math.floor(c/5);if(n>cnt){cnt=n;api.say(String(n*5))}else if(cue&&now-cueT>4&&c>1){cueT=now;api.say($t(cue))}}
  if(!c)begun=false;if(d){if(file){if(!best||d.last-d.t0>best.last-best.t0){best=d;best.shot=shot}begun=false}else{api.beep(600);finish(d)}}};step()}
const BONE=[[2,1],[1,0],[0,3],[3,4],[4,5]];
function draw(g,m,w){g.clearRect(0,0,g.canvas.width,g.canvas.height);if(!m.pts)return;const s=w/160,col=k=>!m.on?'#ecebe8':(k??1)>=.8?'#8fe0b0':(k??1)>=.5?'#f2d479':'#ff8d8d',c=m.sc,cl=[c.el,c.el,c.hip??c.line,c.line??c.open,c.line];g.lineCap='round';g.lineWidth=s*1.1;const l=(a,b,q)=>{if(!a||!b)return;g.strokeStyle=q;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()};g.globalAlpha=.4;BONE.forEach(([a,b])=>l(m.opp[a],m.opp[b],'#ecebe8'));g.globalAlpha=1;BONE.forEach(([a,b],i)=>l(m.pts[a],m.pts[b],col(cl[i])));for(const p of m.pts){g.fillStyle='#0e0f10';g.beginPath();g.arc(p.x,p.y,s*1.5,0,7);g.fill();g.lineWidth=s*.6;g.strokeStyle='#fff';g.stroke()}}
function snap(v,m,w,h){const c=document.createElement('canvas'),q=Math.min(1,900/Math.max(w,h));c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.scale(q,q);g.drawImage(v,0,0,w,h);const o=document.createElement('canvas');o.width=w;o.height=h;draw(o.getContext('2d'),m,w);g.drawImage(o,0,0);shot={n:m.score,c}}
function finish(d){const wasFile=file,sh=d?.shot||shot;page('res');if(!d){page('in');return msg($t('버틴 자세를 찾지 못했습니다. 옆면이 다 보이는지, 고른 자세가 맞는지 확인하세요.'))}file=wasFile;shot=sh;res=sum(d,st);
 const c=$('cshot');c.hidden=!shot.c;if(shot.c){c.width=shot.c.width;c.height=shot.c.height;c.getContext('2d').drawImage(shot.c,0,0)}
 $('cnum').innerHTML=[[$t`${res.sec}초`,$t('버틴 시간')],[$t`${res.score}점`,$t('자세 점수')],[res.lean+'°',$t('어깨 기울기')]].map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('');
 $('cbar').innerHTML=Object.entries(res.s).map(([k,v])=>`<div class="bar"><span>${$t(NAME[k])}</span><i class="${v>=.8?'ok':''}" style="width:${Math.max(3,v*100)}%"></i><b>${Math.round(v*100)}</b></div>`).join('');$('ctip').textContent=$t(res.cue||'고칠 곳이 거의 없습니다. 시간을 늘려 보세요.');$('cscap').checked=false;show('csave','cagain',...(shot.c?['cshare']:[]));$('csave').focus()}
async function share(){const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),s=shot.c,H=1000,k=Math.max(1080/s.width,H/s.height);g.fillStyle='#0e0f10';g.fillRect(0,0,1080,1350);g.save();g.beginPath();g.rect(0,0,1080,H);g.clip();g.drawImage(s,(1080-s.width*k)/2,(H-s.height*k)/2,s.width*k,s.height*k);g.restore();const F='"Pretendard Variable",Pretendard,"Noto Sans KR",sans-serif';g.fillStyle='#ecebe8';g.font='500 54px '+F;g.fillText(S[st].n,60,1100);g.font='200 130px '+F;g.fillText($t`${res.sec}초`,56,1240);g.textAlign='right';g.fillStyle='#cf8490';g.fillText($t`${res.score}점`,1024,1240);g.fillStyle='#96989c';g.font='400 34px '+F;g.fillText($t('플란체 코치'),1020,1100);g.textAlign='left';g.fillText(location.host+location.pathname.replace(/\/(index\.html)?$/,''),60,1310);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9)),f=new File([b],'planche.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='planche.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);msg($t('사진을 저장했습니다.'))}
function close(){page('in');$('cam').hidden=true;document.documentElement.classList.remove('gated');for(const e of[document.querySelector('main'),$('tabs')])e.inert=false;back?.focus?.()}let back;
function open(stage,a){build();api=a;st=stage;back=document.activeElement;$('cst').innerHTML=S.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('');$('cst').value=st;page('in');$('cam').hidden=false;document.documentElement.classList.add('gated');for(const e of[document.querySelector('main'),$('tabs')])e.inert=true;$('cgo').focus()}
return{open,measure,holder,sum}})();
