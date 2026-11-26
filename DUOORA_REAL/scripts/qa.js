const fs=require('fs');const path=require('path');
const html=fs.readFileSync('public/index.html','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const duplicates=ids.filter((id,i)=>ids.indexOf(id)!==i);
const screens=[...html.matchAll(/<section class="screen(?: active)?" id="([^"]+)"/g)].map(m=>m[1]);
const routes=[...html.matchAll(/go\('([^']+)'\)/g)].map(m=>m[1]);
const missingRoutes=routes.filter(r=>!screens.includes(r));
const jsFiles=['public/js/app.js','public/js/chat.js','public/js/pairing.js','public/js/heartbeat.js','public/js/shared-sync.js','public/js/challenge.js','public/js/drawing.js'];
const js=jsFiles.map(f=>fs.readFileSync(f,'utf8')).join('\n');
const functions=new Set([...js.matchAll(/(?:function\s+|window\.)([A-Za-z_$][\w$]*)\s*(?:\(|=)/g)].map(m=>m[1]));
const handlers=[...html.matchAll(/on(?:click|input|keydown|change|pointerdown|pointermove)="([^"]+)"/g)].map(m=>m[1]);
const inlineFnCalls=[];for(const handler of handlers){for(const m of handler.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)){const name=m[1];if(['if','toast','go','Math','navigator','event','sendMessage','joinPairRemote','createPairRemote','copyCode','newCode','sendHeartbeat','saveNote','setDrawColor','clearDraw','saveDrawing','openLetter','openCustomLetter','newLetter','petAction','chooseMood','saveAnswer','nextGame','gameAnswer','addMemory','setCountdown','saveDiary','randomSurprise','closeModal','updateStats','renderChat'].includes(name)&&!functions.has(name)&&!['Math','navigator','event'].includes(name))inlineFnCalls.push(name)}}
const required=['public/index.html','server.js','package.json','.env.example','public/css/style.css','public/css/animations.css','public/css/chat.css','public/js/app.js','public/js/chat.js','public/js/pairing.js','public/js/heartbeat.js','public/js/shared-sync.js','public/js/challenge.js','public/js/drawing.js'];
const missingFiles=required.filter(f=>!fs.existsSync(f));
const results={htmlScreens:screens.length,duplicateIds:duplicates,missingRoutes:[...new Set(missingRoutes)],missingFiles,inlineHandlerMissingFunctions:[...new Set(inlineFnCalls)],
  backendEndpoints:['/api/health','/api/pair/create','/api/pair/join','/api/chat/messages','/api/heartbeat','/api/challenge/answer'].every(x=>fs.readFileSync('server.js','utf8').includes(x)),
  telegramAuth:fs.readFileSync('server.js','utf8').includes('verifyTelegramInitData'),
  realtimeChat:fs.readFileSync('public/js/chat.js','utf8').includes("socket.on('chat:new'")};
console.log(JSON.stringify(results,null,2));
if(duplicates.length||missingRoutes.length||missingFiles.length||!results.backendEndpoints||!results.telegramAuth||!results.realtimeChat)process.exitCode=1;
