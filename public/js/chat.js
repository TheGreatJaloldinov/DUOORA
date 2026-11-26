/* Realtime chat client. Falls back to local demo mode when server/pair is unavailable. */
(function(){
  let socket=null, connected=false, pairId=localStorage.getItem('duooraPairId')||'', remoteMessages=[], socketUserId=null;
  const $=id=>document.getElementById(id);
  function safe(text){return String(text||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function formatTime(value){try{return new Date(value).toLocaleTimeString('uz-UZ',{hour:'2-digit',minute:'2-digit'})}catch{return ''}}
  function chatBox(){return $('messages')}
  function showTyping(on){let el=$('typingIndicator');if(el)el.textContent=on?'Farzona yozmoqda…':''}
  function markRead(){if(socket&&connected&&document.getElementById('chat')?.classList.contains('active'))socket.emit('chat:read',{pairId});}
  function renderRemote(){const box=chatBox();if(!box)return;box.innerHTML='';remoteMessages.forEach(record=>{
    const mine=record.senderId===socketUserId;
    const bubble=document.createElement('div');bubble.className='bubble'+(mine?' mine':'');bubble.dataset.messageId=record.id;
    bubble.textContent=record.body;
    const meta=document.createElement('div');meta.className='meta';meta.textContent=formatTime(record.sentAt||record.createdAt);
    if(mine){const ticks=document.createElement('span');ticks.className='read';ticks.textContent=record.readAt?'✓✓':'✓';meta.append(ticks)}
    bubble.append(meta);box.append(bubble);
  });box.scrollTop=box.scrollHeight;const stat=document.getElementById('statsMessages');if(stat)stat.textContent=remoteMessages.length;}
  const localRenderFn=window.renderChat;function localRender(){if(typeof localRenderFn==='function')localRenderFn()}
  async function loadRemote(){if(!pairId||!window.DUOORA_API)return;try{const data=await window.DUOORA_API('/api/chat/messages?pairId='+encodeURIComponent(pairId));remoteMessages=data.messages||[];renderRemote();markRead()}catch(e){console.warn('DUOORA chat load:',e.message)}}
  function connect(){pairId=localStorage.getItem('duooraPairId')||'';if(!pairId||socket)return;
    const tg=window.DUOORA_AUTH?.initData?.()||'';const devId=(location.hostname==='localhost'||location.hostname==='127.0.0.1')?window.DUOORA_AUTH?.devUser?.():'';
    socket=io({auth:{initData:tg,devUser:devId},transports:['websocket','polling']});
    socket.on('connect',()=>{connected=true;const status=$('chatStatus');if(status)status.textContent='Onlayn';socket.emit('pair:join',{pairId},ack=>{if(ack?.error){toast(ack.error);return;}socketUserId=ack.userId||null;window.DUOORA_CHAT.userId=socketUserId;const status=$('chatStatus');if(status)status.textContent=ack.partnerOnline?'Onlayn':'Hozir faol emas';loadRemote();toast('Chat serverga ulandi 💗')})});
    socket.on('disconnect',()=>{connected=false;const status=$('chatStatus');if(status)status.textContent='Ulanish uzildi';showTyping(false)});
    socket.on('connect_error',e=>{connected=false;const status=$('chatStatus');if(status)status.textContent='Serverga ulanilmadi';console.warn('DUOORA socket:',e.message)});
    socket.on('chat:new',message=>{if(message.pairId!==pairId)return;if(!remoteMessages.some(m=>m.id===message.id))remoteMessages.push(message);renderRemote();if(message.senderId!==socketUserId){if(document.getElementById('chat')?.classList.contains('active'))markRead();else toast('Yangi xabar keldi 💌');if(navigator.vibrate)navigator.vibrate([70,45,90]);}});
    socket.on('chat:read',data=>{remoteMessages=remoteMessages.map(m=>m.senderId===socketUserId?{...m,readAt:data.readAt}:m);renderRemote()});
    socket.on('chat:typing',data=>showTyping(data.isTyping));
    socket.on('partner:presence',data=>{const status=$('chatStatus');if(status)status.textContent=data.online?'Onlayn':'Hozir faol emas';});
    socket.on('challenge:updated',()=>{if(window.DUOORA_CHALLENGE_REFRESH)window.DUOORA_CHALLENGE_REFRESH()});
    socket.on('shared:update',data=>{if(data.senderId===socketUserId)return;const key=data.key;if(key==='drawing'){if(data.value){localStorage.duooraDrawing=data.value;if(window.DUOORA_DRAW?.restore)window.DUOORA_DRAW.restore(data.value);}else localStorage.removeItem('duooraDrawing');}else if(key==='pet'&&data.value){localStorage.petxp=data.value.xp??0;localStorage.petlevel=data.value.level??1;localStorage.petenergy=data.value.energy??50;}else if(['notes','letters','memories','diaries','answers','mood','countdown','hbs'].includes(key)){if(typeof data.value==='string')localStorage.setItem(key,data.value);else localStorage.setItem(key,JSON.stringify(data.value));}if(typeof renderNotes==='function')renderNotes();if(typeof renderLetters==='function')renderLetters();if(typeof renderMemories==='function')renderMemories();if(typeof renderDiary==='function')renderDiary();if(typeof updatePet==='function')updatePet();if(typeof updateStats==='function')updateStats();});
    socket.on('heartbeat:received',()=>{if(navigator.vibrate)navigator.vibrate([100,70,180]);if(typeof spawnHeart==='function')spawnHeart();toast('Sevimli insoningiz yurak yubordi ❤️')});
    socket.on('pet:shared',data=>{toast('Birgalikdagi jonivor yangilandi 🐾')});
  }
  async function send(){const inp=$('chatinput'),text=inp?.value?.trim();if(!text)return;
    if(socket&&connected&&pairId){socket.emit('chat:send',{pairId,body:text},ack=>{if(ack?.error){toast(ack.error);return;}inp.value='';if(!remoteMessages.some(m=>m.id===ack.message.id))remoteMessages.push(ack.message);renderRemote();updateStats()});return;}
    const record={id:'local-'+Date.now(),text,time:new Date().toISOString(),status:'sent'};let arr=JSON.parse(localStorage.duooraMessages||'[]');arr.push(record);localStorage.duooraMessages=JSON.stringify(arr);inp.value='';localRender();updateStats();toast('Xabar shu qurilmada saqlandi · demo');
  }
  const localStats=window.updateStats;window.updateStats=function(){if(localStats)localStats();if(connected&&remoteMessages.length){const stat=$('statsMessages');if(stat)stat.textContent=remoteMessages.length;}};
  window.sendMessage=send;
  window.renderChat=function(){if(connected&&pairId){renderRemote();return;}localRender()};
  window.DUOORA_CHAT={connect,open:()=>{connect();if(connected){loadRemote();markRead()}},send,renderRemote,connected:()=>connected,userId:null,socket:()=>socket};
  document.addEventListener('DOMContentLoaded',()=>{const inp=$('chatinput');if(inp){inp.addEventListener('input',()=>{if(socket&&connected)socket.emit('chat:typing',{pairId,isTyping:!!inp.value.trim()})});inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send()}})};});
})();
