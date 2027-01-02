import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const BASE_SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'http://127.0.0.1:11434/v1', aiKey:'', aiModel:'qwen2.5:7b', modelMode:'local', modelConnected:true, modelSig:'', memories:[], confessed:false, sexAllowed:true, outfitAuto:true, subtitleSpeed:'normal', activeCard:'senpai', providers:[], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const BASE_STATS = { talk:0, favor:900, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:60, desire:30, energy:70, trust:40, possess:20, activity:'喝红茶', yen:3000, senpaiLocId:'home', ongoingDoneCount:0, ongoingTotalMin:0, outfitFxAt:{} };

async function make(seed){
  seed = seed || {};
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push((e.stack||e.message)));
  await page.addInitScript((seed)=>{
    const load=(k,d)=>{ try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d} };
    window.__map = load('__map', {}); window.__bin = load('__bin', {});
    window.__asyncStart=0; window.__syncStart=0; window.__asyncArgs=null;
    function persist(){ try{ localStorage.setItem('__map', JSON.stringify(window.__map)); localStorage.setItem('__bin', JSON.stringify(window.__bin)); }catch(e){} }
    const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.27.0');
    var st=Object.assign({}, seed.stats||{}); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0;
    if(st.senpaiLocId===undefined) st.senpaiLocId='home';
    if(!st.outfitFxAt) st.outfitFxAt={};
    localStorage.setItem('yjsp.stats.v1', JSON.stringify(st));
    localStorage.setItem('yjsp.settings.v1', JSON.stringify(Object.assign({}, seed.settings||{})));
    window.__data = {};
    window.YJSP={ vibrate(){},toast(){},notifyLine(){},cancelNotification(){},shareText(){},exitApp(){},playSfx(){},stopSfx(){},openUrl(){},
      fsList:()=>JSON.stringify({ok:true,entries:[]}),fsRead:()=>JSON.stringify({ok:false}),fsWrite:()=>JSON.stringify({ok:true,bytes:0}),selfList:()=>JSON.stringify({ok:true,entries:[]}),selfRead:()=>JSON.stringify({ok:false}),selfWrite:()=>JSON.stringify({ok:true,bytes:0}),selfDelete:()=>JSON.stringify({ok:true}),fsHome:()=>'/w',selfHome:()=>'/s',selfReset:()=>JSON.stringify({ok:true}),
      storageStatus:()=>JSON.stringify({ok:true,shared:true,sharedRoot:'/m',root:'/m'}),requestMapStorage:()=>JSON.stringify({ok:true}),
      mapHome:()=>'/m',mapList:()=>JSON.stringify({ok:true,entries:[]}),mapStat:()=>{var b=0,n=0;Object.keys(window.__map).forEach(k=>{b+=window.__map[k].length;n++});Object.keys(window.__bin).forEach(k=>{b+=Math.floor(window.__bin[k].length*3/4);n++});return JSON.stringify({ok:true,path:'/m',bytes:b,files:n});},
      mapRead:(p)=>window.__map[p]!==undefined?JSON.stringify({ok:true,content:window.__map[p]}):JSON.stringify({ok:false}),
      mapWrite:(p,c)=>{window.__map[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      mapReadBase64:(p)=>window.__bin[p]!==undefined?JSON.stringify({ok:true,base64:window.__bin[p]}):JSON.stringify({ok:false}),
      mapWriteBase64:(p,b)=>{window.__bin[p]=b;persist();return JSON.stringify({ok:true,bytes:Math.floor(b.length*3/4)});},
      mapDelete:(p)=>{delete window.__map[p];delete window.__bin[p];persist();return JSON.stringify({ok:true});},
      mapReset:()=>{window.__map={};window.__bin={};persist();return JSON.stringify({ok:true});},
      dataRead:(p)=>p==='adult-pack.json'?JSON.stringify({ok:true,content:JSON.stringify({format:'yjsp-adult-pack-v1',version:1,scenes:[{id:'x'}]})}):(window.__data[p]!==undefined?JSON.stringify({ok:true,content:window.__data[p]}):JSON.stringify({ok:false})),
      dataWrite:(p,c)=>{window.__data[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      dataStat:()=>JSON.stringify({ok:true,bytes:100,files:1}),
      buildDefaultExpansion:(t,force)=>{ window.__syncStart++; return JSON.stringify({ok:true,bytes:1181116006,reused:true,shards:16,tiles:72000,elapsedMs:12,format:'yjsp-default-expansion-v2'}); },
      startDefaultExpansion:(id,t,force)=>{
        window.__asyncStart++; window.__asyncArgs={id:id,target:t,force:force};
        var delay=seed.asyncDelay||120, total=1181116006;
        setTimeout(()=>window.__yjspExpansion(id,'progress',JSON.stringify({percent:25,bytes:Math.floor(total*0.25),total:total,shard:4,tiles:true})), Math.round(delay*0.25));
        setTimeout(()=>window.__yjspExpansion(id,'progress',JSON.stringify({percent:75,bytes:Math.floor(total*0.75),total:total,shard:12,tiles:true})), Math.round(delay*0.6));
        setTimeout(()=>window.__yjspExpansion(id,'done',JSON.stringify({ok:true,bytes:total,reused:false,shards:16,tiles:72000,format:'yjsp-default-expansion-v2'})), delay);
      },
      httpPost:()=>{},httpGet:()=>{},execShell:()=>{},systemInfo:()=>'{}',info:()=>'{"version":"3.6.1"}' };
  }, seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(480);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(200);
  return {page,errors};
}


const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const getStats=(page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'));






/* S1: 3.14.0 SSE streaming (postJsonStream + chat partial typing) */
{
  log('\n== S1 SSE streaming ==');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{aiEnabled:true, modelMode:'local', aiBase:'http://127.0.0.1:11434/v1', aiModel:'qwen2.5:7b', aiKey:'', userLang:'ja-JP'}), stats:Object.assign({},BASE_STATS,{favor:12000})});
  await page.waitForTimeout(220);
  // UI streaming: delayed chunks so typing bubble can be observed mid-stream
  await page.evaluate(()=>{ window.__streamCalls=[]; window.YJSP.httpPostStream=function(cbId,url,key,body){ window.__streamCalls.push({url:url,body:JSON.parse(body)}); var chunks=['data: {"choices":[{"delta":{"content":"こん"}}]}\n\n','data: {"choices":[{"delta":{"content":"にちは、先輩！"}}]}\n\n']; var i=0; (function step(){ if(i<chunks.length){ window.__yjspStream(cbId, chunks[i++], false, 200); setTimeout(step, 120); } else setTimeout(function(){ window.__yjspStream(cbId, 'data: [DONE]\n\n', false, 200); window.__yjspStream(cbId, '', true, 200); }, 850); })(); }; });
  await page.fill('#chatInput','やあ'); await page.press('#chatInput','Enter'); await page.waitForTimeout(600);
  const mid=await page.evaluate(()=>({typing:document.querySelector('#chatList .msg.typing .jp')?document.querySelector('#chatList .msg.typing .jp').textContent:null,call:window.__streamCalls[0]}));
  check('postJsonStream request uses stream:true and typing bubble shows partial deltas', mid.call && mid.call.body.stream===true && Array.isArray(mid.call.body.messages) && mid.typing && mid.typing.indexOf('先輩：')===0 && mid.typing.indexOf('こんにちは')>=0, {stream:mid.call&&mid.call.body.stream,typing:mid.typing&&mid.typing.slice(0,40)});
  await page.waitForTimeout(950);
  const fin=await page.evaluate(()=>({typing:!!document.querySelector('#chatList .msg.typing'),bots:[...document.querySelectorAll('#chatList .msg.bot')].map(m=>m.textContent),lastChat:JSON.parse(localStorage.getItem('yjsp.chat.v1')||'[]').slice(-1)[0],waiters:window.YJSP_V314.waiters()}));
  check('stream completes: typing removed, final bot reply & chat saved', fin.typing===false && fin.bots[fin.bots.length-1].indexOf('こんにちは、先輩！')>=0 && fin.lastChat && fin.lastChat.jp.indexOf('こんにちは、先輩！')>=0 && fin.waiters===0, {typing:fin.typing,last:fin.lastChat&&fin.lastChat.jp,waiters:fin.waiters});
  // direct API helper
  async function runStream(chunks,status){
    return await page.evaluate(({chunks,status})=>new Promise(resolve=>{
      const deltas=[];
      window.YJSP.httpPostStream=function(cbId){ let i=0; (function step(){ if(i<chunks.length){ window.__yjspStream(cbId, chunks[i++], false, status); step(); } else window.__yjspStream(cbId,'',true,status); })(); };
      window.YJSP_V314.postStream('http://127.0.0.1:11434/v1/chat/completions','',{model:'m',messages:[]}, function(d){deltas.push(d);}, function(st,text){ var j=null; try{j=JSON.parse(text);}catch(e){} var m=j&&j.choices&&j.choices[0]&&j.choices[0].message; resolve({st:st,text:text,deltas:deltas,content:m?m.content:null,reasoning:m?m.reasoning_content:null}); });
    }), {chunks,status});
  }
  const split=await runStream(['data: {"choices":[{"del','ta":{"content":"AB"}}]}\n\ndata: {"choices":[{"delta":{"content":"C"}}]}\n\n','data: [DONE]\n\n'],200);
  check('SSE line split across chunks is buffered; delta sequence AB then C', split.st===200 && split.deltas.join('|')==='AB|C' && split.content==='ABC', {d:split.deltas,content:split.content});
  const reason=await runStream(['data: {"choices":[{"delta":{"reasoning_content":"think1"}}]}\n\n','data: {"choices":[{"delta":{"reasoning_content":"think2"}}]}\n\n','data: [DONE]\n\n'],200);
  check('reasoning-only SSE returns reasoning_content with empty content for retry logic', reason.st===200 && reason.content==='' && reason.reasoning==='think1think2' && reason.deltas.length===0, {content:reason.content,reasoning:reason.reasoning});
  const plain=await runStream(['{"choices":[{"message":{"content":"plain-json"}}]}'],200);
  check('non-SSE plain JSON response falls back transparently', plain.st===200 && plain.content==='plain-json' && plain.deltas.length===0, {content:plain.content});
  const err=await runStream(['{"error":{"message":"bad key"}}'],401);
  check('HTTP error body is forwarded with status 401', err.st===401 && err.text.indexOf('bad key')>=0, {st:err.st,text:err.text.slice(0,50)});
  const thrown=await page.evaluate(()=>new Promise(resolve=>{ window.YJSP.httpPostStream=function(){ throw new Error('bridge boom'); }; window.YJSP_V314.postStream('http://127.0.0.1:11434/v1/chat/completions','',{model:'m'},null,function(st,text){ resolve({st:st,text:text,waiters:window.YJSP_V314.waiters()}); }); }));
  check('bridge throw returns status -1 without leaking waiter', thrown.st===-1 && thrown.text.indexOf('bridge boom')>=0 && thrown.waiters===0, thrown);
  const fb=await page.evaluate(()=>new Promise(resolve=>{
    var saved=window.YJSP.httpPostStream; delete window.YJSP.httpPostStream;
    var used=0, bodies=[]; var oldPost=window.YJSP.httpPost;
    window.YJSP.httpPost=function(id,url,key,body){ used++; bodies.push(JSON.parse(body)); window.__yjspHttp(id,200,JSON.stringify({choices:[{message:{content:'fallback-ok'}}]})); };
    window.YJSP_V314.postStream('http://127.0.0.1:11434/v1/chat/completions','',{model:'m',messages:[]},null,function(st,text){ window.YJSP.httpPost=oldPost; if(saved) window.YJSP.httpPostStream=saved; var j=JSON.parse(text); resolve({st:st,used:used,body:bodies[0],content:j.choices[0].message.content}); });
  }));
  check('missing httpPostStream falls back to postJson without stream:true', fb.st===200 && fb.used===1 && fb.body.stream===undefined && fb.content==='fallback-ok', {used:fb.used,stream:fb.body&&fb.body.stream,content:fb.content});
  check('S1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
