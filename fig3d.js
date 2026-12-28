// 3D 인체 모형. 2D 관절 좌표로 실제 뼈대를 움직이고 바닥에 맞춘다. three.js r128 (MIT)
const Fig3=(LIB=>{
 if(!window.THREE||typeof HUMAN==='undefined')return null;const T3=THREE,V=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z),G=231,U=21.2;let R;const api0={v:0};
 try{R=new T3.WebGLRenderer({antialias:true,alpha:true})}catch{return null}
 R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;R.outputEncoding=T3.sRGBEncoding;R.toneMapping=T3.ACESFilmicToneMapping;R.setPixelRatio(1);
 let lost=false;R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});R.domElement.addEventListener('webglcontextrestored',()=>lost=false);
 const sc=new T3.Scene(),cam=new T3.PerspectiveCamera(24,1,50,4000),hemi=new T3.HemisphereLight(0xffffff,0x6f6a66,.55),key=new T3.DirectionalLight(0xfff3e4,2.1),rim=new T3.DirectionalLight(0xdfe8ff,1.2);
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-190,right:190,top:190,bottom:-190,near:50,far:1000});key.shadow.radius=5;key.shadow.bias=-.0008;key.shadow.normalBias=1.2;rim.position.set(300,150,-240);sc.add(hemi,key,key.target,rim);
 const prop=new T3.MeshStandardMaterial({roughness:.6}),accent=new T3.MeshBasicMaterial(),floor=new T3.Mesh(new T3.PlaneGeometry(3000,3000),new T3.ShadowMaterial({opacity:.22}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);
 // 메시
 const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),D=raw(HUMAN.v),n=D.length/22,dv=new DataView(D.buffer),pos=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),col=new Float32Array(n*4),info=new Uint8Array(n*4),uvs=new Float32Array(n*2);
 for(let i=0;i<n;i++){const o=i*22;for(let k=0;k<3;k++)pos[i*3+k]=dv.getInt16(o+k*2,true)/3000;for(let k=0;k<4;k++){si[i*4+k]=D[o+6+k];sw[i*4+k]=D[o+10+k]/255;info[i*4+k]=D[o+14+k]}uvs[i*2]=dv.getUint16(o+18,true)/65535;uvs[i*2+1]=dv.getUint16(o+20,true)/65535}
 const ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.BufferAttribute(pos,3));ge.setAttribute('skinIndex',new T3.BufferAttribute(si,4));ge.setAttribute('skinWeight',new T3.BufferAttribute(sw,4));ge.setAttribute('fx',new T3.BufferAttribute(col,4));ge.setAttribute('uv',new T3.BufferAttribute(uvs,2));ge.setIndex(new T3.BufferAttribute(new Uint16Array(raw(HUMAN.i).buffer),1));ge.computeVertexNormals();
 // 그림 이음매에서 나뉜 점들의 법선을 다시 합친다
 {const N=ge.attributes.normal.array,m={};for(let i=0;i<n;i++){const k=pos[i*3]+','+pos[i*3+1]+','+pos[i*3+2];(m[k]=m[k]||[]).push(i)}for(const k in m){const l=m[k];if(l.length<2)continue;const s=[0,0,0];for(const i of l)for(let j=0;j<3;j++)s[j]+=N[i*3+j];const L=Math.hypot(...s)||1;for(const i of l)for(let j=0;j<3;j++)N[i*3+j]=s[j]/L}}
 const blank=(r,g,b)=>{const t=new T3.DataTexture(new Uint8Array([r,g,b,255]),1,1,T3.RGBAFormat);t.needsUpdate=true;return t},hotU={value:new T3.Color()},glowU={value:.1},
 // 피부: 결과 거칠기는 그림에서, 붉은 근육은 fx.x, 옷은 fx.y, 눈은 fx.w
 mat=(()=>{const m=new T3.MeshStandardMaterial({map:blank(186,150,128),normalMap:blank(128,128,140),metalness:0,roughness:1,skinning:true});m.normalScale.set(1.35,1.35);m.onBeforeCompile=s=>{s.uniforms.hotC=hotU;s.uniforms.glow=glowU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 fx;varying vec4 vFx;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFx=fx;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vFx;uniform vec3 hotC;uniform float glow;')
  .replace('#include <map_fragment>',`#include <map_fragment>
  float hl=smoothstep(.05,.85,vFx.x)*(1.-vFx.y*.75);float lum=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.22))*vec3(.90,.84,.81);diffuseColor.rgb=mix(diffuseColor.rgb,hotC*(.55+lum*2.2),hl*.78);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=texture2D(normalMap,vUv).b;')
  .replace('#include <normal_fragment_maps>',`vec3 mapN=vec3(texture2D(normalMap,vUv).xy*2.-1.,0.);mapN.xy*=normalScale;mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float sk=(1.-vFx.y)*(1.-vFx.w);float w=dot(normal,directionalLights[0].direction);float b=smoothstep(-.45,.08,w)*(1.-smoothstep(.02,.6,w));reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(.62,.16,.07)*b*sk*.42;reflectedLight.directDiffuse+=hotC*hl*glow;}`)};return m})(),mesh=new T3.SkinnedMesh(ge,mat),NB=HUMAN.n.length,bones=HUMAN.n.map(()=>{const b=new T3.Bone();b.matrixAutoUpdate=false;sc.add(b);return b});
 mesh.bindMode='detached';mesh.bind(new T3.Skeleton(bones,bones.map(()=>new T3.Matrix4())),new T3.Matrix4());mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;sc.add(mesh);
 const cyl=new T3.CylinderGeometry(1,1,1,20),add=(g,m)=>{const o=new T3.Mesh(g,m);o.castShadow=m===prop;sc.add(o);return o},P={wall:add(new T3.BoxGeometry(1,1,1),prop),bar:add(cyl,prop),r0:add(cyl,prop),r1:add(cyl,prop),g0:add(cyl,accent),g1:add(cyl,accent)},stone=new T3.MeshStandardMaterial({roughness:.85}),pad=new T3.Mesh(new T3.CylinderGeometry(1,1,1,72),stone),Y=V(0,1,0);
 pad.receiveShadow=true;pad.visible=false;sc.add(pad);const mrod=(m,a,b,r)=>{const d=b.clone().sub(a),L=d.length();m.visible=true;m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,d.divideScalar(L));m.scale.set(r,L,r)};
 // 짧은 머리: 두피를 여러 겹 띄워 가닥만 남긴다
 const HL=9,hairM=(()=>{const id=ge.index.array,t=[];for(let i=0;i<id.length;i+=3)if([0,1,2].some(k=>{const f=info[id[i+k]*4+3];return f>12&&f<210}))t.push(id[i],id[i+1],id[i+2]);const mp={},ls=[];for(const i of t)if(!(i in mp)){mp[i]=ls.length;ls.push(i)}const c=ls.length,g=new T3.BufferGeometry(),N=ge.attributes.normal.array,mk=(z,T,f)=>{const a=new T(c*HL*z);for(let l=0;l<HL;l++)ls.forEach((v,q)=>{for(let k=0;k<z;k++)a[(l*c+q)*z+k]=f(v,k,l)});return new T3.BufferAttribute(a,z)};
  g.setAttribute('position',mk(3,Float32Array,(v,k)=>pos[v*3+k]));g.setAttribute('normal',mk(3,Float32Array,(v,k)=>N[v*3+k]));g.setAttribute('uv',mk(2,Float32Array,(v,k)=>uvs[v*2+k]));g.setAttribute('skinIndex',mk(4,Uint16Array,(v,k)=>si[v*4+k]));g.setAttribute('skinWeight',mk(4,Float32Array,(v,k)=>sw[v*4+k]));g.setAttribute('hs',mk(2,Float32Array,(v,k,l)=>k?Math.min(1,info[v*4+3]/200):(l+1)/HL));
  const ix=[];for(let l=0;l<HL;l++)for(const i of t)ix.push(mp[i]+l*c);g.setIndex(ix);const m=new T3.MeshStandardMaterial({color:0x0c0907,roughness:.95,metalness:0,skinning:true});m.alphaToCoverage=false;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 hs;varying vec2 vHs;varying vec2 vU;').replace('#include <begin_vertex>','vHs=hs;vU=uv;vec3 transformed=position+normalize(normal+vec3(0.,-.25,.35)*hs.x)*hs.x*.085*smoothstep(.1,.9,hs.y);');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec2 vHs;varying vec2 vU;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`).replace('#include <map_fragment>',`vec2 q=vU*330.,c=floor(q);float r=h2(c);vec2 d=fract(q)-.5-(vec2(h2(c+3.),h2(c+7.))-.5)*.5;if(r*smoothstep(.12,.75,vHs.y)<vHs.x*.86||length(d)>.62*(1.12-vHs.x))discard;diffuseColor.rgb*=.45+.8*vHs.x+.4*r;`)};
  const o=new T3.SkinnedMesh(g,m);o.bindMode='detached';o.bind(mesh.skeleton,new T3.Matrix4());o.frustumCulled=false;o.receiveShadow=true;sc.add(o);return o})();
 // 하늘이 몸에 비친다
 const pm=new T3.PMREMGenerator(R),envS=new T3.Scene(),envU={a:{value:new T3.Color()},b:{value:new T3.Color()},c:{value:new T3.Color()},s:{value:new T3.Color()},d:{value:V(.7,.35,-.6).normalize()},k:{value:9}},envC={};envS.add(new T3.Mesh(new T3.SphereGeometry(10,32,24),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,uniforms:envU,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 a,b,c,s,d;uniform float k;void main(){vec3 q=normalize(p);float y=q.y;vec3 r=mix(b,a,smoothstep(0.,.75,y));r=mix(c,r,smoothstep(-.25,.08,y));float m=max(0.,dot(q,d));r+=s*(pow(m,220.)*k*5.+pow(m,10.)*k*.12);float f=max(0.,dot(q,normalize(vec3(-.55,.65,.55))));r+=vec3(1.)*smoothstep(.8,.97,f)*k*.16;gl_FragColor=vec4(r,1.);\n#include <encodings_fragment>\n}`})));
 const env=alt=>{const q=alt===null?'n':Math.round(alt*3)/3;if(envC[q])return envC[q];const u=(c,v)=>c.setRGB(v[0]/255,v[1]/255,v[2]/255).convertSRGBToLinear();if(q==='n'){u(envU.a.value,[236,240,246]);u(envU.b.value,[196,202,212]);u(envU.c.value,[120,112,106]);u(envU.s.value,[255,250,240]);envU.k.value=5}else{const e=World.env(q);u(envU.a.value,e.top);u(envU.b.value,e.mid);u(envU.c.value,e.low);u(envU.s.value,e.sun);envU.k.value=e.k}return envC[q]=pm.fromScene(envS,0,.1,100).texture};
 // 바위: 읽히면 원통 대신 쓴다
 const rock=g=>{const n=g.n,b=raw(g.d).buffer,q=new Int16Array(b,0,n*3),w=new Uint16Array(b,n*6,n*2),o=new T3.BufferGeometry();o.setAttribute('position',new T3.BufferAttribute(Float32Array.from(q,v=>v/32767*5),3));o.setAttribute('uv',new T3.BufferAttribute(Float32Array.from(w,v=>v/65535),2));o.setIndex(new T3.BufferAttribute(new Uint16Array(b.slice(n*10)),1));o.computeVertexNormals();const N=o.attributes.normal.array;for(let i=0;i<g.top;i+=97)for(let k=0;k<3;k++)N[i*3+k]=N[(i+96)*3+k]=(N[i*3+k]+N[(i+96)*3+k])/2;pad.geometry=o;stone.normalMap.wrapS=T3.RepeatWrapping;stone.roughness=.92;pad.castShadow=true;api0.rock=1};
 api0.load=g=>Promise.all([['skin','map',1,mat],['nrm','normalMap',0,mat],['rock','map',1,stone],['rockn','normalMap',0,stone]].map(([k,s,c,mat])=>new Promise(ok=>{const im=new Image();im.onload=()=>{const t=new T3.Texture(im);if(c)t.encoding=T3.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;mat[s]=t;ok()};im.onerror=ok;im.src=g[k]}))).then(()=>{if(g.rg)rock(g.rg);mat.needsUpdate=stone.needsUpdate=true;api0.v++});
 // 뼈 계산 도구
 const ID=Object.fromEntries(HUMAN.n.map((k,i)=>[k,i])),J=Object.fromEntries(Object.entries(HUMAN.j).map(([k,q])=>[k,V(...q)])),sub=(a,b)=>a.clone().sub(b),X=(a,b)=>new T3.Vector3().crossVectors(a,b),nm=v=>v.normalize(),mad=(a,d,k)=>a.clone().addScaledVector(d,k),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 const frame=(a,b)=>{const y=nm(a.clone()),z=nm(X(y,b)),x=X(y,z);return new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(x,y,z))},turn=(a,b,a2,b2)=>frame(a2,b2).multiply(frame(a,b).invert()),rot=(q,v)=>v.clone().applyQuaternion(q),axis=(v,a)=>new T3.Quaternion().setFromAxisAngle(v,a),I=()=>new T3.Quaternion();
 const len=(a,b)=>J[a].distanceTo(J[b])*U,LEN={ua:len('ua1L','fa1L'),fa:len('fa1L','handL'),th:len('thighL','shinL'),sh:len('shinL','footL')};
 const hip0=J.thighL.clone().add(J.thighR).multiplyScalar(.5),sho0=J.ua1L.clone().add(J.ua1R).multiplyScalar(.5);
 const M=bones.map(()=>new T3.Matrix4()),put=(k,at,q)=>{const o=rot(q,J[k]).multiplyScalar(-U).add(at);M[ID[k]].compose(o,q,V(U,U,U))},via=(from,at,q,to)=>at.clone().add(rot(q,sub(J[to],J[from])).multiplyScalar(U));
 const tor=new Set(['pelvis','lumbar','chest','neck','head']),armB=k=>/^(clav|ua|fa|hand|fi)/.test(k),smp=[];for(let i=0;i<n;i+=9){let b=0;for(let k=1;k<4;k++)if(sw[i*4+k]>sw[i*4+b])b=k;const k=HUMAN.n[si[i*4+b]];if(!armB(k))smp.push([i,tor.has(k)])}
 const v0=V(),low=t=>{let by=1e9,bx=0;for(const[i,tr]of smp){if(t&&!tr)continue;let x=0,y=0;v0.set(pos[i*3],pos[i*3+1],pos[i*3+2]);for(let k=0;k<4;k++){const w=sw[i*4+k];if(!w)continue;const e=M[si[i*4+k]].elements;x+=w*(e[0]*v0.x+e[4]*v0.y+e[8]*v0.z+e[12]);y+=w*(e[1]*v0.x+e[5]*v0.y+e[9]*v0.z+e[13])}if(y<by){by=y;bx=x}}return[by,bx]};
 const ik=(a,t,l1,l2,pole)=>{const d=sub(t,a),L=Math.min(d.length(),(l1+l2)*.9995);nm(d);const c=(l1*l1+L*L-l2*l2)/(2*l1*L),p=mad(pole,d,-pole.dot(d));nm(p);return mad(mad(a,d,l1*c),p,l1*Math.sqrt(Math.max(0,1-c*c)))};
 const flipSet=new Set(['lsit','bridge','bug','slide','hollow','twist','row','strad']),lie=new Set(['bridge','bug','slide','hollow','twist','strad','prone']);
 let S0=V();const PL=/^(st\d|raise|tpu|ext|bpu|lean2|pppu)$/,api=Object.assign(api0,{hand:75}); // hand: 손끝이 앞에서 바깥으로 돌아간 각도
 function pose(s,name,guide){
  const at=q=>V(q[0],G-q[1]),dir=(a,b)=>nm(sub(at(b),at(a))),h=s.h||[160,225],flip=flipSet.has(name),lying=lie.has(name),stand=!!s.ft,stack=!!s.stack,elbowG=s.e&&s.e[1]>=220,wallH=s.wall&&Math.abs(h[0]-s.wall)<20,grip=s.bar||s.rail,anch=!lying&&!stand&&(h[1]>=210||grip);
  let th=0,off=V(),Sj=null;const sides=[['L',1],['R',-1]];
  // 팔 길이에 맞춘 어깨 중심
  const hw=grip?0:7,W0=V(h[0],G-h[1]<20?hw:G-h[1]);
  if(anch){if(elbowG)Sj=mad(V(s.e[0],6),dir(s.e,s.s),LEN.ua);else{const a=dir(h,s.s),D=at(h).distanceTo(at(s.s)),bent=!!s.e||name==='wall';Sj=mad(W0,a,s.bk!=null?Math.min(D*.93,(LEN.ua+LEN.fa)*.995)*s.bk+(LEN.ua+LEN.fa)*.998*(1-s.bk):bent?Math.min(D*.93,(LEN.ua+LEN.fa)*.995):(LEN.ua+LEN.fa)*.998)}}
  const kScap=name==='scap'?97:name==='shrug'?112:0,slip=kScap?(at(h).distanceTo(at(s.s))-kScap)*.8:0;
  function body(){
   const spin=axis(V(0,0,1),th),ax=rot(spin,dir(s.p,s.s)),fr=stack?V(0,0,1):V(-ax.y,ax.x).multiplyScalar(flip?-1:1),lat=nm(X(ax,fr)),Rb=turn(V(0,1),V(0,0,1),ax,fr);
   // 골반은 허벅지 쪽으로 조금, 등은 살짝 둥글게
   const kn=s.l[0],td=rot(spin,dir(s.p,kn)),flex=Math.atan2(td.dot(fr),-td.dot(ax)),tilt=Math.max(-.1,Math.min(.42,flex*.24)),air=anch&&!grip&&!stack?.1:.03;
   const Rp=axis(lat,-(tilt+air)).multiply(Rb),Rl=axis(lat,-(tilt+air)*.3).multiply(Rb),Rc=axis(ax,name==='twist'?-(h[0]-214)/18*.42:0).multiply(axis(lat,air*1.3)).multiply(Rb);
   const pe=V(),lu=via('pelvis',pe,Rp,'lumbar'),ch=via('lumbar',lu,Rl,'chest'),hd=s.hd||[s.s[0]-29,s.s[1]-9],hv=rot(lying?I():spin,dir(s.s,hd));let na=Math.atan2(hv.dot(fr),hv.dot(ax));na=stack?0:Math.max(-.75,Math.min(.6,na-.12));
   const Rn=axis(lat,na*.5).multiply(Rb),Rh=axis(lat,na).multiply(Rb),ne=via('chest',ch,Rc,'neck'),he=via('neck',ne,Rn,'head');
   const arm={},shp=[];
   for(const[x,g]of sides){const cl=via('chest',ch,Rc,'clav'+x),u0=rot(Rc,nm(sub(J['fa1'+x],J['ua1'+x])));let ud=nm(stack?(g>0?V(0,1):V(0,-1)):sub(s.e&&!anch?at(s.e):at(h),at(s.s)));if(s.h2&&g<0)ud=dir(s.s,s.h2);const q=I().slerp(new T3.Quaternion().setFromUnitVectors(u0,ud),stack?.2:.2),Rk=q.multiply(Rc);arm[x]={cl,Rk,sh:via('clav'+x,cl,Rk,'ua1'+x)};shp.push(arm[x].sh)}
   const mid=stack?shp[1].clone():shp[0].clone().add(shp[1]).multiplyScalar(.5);let o;
   if(anch){o=sub(Sj,mid);if(kScap)o.addScaledVector(dir(h,s.s),slip);if(stack)o.z=-mid.z}else o=sub(at(s.s),mid);o.add(off);
   for(const p of[pe,lu,ch,ne,he,...sides.flatMap(([x])=>[arm[x].cl,arm[x].sh])])p.add(o);
   put('pelvis',pe,Rp);put('lumbar',lu,Rl);put('chest',ch,Rc);put('neck',ne,Rn);put('head',he,Rh);
   // 다리
   sides.forEach(([x,g],si)=>{const w=s.l[1]?s.l[si]:s.l[0],l3=s.l3&&s.l3[0],H=via('pelvis',pe,Rp,'thigh'+x),K2=[w[0],w[1]],F2=[w[2],w[3]],zz=stand||name==='bridge'||name==='slide'?1:0;
    const hz=(J.thighL.x)*U,kz=s.kz?s.kz+17:zz?hz:hz*.72,fz=s.kz?s.kz*.6+8:zz?hz:hz*.5;let td,sd;
    const lk=l3?s.l3k??1:0;if(lk<1){td=dir(s.p,K2).multiplyScalar(LEN.th);td=nm(mad(td,lat,(kz-hz)*g));sd=nm(mad(dir(K2,F2).multiplyScalar(LEN.sh),lat,(fz-kz)*g));td=rot(spin,td);sd=rot(spin,sd)}
    if(lk){const t0=td,s0=sd;td=nm(V(l3[0]-s.p[0],s.p[1]-l3[1],0));td=nm(mad(td.multiplyScalar(.74),lat,.67*g));sd=td.clone();td=rot(spin,td);sd=rot(spin,sd);if(lk<1){td=nm(t0.multiplyScalar(1-lk).addScaledVector(td,lk));sd=nm(s0.multiplyScalar(1-lk).addScaledVector(sd,lk))}}
    let K=mad(H,td,LEN.th),A=mad(K,sd,LEN.sh);
    if(body.feet){const t=V(F2[0],16,H.z);K=ik(H,t,LEN.th,LEN.sh,V(-.3,1));td=nm(sub(K,H));const d=sub(t,K);sd=nm(d);A=mad(K,sd,LEN.sh)}
    let hin=X(td,sd);const bent=hin.length();if(bent>.01)hin.multiplyScalar(1/bent);if(hin.dot(lat)<0)hin.multiplyScalar(-1);hin=nm(mad(lat.clone().multiplyScalar(1-ss(.1,.5,bent)*.95),hin,ss(.1,.5,bent)));hin=nm(mad(hin,td,-hin.dot(td)));
    const lf=J['shin'+x],r1=nm(sub(lf,J['thigh'+x])),r2=nm(sub(J['foot'+x],lf)),Rt=turn(r1,V(1,0,0),td,hin),hs=nm(mad(hin,sd,-hin.dot(sd))),Rs=turn(r2,V(1,0,0),sd,hs),sf=X(sd,hs);
    // 발
    const point=nm(mad(sd,sf,stack?1.6:.3)),plant=ss(203,217,F2[1]+(s.vb&&!stand?-100:0))*(1-ss(212,220,K2[1])),steep=ss(.45,.8,-sd.y);let ff,tf;
    if(stand){const c=name==='calf'?ss(0,1,(222-F2[1])/16):0,flat=nm(V(s.ft,-c*1.1,.12*g)),toe=V(-.2,-.98);ff=nm(flat.multiplyScalar(steep).addScaledVector(toe,1-steep));tf=V(s.ft,0,.1*g)}
    else{const pl=stack?point:flip?(steep>.5||body.feet?V(1,0,.12*g):V(.25,1)):V(-.3,-.95);ff=nm(point.clone().multiplyScalar(1-plant).addScaledVector(pl,plant));tf=plant>.5&&!flip&&!stack?V(-1,0):ff}
    const hf=nm(mad(hs,ff,-hs.dot(ff))),Rf=turn(V(0,0,1),V(1,0,0),ff,hf),Ro=turn(V(0,0,1),V(1,0,0),tf,hf);
    put('thigh'+x,H,Rt);put('shin'+x,K,Rs);put('foot'+x,A,Rf);put('toe'+x,via('foot'+x,A,Rf,'toe'+x),Ro)});
   return{arm,lat,ax,fr,spin}}
  body.feet=false;let b=body();
  const touch=anch&&!grip&&!['hs','lsit'].includes(name)&&Math.max(...s.l.flatMap(l=>[l[1],l[3]]))>=212||name==='row';
  if(anch&&!s.free){for(let i=0;i<4;i++){const[y,x]=low();if(!touch&&y>=0)break;if(Math.abs(y)<.3)break;const dx=x-Sj.x;if(Math.abs(dx)<30)break;th-=Math.max(-.2,Math.min(.2,y/dx));b=body()}}
  else{body.feet=name==='bridge'||name==='slide';if(body.feet)b=body();for(let i=0;i<2;i++){off.y-=low(lying)[0]-(name==='calf'?0:0);b=body()}}
  // 팔
  for(const[x,g]of sides){const S=b.arm[x].sh.clone();if(kScap)S.addScaledVector(dir(h,s.s),-slip);const zs=Math.sign(S.z)||g,up=stack&&g>0,Rk=b.arm[x].Rk;let E,W;const h2=s.h2&&g<0?s.h2:null;
   const body2=!stack;
   if(name==='twist'){const t=V(206,84,g*7+(h[0]-214)/18*30);E=ik(S,t,LEN.ua,LEN.fa,V(-.2,-1,.9*g));W=mad(E,nm(sub(t,E)),LEN.fa)}
   else if(up){E=mad(S,V(0,1),LEN.ua);W=mad(E,V(0,1),LEN.fa)}
   else if(elbowG){E=V(s.e[0],6,stack?0:S.z);const d=nm(sub(E,S));E=mad(S,d,LEN.ua);if(E.y<5)E.y=5;W=mad(E,nm(V(-1,0,stack?0:-.12*zs)),LEN.fa)}
   else if(anch||wallH){const t=wallH?V(s.wall+10,W0.y+0,S.z*1.02):V(W0.x,W0.y,S.z*(name==='pull'||name==='shrug'?1.45:1.04));if(kScap||name==='pull'||name==='shrug');
    const pole=name==='pull'?mad(V(-.25,-.3),V(0,0,1),zs):s.e?mad(nm(sub(at(s.e),at(s.s).add(at(h)).multiplyScalar(.5))),V(0,0,1),.45*zs):b.ax.clone().multiplyScalar(-1);E=ik(S,t,LEN.ua,LEN.fa,pole);W=mad(E,nm(sub(t,E)),LEN.fa)}
   else{const hh=h2||h,ee=s.e||[(hh[0]+s.s[0])/2,(hh[1]+s.s[1])/2],tw=name==='twist';E=mad(S,nm(mad(dir(s.s,ee),V(0,0,1),(tw?.1:.06)*zs)),LEN.ua);W=mad(E,nm(mad(dir(ee,hh),V(0,0,1),(tw?-.75:0)*zs)),LEN.fa);if(W.y<5&&!lying)W.y=5}
   const ud=nm(sub(E,S)),fd=nm(sub(W,E));let hin=X(ud,fd);const bl=hin.length(),df=b.lat.clone().multiplyScalar(-1);if(bl>.01)hin.multiplyScalar(1/bl);const k=ss(.12,.45,bl);hin=nm(df.multiplyScalar(1-k).addScaledVector(hin,k+.001));const hu=nm(mad(hin,ud,-hin.dot(ud))),hf=nm(mad(hin,fd,-hin.dot(fd)));
   const r1=nm(sub(J['fa1'+x],J['ua1'+x])),r2=nm(sub(J['hand'+x],J['fa1'+x])),rh=nm(X(r1,r2)),Ru=turn(r1,rh,ud,hu),Rf=turn(r2,rh,fd,hf);
   // 위팔 비틀림을 어깨에서 나눠 받는다
   const Ru0=new T3.Quaternion().setFromUnitVectors(rot(Rk,r1),ud).multiply(Rk);const Ra=Ru0.clone().slerp(Ru,.55);
   const rf=nm(sub(J['fi1'+x],J['hand'+x])),ra=nm(sub(J['idx'+x],J['pky'+x])),rn=nm(X(rf,ra)).multiplyScalar(x==='L'?-1:1);// 손등 방향
   let fg,bk;const onF=(anch&&!grip)&&!up||elbowG&&!up;
   if(onF&&!flip&&!elbowG&&PL.test(name)){const a=api.hand*Math.PI/180;fg=V(-Math.cos(a),-.04,Math.sin(a)*zs);bk=V(0,1)}
   else if(onF){fg=V(flip||name==='hs'?1:-1,-.04,(stack?0:.22)*zs);bk=V(0,1)}
   else if(wallH){fg=V(0,1,.1*zs);bk=V(1,0)}
   else if(s.rail){fg=V(-.12,-.97,.1*zs);bk=V(0,.1,zs)}
   else if(s.bar){fg=nm(mad(fd.clone(),b.fr,.12));bk=name==='row'?V(1,0).multiplyScalar(-1):V(1,0)}
   else{const q=rot(Rf,rf);fg=nm(fd.clone().multiplyScalar(.8).add(q.multiplyScalar(.2)));bk=rot(Rf,rn)}
   if(name==='row')bk=V(-1,0);
   const flat=lying&&W.y<14;if(flat){bk=V(0,1);fg=V(fd.x,0,fd.z)}
   const Rh=turn(rf,rn,nm(fg),nm(bk)),Rm=new T3.Quaternion().setFromUnitVectors(rot(Rh,r2),fd).multiply(Rh),R2=Rf.clone().slerp(Rm,.6);
   put('clav'+x,b.arm[x].cl,Rk);put('ua1'+x,S,Ra);const U2=via('ua1'+x,S,Ru,'ua2'+x);put('ua2'+x,U2,Ru);put('fa1'+x,E,Rf);put('fa2'+x,via('fa1'+x,E,Rf,'fa2'+x),R2);put('hand'+x,W,Rh);
   const kax=nm(X(nm(bk.clone()),nm(fg.clone()))),cu=grip||name==='curl'?1.35:onF||flat||wallH?-.12:.25,F1=axis(kax,cu).multiply(Rh),F2=axis(kax,cu*(cu>0?1.9:.6)).multiply(Rh),f1=via('hand'+x,W,Rh,'fi1'+x);put('fi1'+x,f1,F1);put('fi2'+x,via('fi1'+x,f1,F1,'fi2'+x),F2)}
  bones.forEach((q,i)=>{q.matrix.copy(M[i]);q.matrixWorld.copy(M[i])});
  for(const k in P)P[k].visible=false;const zs=J.ua1L.x*U;
  if(s.wall){P.wall.visible=true;P.wall.position.set(s.wall+(s.wall<200?-4:12),160,0);P.wall.scale.set(4,320,170)}
  if(s.bar){const x=h[0]+(name==='row'?7:-7),y=W0.y+17;mrod(P.bar,V(x,y,-120),V(x,y,120),2.2)}
  if(s.rail)for(const i of[0,1]){const g=i?1:-1,z=Math.abs(b.arm.L.sh.z)*1.04*g-7*g;mrod(P['r'+i],V(h[0]-60,W0.y-16,z),V(h[0]+50,W0.y-16,z),2.4)}
  const sh=b.arm.L.sh;if(guide){const z=zs+16;mrod(P.g0,V(sh.x,1,z),V(sh.x,sh.y,z),.9);mrod(P.g1,V(sh.x,1,z),V(W0.x,1,z),.9)}
 }
 const C=c=>new T3.Color(c).convertSRGBToLinear();let ck='';
 function paint(ms,dark){hotU.value.copy(C(dark?0xd2402c:0xc8301c));const k=ms+'';if(k===ck)return;ck=k;const on=HUMAN.mu.map(m=>{const i=ms.indexOf(m);return i<0?0:i===0?1:.72});for(let i=0;i<n;i++){const o=i*4,f=info[o+3];col[o]=on[info[o]]*info[o+1]/255;col[o+1]=info[o+2]/255;col[o+2]=f<210?f/200:0;col[o+3]=f>210?1:0}ge.attributes.fx.needsUpdate=true}
 // 화면 범위: 실제 몸의 시작과 끝 자세에서 잰다
 const opt=(p,c)=>({...c,ft:p.ft,wall:p.wall,bar:p.bar,rail:p.rail,h2:p.h2,stack:p.stack,l3:p.l3,kz:p.kz,vb:p.vb}),box=p=>{if(p._bx)return p._bx;let x0=1e9,x1=-1e9,y1=0,z1=0;for(const s of[p,p.b].filter(Boolean)){pose(opt(p,p.b?{...s,l:s.l}:s),nameOf(p),0);for(let i=0;i<n;i+=5){let x=0,y=0,z=0;for(let k=0;k<4;k++){const w=sw[i*4+k];if(!w)continue;const e=M[si[i*4+k]].elements,a=pos[i*3],b=pos[i*3+1],c=pos[i*3+2];x+=w*(e[0]*a+e[4]*b+e[8]*c+e[12]);y+=w*(e[1]*a+e[5]*b+e[9]*c+e[13]);z+=w*(e[2]*a+e[6]*b+e[10]*c+e[14])}x0=Math.min(x0,x);x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,Math.abs(z))}}return p._bx={cx:(x0+x1)/2,cy:y1/2,w:x1-x0+16,h:y1+14,z:z1}};
 const X_=LIB,nameOf=p=>p._n||(p._n=Object.keys(POSE).find(k=>POSE[k]===p)||''),mus=p=>{if(p._m)return p._m;const k=nameOf(p),id=Object.keys(X_).find(i=>X_[i].po===k);return p._m=(id&&X_[id].m)||['shoulders','chest','abdominals']},cv={w:0,h:0};
 // el에 그린다. yaw 0은 옆모습
 // 단계 사이 자세: 1.5면 프로그와 턱의 중간
 api.mo=a=>{a=Math.max(0,Math.min(6,a));const i=Math.min(5,Math.floor(a)),t=a-i,A=POSE['st'+i],B=POSE['st'+(i+1)],L=(x,y)=>x.map((v,j)=>v+(y[j]-v)*t),lg=(p,k)=>p.l[1]?p.l[k]:p.l[0],E=p=>p.e||[(160+p.s[0])/2,(225+p.s[1])/2],s={s:L(A.s,B.s),p:L(A.p,B.p),l:[0,1].map(k=>L(lg(A,k),lg(B,k)))};
  if(A.e||B.e){s.e=L(E(A),E(B));s.bk=A.e?1-t:t}const l3=A.l3||B.l3;if(l3){s.l3=l3;s.l3k=A.l3?1-t:t}const x=box(A),y=box(B),b={};for(const k in x)b[k]=x[k]+(y[k]-x[k])*t;return{s,b,n:'st'+Math.round(a),k:s.l3k||0}};
 // 균형 실험: a는 팔 기울기, tilt는 넘어진 각도, com은 손목에서 무게중심까지 거리
 const lm=new T3.MeshBasicMaterial({depthTest:false,transparent:true}),ball=new T3.Mesh(new T3.SphereGeometry(6.5,24,16),lm),plumb=new T3.Mesh(cyl,lm);for(const o of[ball,plumb]){o.renderOrder=9;o.visible=false;sc.add(o)}
 api.lab=(v,{a,tilt,com})=>{const o=api.mo(v),q=o.s,dx=160-109*Math.sin(a)-q.s[0],dy=225-109*Math.cos(a)-q.s[1],c=Math.cos(tilt),n=Math.sin(tilt),R0=(x,y)=>[160+(x-160)*c-(y-225)*n,225+(x-160)*n+(y-225)*c],tr=(x,y)=>R0(x+dx,y+dy),pt=p=>p.length>2?[...tr(p[0],p[1]),...tr(p[2],p[3])]:tr(...p),cy=(q.s[1]+q.p[1])/2+dy;q.s=pt(q.s);q.p=pt(q.p);q.l=q.l.map(pt);if(q.l3)q.l3=q.l3.map(l=>{const[x,y]=tr(l[0],l[1]),[X,Y]=tr(l[3],l[4]);return[x,y,l[2],X,Y,l[5]]});q.free=1;o.com=R0(160+com,cy);return o};
 function render(el,base,cur,{yaw=.55,guide=0,w,h,dark,m,alt=null,mo=null,fy=.5,zoom=1,t:tm=0,lab=null}){
  if(lost||!w||!h)return false;if(w>cv.w||h>cv.h){cv.w=Math.max(w,cv.w);cv.h=Math.max(h,cv.h);R.setSize(cv.w,cv.h,false)}
  if(el.width!==w||el.height!==h){el.width=w;el.height=h}
  const O=mo===null?null:lab?api.lab(mo,lab):api.mo(mo),b=O?O.b:box(base);if(O)pose(O.s,O.n,guide);else pose(opt(base,cur),nameOf(base),guide);paint(m||mus(O?POSE[O.n]:base),dark);const l3v=O?O.k:base.l3?1:0;
  const yy=0,t=Math.tan(12*Math.PI/180),wide=Math.abs(Math.cos(yaw))*b.w+Math.abs(Math.sin(yaw))*b.z*1.7,dist=Math.max(b.h*.54/t,wide*(.56+.16*l3v)/(t*w/h))*zoom*(alt!==null&&w>h*1.2?1.4:1)+b.w*.35*Math.abs(Math.sin(yaw)),el0=.17+.25*l3v,wd=alt!==null;
  cam.aspect=w/h;if(wd)cam.setViewOffset(w,h,0,(.5-fy)*h,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();
  pad.visible=wd&&(api0.rock||(O?mo>.02:alt>.05));floor.visible=!pad.visible;if(pad.visible){{const c=World.stone(alt),k=api0.rock?.45:1;stone.color.setRGB(...c.map(v=>(v*k+255*(1-k))/255)).convertSRGBToLinear();if(api0.rock)stone.color.multiplyScalar(1.15)}if(O){const y=-(1-ss(0,.4,mo))*170;if(api0.rock){const q=ss(0,.9,mo),W=b.w*.60;pad.scale.set(W+(56-W)*q,W*.5+(56-W*.5)*q,W+(56-W)*q);pad.position.set(b.cx+(153-b.cx)*q,0,0)}else{pad.scale.set(54,900,54);pad.position.set(153,y-450,0)}}else if(api0.rock){pad.scale.set(b.w*.60,b.w*.42,b.w*.60);pad.position.set(b.cx,0,0)}else{pad.scale.set(b.w*.62,9,b.w*.62);pad.position.set(b.cx,-4.6,0)}}cam.position.set(b.cx+Math.sin(yaw)*Math.cos(el0)*-dist,b.cy+Math.sin(el0)*dist,Math.cos(yaw)*Math.cos(el0)*dist);cam.lookAt(b.cx,b.cy,0);
  key.target.position.set(b.cx,60,0);key.position.set(b.cx-190,430,250);prop.color.copy(dark?C(0x4a4d51):C(0xc4c2bb));floor.material.opacity=dark?.5:.2;accent.color.copy(dark?C(0xcf8490):C(0x7d1f2f));
  const Li=wd?World.light(alt):null,tc=(c,v)=>c.setRGB(v[0]/255,v[1]/255,v[2]/255).convertSRGBToLinear();if(Li){tc(key.color,Li.key);tc(hemi.color,Li.sky);tc(hemi.groundColor,Li.ground);tc(rim.color,Li.rim);key.intensity=2.0;rim.intensity=.95;hemi.intensity=0;stone.envMapIntensity=.5;mat.envMapIntensity=.42;hairM.material.envMapIntensity=.22}else{key.color.set(0xfff3e4);hemi.color.set(0xffffff);hemi.groundColor.set(0x6f6a66);rim.color.set(0xdfe8ff);key.intensity=2;rim.intensity=1.8;hemi.intensity=0;mat.envMapIntensity=.5;hairM.material.envMapIntensity=.25}
  ball.visible=plumb.visible=!!lab;if(lab){const p=V(O.com[0],G-O.com[1]);ball.position.copy(p);mrod(plumb,V(p.x,0),p,1.1);lm.color.copy(C(lab.ok?0x25d366:0xff4a24))}
  sc.environment=env(alt);R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setScissorTest(true);R.clear();R.render(sc,cam);
  const c=el.getContext('2d');c.clearRect(0,0,w,h);if(wd)World.back(c,w,h,alt,tm,fy);c.drawImage(R.domElement,0,cv.h-h,w,h,0,0,w,h);if(wd)World.front(c,w,h,alt,tm,fy);return true}
 return Object.assign(api,{render})})(typeof X==='undefined'?{}:X);
