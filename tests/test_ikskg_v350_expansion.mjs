import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'http://127.0.0.1:11434/v1', aiKey:'', aiModel:'qwen2.5:7b', modelMode:'local', modelConnected:true, modelSig:'', memories:[], confessed:false, sexAllowed:true, outfitAuto:true, activeCard:'senpai', providers:[], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const STATS = { talk:0, favor:800, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:60, desire:30, energy:70, trust:40, possess:20, activity:'喝红茶', yen:3000, senpaiLocId:'home', ongoingDoneCount:0, ongoingTotalMin:0, outfitFxAt:{} };

async function make(seed){
  seed = seed || {};
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript((seed)=>{
    const load=(k,d)=>{ try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d} };
    window.__map = load('__map', {}); window.__bin = load('__bin', {}); window.__data = load('__data', {});
    window.__expTarget = seed.expTarget || 1181116006; window.__expTiles = seed.expTiles || 72000;
    window.__expBytes = load('__expBytes', 0);
    window.__expWrites = 0;
    function persist(){ try{ localStorage.setItem('__map', JSON.stringify(window.__map)); localStorage.setItem('__bin', JSON.stringify(window.__bin)); localStorage.setItem('__data', JSON.stringify(window.__data)); localStorage.setItem('__expBytes', JSON.stringify(window.__expBytes)); }catch(e){} }
    function writeExpansionFiles(){
      window.__expWrites++;
      var pack = {format:'yjsp-default-expansion-v2',version:2,kind:'procedural-terrain-lod',bytes:window.__expTarget,shards:16,seed:810810,tileSize:64,sampleBytes:4,tiles:window.__expTiles,worldTilesX:512,worldRows:Math.ceil(window.__expTiles/512),heightMin:3270,heightMax:52723,biomes:['water','sand','grass','forest','hill','rock','snow','moss'],preview:{file:'preview.json',size:48},shardsMeta:[{file:'terrain-lod-00.bin',bytes:524288,tiles:32,crc32:'deadbeef'}],fingerprint:'fp-test-123456',builtAt:Date.now()};
      window.__map['default-expansion/pack.json'] = JSON.stringify(pack);
      var hs=[], bs=[];
      for (var i=0;i<2304;i++){ var x=i%48, y=Math.floor(i/48); hs.push(Math.round((Math.sin(x*0.3)+Math.cos(y*0.25)+2)*60)); bs.push((x+y)%8); }
      window.__map['default-expansion/preview.json'] = JSON.stringify({version:2,size:48,seaLevel:35,biomes:pack.biomes,heights:hs,biomeMap:bs,builtAt:Date.now()});
      window.__expBytes = window.__expTarget;
      persist();
    }
    window.__writeExpansionFiles = writeExpansionFiles;
    const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
    if(!seed.fresh){ localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.29.0'); }
    if(seed.settings){ var st=Object.assign({},seed.settings); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0; if(st.senpaiLocId===undefined) st.senpaiLocId='home'; if(!st.outfitFxAt) st.outfitFxAt={}; localStorage.setItem('yjsp.stats.v1', JSON.stringify(st)); }
    localStorage.setItem('yjsp.settings.v1', JSON.stringify(Object.assign({}, seed.fresh?{aiEnabled:false,aiCacheVersion:'2026-12-31.2',activeCard:'senpai',memories:[],confessed:false,outfitAuto:true}:(seed.settings||{}))));
    window.__httpLog=[];
    function respond(method,id,url,key,body){
      window.__httpLog.push({method:method,url:url,key:key||'',body:body||''});
      var txt = method==='GET' ? JSON.stringify({data:[{id:'qwen2.5:7b'}]}) : JSON.stringify({id:'chatcmpl-x',model:'mock',choices:[{message:{role:'assistant',content:'pong'}}]});
      setTimeout(function(){ window.__yjspHttp(id, 200, txt); }, 5);
    }
    window.YJSP={ vibrate(){},toast(){},notifyLine(){},cancelNotification(){},shareText(){},exitApp(){},playSfx(){},stopSfx(){},openUrl(){},
      fsList:()=>JSON.stringify({ok:true,entries:[]}),fsRead:()=>JSON.stringify({ok:false}),fsWrite:()=>JSON.stringify({ok:true,bytes:0}),selfList:()=>JSON.stringify({ok:true,entries:[]}),selfRead:()=>JSON.stringify({ok:false}),selfWrite:()=>JSON.stringify({ok:true,bytes:0}),selfDelete:()=>JSON.stringify({ok:true}),fsHome:()=>'/w',selfHome:()=>'/s',selfReset:()=>JSON.stringify({ok:true}),
      storageStatus:()=>JSON.stringify({ok:true,sdk:34,manager:true,shared:true,sharedRoot:'/storage/emulated/0/Download/DSH-Go/810-map',root:'/storage/emulated/0/Download/DSH-Go/810-map'}),
      requestMapStorage:()=>JSON.stringify({ok:true,sdk:34,method:'settings',granted:true}),
      mapHome:()=>'/m',mapList:()=>JSON.stringify({ok:true,entries:[]}),
      mapStat:()=>{var bytes=window.__expBytes||0,n=0;Object.keys(window.__map).forEach(k=>{ if(k.indexOf('default-expansion/')!==0){bytes+=window.__map[k].length;n++;} });Object.keys(window.__bin).forEach(k=>{bytes+=Math.floor(window.__bin[k].length*3/4);n++;});return JSON.stringify({ok:true,path:'/storage/emulated/0/Download/DSH-Go/810-map',bytes:bytes,files:n});},
      mapRead:(p)=>window.__map[p]!==undefined?JSON.stringify({ok:true,content:window.__map[p]}):JSON.stringify({ok:false}),
      mapWrite:(p,c)=>{window.__map[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      mapReadBase64:(p)=>window.__bin[p]!==undefined?JSON.stringify({ok:true,base64:window.__bin[p]}):JSON.stringify({ok:false}),
      mapWriteBase64:(p,b)=>{window.__bin[p]=b;persist();return JSON.stringify({ok:true,bytes:Math.floor(b.length*3/4)});},
      mapDelete:(p)=>{delete window.__map[p];delete window.__bin[p];persist();return JSON.stringify({ok:true});},
      mapReset:()=>{window.__map={};window.__bin={};persist();return JSON.stringify({ok:true});},
      dataRead:(p)=>p==='adult-pack.json'?JSON.stringify({ok:true,content:JSON.stringify({format:'yjsp-adult-pack-v1',version:1,scenes:[{id:'x'}]})}):(window.__data[p]!==undefined?JSON.stringify({ok:true,content:window.__data[p]}):JSON.stringify({ok:false})),
      dataWrite:(p,c)=>{window.__data[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      dataStat:()=>{var b=0,n=0;Object.keys(window.__data).forEach(k=>{b+=window.__data[k].length;n++});return JSON.stringify({ok:true,path:'/s',bytes:b||60093,files:n||1});},
      buildDefaultExpansion:(t,force)=>{ writeExpansionFiles(); return JSON.stringify({ok:true,bytes:window.__expTarget,reused:false,shards:16,tiles:window.__expTiles,elapsedMs:12,format:'yjsp-default-expansion-v2'}); },
      startDefaultExpansion:(id,t,force)=>{ writeExpansionFiles(); var total=window.__expTarget; setTimeout(()=>window.__yjspExpansion(id,'progress',JSON.stringify({percent:50,bytes:Math.floor(total/2),total:total,shard:8,tiles:true})),10); setTimeout(()=>{ window.__yjspExpansion(id,'progress',JSON.stringify({percent:100,bytes:total,total:total,shard:16,tiles:true})); window.__yjspExpansion(id,'done',JSON.stringify({ok:true,bytes:total,reused:false,shards:16,tiles:window.__expTiles,format:'yjsp-default-expansion-v2'})); }, 30); },
      httpPost:(id,url,key,body)=>respond('POST',id,url,key,body),httpGet:(id,url,key)=>respond('GET',id,url,key,''),
      execShell:(c,d,id)=>setTimeout(()=>window.__yjspExec(id,0,'',false),10),systemInfo:()=>'{}',info:()=>'{"version":"3.5.0"}' };
  }, seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(500);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(200);
  return {page,errors};
}

/* E1–E3: onboarding budget checks with mocked real expansion pack */
for (const [label, target, tiles, expectOk, expectText] of [
  ['E1 1.10GB valid', 1181116006, 72000, true, '扩展包 1.10 GB'],
  ['E2 500MB below 1GB', 500*1024*1024, 1, false, '低于 1 GB'],
  ['E3 5GB above 4GB', 5000*1024*1024, 1, false, '超过 4 GB']
]) {
  log('\n== '+label+' ==');
  const {page,errors}=await make({fresh:true, expTarget:target, expTiles:tiles, appVersion:'3.5.0'});
  await page.waitForTimeout(150);
  const startEnabled=await page.evaluate(()=>{ const b=document.querySelector('#btnObStart'); return b && !b.disabled; });
  await page.evaluate(()=>{ const b=document.querySelector('#btnObStart'); if(b) b.click(); });
  await page.waitForFunction(()=>{ const b=document.querySelector('#btnObStart'); return b && b.textContent!=='本地编译中…'; }, {timeout:10000});
  await page.waitForTimeout(100);
  const r=await page.evaluate(()=>({
    done: localStorage.getItem('yjsp.onboard.v1')==='done',
    log: document.querySelector('#obLog').textContent,
    stepDone: document.querySelector('#obStepDone em').textContent,
    btn: document.querySelector('#btnObStart').textContent,
    complete: window.__data['onboard-complete.json']?JSON.parse(window.__data['onboard-complete.json']):null,
    expWrites: window.__expWrites
  }));
  check(label+': start button enabled', startEnabled===true);
  check(label+': expansion files written by native mock', r.expWrites>=1, r.expWrites);
  if(expectOk){
    check(label+': onboarding done & complete json has expansionBytes/tiles/fingerprint', r.done && r.complete && r.complete.expansionBytes===target && r.complete.expansionTiles===tiles && r.complete.expansionFingerprint==='fp-test-123456', r.complete);
    check(label+': budget fields separate from APK (810MB=849346560)', r.complete && r.complete.apkBudgetBytes===810*1024*1024 && r.complete.apkBytesSeparate===true && r.complete.minExpansionBytes===1073741824 && r.complete.maxExpansionBytes===4294967296, r.complete && {apk:r.complete.apkBudgetBytes,sep:r.complete.apkBytesSeparate,min:r.complete.minExpansionBytes,max:r.complete.maxExpansionBytes});
    check(label+': step/log show real LOD + separate budget', r.stepDone.indexOf('扩展包 1.10 GB')>=0 && r.log.indexOf('真实地形 LOD 扩展包')>=0 && r.log.indexOf('分开计算')>=0 && r.btn==='进入 810', {step:r.stepDone,log:r.log.slice(-120)});
  } else {
    check(label+': onboarding refused, not marked done', !r.done && r.log.indexOf(expectText)>=0 && r.btn==='重新本地编译', {log:r.log.slice(-100),btn:r.btn});
  }
  check(label+': no page errors', errors.length===0, errors.slice(0,2));
  await page.context().close();
}

/* E4: expansion_info, 3D terrain overlay, UI, construct log */
{
  log('\n== E4 expansion info / terrain overlay / construct ==');
  const {page,errors}=await make({settings:SETTINGS, stats:STATS});
  await page.evaluate(()=>{ const r=window.YJSP_MAP_SDK.handle({op:'template'}); window.__writeExpansionFiles(); });
  await page.waitForTimeout(250);
  const r=await page.evaluate(()=>{
    var out={};
    out.sum=window.YJSP_V35.expansionSummary();
    out.info=JSON.parse(window.YJSP_MAP_SDK.handle({op:'expansion_info'}));
    out.overlay=window.YJSP_V35.addTerrainOverlay(0,0,40);
    window.YJSP_MAP_SDK.render();
    out.cache=document.querySelector('#mapCacheState').textContent;
    out.construct=window.YJSP_ADULT.construct({reason:'test_expansion', silent:true});
    var log=window.__data['construct-log.json']?JSON.parse(window.__data['construct-log.json']):[];
    out.lastLog=log[log.length-1]||null;
    out.expAfter=window.YJSP_V35.expansionSummary();
    return out;
  });
  check('expansionSummary reads v2 pack', r.sum && r.sum.format==='yjsp-default-expansion-v2' && r.sum.bytes===1181116006 && r.sum.tiles===72000 && r.sum.fingerprint==='fp-test-123456' && r.sum.previewSize===48, r.sum);
  check('map_sdk expansion_info reports real LOD stats', r.info.ok && r.info.tiles===72000 && r.info.shards===16 && r.info.format==='yjsp-default-expansion-v2' && r.info.preview && r.info.preview.size===48 && r.info.preview.samples===2304 && r.info.preview.heightsMin<r.info.preview.heightsMax, r.info.preview);
  check('terrain overlay mesh built from 48x48 preview (2304 verts, 13254 idx)', r.overlay.added===1 && r.overlay.vertices===2304 && r.overlay.colors===2304 && r.overlay.indices===13254, r.overlay);
  check('hub cache text shows real LOD, tiles, fingerprint, preview', r.cache.indexOf('真实地形 LOD 扩展包：1.10 GB')>=0 && r.cache.indexOf('72000 瓦片')>=0 && r.cache.indexOf('fp-test-123456')>=0 && r.cache.indexOf('预览 48×48')>=0 && r.cache.indexOf('分开计算')>=0, r.cache.slice(r.cache.indexOf('真实地形'), r.cache.indexOf('真实地形')+120));
  check('construct uses v2 expansion & records tiles/format', r.construct && r.construct.ok===true && r.construct.expansionTiles===72000 && r.construct.expansionFormat==='yjsp-default-expansion-v2' && r.construct.expansionBytes===1181116006, {ok:r.construct&&r.construct.ok,tiles:r.construct&&r.construct.expansionTiles,fmt:r.construct&&r.construct.expansionFormat,dur:r.construct&&r.construct.durationMs});
  check('construct-log last entry records expansionTiles & format', r.lastLog && r.lastLog.reason==='test_expansion' && r.lastLog.expansionTiles===72000 && r.lastLog.expansionFormat==='yjsp-default-expansion-v2' && r.lastLog.expansionReused===false, r.lastLog);
  // map tab: real scene terrain overlay
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(700);
  const o3=await page.evaluate(()=>({overlay:window.YJSP_V35.terrainOverlay(), info:window.__map3dInfo||null, mode:window.__map3d&&window.__map3d.mode, verts:window.__map3d&&window.__map3d.terrainOverlay?window.__map3d.terrainOverlay.geometry.attributes.position.count:0}));
  check('map 3D scene builds terrain overlay (or falls back to 2D)', o3.overlay===true ? o3.verts===2304 : (o3.info && o3.info.mode==='2d-fallback'), o3);
  check('E4 no page errors', errors.length===0, errors.slice(0,3));
  await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
