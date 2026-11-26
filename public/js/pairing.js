/* Pairing, Telegram WebApp identity, and shared pair state */
(function(){
  const DEV_ID_KEY='duoora_dev_user';
  function devUser(){let id=localStorage.getItem(DEV_ID_KEY);if(!id){id='dev-'+Math.random().toString(36).slice(2,10);localStorage.setItem(DEV_ID_KEY,id)}return id}
  function initData(){return window.Telegram?.WebApp?.initData||''}
  async function api(path,opts={}){
    const headers={'Content-Type':'application/json',...(opts.headers||{})};
    const tg=initData(); if(tg)headers['x-telegram-init-data']=tg;
    if(!tg && (location.hostname==='localhost'||location.hostname==='127.0.0.1')) headers['x-duoora-dev-user']=devUser();
    const res=await fetch(path,{...opts,headers}); const data=await res.json().catch(()=>({error:'Server javobi o‘qilmadi'}));
    if(!res.ok)throw new Error(data.error||'Server xatosi'); return data;
  }
  window.DUOORA_API=api;
  window.DUOORA_AUTH={initData,devUser};
  window.createPairRemote=async function(){
    const codeEl=document.getElementById('paircode'); if(!codeEl)return;
    codeEl.textContent='...';
    try{const data=await api('/api/pair/create',{method:'POST',body:JSON.stringify({})});codeEl.textContent=data.code;localStorage.duooraPairId=data.pairId;if(window.DUOORA_CHAT?.connect)window.DUOORA_CHAT.connect();toast('Juftlik kodi yaratildi 💗')}
    catch(e){codeEl.textContent='DUO-'+Math.random().toString(36).slice(2,7).toUpperCase();toast('Demo kod yaratildi. Server sozlamalarini tekshiring.')}
  };
  window.joinPairRemote=async function(){const input=document.getElementById('joincode');const code=(input?.value||'').trim().toUpperCase();if(!code)return toast('Juftlik kodini kiriting');
    try{const data=await api('/api/pair/join',{method:'POST',body:JSON.stringify({code})});localStorage.duooraPairId=data.pairId;toast('Juftlik muvaffaqiyatli ulandi ❤️');if(window.DUOORA_CHAT?.connect)window.DUOORA_CHAT.connect();go('home')}
    catch(e){toast(e.message||'Kod topilmadi')}
  };
  window.copyCode=function(){const code=document.getElementById('paircode')?.textContent||'';navigator.clipboard?.writeText(code).then(()=>toast('Kod nusxalandi')).catch(()=>toast('Kodni qo‘lda nusxalang: '+code))};
  window.newCode=function(){window.createPairRemote()};
  // Intercept create screen navigation to create a real code when backend is available.
  const oldGo=window.go;
  window.go=function(id){oldGo(id);if(id==='create')window.createPairRemote();if(id==='chat'&&window.DUOORA_CHAT?.open)window.DUOORA_CHAT.open()};
  // Convert join screen's original demo action to server-backed pairing.
  document.addEventListener('DOMContentLoaded',()=>{
    const joinBtn=document.querySelector('#join button.btn'); if(joinBtn)joinBtn.setAttribute('onclick','joinPairRemote()');
    const tg=window.Telegram?.WebApp; if(tg){tg.ready();tg.expand();}if(localStorage.getItem('duooraPairId')&&window.DUOORA_CHAT?.connect)window.DUOORA_CHAT.connect();
  });
})();
