// 한국어가 원문이고, en.js의 사전에서 영어를 찾는다
window.LANG=(()=>{let l='';try{l=JSON.parse(localStorage.getItem('pl-lang'))}catch{}return l==='ko'||l==='en'?l:/^ko/i.test(navigator.language||'ko')?'ko':'en'})();
window.EN_T={};window.EN_MISS=new Set();
// $t('글') 또는 $t`글 ${값}`. 영어 문장의 {0}은 값, {s0}은 값이 1이 아닐 때 붙는 s
window.$t=(s,...v)=>{const tag=Array.isArray(s),k=tag?s.reduce((a,x,i)=>a+`{${i-1}}`+x):s;if(LANG==='en'&&k){const e=EN_T[k];if(e!=null)return e.replace(/\{(s?)(\d+)\}/g,(m,p,i)=>p?+v[i]===1?'':'s':v[i]);if(/[가-힣]/.test(k))EN_MISS.add(k)}return tag?s.reduce((a,x,i)=>a+v[i-1]+x):s};
window.setLang=l=>{try{localStorage.setItem('pl-lang',JSON.stringify(l))}catch{}location.reload()};
