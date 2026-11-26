/* Canvas restoration and responsive resize behavior */
(function(){
  function restore(data){const canvas=document.getElementById('drawing');if(!canvas||!data)return;const ctx=canvas.getContext('2d'),img=new Image();img.onload=()=>{const dpr=window.devicePixelRatio||1;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.drawImage(img,0,0,canvas.clientWidth,canvas.clientHeight);};img.src=data;}
  window.DUOORA_DRAW={restore};
  const oldGo=window.go;window.go=function(id){oldGo(id);if(id==='draw'){requestAnimationFrame(()=>{if(typeof resizeCanvas==='function')resizeCanvas();restore(localStorage.duooraDrawing);});}};
  const oldClear=window.clearDraw;window.clearDraw=function(){if(oldClear)oldClear();localStorage.removeItem('duooraDrawing');if(window.DUOORA_SYNC)window.DUOORA_SYNC.sync('drawing');};
})();
