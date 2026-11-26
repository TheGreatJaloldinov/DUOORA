/* Local-first shared feature data. Cloud writes are pair-scoped and best-effort. */
(function(){
  const keys=['notes','letters','memories','diaries','answers','mood','countdown','drawing','pet','hbs'];
  const wrappers={saveNote:'notes',newLetter:'letters',addMemory:'memories',saveDiary:'diaries',saveAnswer:'answers',chooseMood:'mood',setCountdown:'countdown',updatePet:'pet',saveDrawing:'drawing'};
  function localValue(key){if(key==='pet')return {xp:Number(localStorage.petxp||0),level:Number(localStorage.petlevel||1),energy:Number(localStorage.petenergy||50)};if(key==='drawing')return localStorage.duooraDrawing||null;return localStorage.getItem(key);}
  async function sync(key){const pairId=localStorage.getItem('duooraPairId');if(!pairId||!window.DUOORA_API)return;try{await window.DUOORA_API('/api/shared/'+encodeURIComponent(key),{method:'PUT',body:JSON.stringify({pairId,value:localValue(key)})})}catch(e){console.warn('DUOORA sync '+key,e.message)}}
  async function load(){const pairId=localStorage.getItem('duooraPairId');if(!pairId||!window.DUOORA_API)return;for(const key of keys){try{const data=await window.DUOORA_API('/api/shared/'+encodeURIComponent(key)+'?pairId='+encodeURIComponent(pairId));if(data.value===null||data.value===undefined)continue;if(key==='pet'&&typeof data.value==='object'){localStorage.petxp=data.value.xp??0;localStorage.petlevel=data.value.level??1;localStorage.petenergy=data.value.energy??50;}else if(key==='drawing'){localStorage.duooraDrawing=data.value;}else if(typeof data.value==='string'){localStorage.setItem(key,data.value);}else{localStorage.setItem(key,JSON.stringify(data.value));}}catch(e){/* Offline or not paired; retain local values. */}}
    if(typeof renderNotes==='function')renderNotes();if(typeof renderLetters==='function')renderLetters();if(typeof renderMemories==='function')renderMemories();if(typeof renderDiary==='function')renderDiary();if(typeof updatePet==='function')updatePet();if(typeof updateStats==='function')updateStats();if(localStorage.duooraDrawing&&window.DUOORA_DRAW?.restore)window.DUOORA_DRAW.restore(localStorage.duooraDrawing);const hb=document.getElementById('hbSent');if(hb)hb.textContent=localStorage.hbs||0;
  }
  Object.entries(wrappers).forEach(([fn,key])=>{if(typeof window[fn]!=='function')return;const original=window[fn];window[fn]=function(...args){const result=original.apply(this,args);setTimeout(()=>sync(key),120);return result;};});
  window.DUOORA_SYNC={sync,load};
  document.addEventListener('DOMContentLoaded',()=>setTimeout(load,400));
})();
