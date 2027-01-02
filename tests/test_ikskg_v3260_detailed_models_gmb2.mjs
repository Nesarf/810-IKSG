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











/* M1: high-poly model stats & procedural material kinds */
{
  log('\n== M1 high-poly models & materials ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.waitForTimeout(220);
  const st=await page.evaluate(()=>{
    var total=window.YJSP_V326.totalModelStats(), atlas=window.YJSP_V326.atlasInfo();
    var ids=['home','school','livehouse','forest','beach','shrine','theater'], samples={};
    ids.forEach(function(id){ samples[id]=window.YJSP_V326.modelStats(id); });
    return {total:total,atlas:atlas,samples:samples};
  });
  const s=st.samples;
  check('16 atlas material kinds, 256x256 atlas, textures cached after modeling', st.atlas.kinds.length===16 && st.atlas.width===256 && st.atlas.height===256 && ['plain','brick','wood','roof','plaster','stone','foliage','water','sand','fabric','metal','glass','dirt','neon','tile','asphalt'].every(k=>st.atlas.kinds.includes(k)) && st.atlas.cachedTextures.length>=10, {kinds:st.atlas.kinds,cached:st.atlas.cachedTextures});
  check('49-location total geometry raised: >=180k vertices / >=130k triangles / >=1800 meshes', st.total.locations===49 && st.total.vertices>=180000 && st.total.triangles>=130000 && st.total.meshes>=1800 && st.total.textured>=1200 && Object.keys(st.total.kinds).length>=12, st.total);
  check('sampled locations have high vertex/triangle counts', s.home.vertices>=4500 && s.school.vertices>=7000 && s.livehouse.vertices>=4800 && s.forest.vertices>=7000 && s.beach.vertices>=2800 && s.shrine.vertices>=4500 && s.theater.vertices>=5000 && s.home.triangles>=2000 && s.forest.triangles>=6000, {home:s.home.vertices,school:s.school.vertices,live:s.livehouse.vertices,forest:s.forest.vertices,beach:s.beach.vertices,shrine:s.shrine.vertices,theater:s.theater.vertices});
  check('materials inferred per model: plaster/roof/wood/stone for buildings, foliage/wood/stone for forest, sand/water/fabric for beach', s.home.kinds.includes('plaster') && s.home.kinds.includes('roof') && s.home.kinds.includes('wood') && s.home.kinds.includes('stone') && s.home.kinds.includes('foliage') && s.forest.kinds.includes('foliage') && s.forest.kinds.includes('wood') && s.forest.kinds.includes('stone') && s.beach.kinds.includes('sand') && s.beach.kinds.includes('water') && s.beach.kinds.includes('fabric'), {home:s.home.kinds,forest:s.forest.kinds,beach:s.beach.kinds});
  check('M1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* M2: GMB2 bake with UV atlas & old-model upgrade notice */
{
  log('\n== M2 GMB2 bake & old model upgrade ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(240);
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'cafe'}));
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'build_chunks', gridSize:40, name:'810 默认下北沢 3D'})); await page.waitForTimeout(200);
  const pre=await page.evaluate(()=>({oldModel:window.YJSP_V326.isOldModel(),oldLayout:window.YJSP_V322.isOldLayout(),world:window.YJSP_V322.mapWorld()}));
  check('default map world declares modelVersion 2 and detailed-models-3.26', pre.world.modelVersion===2 && pre.world.modelDetail==='GMB2-atlas-v2' && pre.world.features.includes('detailed-models-3.26') && pre.oldModel===true, {modelVersion:pre.world.modelVersion,features:pre.world.features,oldModel:pre.oldModel});
  const bk=await page.evaluate(()=>{ var r=JSON.parse(window.YJSP_MAP_SDK.handle({op:'bake_loaded'})); return r; }); await page.waitForTimeout(220);
  const insp=await page.evaluate(()=>window.YJSP_V326.bakedInspect('g_0_0'));
  check('bake_loaded writes GMB2 with >=180k vertices and >=500k indices', bk.ok===true && bk.baked===1 && bk.results[0].format==='GMB2' && bk.results[0].vertices>=180000 && bk.results[0].indices>=500000 && bk.results[0].atlasKinds===16 && bk.totalBytes>5000000, {baked:bk.baked,bytes:bk.totalBytes,result:{format:bk.results[0].format,vertices:bk.results[0].vertices,indices:bk.results[0].indices,atlasKinds:bk.results[0].atlasKinds}});
  check('baked mesh loads with UV attribute, vertex colors and 256x256 atlas material', insp && insp.format==='GMB2' && insp.hasUv===true && insp.vertexColors===true && insp.mapWidth===256 && insp.mapHeight===256 && insp.ranges===49, insp);
  // old model notice shown; upgrade button rebuilds GMB2 preserving current location
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const n0=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#mapUpgradeNote')).display,text:document.querySelector('#mapUpgradeText').textContent,btn:document.querySelector('#btnMapUpgradeLayout').textContent}));
  check('old map shows 3.26 high-detail model upgrade notice', n0.disp==='block' && n0.text.indexOf('3.26.0')>=0 && n0.text.indexOf('高面数精细建模')>=0 && (n0.btn.indexOf('重建')>=0 || n0.btn.indexOf('升级')>=0), n0);
  await page.click('#btnMapUpgradeLayout'); await page.waitForTimeout(500);
  const up=await page.evaluate(()=>({man:window.YJSP_MAP_SDK.getManifest(),cur:window.YJSP_V323.exploration().current,oldModel:window.YJSP_V326.isOldModel(),oldLayout:window.YJSP_V322.isOldLayout(),disp:getComputedStyle(document.querySelector('#mapUpgradeNote')).display,insp:window.YJSP_V326.bakedInspect('g_0_0')}));
  check('upgrade rebuilds GMB2 default map, hides notice and preserves current cafe location', up.man.modelVersion===2 && up.man.layoutVersion===2 && up.man.modelDetail==='GMB2-atlas-v2' && up.oldModel===false && up.oldLayout===false && up.disp==='none' && up.cur==='cafe' && up.insp && up.insp.format==='GMB2' && up.insp.hasUv===true, {modelVersion:up.man.modelVersion,layoutVersion:up.man.layoutVersion,cur:up.cur,oldModel:up.oldModel,oldLayout:up.oldLayout,disp:up.disp,format:up.insp&&up.insp.format});
  check('M2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
