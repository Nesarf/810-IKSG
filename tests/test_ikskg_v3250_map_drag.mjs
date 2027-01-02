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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.25.0');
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











/* G1: drag/pan/zoom gestures, inertia, reset & no accidental click */
{
  log('\n== G1 map drag logic ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(240);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(260);
  const css=await page.evaluate(()=>{ var c=document.querySelector('#mapCanvas'), s=getComputedStyle(c); return {ta:s.touchAction,cursor:s.cursor,userSelect:s.userSelect}; });
  const box=await page.locator('#mapCanvas').boundingBox();
  const cx=box.x+box.width/2, cy=box.y+box.height/2;
  await page.evaluate(()=>window.YJSP_V325.resetView());
  const s0=await page.evaluate(()=>window.YJSP_V325.viewState());
  await page.mouse.move(cx,cy); await page.mouse.down();
  await page.mouse.move(cx+50,cy+32,{steps:10});
  const mid=await page.evaluate(()=>window.YJSP_V325.viewState());
  const curMid=await page.evaluate(()=>window.YJSP_V323.exploration().current);
  await page.mouse.up(); await page.waitForTimeout(40);
  const s1=await page.evaluate(()=>window.YJSP_V325.viewState());
  const curAfter=await page.evaluate(()=>window.YJSP_V323.exploration().current);
  const changed=s0.mode==='2d-fallback' ? (s1.map2d.ox!==s0.map2d.ox || s1.map2d.oy!==s0.map2d.oy) : (s1.theta!==s0.theta || s1.phi!==s0.phi);
  check('canvas has touch-action none, grab cursor and drag state tracks pointer', css.ta==='none' && css.cursor==='grab' && mid.dragging===true && mid.pointers===1 && curMid==='home', {css:css,mid:{mode:mid.mode,dragging:mid.dragging,pointers:mid.pointers}});
  check('drag changes view (2D pan or 3D rotate), starts inertia and does not click-move location', changed && curAfter==='home' && (s1.inertia===true || s1.inertia2d===true), {mode:s0.mode,s0:s0,s1:s1,current:curAfter});
  await page.waitForTimeout(2800);
  const s2=await page.evaluate(()=>window.YJSP_V325.viewState());
  check('inertia decays and releases all pointers', s2.dragging===false && s2.pointers===0 && s2.inertia===false && s2.inertia2d===false, {dragging:s2.dragging,pointers:s2.pointers,inertia:s2.inertia,inertia2d:s2.inertia2d});
  // reset button
  await page.click('#btnMapResetView'); await page.waitForTimeout(180);
  const s3=await page.evaluate(()=>window.YJSP_V325.viewState());
  const resetOk=s3.mode==='2d-fallback' ? (s3.map2d.scale===1 && s3.map2d.ox===0 && s3.map2d.oy===0) : (Math.abs(s3.theta-0.85)<1e-6 && Math.abs(s3.phi-0.92)<1e-6);
  check('reset view button restores default 3D angles or 2D scale/offset', resetOk===true && s3.inertia===false && s3.inertia2d===false, {mode:s3.mode,map2d:s3.map2d,theta:s3.theta,phi:s3.phi});
  // pan direction math (3D target)
  const pan=await page.evaluate(()=>{ window.YJSP_V325.resetView(); var a=window.YJSP_V325.viewState().target; var b=window.YJSP_V325.pan(0,100); window.YJSP_V325.resetView(); var c=window.YJSP_V325.pan(100,0); return {a:a,b:b,c:c}; });
  check('3D pan formula: dragging down moves target forward, right moves target left', pan.a && pan.b && pan.c && (pan.b.x-pan.a.x)<-0.1 && (pan.b.z-pan.a.z)<-0.1 && (pan.c.x-pan.a.x)<-0.1 && (pan.c.z-pan.a.z)>0.1, pan);
  // 2d zoom helper + clamp
  const z=await page.evaluate(()=>{ window.YJSP_V325.resetView(); var a=window.YJSP_V325.zoom2dAt(1.6,165,110); var b=window.YJSP_V325.zoom2dAt(100,165,110); var c=window.YJSP_V325.resetView(); return {a:a.map2d,b:b.map2d,c:c.map2d}; });
  check('2D zoom helper scales around point, clamps to 4x and resets to 1x', Math.abs(z.a.scale-1.6)<0.01 && z.b.scale===4 && z.c.scale===1 && z.c.ox===0 && z.c.oy===0, z);
  // wheel zoom changes either 2d scale or 3d radius
  await page.evaluate(()=>window.YJSP_V325.resetView());
  const w0=await page.evaluate(()=>window.YJSP_V325.viewState());
  await page.evaluate(()=>{ var c=document.querySelector('#mapCanvas'); if(c) c.scrollIntoView({block:'center'}); }); await page.waitForTimeout(140);
  const box2=await page.evaluate(()=>{ var c=document.querySelector('#mapCanvas'); var r=c.getBoundingClientRect(); return {x:r.left,y:r.top,width:r.width,height:r.height}; });
  await page.mouse.move(box2.x+box2.width/2, box2.y+box2.height/2); await page.mouse.wheel(0,-180); await page.waitForTimeout(120);
  const w1=await page.evaluate(()=>window.YJSP_V325.viewState());
  const wheelOk=(w1.map2d.scale>w0.map2d.scale) || (w1.radius<w0.radius);
  check('wheel zooms in around canvas (2D scale or 3D radius)', wheelOk===true, {mode:w0.mode,before:{scale:w0.map2d.scale,radius:w0.radius},after:{scale:w1.map2d.scale,radius:w1.radius}});
  check('G1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
