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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.29.0');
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




/* H1: model health check, save export/import, map export/import, lust auto timers */
{
  log('\n== H1 health / save / map / lust timers ==');
  const SET=Object.assign({},BASE_SETTINGS,{aiKey:'sk-secret-123',aiBase:'http://127.0.0.1:11434/v1',aiModel:'qwen2.5:7b'});
  const {page,errors}=await make({settings:SET, stats:Object.assign({},BASE_STATS,{desire:210})});
  const tpl=await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  const h=await page.evaluate(async()=>{
    window.YJSP.httpPost=function(id,url,key,body){ setTimeout(function(){ window.__yjspHttp(id,200,JSON.stringify({model:'mock',choices:[{message:{role:'assistant',content:'pong'}}]})); },10); };
    window.YJSP.httpGet=function(id,url,key){ setTimeout(function(){ window.__yjspHttp(id,200,JSON.stringify({data:[{id:'qwen2.5:7b'}]})); },10); };
    var r=await window.YJSP_V39.health();
    var saved=JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}');
    var btn=!!document.querySelector('#btnModelHealth');
    return {r:r,saved:saved.lastHealth,text:document.querySelector('#modelHealthResult').textContent,btn:btn};
  });
  check('health check returns ok/latency/model and persists lastHealth', h.r && h.r.ok===true && h.r.latencyMs>=0 && h.r.model==='mock' && h.saved && h.saved.ok===true && h.text.indexOf('健康检查通过')>=0 && h.text.indexOf('延迟')>=0 && h.btn===true, {ok:h.r&&h.r.ok,ms:h.r&&h.r.latencyMs,model:h.r&&h.r.model,text:h.text.slice(0,50)});
  const ex=await page.evaluate(()=>{ var e=window.YJSP_V39.exportSave(); var parsed=JSON.parse(e.json); return {chars:e.chars,format:parsed.format,ver:parsed.version,key:parsed.settings.aiKey,provKeys:(parsed.settings.providers||[]).map(p=>p.key),hasSecret:e.json.indexOf('sk-secret-123')>=0,ta:document.querySelector('#saveIoText').value.length,res:document.querySelector('#saveIoResult').textContent}; });
  check('export save: yjsp-save-v1, no API key, textarea filled, data saved', ex.format==='yjsp-save-v1' && ex.key==='' && ex.provKeys.every(k=>k==='') && ex.hasSecret===false && ex.ta>100 && ex.res.indexOf('已导出存档')>=0, {format:ex.format,key:ex.key,hasSecret:ex.hasSecret,ta:ex.ta});
  const imp=await page.evaluate(()=>{
    var e=window.YJSP_V39.exportSave(); var d=JSON.parse(e.json); d.stats.favor=12345; d.settings.aiKey='';
    var r=window.YJSP_V39.importSave(JSON.stringify(d));
    var st=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); var se=JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}');
    return {r:r,favor:st.favor,key:se.aiKey,res:document.querySelector('#saveIoResult').textContent};
  });
  check('import save restores stats & keeps local API key (exported key ignored)', imp.r && imp.r.ok===true && imp.r.version==='3.29.0' && imp.favor===12345 && imp.key==='sk-secret-123' && imp.res.indexOf('存档导入成功')>=0, {ok:imp.r&&imp.r.ok,favor:imp.favor,key:imp.key});
  const mp=await page.evaluate(()=>{
    var e=window.YJSP_V39.exportMap(); var d=JSON.parse(e.json);
    var world=d.world||d; var count=(world.locations||[]).length; var before=world.current;
    world.current='cafe'; var r=window.YJSP_V39.importMap(JSON.stringify(world));
    var cur=null; try { cur=JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'})).current; } catch(x){}
    return {chars:e.chars,count:count,before:before,r:r,cur:cur,res:document.querySelector('#saveIoResult').textContent};
  });
  check('map export returns JSON with 49 locations; import sets new current', mp.count===49 && mp.r && mp.r.ok===true && mp.r.locations===49 && mp.cur==='cafe' && mp.res.indexOf('地图导入成功')>=0, {count:mp.count,ok:mp.r&&mp.r.ok,cur:mp.cur,chars:mp.chars});
  const lt=await page.evaluate(async()=>{
    var unlocked=window.YJSP_V38.onSensitive('test');
    var org=window.YJSP_V38.orgasm(true); var lp=window.YJSP_V38.state();
    lp.orgasmUntil=Date.now()+220; window.YJSP_V38.scheduleTick();
    var midCount=document.querySelector('#lpText').textContent;
    await new Promise(r=>setTimeout(r,500));
    var st1=lp.state, restUntil=lp.restUntil, now=Date.now();
    if(lp.state==='resting'){ lp.restUntil=Date.now()+220; window.YJSP_V38.scheduleTick(); await new Promise(r=>setTimeout(r,500)); }
    return {unlocked:unlocked,org:org,st1:st1,restLeft:restUntil-now,mid:midCount,st2:lp.state,hasCountdown:typeof window.YJSP_V38.countdown==='function'};
  });
  check('lust auto timers: orgasm→rest after timer, rest→pleading/idle after timer', lt.unlocked && lt.unlocked.unlocked===true && lt.org && lt.org.ok===true && lt.st1==='resting' && lt.restLeft>25000 && lt.restLeft<=60000 && (lt.st2==='pleading'||lt.st2==='idle') && lt.hasCountdown===true, {st1:lt.st1,restLeft:lt.restLeft,st2:lt.st2});
  check('H1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
