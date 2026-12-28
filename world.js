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
 function back(c,w,h,a,t,fy){const k=at(a),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,css(k[0]));g.addColorStop(.55,css(k[1]));g.addColorStop(1,css(k[2]));c.fillStyle=g;c.fillRect(0,0,w,h);const m=Math.min(w,h*.75);
  const sa=cl((a-3.4)/1.8);if(sa){c.fillStyle='#fff';for(const[x,y,r,p]of ST){c.globalAlpha=sa*(.65+.35*Math.sin(t*.8+p));c.fillRect(x*w,y*h*.92,r*m/330+.6,r*m/330+.6)}c.globalAlpha=1}
  // 해는 떠오르며 작아진다
  const u=a/6,sx=w*(.66+.12*u),sy=h*(fy-.05-.07*u),sr=m*(.40-.31*Math.pow(u,.7));c.fillStyle=css(k[3],.28);c.beginPath();c.arc(sx,sy,sr*1.28,0,7);c.fill();c.fillStyle=css(k[3]);c.beginPath();c.arc(sx,sy,sr,0,7);c.fill();
  for(const[x,al,s,sp,sh]of far){const y=h*(fy-.12)+(a-al)*h*.46;if(y<-h*.2||y>h*1.2)continue;cloud(c,drift(x,sp,t)*w,y,s*m,sh,k[4],.9*cl((6-a)/1.4)*cl((y/h-.24)/.08))}
  // 땅
  const gy=h*(fy+.035)+a*h*.62;if(gy<h*1.1){const G=mx(k[6],k[0],.35);c.fillStyle=css(G);c.beginPath();c.moveTo(0,h);c.lineTo(0,gy-h*.02);c.bezierCurveTo(w*.22,gy-h*.09,w*.34,gy-h*.01,w*.55,gy-h*.04);c.bezierCurveTo(w*.75,gy-h*.07,w*.85,gy-h*.05,w,gy-h*.015);c.lineTo(w,h);c.fill();c.fillStyle=css(mx(k[6],[60,20,14],.12));c.fillRect(0,gy,w,h)}
  // 지구
  const e=cl((a-4.4)/1.6);if(e>0){const R=w*1.5+h*.4,ey=h*(1.12-.33*e)+R,s=c.createRadialGradient(w*.45,ey,R*.985,w*.45,ey,R*1.05);s.addColorStop(0,`rgba(120,205,255,${.95*e})`);s.addColorStop(.25,`rgba(70,150,255,${.45*e})`);s.addColorStop(1,'rgba(40,100,255,0)');c.fillStyle=s;c.beginPath();c.arc(w*.45,ey,R*1.05,0,7);c.fill();const f=c.createLinearGradient(0,ey-R,0,ey-R+h*.3);f.addColorStop(0,'#5fb4ee');f.addColorStop(.25,'#1f66b8');f.addColorStop(1,'#0c2c66');c.globalAlpha=e;c.fillStyle=f;c.beginPath();c.arc(w*.45,ey,R,0,7);c.fill();c.globalAlpha=1}}
 function front(c,w,h,a,t,fy){const k=at(a),m=Math.min(w,h*.75),v=cl((a-.7)/.8)*cl((5.6-a)/1);if(!v)return;for(const[x,al,s,sp,sh]of near){const y=h*(fy+.34)+(a-al)*h*.3;if(y<h*(fy+.26)||y>h*1.3)continue;cloud(c,drift(x,sp,t)*w,y,s*m,sh,k[5],v*cl((y-h*(fy+.26))/(h*.08)),k[1])}
  // 아래는 구름 바다
  for(let i=-1;i<6;i++)cloud(c,((i*.3+t*.01)%2.1-.3)*w,h*(1.02+.012*(i%2)),m*.42,(i+3)%3,k[5],v,k[1])}
 // 어깨가 견디는 힘: 팔을 뺀 몸의 무게가 어깨를 돌리려는 힘. 머리 8%, 몸통 50%, 다리 32%, 키는 약분된다
 const F=a=>{a=cl(a,0,6);const f=i=>i?(.062+.32*S[i].x):.09,i=Math.min(5,Math.floor(a));return f(i)+(f(i+1)-f(i))*(a-i)};
 // 단계 지도: 위는 우주, 아래는 땅. pts는 단계별 [x,y], done까지는 이어진 길
 function tall(c,w,h,pts,done){const al=y=>6.35-(y/h)*6.5,g=c.createLinearGradient(0,0,0,h);for(let i=0;i<=26;i++){const k=at(al(i/26*h));g.addColorStop(i/26,css(mx(k[0],k[1],.55)))}c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#fff';for(let i=0;i<ST.length*2;i++){const s=ST[i%ST.length],y=(i<ST.length?s[1]*.24:s[1]*.42)*h;c.globalAlpha=cl((al(y)-3.3)/1.6)*(.4+s[2]*.35);const r=s[2]*w/330+.4;c.fillRect((i<ST.length?s[0]:1-s[0])*w,y,r,r)}c.globalAlpha=1;
  const sy=h*.45,sr=w*.15;c.fillStyle='rgba(255,243,204,.3)';c.beginPath();c.arc(w*.86,sy,sr*1.3,0,7);c.fill();c.fillStyle='#fff3cc';c.beginPath();c.arc(w*.86,sy,sr,0,7);c.fill();
  for(let i=0;i<13;i++){const y=h*(.38+i*.041),k=at(al(y));cloud(c,((i*.37)%1.15-.22)*w,y,w*(.2+(i*7%5)*.04),i%3,k[4],.75)}
  c.lineCap='round';c.lineJoin='round';const seg=(a,b,on)=>{c.beginPath();c.moveTo(...pts[a]);for(let i=a;i<b;i++){const[p,q]=[pts[i],pts[i+1]],m=(p[1]+q[1])/2;c.bezierCurveTo(p[0],m,q[0],m,q[0],q[1])}c.lineWidth=w*(on?.016:.009);c.setLineDash(on?[]:[w*.004,w*.032]);c.strokeStyle=on?'#ffd23e':'rgba(255,255,255,.85)';c.stroke();c.setLineDash([])};
  seg(0,6,0);if(done>0)seg(0,done,1);
  const gy=h*.975,G=at(0);c.fillStyle=css(mx(G[6],G[0],.35));c.beginPath();c.moveTo(0,h);c.lineTo(0,gy-w*.05);c.bezierCurveTo(w*.25,gy-w*.16,w*.4,gy-w*.02,w*.6,gy-w*.07);c.bezierCurveTo(w*.8,gy-w*.12,w*.9,gy-w*.04,w,gy-w*.06);c.lineTo(w,h);c.fill();c.fillStyle=css(G[6]);c.fillRect(0,gy,w,h);
  for(let i=1;i<7;i++){const[x,y]=pts[i],k=at(i);cloud(c,x-w*.2,y+w*.1,w*.36,i%2,k[5],1,mx(k[1],[255,255,255],.2))}}
 // 화면 머리에 까는 정지 그림
 const im={},img=a=>{if(im[a])return im[a];const c=document.createElement('canvas');c.width=900;c.height=420;const x=c.getContext('2d');back(x,900,420,a,9,.7);front(x,900,420,a,9,.5);return im[a]=`url(${c.toDataURL('image/jpeg',.86)})`};
 const KC=['#ffd9b0','#ffe2b8','#fff3e4','#fff6ec','#f4f6ff','#e8eeff','#ffffff'].map(rgb),light=a=>{a=cl(a,0,6);const i=Math.min(5,Math.floor(a)),k=at(a);return{key:mx(KC[i],KC[i+1],a-i),sky:mx(k[0],[255,255,255],.35),ground:k[2],rim:k[3]}};
 return{back,front,tall,img,light,grad,lite,deep:a=>css(at(Math.min(a,4))[0]),pale:a=>css(at(a)[2]),stone:a=>at(a)[6],top:a=>css(at(a)[0]),
  pct:a=>Math.round(F(a)/F(6)*100),each:(a,kg)=>Math.round(F(a)*kg/.35/2*2)/2} // 두 팔을 앞으로 곧게 뻗어(키의 35%) 한 손에 드는 무게로 바꾼 값
})();
