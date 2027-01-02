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











/* L1: compact organic layout metrics & graph connectivity */
{
  log('\n== L1 organic map layout ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.waitForTimeout(200);
  const m=await page.evaluate(()=>{
    var w=window.YJSP_V322.mapWorld(), meta=window.YJSP_V322.mapLayout();
    var pts=w.locations, n=pts.length, near=[];
    for(var i=0;i<n;i++){ var best=99; for(var j=0;j<n;j++){ if(i===j) continue; var dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y; var d=Math.sqrt(dx*dx+dy*dy); if(d<best) best=d; } near.push(best); }
    var xs=pts.map(function(l){return l.x;}), ys=pts.map(function(l){return l.y;});
    var unique={}; pts.forEach(function(l){ unique[l.x.toFixed(2)+','+l.y.toFixed(2)]=1; });
    var rots={}; pts.forEach(function(l){ rots[String(l.rot||0)]=1; });
    var adj={}; pts.forEach(function(l){adj[l.id]=[];}); w.edges.forEach(function(e){ if(adj[e[0]]&&adj[e[1]]){adj[e[0]].push(e[1]);adj[e[1]].push(e[0]);} });
    var seen={}, q=[pts[0].id]; seen[pts[0].id]=1; while(q.length){ var id=q.shift(); adj[id].forEach(function(b){ if(!seen[b]){seen[b]=1;q.push(b);} }); }
    return {meta:meta,locations:n,edges:w.edges.length,connected:Object.keys(seen).length===n,unique:Object.keys(unique).length,rotations:Object.keys(rots).length,
      meanNear:near.reduce(function(a,b){return a+b;},0)/n,maxNear:Math.max.apply(null,near),spanX:Math.max.apply(null,xs)-Math.min.apply(null,xs),spanY:Math.max.apply(null,ys)-Math.min.apply(null,ys),
      hasAll:['home','beach','forest','mountain','livehouse','record','vintage','theater','cafe','park','arcade'].every(function(id){return pts.some(function(l){return l.id===id;});})};
  });
  check('default map is dataVersion 4 / layoutVersion 2 organic-village-v2 with 49 compact points', m.meta.dataVersion===4 && m.meta.layoutVersion===2 && m.meta.layout==='organic-village-v2' && m.meta.features.includes('organic-layout-v2') && m.locations===49 && m.hasAll && m.unique===49, m.meta);
  check('layout compactness: spans <=12, mean nearest <1.45, max nearest <2.0, varied rotations >=12', m.spanX<=12 && m.spanY<=12 && m.meanNear<1.45 && m.maxNear<2.0 && m.rotations>=12, {spanX:m.spanX,spanY:m.spanY,meanNear:m.meanNear,maxNear:m.maxNear,rotations:m.rotations});
  check('proximity graph is connected & edge count is organic (not full grid)', m.connected===true && m.edges>=60 && m.edges<=170, {connected:m.connected,edges:m.edges});
  check('L1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* L2 old default map notice & one-click layout upgrade preserving current location */
{
  log('\n== L2 old map notice & upgrade ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(240);
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'cafe'}); });
  const bc=await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'build_chunks', gridSize:40, name:'810 默认下北沢 3D'}));
  await page.waitForTimeout(200);
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'bake_loaded'})); await page.waitForTimeout(200);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const old=await page.evaluate(()=>({isOld:window.YJSP_V322.isOldLayout(),disp:getComputedStyle(document.querySelector('#mapUpgradeNote')).display,text:document.querySelector('#mapUpgradeText').textContent,btn:!!document.querySelector('#btnMapUpgradeLayout'),info:JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'}))}));
  check('old default chunked map shows upgrade notice with one-click button', old.isOld===true && old.disp==='block' && old.text.indexOf('旧版规则网格布局')>=0 && old.btn===true && old.info.totalLocations===49, {isOld:old.isOld,disp:old.disp,text:old.text.slice(0,50),btn:old.btn});
  await page.click('#btnMapUpgradeLayout'); await page.waitForTimeout(420);
  const neo=await page.evaluate(()=>({isOld:window.YJSP_V322.isOldLayout(),disp:getComputedStyle(document.querySelector('#mapUpgradeNote')).display,info:JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'})),meta:window.YJSP_V322.mapLayout()}));
  check('one-click upgrade rebuilds natural layout, hides notice and preserves current location', neo.isOld===false && neo.disp==='none' && neo.info.totalLocations===49 && neo.info.chunks===1 && neo.info.bakedChunks===1 && neo.info.current==='cafe' && neo.meta.layoutVersion===2, {isOld:neo.isOld,disp:neo.disp,info:neo.info,layout:neo.meta.layout});
  check('L2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
