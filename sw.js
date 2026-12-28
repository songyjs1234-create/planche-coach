// 인터넷이 없어도 열리게 한다. 연결되어 있으면 늘 새 파일을 먼저 받는다
const C='planche-1',CORE=['./','app.js','data.js','body.js','three.min.js','human.js','fig3d.js','world.js','gfx.js','i18n.js','en.js','cam.js','config.js','backend.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planche-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 const big=u.pathname.includes('/mp/'),mine=u.origin===location.origin&&u.href.startsWith(self.registration.scope),lib=/^https:\/\/(www\.gstatic\.com\/firebasejs|cdn\.jsdelivr\.net\/npm)\//.test(q.url);if(!mine&&!lib)return;
 const keep=r=>{if(r.ok||r.type==='opaque'){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,x)))}return r},old=()=>caches.match(q,{ignoreSearch:mine}).then(r=>r||(q.mode==='navigate'?caches.match('./'):undefined));
 if(lib||big)e.respondWith(old().then(r=>r||fetch(q).then(keep)));
 else e.respondWith(fetch(q.mode==='navigate'?q.url:q,{cache:'no-cache'}).then(keep).catch(()=>old().then(r=>r||Response.error())))});
