// 하늘: 고도 0(새벽 땅)에서 6(우주)까지. 단계가 오르면 하늘이 바뀐다
const World=(()=>{
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(c,a=1)=>`rgba(${c.map(Math.round)},${a})`;
 // 위, 가운데, 아래, 해, 먼 구름, 가까운 구름, 기둥
 const K=[['#f3a56c','#f9c48e','#fbe0b4','#fff1cf','#fbd3a4','#fde8cb','#a8553a'],['#f8c066','#fbd58c','#fdebbd','#fff8e0','#fde0a8','#fff4d8','#b8703a'],['#4fa9ee','#8fcdf7','#d3eefc','#fff6d6','#ffffff','#ffffff','#e6eef4'],['#1b66c9','#4c9be8','#a9dbf8','#fff3cc','#e8f5fe','#ffffff','#dbe8f2'],['#0c2f86','#2463c4','#74b8f0','#ffeec2','#a9d2f5','#dcefff','#b9cde4'],['#050b2a','#10307c','#3f86dc','#ffd9a0','#4d86cf','#7fb4ea','#8fa9cc'],['#020309','#050a1c','#0b1e4a','#fff7ea','#0b1e4a','#1a3a78','#9aa9c0']].map(r=>r.map(rgb));
 const at=a=>{a=cl(a,0,6);const i=Math.min(5,Math.floor(a)),t=a-i;return K[i].map((c,j)=>mx(c,K[i+1][j],t))};
 const lite=a=>a>2.45,grad=a=>{const k=at(a);return `linear-gradient(${css(k[0])},${css(k[1])} 55%,${css(k[2])})`};
 let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,ST=Array.from({length:110},()=>[rnd(),rnd(),.4+rnd()*1.3,rnd()*6.3]);
 // 구름: 동그라미를 겹친 납작한 모양 [가로, 고도, 크기, 속도, 모양]
 const SH=[[[0,0,.34],[.34,-.12,.42],[.74,-.02,.32],[1.06,.05,.22]],[[0,.02,.24],[.3,-.1,.34],[.66,-.16,.4],[1.04,-.02,.3],[1.32,.06,.18]],[[0,.04,.2],[.26,-.04,.3],[.6,.02,.24]]];
 const far=[[.05,.9,.30,.006,0],[.72,1.35,.24,.008,2],[.2,1.9,.34,.007,1],[.8,2.25,.28,.009,0],[-.05,2.8,.30,.006,2],[.62,3.1,.36,.008,1],[.1,3.7,.26,.007,0],[.7,4.2,.3,.006,2]];
 const near=[[-.12,1.5,.62,.014,1],[.62,1.75,.55,.017,0],[.2,2.5,.7,.015,1],[-.2,3,.6,.013,0],[.66,3.35,.66,.016,1],[.05,4,.6,.014,0],[.6,4.6,.55,.012,1]];
 function cloud(c,x,y,s,shape,col,al,tint){if(al<=.01)return;c.globalAlpha=al;const gr=c.createLinearGradient(0,y-s*.5,0,y+s*.2);gr.addColorStop(0,css(col));gr.addColorStop(1,tint?css(mx(col,tint,.42)):css(col,.3));c.fillStyle=gr;c.beginPath();const S=SH[shape],b=y+s*.16;for(const[cx,cy,r]of S){c.moveTo(x+(cx+r)*s,y+cy*s);c.arc(x+cx*s,y+cy*s,r*s,0,7)}const w=S[S.length-1];c.rect(x,y,w[0]*s,s*.16);c.fill();
  // 바닥은 평평하게
  c.globalAlpha=1}
 const drift=(x,sp,t)=>{const v=x+t*sp;return((v+.6)%2+2)%2-.6};
 // 구워 둔 그림(gfx.js). 읽히기 전에는 아래의 단순한 하늘을 그린다
 const im={},G={};let on=0,gr=null;const load=g=>Promise.all(['c1','c2','c3','c4','sea','land','earth','stars'].map(k=>new Promise(ok=>{const i=new Image();i.onload=()=>{G[k]=i;ok()};i.onerror=ok;i.src=g[k]}))).then(()=>{on=Object.keys(G).length===8?1:0;for(const k in im)delete im[k]});
 // 구름을 그 고도의 빛깔로 물들인다
 const T={},tint=(k,col)=>{const s=G[k],q=col.map(v=>Math.round(v/6)*6),key=q.join(),e=T[k]=T[k]||{c:document.createElement('canvas')};if(e.k===key)return e.c;e.k=key;const c=e.c;c.width=s.width;c.height=s.height;const x=c.getContext('2d');x.drawImage(s,0,0);if(q.some(v=>v<250)){x.globalCompositeOperation='multiply';x.fillStyle=css(q);x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(s,0,0)}return c};
 const put=(c,k,col,x,y,W,al=1)=>{if(al<=.01)return;const s=tint(k,col);c.globalAlpha=al;c.drawImage(s,x,y,W,W*s.height/s.width);c.globalAlpha=1};
 const glow=(c,x,y,R,st)=>{const g=c.createRadialGradient(x,y,0,x,y,R);for(const[p,v]of st)g.addColorStop(p,v);c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2)};
 const grain=c=>{if(!gr){const n=document.createElement('canvas');n.width=n.height=128;const x=n.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=4}x.putImageData(d,0,0);gr=n}return c.createPattern(gr,'repeat')};
 const sunAt=(w,h,a,fy)=>{const u=a/6;return[w*(.74+.08*u),h*(fy-.13-.10*u)]};
 function sky2(c,w,h,a,t,fy){const k=at(a),W=Math.max(w,h*.72),m=Math.min(w,h*.75),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,css(k[0]));g.addColorStop(.42,css(mx(k[0],k[1],.75)));g.addColorStop(cl(fy+.12),css(k[2]));g.addColorStop(1,css(mx(k[2],k[5],.4)));c.fillStyle=g;c.fillRect(0,0,w,h);
  const sa=cl((a-3.5)/2);if(sa){const s=Math.max(w,h)*1.06;c.globalCompositeOperation='lighter';c.globalAlpha=sa;c.drawImage(G.stars,(w-s)/2-w*.03*Math.sin(t*.02),-s*.03,s,s);c.fillStyle='#fff';for(const[x,y,r,p]of ST.slice(0,26)){c.globalAlpha=sa*Math.max(0,Math.sin(t*(.6+r*.4)+p))*.8;const q=r*m/700;c.beginPath();c.arc(x*w,y*h*.7,q,0,7);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  // 해: 작은 알맹이와 넓은 빛무리
  const[sx,sy]=sunAt(w,h,a,fy),u=a/6,sc=k[3],q=1-.35*u;c.globalCompositeOperation=a>3.2?'lighter':'screen';glow(c,sx,sy,m*1.15*q,[[0,css(sc,.62-.22*u)],[.16,css(sc,.34-.14*u)],[.45,css(sc,.11-.04*u)],[1,css(sc,0)]]);glow(c,sx,sy,m*(.22-.10*u),[[0,'rgba(255,255,255,1)'],[.26,'rgba(255,255,255,1)'],[.34,css(mx(sc,[255,255,255],.5),.75)],[.6,css(sc,.28)],[1,css(sc,0)]]);c.globalCompositeOperation='source-over';
  // 먼 구름
  for(const[x,al,s,sp,sh]of far){const y=h*(fy-.16)+(a-al)*h*.46;if(y<-h*.3||y>h*1.1)continue;const z=['c1','c3','c4','c2'][Math.round(al*10)%4];put(c,z,mx(k[4],[255,255,255],.55),drift(x,sp,t)*w,y,s*W*1.7,cl((6-a)/1.4)*cl((y/h-Math.max(.10,fy-.34))/.12)*.95)}
  // 새벽 산맥
  const ly=h*(fy-.235)+a*h*.42;if(ly<h){const lw=W*1.25;c.globalAlpha=1;c.drawImage(G.land,(w-lw)*.6,ly,lw,lw*.571);const f=c.createLinearGradient(0,ly+lw*.20,0,ly+lw*.571);f.addColorStop(0,css(k[2],0));f.addColorStop(1,css(k[2],1));c.fillStyle=f;c.fillRect(0,ly+lw*.20,w,h)}
  // 구름 바다
  const v=cl((a-.15)/1.1)*cl((5.35-a)/.9);if(v){const y=h*(fy+.155+.10*Math.max(0,a-3)+.13*Math.max(0,1.1-a)),lw=W*1.5,o=((t*.004)%1)*W*.12;c.globalAlpha=v;const f=c.createLinearGradient(0,y-h*.10,0,y+h*.05);f.addColorStop(0,css(k[5],0));f.addColorStop(1,css(mx(k[2],k[5],.5),.8));c.fillStyle=f;c.fillRect(0,y-h*.10,w,h);put(c,'sea',mx(k[5],k[1],.10),(w-lw)/2-o,y-lw*.02,lw,v);put(c,'sea',k[5],(w-lw*1.5)*.35+o*1.6,y+h*.13,lw*1.5,v)}
  // 지구
  const e=cl((a-4.3)/1.7);if(e>0){const lw=Math.max(w*1.32,h*.95),y=h*(1.16-.42*e);c.globalAlpha=cl(e*1.8);c.drawImage(G.earth,(w-lw)*.62-lw*.012*Math.sin(t*.03),y-lw*.107,lw,lw*G.earth.height/G.earth.width);const yb=y-lw*.107+lw*G.earth.height/G.earth.width;if(yb<h){c.fillStyle='#1c2c3c';c.fillRect(0,yb-1,w,h)}c.globalAlpha=1}
  c.fillStyle=grain(c);c.fillRect(0,0,w,h)}
 function fr2(c,w,h,a,t,fy){const k=at(a),W=Math.max(w,h*.72),v=cl((a-.5)/.9)*cl((5.3-a)/.9);
  // 앞 구름이 바위 밑동을 감싼다
  if(v){const y=h*(fy+.30+.05*Math.max(0,1.3-a)),l=[[-.34,.03,.98,'c4',.011],[.42,.0,.86,'c1',-.009],[.02,.12,1.15,'c2',.007]];for(const[x,dy,s,z,sp]of l)put(c,z,k[5],w*x+Math.sin(t*sp*3+x*9)*w*.06,y+dy*h,s*W,v*.97);const f=c.createLinearGradient(0,h*(fy+.36),0,h);f.addColorStop(0,css(k[5],0));f.addColorStop(1,css(mx(k[5],k[2],.25),.85*v));c.fillStyle=f;c.fillRect(0,h*(fy+.36),w,h)}
  // 렌즈에 번지는 햇빛
  const[sx,sy]=sunAt(w,h,a,fy);c.globalCompositeOperation='screen';glow(c,sx,sy,Math.min(w,h*.75)*.8,[[0,css(k[3],.20)],[.4,css(k[3],.07)],[1,css(k[3],0)]]);c.globalCompositeOperation='source-over'}
 // 먼 하늘은 천천히 움직이니 따로 그려 두고 1초에 10번만 고친다
 let kp=null;function back(c,w,h,a,t,fy){if(on){if(!c.canvas.isConnected)return sky2(c,w,h,a,t,fy);const k=[w,h,a,fy].join();if(!kp){kp=document.createElement('canvas')}if(kp.k!==k||kp.o!==c.canvas||Math.abs(t-kp.t)>.1){if(kp.width!==w||kp.height!==h){kp.width=w;kp.height=h}kp.k=k;kp.t=t;kp.o=c.canvas;sky2(kp.getContext('2d'),w,h,a,t,fy)}c.drawImage(kp,0,0);return}const k=at(a),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,css(k[0]));g.addColorStop(.55,css(k[1]));g.addColorStop(1,css(k[2]));c.fillStyle=g;c.fillRect(0,0,w,h);const m=Math.min(w,h*.75);
  const sa=cl((a-3.4)/1.8);if(sa){c.fillStyle='#fff';for(const[x,y,r,p]of ST){c.globalAlpha=sa*(.65+.35*Math.sin(t*.8+p));c.fillRect(x*w,y*h*.92,r*m/330+.6,r*m/330+.6)}c.globalAlpha=1}
  // 해는 떠오르며 작아진다
  const u=a/6,sx=w*(.66+.12*u),sy=h*(fy-.05-.07*u),sr=m*(.40-.31*Math.pow(u,.7));c.fillStyle=css(k[3],.28);c.beginPath();c.arc(sx,sy,sr*1.28,0,7);c.fill();c.fillStyle=css(k[3]);c.beginPath();c.arc(sx,sy,sr,0,7);c.fill();
  for(const[x,al,s,sp,sh]of far){const y=h*(fy-.12)+(a-al)*h*.46;if(y<-h*.2||y>h*1.2)continue;cloud(c,drift(x,sp,t)*w,y,s*m,sh,k[4],.9*cl((6-a)/1.4)*cl((y/h-.24)/.08))}
  // 땅
  const gy=h*(fy+.035)+a*h*.62;if(gy<h*1.1){const G=mx(k[6],k[0],.35);c.fillStyle=css(G);c.beginPath();c.moveTo(0,h);c.lineTo(0,gy-h*.02);c.bezierCurveTo(w*.22,gy-h*.09,w*.34,gy-h*.01,w*.55,gy-h*.04);c.bezierCurveTo(w*.75,gy-h*.07,w*.85,gy-h*.05,w,gy-h*.015);c.lineTo(w,h);c.fill();c.fillStyle=css(mx(k[6],[60,20,14],.12));c.fillRect(0,gy,w,h)}
  // 지구
  const e=cl((a-4.4)/1.6);if(e>0){const R=w*1.5+h*.4,ey=h*(1.12-.33*e)+R,s=c.createRadialGradient(w*.45,ey,R*.985,w*.45,ey,R*1.05);s.addColorStop(0,`rgba(120,205,255,${.95*e})`);s.addColorStop(.25,`rgba(70,150,255,${.45*e})`);s.addColorStop(1,'rgba(40,100,255,0)');c.fillStyle=s;c.beginPath();c.arc(w*.45,ey,R*1.05,0,7);c.fill();const f=c.createLinearGradient(0,ey-R,0,ey-R+h*.3);f.addColorStop(0,'#5fb4ee');f.addColorStop(.25,'#1f66b8');f.addColorStop(1,'#0c2c66');c.globalAlpha=e;c.fillStyle=f;c.beginPath();c.arc(w*.45,ey,R,0,7);c.fill();c.globalAlpha=1}}
 function front(c,w,h,a,t,fy){if(on)return fr2(c,w,h,a,t,fy);const k=at(a),m=Math.min(w,h*.75),v=cl((a-.7)/.8)*cl((5.6-a)/1);if(!v)return;for(const[x,al,s,sp,sh]of near){const y=h*(fy+.34)+(a-al)*h*.3;if(y<h*(fy+.26)||y>h*1.3)continue;cloud(c,drift(x,sp,t)*w,y,s*m,sh,k[5],v*cl((y-h*(fy+.26))/(h*.08)),k[1])}
  // 아래는 구름 바다
  for(let i=-1;i<6;i++)cloud(c,((i*.3+t*.01)%2.1-.3)*w,h*(1.02+.012*(i%2)),m*.42,(i+3)%3,k[5],v,k[1])}
 // 어깨가 견디는 힘: 팔을 뺀 몸의 무게가 어깨를 돌리려는 힘. 머리 8%, 몸통 50%, 다리 32%, 키는 약분된다
 const F=a=>{a=cl(a,0,6);const f=i=>i?(.062+.32*S[i].x):.09,i=Math.min(5,Math.floor(a));return f(i)+(f(i+1)-f(i))*(a-i)};
 // 단계 지도: 위는 우주, 아래는 땅. pts는 단계별 [x,y], done까지는 이어진 길
 function tall(c,w,h,pts,done){const al=y=>6.35-(y/h)*6.5,g=c.createLinearGradient(0,0,0,h);for(let i=0;i<=26;i++){const k=at(al(i/26*h));g.addColorStop(i/26,css(mx(k[0],k[1],.55)))}c.fillStyle=g;c.fillRect(0,0,w,h);if(on)return tall2(c,w,h,pts,done,al);
  c.fillStyle='#fff';for(let i=0;i<ST.length*2;i++){const s=ST[i%ST.length],y=(i<ST.length?s[1]*.24:s[1]*.42)*h;c.globalAlpha=cl((al(y)-3.3)/1.6)*(.4+s[2]*.35);const r=s[2]*w/330+.4;c.fillRect((i<ST.length?s[0]:1-s[0])*w,y,r,r)}c.globalAlpha=1;
  const sy=h*.45,sr=w*.15;c.fillStyle='rgba(255,243,204,.3)';c.beginPath();c.arc(w*.86,sy,sr*1.3,0,7);c.fill();c.fillStyle='#fff3cc';c.beginPath();c.arc(w*.86,sy,sr,0,7);c.fill();
  for(let i=0;i<13;i++){const y=h*(.38+i*.041),k=at(al(y));cloud(c,((i*.37)%1.15-.22)*w,y,w*(.2+(i*7%5)*.04),i%3,k[4],.75)}
  c.lineCap='round';c.lineJoin='round';const seg=(a,b,on)=>{c.beginPath();c.moveTo(...pts[a]);for(let i=a;i<b;i++){const[p,q]=[pts[i],pts[i+1]],m=(p[1]+q[1])/2;c.bezierCurveTo(p[0],m,q[0],m,q[0],q[1])}c.lineWidth=w*(on?.016:.009);c.setLineDash(on?[]:[w*.004,w*.032]);c.strokeStyle=on?'#ffd23e':'rgba(255,255,255,.85)';c.stroke();c.setLineDash([])};
  seg(0,6,0);if(done>0)seg(0,done,1);
  const gy=h*.975,G=at(0);c.fillStyle=css(mx(G[6],G[0],.35));c.beginPath();c.moveTo(0,h);c.lineTo(0,gy-w*.05);c.bezierCurveTo(w*.25,gy-w*.16,w*.4,gy-w*.02,w*.6,gy-w*.07);c.bezierCurveTo(w*.8,gy-w*.12,w*.9,gy-w*.04,w,gy-w*.06);c.lineTo(w,h);c.fill();c.fillStyle=css(G[6]);c.fillRect(0,gy,w,h);
  for(let i=1;i<7;i++){const[x,y]=pts[i],k=at(i);cloud(c,x-w*.2,y+w*.1,w*.36,i%2,k[5],1,mx(k[1],[255,255,255],.2))}}
 function tall2(c,w,h,pts,done,al){
  const n=document.createElement('canvas'),nh=Math.round(h*.46);n.width=w;n.height=nh;const x=n.getContext('2d'),s=Math.max(w,nh);x.drawImage(G.stars,(w-s)/2,0,s,s);x.globalCompositeOperation='destination-in';const f=x.createLinearGradient(0,0,0,nh);f.addColorStop(0,'#000');f.addColorStop(.45,'rgba(0,0,0,.8)');f.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=f;x.fillRect(0,0,w,nh);c.globalCompositeOperation='lighter';c.drawImage(n,0,0);
  const sx=w*.84,sy=h*.455;c.globalCompositeOperation='screen';glow(c,sx,sy,w*.85,[[0,'rgba(255,240,200,.6)'],[.2,'rgba(255,240,200,.28)'],[1,'rgba(255,240,200,0)']]);glow(c,sx,sy,w*.2,[[0,'#fff'],[.3,'#fff'],[.42,'rgba(255,248,225,.6)'],[1,'rgba(255,240,200,0)']]);c.globalCompositeOperation='source-over';
  const Z=['c1','c3','c4','c2'];for(let i=0;i<15;i++){const y=h*(.29+i*.041),k=at(al(y));put(c,Z[i%4],mx(k[4],[255,255,255],.2),((i*.37)%1.15-.28)*w,y,w*(.34+(i*7%5)*.09),.55+.3*(i%2))}
  // 땅
  const G0=at(.15),lw=w*1.7,ly=h-lw*.40;c.drawImage(G.land,-w*.45,ly,lw,lw*.571);
  c.lineCap='round';c.lineJoin='round';const seg=(b,o)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=0;i<b;i++){const p=pts[i],q=pts[i+1],m=(p[1]+q[1])/2;c.bezierCurveTo(p[0],m,q[0],m,q[0],q[1])}if(o){c.shadowColor='rgba(255,190,40,.9)';c.shadowBlur=w*.03;c.strokeStyle='#ffd65a';c.lineWidth=w*.014;c.stroke();c.shadowBlur=0;c.strokeStyle='#fff3c4';c.lineWidth=w*.004;c.stroke()}else{c.setLineDash([w*.004,w*.032]);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=w*.009;c.stroke();c.setLineDash([])}};seg(6,0);if(done>0)seg(done,1);
  for(let i=0;i<7;i++){const[px,py]=pts[i],k=at(i);put(c,i%2?'c4':'c1',mx(k[5],[255,255,255],i>4?.18:.1),px-w*.34,py-w*.055,w*.68,i?1:.8)}
  c.fillStyle=grain(c);c.fillRect(0,0,w,h)}
 // 화면 머리에 까는 정지 그림
 const img=a=>{if(im[a])return im[a];const c=document.createElement('canvas');c.width=900;c.height=420;const x=c.getContext('2d');back(x,900,420,a,9,.7);front(x,900,420,a,9,.5);return im[a]=`url(${c.toDataURL('image/jpeg',.86)})`};
 const KC=['#ffd9b0','#ffe2b8','#fff3e4','#fff6ec','#f4f6ff','#e8eeff','#ffffff'].map(rgb),light=a=>{a=cl(a,0,6);const i=Math.min(5,Math.floor(a)),k=at(a);return{key:mx(KC[i],KC[i+1],a-i),sky:mx(k[0],[255,255,255],.35),ground:k[2],rim:k[3]}};
 const env=a=>{const k=at(a),w=[255,255,255];return{top:k[0],mid:mx(k[1],k[2],.5),low:mx(k[5],k[2],.35),sun:k[3],k:3+a*.6}};
 return{back,front,tall,img,light,env,load,grad,lite,deep:a=>css(at(Math.min(a,4))[0]),pale:a=>css(at(a)[2]),stone:a=>at(a)[6],top:a=>css(at(a)[0]),
  pct:a=>Math.round(F(a)/F(6)*100),each:(a,kg)=>Math.round(F(a)*kg/.35/2*2)/2} // 두 팔을 앞으로 곧게 뻗어(키의 35%) 한 손에 드는 무게로 바꾼 값
})();
