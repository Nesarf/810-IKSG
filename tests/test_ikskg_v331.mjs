import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const BASE_SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'', aiKey:'', aiModel:'', modelMode:'', modelConnected:false, modelSig:'', memories:[], confessed:false, activeCard:'senpai', providers:[], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const BASE_STATS = { talk:0, favor:500, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:60, desire:30, energy:70, trust:40, possess:20, activity:'喝红茶', yen:3000, ongoingDoneCount:0, ongoingTotalMin:0 };

async function make(seed){
  seed = seed || {};
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript((seed)=>{
    const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.24.0');
    var st=Object.assign({}, seed.stats||{}); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0;
    localStorage.setItem('yjsp.stats.v1', JSON.stringify(st));
    localStorage.setItem('yjsp.settings.v1', JSON.stringify(seed.settings||{}));
    window.__httpLog=[]; window.__httpPlan=[]; window.__httpDefault=seed.httpDefault||{status:200,text:JSON.stringify({id:'chatcmpl-x',model:'mock',choices:[{message:{role:'assistant',content:'pong'}}]})};
    window.__httpRouter=null;
    function respond(method,id,url,key,body){
      var req={method:method,url:url,key:key||'',body:body||''};
      window.__httpLog.push(req);
      var plan = window.__httpRouter ? window.__httpRouter(req) : null;
      if(!plan){ plan = window.__httpPlan.length ? window.__httpPlan.shift() : window.__httpDefault; }
      if(typeof plan==='function') plan=plan(req);
      setTimeout(function(){ window.__yjspHttp(id, plan.status, plan.text); }, 5);
    }
    window.YJSP={ vibrate(){},toast(){},notifyLine(){},cancelNotification(){},shareText(){},exitApp(){},playSfx(){},stopSfx(){},openUrl(){},
      fsList:()=>JSON.stringify({ok:true,entries:[]}),fsRead:()=>JSON.stringify({ok:false}),fsWrite:()=>JSON.stringify({ok:true,bytes:0}),selfList:()=>JSON.stringify({ok:true,entries:[]}),selfRead:()=>JSON.stringify({ok:false}),selfWrite:()=>JSON.stringify({ok:true,bytes:0}),selfDelete:()=>JSON.stringify({ok:true}),fsHome:()=>'/w',selfHome:()=>'/s',selfReset:()=>JSON.stringify({ok:true}),
      storageStatus:()=>JSON.stringify({ok:true,shared:true,sharedRoot:'/m',root:'/m'}),requestMapStorage:()=>JSON.stringify({ok:true}),mapHome:()=>'/m',mapList:()=>JSON.stringify({ok:true,entries:[]}),mapStat:()=>JSON.stringify({ok:true,path:'/m',bytes:0,files:0}),mapRead:()=>JSON.stringify({ok:false}),mapWrite:()=>JSON.stringify({ok:true,bytes:0}),mapReadBase64:()=>JSON.stringify({ok:false}),mapWriteBase64:()=>JSON.stringify({ok:true,bytes:0}),mapDelete:()=>JSON.stringify({ok:true}),mapReset:()=>JSON.stringify({ok:true}),
      dataRead:(p)=>p==='adult-pack.json'?JSON.stringify({ok:true,content:JSON.stringify({format:'yjsp-adult-pack-v1',version:1,scenes:[{id:'x'}]})}):JSON.stringify({ok:false}),dataWrite:()=>JSON.stringify({ok:true,bytes:0}),dataStat:()=>JSON.stringify({ok:true,bytes:0,files:0}),buildDefaultExpansion:(t)=>JSON.stringify({ok:true,bytes:t,reused:true}),startDefaultExpansion:(id,t)=>{setTimeout(()=>window.__yjspExpansion(id,'done',JSON.stringify({ok:true,bytes:t,reused:true})),5);},
      httpPost:(id,url,key,body)=>{ respond('POST',id,url,key,body); },
      httpGet:(id,url,key)=>{ respond('GET',id,url,key,''); },
      execShell:(c,d,id)=>setTimeout(()=>window.__yjspExec(id,0,'',false),10),systemInfo:()=>'{}',info:()=>'{"version":"3.3.1"}' };
  }, seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(500);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(250);
  return {page,errors};
}
const getSettings=(page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}'));
const httpLog=(page)=>page.evaluate(()=>window.__httpLog);

/* S1: normalization helpers */
{
  log('\n== S1 normalize helpers ==');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{aiCacheVersion:'2026-12-31.2',aiBase:'https://api.example.com/v1',aiKey:'sk-x',aiModel:'m'}), stats:BASE_STATS});
  const r=await page.evaluate(()=>{
    const M=window.YJSP_MODEL;
    return {
      a:M.normalizeBase('api.deepseek.com/v1/'),
      b:M.normalizeBase(' https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions '),
      c:M.normalizeBase('https://x.com/v1/models'),
      d:M.normalizeBase('127.0.0.1:11434/v1'),
      e:M.normalizeBase('192.168.1.5:11434/v1/'),
      f:M.normalizeBase('"http://api.x.com/v1"'),
      g:M.normalizeBase('https://x.com/v1///'),
      k1:M.normalizeKey(' Bearer sk-abc '),
      k2:M.normalizeKey('bearer: sk-x'),
      k3:M.normalizeKey('sk-ok'),
      h401:M.errorHint(401), h404:M.errorHint(404), h429:M.errorHint(429), hm2:M.errorHint(-2), hm1:M.errorHint(-1),
      end:M.endpoint()
    };
  });
  check('normalizeBase adds https for bare remote host', r.a==='https://api.deepseek.com/v1', r.a);
  check('normalizeBase strips /chat/completions suffix and spaces', r.b==='https://dashscope.aliyuncs.com/compatible-mode/v1', r.b);
  check('normalizeBase strips /models suffix', r.c==='https://x.com/v1', r.c);
  check('normalizeBase adds http for localhost/LAN', r.d==='http://127.0.0.1:11434/v1' && r.e==='http://192.168.1.5:11434/v1', [r.d,r.e]);
  check('normalizeBase strips quotes and trailing slashes', r.f==='http://api.x.com/v1' && r.g==='https://x.com/v1', [r.f,r.g]);
  check('normalizeKey strips Bearer prefix', r.k1==='sk-abc' && r.k2==='sk-x' && r.k3==='sk-ok', [r.k1,r.k2,r.k3]);
  check('error hints are actionable', r.h401.indexOf('API Key')>=0 && r.h404.indexOf('Base URL')>=0 && r.h429.indexOf('额度')>=0 && r.hm2.indexOf('超时')>=0 && r.hm1.indexOf('网络')>=0, [r.h401,r.h404,r.h429,r.hm2,r.hm1]);
  check('endpoint uses normalized base', r.end==='https://api.example.com/v1/chat/completions', r.end);
  check('S1 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S2: gate flow — remote base in local mode with empty key, 401 hint, 200 connect, save normalized */
{
  log('\n== S2 gate mode auto-detect + 401 hint + connect ==');
  const http401={status:401,text:JSON.stringify({error:{message:'Incorrect API key provided',type:'invalid_request_error'}})};
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{aiBase:'https://api.example.com/v1',aiKey:'',aiModel:'',aiCacheVersion:'2026-12-31.2'}), stats:BASE_STATS, httpDefault:http401});
  const g0=await page.evaluate(()=>({display:getComputedStyle(document.querySelector('#modelGate')).display, mode:[...document.querySelectorAll('#mgSeg .seg-btn')].filter(b=>b.classList.contains('active')).map(b=>b.dataset.mode), keyLen:document.querySelector('#mgKey').value.length, restore:!!document.querySelector('#btnMgRestore')}));
  check('gate visible, default local, empty key, restore button exists', g0.display==='flex' && g0.mode[0]==='local' && g0.keyLen===0 && g0.restore, g0);
  await page.fill('#mgBase','https://api.example.com/v1/chat/completions/');
  await page.fill('#mgKey','');
  await page.fill('#mgModel','gpt-test');
  await page.click('#btnMgConnect'); await page.waitForTimeout(300);
  let st=await page.textContent('#mgStatus');
  let log1=await httpLog(page);
  let mode1=await page.evaluate(()=>[...document.querySelectorAll('#mgSeg .seg-btn')].filter(b=>b.classList.contains('active')).map(b=>b.dataset.mode));
  check('remote base in local mode auto-switches to API mode', mode1[0]==='api', mode1);
  check('empty key blocked before any HTTP request, with clear message', log1.length===0 && st.indexOf('API 模式需要 API Key')>=0 && st.indexOf('自动切到 API 模式')>=0, {status:st,reqs:log1.length});
  check('base input normalized on the spot', (await page.inputValue('#mgBase'))==='https://api.example.com/v1', await page.inputValue('#mgBase'));
  // fill Bearer-prefixed key + get 401
  await page.fill('#mgKey','Bearer sk-test-123');
  await page.click('#btnMgConnect'); await page.waitForTimeout(300);
  st=await page.textContent('#mgStatus');
  let log2=await httpLog(page);
  check('request normalized: url + Bearer stripped key + max_tokens 16', log2.length===1 && log2[0].url==='https://api.example.com/v1/chat/completions' && log2[0].key==='sk-test-123' && JSON.parse(log2[0].body).max_tokens===16 && JSON.parse(log2[0].body).model==='gpt-test', log2);
  check('401 shows status + body message + actionable hint', st.indexOf('HTTP 401')>=0 && st.indexOf('Incorrect API key provided')>=0 && st.indexOf('API Key 无效')>=0, st);
  check('key input normalized (Bearer stripped)', (await page.inputValue('#mgKey'))==='sk-test-123');
  // success
  await page.evaluate(()=>{ window.__httpDefault={status:200,text:JSON.stringify({id:'chatcmpl-1',model:'gpt-test-real',choices:[{message:{role:'assistant',content:'pong'}}]})}; });
  await page.click('#btnMgConnect'); await page.waitForTimeout(300);
  st=await page.textContent('#mgStatus');
  const g1=await page.evaluate(()=>({display:getComputedStyle(document.querySelector('#modelGate')).display, connected:window.YJSP_MODEL.connected(), state:window.YJSP_MODEL.state(), log:window.__httpLog}));
  const saved=await getSettings(page);
  check('success: gate hidden, modelConnected true, status shows API/model', g1.display==='none' && g1.connected && st.indexOf('连接成功：API')>=0 && st.indexOf('gpt-test-real')>=0, {st,connected:g1.connected});
  check('settings saved normalized base/key/mode + signature', saved.aiBase==='https://api.example.com/v1' && saved.aiKey==='sk-test-123' && saved.modelMode==='api' && saved.modelConnected===true && !!saved.modelSig && saved.aiModel==='gpt-test', {base:saved.aiBase,key:saved.aiKey,mode:saved.modelMode,sig:!!saved.modelSig});
  check('provider preset saved with normalized config', (saved.providers||[]).some(p=>p.base==='https://api.example.com/v1'&&p.model==='gpt-test'&&p.key==='sk-test-123'), saved.providers);
  check('S2 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S3: HTTP→HTTPS upgrade on gate + fetch models */
{
  log('\n== S3 HTTP→HTTPS retry (verify + models list) ==');
  const page0=await make({settings:Object.assign({},BASE_SETTINGS,{aiBase:'http://api.example.com/v1',aiKey:'sk-up',aiModel:'m-up',aiCacheVersion:'2026-12-31.2',modelMode:'api'}), stats:BASE_STATS});
  const page=page0.page, errors=page0.errors;
  await page.evaluate(()=>{
    window.__httpRouter=function(req){
      if(/^http:\/\//i.test(req.url) && !/^http:\/\/(localhost|127\.|10\.|192\.168\.)/i.test(req.url)) return {status:301,text:'<html><body>Moved Permanently</body></html>'};
      if(req.method==='GET') return {status:200,text:JSON.stringify({data:[{id:'m-up'},{id:'m-up-2'}]})};
      return {status:200,text:JSON.stringify({id:'x',model:'m-up',choices:[{message:{role:'assistant',content:'pong'}}]})};
    };
  });
  // models list first (gate visible): http -> 301 -> https -> 200
  await page.fill('#mgBase','http://api.example.com/v1');
  await page.click('#btnMgFetchModels'); await page.waitForTimeout(400);
  let lg=await httpLog(page);
  let list=await page.evaluate(()=>({display:getComputedStyle(document.querySelector('#mgModelList')).display, items:[...document.querySelectorAll('#mgModelList .model-pop-item')].map(b=>b.textContent), status:document.querySelector('#mgStatus').textContent}));
  check('models list retries http→https and renders items', lg.length===2 && lg[0].url==='http://api.example.com/v1/models' && lg[1].url==='https://api.example.com/v1/models' && list.display==='block' && list.items.join(',')==='m-up,m-up-2', {reqs:lg.map(x=>x.url),items:list.items});
  // verify: http 301 then https 200 → saved base upgraded to https
  await page.click('#btnMgConnect'); await page.waitForTimeout(500);
  lg=await httpLog(page);
  const saved=await getSettings(page);
  const st=await page.textContent('#mgStatus');
  check('verify retries https and saves https base', lg.length===4 && lg[2].url==='http://api.example.com/v1/chat/completions' && lg[3].url==='https://api.example.com/v1/chat/completions' && saved.aiBase==='https://api.example.com/v1' && st.indexOf('已改用 HTTPS')>=0, {reqs:lg.map(x=>x.url),base:saved.aiBase,st});
  check('gate hidden after https retry succeeds', (await page.evaluate(()=>getComputedStyle(document.querySelector('#modelGate')).display))==='none');
  check('S3 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S4: settings page test connection now saves connected state */
{
  log('\n== S4 settings test syncs modelConnected ==');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{aiBase:'https://api.example.com/v1',aiKey:'sk-old',aiModel:'old-model',modelMode:'api',modelConnected:true,modelSig:''}), stats:BASE_STATS});
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(200);
  await page.fill('#inpAiBase',' https://api2.example.com/v1/chat/completions ');
  await page.fill('#inpAiKey','Bearer sk-new');
  await page.fill('#inpAiModel','new-model');
  await page.click('#btnAiTest'); await page.waitForTimeout(400);
  const st=await page.textContent('#aiStatus');
  const saved=await getSettings(page);
  const ui=await page.evaluate(()=>({gate:getComputedStyle(document.querySelector('#modelGate')).display, connected:window.YJSP_MODEL.connected(), state:window.YJSP_MODEL.state(), reqs:window.__httpLog}));
  check('settings test normalizes inputs & sends request', ui.reqs.length===1 && ui.reqs[0].url==='https://api2.example.com/v1/chat/completions' && ui.reqs[0].key==='sk-new', ui.reqs);
  check('settings test success saves modelConnected + modelSig + api mode', saved.modelConnected===true && !!saved.modelSig && saved.modelMode==='api' && saved.aiBase==='https://api2.example.com/v1' && saved.aiKey==='sk-new' && saved.aiModel==='new-model', {conn:saved.modelConnected,sig:!!saved.modelSig,base:saved.aiBase});
  check('after settings test gate stays hidden and modelConnected true', ui.gate==='none' && ui.connected && ui.state.connected, ui.state);
  check('settings status says connected (content from mock)', st.indexOf('连接成功并已接入')>=0 && st.indexOf('new-model')>=0, st);
  check('provider preset added after settings test', (saved.providers||[]).some(p=>p.base==='https://api2.example.com/v1'&&p.model==='new-model'&&p.key==='sk-new'), saved.providers);
  // failure path hint
  await page.evaluate(()=>{ window.__httpDefault={status:404,text:JSON.stringify({error:{message:'model not found'}})}; });
  await page.fill('#inpAiModel','bad-model'); await page.click('#btnAiTest'); await page.waitForTimeout(300);
  const st2=await page.textContent('#aiStatus');
  check('settings test failure shows 404 hint and message', st2.indexOf('HTTP 404')>=0 && st2.indexOf('model not found')>=0 && st2.indexOf('Base URL 或模型名不对')>=0, st2);
  check('S4 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S5: requestAiReply — reasoning-only retry, array content, fallback */
{
  log('\n== S5 reply retry/fallback ==');
  const connSettings=Object.assign({},BASE_SETTINGS,{aiEnabled:true,aiBase:'https://api.example.com/v1',aiKey:'sk-x',aiModel:'qwen3.8-flash',modelMode:'api',modelConnected:true,modelSig:''});
  // A: reasoning once then arrays content
  {
    const {page,errors}=await make({settings:connSettings, stats:BASE_STATS, httpDefault:{status:200,text:'{}'}});
    await page.evaluate(()=>{ window.__httpPlan=[
      {status:200,text:JSON.stringify({choices:[{message:{role:'assistant',content:'',reasoning_content:'thinking...'},finish_reason:'length'}]})},
      {status:200,text:JSON.stringify({choices:[{message:{role:'assistant',content:[{type:'text',text:'你好'},{type:'text',text:'，后辈'}]}}]})}
    ]; });
    await page.fill('#chatInput','嗨'); await page.press('#chatInput','Enter'); await page.waitForTimeout(700);
    const lg=await httpLog(page);
    const bubbles=await page.evaluate(()=>[...document.querySelectorAll('#chatList .msg.bot')].map(m=>m.textContent));
    const last=bubbles[bubbles.length-1]||'';
    check('reasoning-only retries same model with max_tokens 1600', lg.length===2 && JSON.parse(lg[0].body).model==='qwen3.8-flash' && JSON.parse(lg[0].body).max_tokens===700 && JSON.parse(lg[1].body).model==='qwen3.8-flash' && JSON.parse(lg[1].body).max_tokens===1600, lg.map(x=>JSON.parse(x.body).max_tokens));
    check('array content parts joined in chat bubble', last.indexOf('你好，后辈')>=0, last.slice(0,80));
    check('S5A no errors', errors.length===0, errors);
    await page.context().close();
  }
  // B: reasoning twice then fallback succeeds
  {
    const {page,errors}=await make({settings:connSettings, stats:BASE_STATS});
    await page.evaluate(()=>{ window.__httpPlan=[
      {status:200,text:JSON.stringify({choices:[{message:{content:'',reasoning_content:'thinking 1'}}]})},
      {status:200,text:JSON.stringify({choices:[{message:{content:'',reasoning_content:'thinking 2'}}]})},
      {status:200,text:JSON.stringify({choices:[{message:{content:'やりますねぇ！\n中文翻译：真行啊你！'}}]})}
    ]; });
    await page.fill('#chatInput','嗨'); await page.press('#chatInput','Enter'); await page.waitForTimeout(800);
    const lg=await httpLog(page);
    const models=lg.map(x=>JSON.parse(x.body).model);
    const bubbles=await page.evaluate(()=>[...document.querySelectorAll('#chatList .msg.bot')].map(m=>m.textContent));
    const last=bubbles[bubbles.length-1]||'';
    check('after two reasoning-only tries falls back to deepseek model', models.length===3 && models[0]==='qwen3.8-flash' && models[1]==='qwen3.8-flash' && models[2]==='deepseek-v4.1-flash-1214', models);
    check('fallback reply shown in chat', last.indexOf('真行啊你')>=0, last.slice(0,80));
    check('S5B no errors', errors.length===0, errors);
    await page.context().close();
  }
  // C: primary 401 → fallback immediately
  {
    const {page,errors}=await make({settings:connSettings, stats:BASE_STATS});
    await page.evaluate(()=>{ window.__httpPlan=[
      {status:401,text:JSON.stringify({error:{message:'bad key'}})},
      {status:200,text:JSON.stringify({choices:[{message:{content:'やりますねぇ！\n中文翻译：真行啊你！'}}]})}
    ]; });
    await page.fill('#chatInput','嗨'); await page.press('#chatInput','Enter'); await page.waitForTimeout(800);
    const lg=await httpLog(page);
    const models=lg.map(x=>JSON.parse(x.body).model);
    check('401 on primary falls back directly (no same-model retry)', models.length===2 && models[0]==='qwen3.8-flash' && models[1]==='deepseek-v4.1-flash-1214', models);
    check('S5C no errors', errors.length===0, errors);
    await page.context().close();
  }
}

/* S6: restore built-in buttons + applyAiCache key recovery */
{
  log('\n== S6 restore built-in + key recovery ==');
  const cached=await page_eval_cache_key();
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{aiBase:'https://bad.example.com/v2',aiKey:'',aiModel:'bad',aiCacheVersion:'2026-12-31.2'}), stats:BASE_STATS});
  await page.click('#btnMgRestore'); await page.waitForTimeout(250);
  const ui=await page.evaluate(()=>({base:document.querySelector('#mgBase').value,keyLen:document.querySelector('#mgKey').value.length,model:document.querySelector('#mgModel').value,mode:[...document.querySelectorAll('#mgSeg .seg-btn')].filter(b=>b.classList.contains('active')).map(b=>b.dataset.mode),status:document.querySelector('#mgStatus').textContent}));
  const saved=await getSettings(page);
  check('gate restore fills built-in base/key/model and switches API mode', ui.base==='https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1' && ui.keyLen===116 && ui.model==='qwen3.8-flash' && ui.mode[0]==='api', {base:ui.base,keyLen:ui.keyLen,model:ui.model,mode:ui.mode});
  check('gate restore saves settings (aiEnabled true, api mode, not yet verified)', saved.aiBase===ui.base && saved.aiKey.length===116 && saved.aiModel==='qwen3.8-flash' && saved.aiEnabled===true && saved.modelMode==='api' && saved.modelConnected===false, {base:saved.aiBase,en:saved.aiEnabled,mode:saved.modelMode,conn:saved.modelConnected});
  check('restore status explains next step', ui.status.indexOf('已恢复内置 API 配置')>=0 && ui.status.indexOf('检测并连接')>=0, ui.status);
  await page.click('#btnMgConnect'); await page.waitForTimeout(300);
  const lg=await httpLog(page);
  check('connect after restore sends built-in key to built-in endpoint', lg.length===1 && lg[0].url==='https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1/chat/completions' && lg[0].key===cached && JSON.parse(lg[0].body).model==='qwen3.8-flash', {url:lg[0]&&lg[0].url,keyOk:lg[0]&&lg[0].key===cached});
  // settings restore
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(200);
  await page.fill('#inpAiBase','https://junk.example.com/v1'); await page.fill('#inpAiKey',''); await page.fill('#inpAiModel','junk');
  await page.click('#btnAiRestore'); await page.waitForTimeout(250);
  const s2=await page.evaluate(()=>({base:document.querySelector('#inpAiBase').value,keyLen:document.querySelector('#inpAiKey').value.length,model:document.querySelector('#inpAiModel').value,status:document.querySelector('#aiStatus').textContent}));
  check('settings restore fills built-in config', s2.base==='https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1' && s2.keyLen===116 && s2.model==='qwen3.8-flash' && s2.status.indexOf('已恢复内置 API 配置')>=0, {base:s2.base,keyLen:s2.keyLen,model:s2.model});
  check('S6 no errors', errors.length===0, errors);
  await page.context().close();
  // key recovery only when base is built-in/empty
  {
    const r=await make({settings:Object.assign({},BASE_SETTINGS,{aiBase:'https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1',aiKey:'',aiModel:'qwen3.8-flash',aiCacheVersion:'2026-12-31.2'}), stats:BASE_STATS});
    const saved=await getSettings(r.page);
    check('applyAiCache recovers built-in key when base is built-in', saved.aiKey.length===116, saved.aiKey.length);
    await r.page.context().close();
  }
  {
    const r=await make({settings:Object.assign({},BASE_SETTINGS,{aiBase:'https://api.deepseek.com/v1',aiKey:'',aiModel:'deepseek-chat',aiCacheVersion:'2026-12-31.2'}), stats:BASE_STATS});
    const saved=await getSettings(r.page);
    check('applyAiCache leaves custom config without key untouched', saved.aiKey==='' && saved.aiBase==='https://api.deepseek.com/v1' && saved.aiModel==='deepseek-chat', {key:saved.aiKey,base:saved.aiBase,model:saved.aiModel});
    await r.page.context().close();
  }
}
async function page_eval_cache_key(){
  const fs=await import('node:fs');
  const t=fs.readFileSync(ROOT + '/assets/www/ai-cache.js','utf8');
  const m=t.match(/"key":\s*"([^"]+)"/); return m?m[1]:'';
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
