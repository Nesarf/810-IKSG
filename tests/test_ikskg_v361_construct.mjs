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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.19.0');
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
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(450);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(200);
  return {page,errors};
}

/* C1: direct constructAsync: progress observed, no sync call, result/log fields */
{
  log('\n== C1 constructAsync API ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS, appVersion:'3.6.1', asyncDelay:160});
  const res=await page.evaluate(async()=>{
    window.__detailLog=[];
    var iv=setInterval(function(){ var t=document.querySelector('#compileNoticeDetail').textContent; if(window.__detailLog[window.__detailLog.length-1]!==t) window.__detailLog.push(t); }, 8);
    var r=await window.YJSP_ADULT.constructAsync({reason:'test_async', silent:true});
    clearInterval(iv);
    var log=window.__data['construct-log.json']?JSON.parse(window.__data['construct-log.json']):[];
    return {r:r, log:log[log.length-1]||null, detailLog:window.__detailLog, asyncStart:window.__asyncStart, syncStart:window.__syncStart, asyncArgs:window.__asyncArgs, ver:localStorage.getItem('yjsp.app.version'), pending:localStorage.getItem('yjsp.compile.pending')};
  });
  const dl=res.detailLog.join(' | ');
  check('constructAsync resolves ok with expansion + async flag', res.r && res.r.ok===true && res.r.expansionAsync===true && res.r.expansionBytes===1181116006 && res.r.expansionTiles===72000 && res.r.expansionFormat==='yjsp-default-expansion-v2' && res.r.expansionReused===false, {ok:res.r&&res.r.ok,bytes:res.r&&res.r.expansionBytes,tiles:res.r&&res.r.expansionTiles,async:res.r&&res.r.expansionAsync});
  check('constructAsync uses async native builder and never sync buildDefaultExpansion', res.asyncStart===1 && res.syncStart===0 && res.asyncArgs && res.asyncArgs.force===false && res.asyncArgs.target===1181116006, {async:res.asyncStart,sync:res.syncStart,args:res.asyncArgs});
  check('progress text shows background start + 25% + 75%', dl.indexOf('正在后台生成真实地形 LOD 扩展包')>=0 && dl.indexOf('正在生成真实地形 LOD 扩展包：25%')>=0 && dl.indexOf('正在生成真实地形 LOD 扩展包：75%')>=0, dl.slice(0,220));
  check('construct-log records async expansion fields', res.log && res.log.reason==='test_async' && res.log.expansionAsync===true && res.log.expansionTiles===72000 && res.log.expansionFormat==='yjsp-default-expansion-v2' && res.log.ok===true, res.log);
  check('version stamped & pending cleared', res.ver==='3.19.0' && res.pending===null, {ver:res.ver,pending:res.pending});
  check('C1 no page errors', errors.length===0, errors.slice(0,2));
  await page.context().close();
}

/* C2: #btnCompileRun button uses async path, disabled while running, restores label */
{
  log('\n== C2 #btnCompileRun async button ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS, appVersion:'3.6.0', asyncDelay:600});
  const before=await page.evaluate(()=>({notice:getComputedStyle(document.querySelector('#compileNotice')).display, pending:localStorage.getItem('yjsp.compile.pending'), btn:document.querySelector('#btnCompileRun').textContent}));
  check('older appVersion creates compile pending notice + button', before.notice==='block' && !!before.pending && before.btn==='开始编译活动', before);
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(120);
  await page.click('#btnCompileRun'); await page.waitForTimeout(40);
  const busy=await page.evaluate(()=>({disabled:document.querySelector('#btnCompileRun').disabled, text:document.querySelector('#btnCompileRun').textContent, detail:document.querySelector('#compileNoticeDetail').textContent}));
  check('click disables button and shows 施工中…', busy.disabled===true && busy.text==='施工中…' && busy.detail.indexOf('真实地形 LOD 扩展包')>=0, busy);
  await page.waitForTimeout(180);
  const mid=await page.evaluate(()=>({detail:document.querySelector('#compileNoticeDetail').textContent, disabled:document.querySelector('#btnCompileRun').disabled}));
  check('progress text updates while running and button stays disabled', mid.disabled===true && /正在生成真实地形 LOD 扩展包：\d+%/.test(mid.detail), mid);
  let done=null;
  for(let i=0;i<40;i++){ await page.waitForTimeout(100); done=await page.evaluate(()=>({disabled:document.querySelector('#btnCompileRun').disabled,text:document.querySelector('#btnCompileRun').textContent,notice:getComputedStyle(document.querySelector('#compileNotice')).display,pending:localStorage.getItem('yjsp.compile.pending'),log:window.__data['construct-log.json']?JSON.parse(window.__data['construct-log.json']).slice(-1)[0]:null,asyncStart:window.__asyncStart,syncStart:window.__syncStart})); if(!done.disabled) break; }
  check('#btnCompileRun finishes via async, label restored, notice cleared', done.disabled===false && done.text==='开始编译活动' && done.notice==='none' && done.pending===null && done.log && done.log.reason==='terminal_update_compile' && done.log.expansionAsync===true && done.asyncStart===1 && done.syncStart===0, {disabled:done.disabled,text:done.text,notice:done.notice,log:done.log&&{reason:done.log.reason,async:done.log.expansionAsync},asyncStart:done.asyncStart,syncStart:done.syncStart});
  check('C2 no page errors', errors.length===0, errors.slice(0,2));
  await page.context().close();
}

/* C3: #btnMapConstructNow async + C4 sync API still works */
{
  log('\n== C3 map construct button async & C4 sync API ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS, appVersion:'3.6.1', asyncDelay:160});
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(150);
  await page.locator('[data-tool="hub"]').first().click(); await page.waitForTimeout(150);
  await page.click('#btnMapConstructNow'); await page.waitForTimeout(40);
  const busy=await page.evaluate(()=>({disabled:document.querySelector('#btnMapConstructNow').disabled,text:document.querySelector('#btnMapConstructNow').textContent}));
  check('terminal construct button disabled + 施工中 while async', busy.disabled===true && busy.text==='施工中…', busy);
  let done=null;
  for(let i=0;i<25;i++){ await page.waitForTimeout(100); done=await page.evaluate(()=>({disabled:document.querySelector('#btnMapConstructNow').disabled,text:document.querySelector('#btnMapConstructNow').textContent,log:window.__data['construct-log.json']?JSON.parse(window.__data['construct-log.json']).slice(-1)[0]:null,asyncStart:window.__asyncStart,syncStart:window.__syncStart})); if(!done.disabled) break; }
  check('terminal construct button finishes via async and restores', done.disabled===false && done.text==='终端即刻施工' && done.log && done.log.reason==='terminal_button' && done.log.expansionAsync===true && done.asyncStart===1 && done.syncStart===0, {disabled:done.disabled,text:done.text,reason:done.log&&done.log.reason,asyncStart:done.asyncStart,syncStart:done.syncStart});
  const syncRes=await page.evaluate(()=>{ var r=window.YJSP_ADULT.construct({reason:'sync_test', silent:true}); var log=window.__data['construct-log.json']?JSON.parse(window.__data['construct-log.json']).slice(-1)[0]:null; return {r:r, log:log, asyncStart:window.__asyncStart, syncStart:window.__syncStart}; });
  check('sync construct API still uses buildDefaultExpansion & keeps response object', syncRes.r && syncRes.r.ok===true && syncRes.r.expansionTiles===72000 && !syncRes.r.expansionAsync && syncRes.syncStart===1 && syncRes.asyncStart===1 && syncRes.log && syncRes.log.reason==='sync_test' && !syncRes.log.expansionAsync, {ok:syncRes.r&&syncRes.r.ok,sync:syncRes.syncStart,async:syncRes.asyncStart,reason:syncRes.log&&syncRes.log.reason});
  check('C3/C4 no page errors', errors.length===0, errors.slice(0,2));
  await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
