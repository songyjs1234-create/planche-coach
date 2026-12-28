// Google 로그인(Firebase Authentication)과 기록 저장(Cloud Firestore)
window.BACKEND=(()=>{
 const c=window.FIREBASE_CONFIG,say=t=>Object.assign(Error(t),{say:t}),label=$t('Google로 로그인');let auth,db,first;
 if(window.firebase&&c?.apiKey){firebase.initializeApp(c);auth=firebase.auth();auth.languageCode=LANG;db=firebase.firestore();db.settings({ignoreUndefinedProperties:true,merge:true});if(c.emulator){/* 시험용 */auth.useEmulator('http://127.0.0.1:9099');db.useEmulator('127.0.0.1',8080)}db.enablePersistence({synchronizeTabs:true}).catch(()=>{});first=new Promise(r=>{const o=auth.onAuthStateChanged(u=>{o();r(u)})})}
 const MSG={'auth/popup-closed-by-user':$t('로그인 창이 닫혔습니다. 다시 눌러 주세요.'),'auth/cancelled-popup-request':'','auth/popup-blocked':$t('로그인 창이 막혔습니다. 브라우저에서 팝업을 허용해 주세요.'),'auth/network-request-failed':$t('인터넷 연결을 확인하고 다시 로그인하세요.'),'auth/operation-not-allowed':$t('Google 로그인이 아직 켜지지 않았습니다.'),'auth/configuration-not-found':$t('Google 로그인이 아직 켜지지 않았습니다.'),'auth/unauthorized-domain':$t('이 주소는 아직 Google 로그인에 등록되지 않았습니다.'),'auth/operation-not-supported-in-this-environment':$t('이 브라우저에서는 로그인할 수 없습니다. Chrome이나 Safari에서 열어 주세요.')};
 // 카카오톡 같은 앱 안의 브라우저에서는 Google이 로그인을 막는다
 const inApp=/KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(navigator.userAgent);
 async function signIn(auto){
  if(!auth)throw say($t('로그인 설정이 아직 끝나지 않았습니다. 게스트로 시작할 수 있습니다.'));
  if(auth.currentUser)return auth.currentUser;if(auto)return first;
  if(inApp)throw say($t('이 앱 안에서는 Google 로그인이 막혀 있습니다. Chrome이나 Safari에서 열어 주세요.'));
  try{return(await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())).user}catch(e){throw say(MSG[e.code]??$t('로그인하지 못했습니다. 잠시 뒤 다시 해보세요.'))}}
 // 인터넷이 없으면 기기에 적어 두고, 연결되면 Firestore가 알아서 올린다
 const limit=p=>!navigator.onLine?(p.catch(()=>{}),Promise.resolve()):Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error('timeout')),12000))]);
 const wrap=q=>({doc:id=>({set:o=>limit(q.doc(id).set(o)),delete:()=>limit(q.doc(id).delete())}),onSnapshot:(f,e)=>q.onSnapshot({includeMetadataChanges:true},s=>f(s.docs.length?{docs:s.docs,metadata:{}}:s),e)});
 return{label,async use(n,auto){if(n==='user')return{id:async()=>(await signIn(auto))?.uid};if(n==='db')return db?{collection:p=>wrap(db.collection(p))}:null},// 문서를 지운 뒤 계정까지 지운다. 로그인한 지 오래됐으면 본인 확인을 먼저 한다
 async wipe(all){const u=auth.currentUser,at=(await u.getIdTokenResult()).authTime;if(Date.now()-new Date(at)>24e4)try{await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider())}catch{throw say($t('같은 계정으로 한 번 더 로그인해야 지울 수 있습니다.'))}
  await all();await u.delete()},signOut:async()=>auth?.signOut()}})();
