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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.26.0');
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











/* R1: road classes, weighted routing & weather/time effects */
{
  log('\n== R1 road system 2.0 ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(240);
  const r0=await page.evaluate(()=>{
    var classes=window.YJSP_V324.roadClasses(), roads=window.YJSP_V324.roads();
    var pick={}; roads.forEach(function(r){ var k=r.cls; if(!pick[k]) pick[k]=r; });
    return {cls:Object.keys(classes), count:roads.length, pick:pick, e1:window.YJSP_V324.edgeInfo('street_1','shop'), e2:window.YJSP_V324.edgeInfo('livehouse','record'), e3:window.YJSP_V324.edgeInfo('station','livehouse'), e4:window.YJSP_V324.edgeInfo('home','garden')};
  });
  check('8 road classes & every map edge has enriched road metadata', r0.cls.length===8 && r0.count===100 && ['main','station','shopping','music','residential','riverside','alley','hill'].every(k=>r0.cls.includes(k)) && r0.pick.main && r0.pick.residential && r0.pick.riverside && r0.pick.hill, {classes:r0.cls,count:r0.count});
  check('road classifier distinguishes main/ music/ station ramp/ residential edges', r0.e1.cls==='main' && r0.e1.name==='本通り商店街' && r0.e2.cls==='music' && r0.e2.name==='音乐街通り' && r0.e3.cls==='music' && r0.e3.name==='音乐街入口坡道' && r0.e4.cls==='residential' && r0.e4.name==='住宅区小路', {e1:r0.e1,e2:r0.e2,e3:r0.e3,e4:r0.e4});
  const sunny=await page.evaluate(()=>{ window.YJSP_V324.routeState(); window.YJSP_V33.setWeather('sunny'); var r=window.YJSP_V324.route('home','livehouse'); return {r:r,env:window.YJSP_V324.envState()}; });
  const storm=await page.evaluate(()=>{ window.YJSP_V33.setWeather('storm'); var r=window.YJSP_V324.route('home','livehouse'); return {r:r,env:window.YJSP_V324.envState()}; });
  check('weighted route returns path, distance, ETA, roads & weather/time factors', sunny.r.ok===true && sunny.r.path[0]==='home' && sunny.r.path[sunny.r.path.length-1]==='livehouse' && sunny.r.distanceM>0 && sunny.r.etaSec>0 && sunny.r.roads.length>=1 && sunny.r.slotId && sunny.r.walkFactor>0 && sunny.r.timeFactor>0, {path:sunny.r.path,dist:sunny.r.distanceM,eta:sunny.r.etaSec,roads:sunny.r.roads});
  check('storm increases estimated travel time vs sunny on same route', storm.r.ok===true && storm.r.etaSec>sunny.r.etaSec && storm.r.walkFactor<sunny.r.walkFactor && storm.env.weather==='storm' && storm.env.fx.particles==='rain', {sunnyEta:sunny.r.etaSec,stormEta:storm.r.etaSec,sunnyF:sunny.r.walkFactor,stormF:storm.r.walkFactor});
  await page.evaluate(()=>window.YJSP_V33.setWeather('auto'));
  check('R1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* R2: route preview UI, highlight & go */
{
  log('\n== R2 route preview UI & go ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(240);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const u0=await page.evaluate(()=>({opts:document.querySelector('#mapRouteTarget').options.length,btn1:!!document.querySelector('#btnMapRoutePreview'),btn2:!!document.querySelector('#btnMapRouteGo'),line:document.querySelector('#mapRouteLine').textContent}));
  await page.selectOption('#mapRouteTarget','livehouse'); await page.click('#btnMapRoutePreview'); await page.waitForTimeout(260);
  const p1=await page.evaluate(()=>({line:document.querySelector('#mapRouteLine').textContent,st:window.YJSP_V324.routeState(),cur:window.YJSP_V323.exploration().current,canvas:window.__map3dInfo ? window.__map3dInfo.mode : ''}));
  check('route UI has 48 destinations, preview button & renders distance/ETA/roads', u0.opts===48 && u0.btn1 && u0.btn2 && p1.st && p1.st.ok===true && p1.line.indexOf('路线：')>=0 && p1.line.indexOf('→')>=0 && p1.line.indexOf('段')>=0 && p1.line.indexOf('m')>=0 && p1.line.indexOf('秒')>=0 && p1.line.indexOf('道路：')>=0 && p1.cur==='home', {opts:u0.opts,line:p1.line,cur:p1.cur});
  await page.click('#btnMapRouteGo'); await page.waitForTimeout(420);
  const p2=await page.evaluate(()=>({cur:window.YJSP_V323.exploration().current,line:document.querySelector('#mapRouteLine').textContent,st:window.YJSP_V324.routeState(),last:(JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').lastMapSync||{})}));
  check('go along route moves to destination, clears preview & logs arrival', p2.cur==='livehouse' && p2.st===null && p2.line.indexOf('已到达')>=0 && p2.line.indexOf('下北沢ライブハウス')>=0 && p2.last.source==='道路', {cur:p2.cur,line:p2.line,source:p2.last.source});
  check('R2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* E1: weather & day-night 3D environment */
{
  log('\n== E1 weather & day-night environment ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(240);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(260);
  const e0=await page.evaluate(()=>({pal:window.YJSP_V324.envPalettes(),wx:Object.keys(window.YJSP_V324.weatherEnv()),env:window.YJSP_V324.envState(),ui:document.querySelector('#mapEnvLine').textContent,scene:window.YJSP_V324.envSceneInfo()}));
  check('7 time-slot palettes & 10 weather environment profiles defined', e0.pal.length===7 && e0.wx.length===10 && e0.pal.some(p=>p.id==='dusk') && e0.pal.some(p=>p.id==='midnight'&&p.night>=0.9) && ['rain','snow','wind','heat'].every(x=>e0.wx.includes(x)), {pal:e0.pal,wx:e0.wx});
  check('env state reports slot/weather/caption & map UI line updates', e0.env.weather && e0.env.slotId && e0.env.paletteName && e0.env.summary.indexOf(e0.env.slotLabel)>=0 && e0.ui.indexOf('3D 环境：')>=0, {env:e0.env,ui:e0.ui});
  const cases=[['rain','rain',230],['snow','snow',220],['wind','wind',95],['heat','heat',70],['fog','none',0]];
  const res=[];
  for(const [wid,type,count] of cases){
    const r=await page.evaluate((wid)=>{ window.YJSP_V33.setWeather(wid); var env=window.YJSP_V324.applyEnv(true); return {st:window.YJSP_V324.envState(),p:window.YJSP_V324.particles(),info:window.YJSP_V324.envSceneInfo(),ui:document.querySelector('#mapEnvLine').textContent}; }, wid);
    await page.waitForTimeout(80); res.push({wid,type,count,r});
  }
  check('weather profiles select rain/snow/wind/heat/fog particle specs (3D scene uses them when WebGL available)', cases.every((c,i)=>res[i].r.st.weather===c[0] && res[i].r.st.fx.particles===c[1] && (c[1]==='none' ? (!res[i].r.st.fx.count || res[i].r.st.fx.count===0) : res[i].r.st.fx.count===c[2]) && (!res[i].r.info.hasScene || (c[1]==='none' ? !res[i].r.info.hasParticles : (res[i].r.p && res[i].r.p.type===c[1] && res[i].r.p.count===c[2])))), res.map(x=>({w:x.wid,particle:x.r.st.fx.particles,count:x.r.st.fx.count,p:x.r.p,scene:x.r.info.hasScene})));
  const sceneOk=res.every(x=>!x.r.info.hasScene || (x.r.info.hasLights && x.r.info.hasSky && x.r.info.hasLamps));
  check('when 3D scene exists it has sky, lights & night lamp group', sceneOk, res.map(x=>x.r.info));
  // night lamp opacity & summary for dusk/evening current slot (dusk 17:xx)
  const night=await page.evaluate(()=>{ var s=window.YJSP_V324.envState(); return {slot:s.slotId,lamp:s.lampOpacity,night:s.night,caption:s.caption}; });
  check('night/dusk environment lights lamps and reports caption', night.lamp>0 && night.night>0.3 && night.caption.indexOf('灯光')>=0, night);
  await page.evaluate(()=>window.YJSP_V33.setWeather('auto'));
  check('E1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
