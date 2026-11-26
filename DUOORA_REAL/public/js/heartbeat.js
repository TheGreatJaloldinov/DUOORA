/* Remote Heartbeat support, local demo fallback */
(function(){
  const original=window.sendHeartbeat;
  window.sendHeartbeat=async function(){
    let remoteSent=false;
    try{
      const pairId=localStorage.getItem('duooraPairId');
      if(pairId&&window.DUOORA_API){await window.DUOORA_API('/api/heartbeat',{method:'POST',body:JSON.stringify({pairId})});remoteSent=true;}
    }catch(e){console.warn('Heartbeat remote delivery unavailable',e.message)}
    if(typeof original==='function')original();if(remoteSent){toast('Yurak signali sevgan insoningizga yetkazildi ❤️');if(window.DUOORA_SYNC)window.DUOORA_SYNC.sync('hbs')}
  };
})();
