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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.22.0');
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









/* V1: 3.17.0 story scene images, date memory img, livehouse BGM */
{
  log('\n== V1 story scenes & BGM ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{yen:5000})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(180);
  const pure=await page.evaluate(()=>({f:window.YJSP_V317.sceneForLoc('forest'), b:window.YJSP_V317.sceneForLoc('beach'), r:window.YJSP_V317.sceneForLoc('record'), v:window.YJSP_V317.sceneForLoc('vintage'), h:window.YJSP_V317.sceneForLoc('ramen')}));
  check('sceneForLoc maps forest/beach and 3.22.0 record/vintage scenes & returns null for ramen', pure.f && pure.f.img==='gallery/event_forest.webp' && pure.b && pure.b.img==='gallery/event_beach.webp' && pure.r && pure.r.img==='gallery/event_record.webp' && pure.v && pure.v.img==='gallery/event_vintage.webp' && pure.h===null, {f:pure.f&&pure.f.img,r:pure.r&&pure.r.img,v:pure.v&&pure.v.img,h:pure.h});
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'forest'}); }); await page.waitForTimeout(150);
  await page.evaluate(()=>window.YJSP_V317.showStory('测试森林','林间物语文字'));
  const s1=await page.evaluate(()=>({img:window.YJSP_V317.storyImg(), last:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').lastStory}));
  check('showStory auto-attaches current location scene image & stores lastStory.img', s1.img && s1.img.visible===true && s1.img.src==='gallery/event_forest.webp' && s1.last && s1.last.img==='gallery/event_forest.webp', s1);
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'ramen'}); }); await page.waitForTimeout(140);
  await page.evaluate(()=>window.YJSP_V317.showStory('测试红茶馆','无场景图地点'));
  const s2=await page.evaluate(()=>window.YJSP_V317.storyImg());
  check('showStory hides image at locations without scene mapping', s2 && s2.visible===false && !s2.src, s2);
  // livehouse show -> story image + BGM
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'}); window.YJSP_V35.maybeAuto('test'); }); await page.waitForTimeout(160);
  await page.evaluate(()=>window.YJSP_V311.startShow()); await page.waitForTimeout(240);
  const bg0=await page.evaluate(()=>({st:window.YJSP_V311.state(), bgm:window.YJSP_V317.bgmState(), img:window.YJSP_V317.storyImg(), text:document.querySelector('#musicSceneText').textContent, btns:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act'))}));
  check('Livehouse start show displays event_livehouse story image & starts BGM track with toggle button', bg0.st && ['INMU-KING.mp3','YAJU-U.mp3','band_shimokita_boys.ogg','band_shelter_girls.ogg','band_chasawa_blues.ogg','band_neon_noise.ogg'].includes(bg0.st.bgmTrack) && bg0.bgm.on===true && bg0.bgm.track===bg0.st.bgmTrack && bg0.img && bg0.img.src==='gallery/event_livehouse.webp' && bg0.img.visible===true && bg0.text.indexOf('BGM')>=0 && bg0.btns.includes('bgm_toggle'), {track:bg0.st&&bg0.st.bgmTrack,bgm:bg0.bgm,img:bg0.img&&bg0.img.src,btns:bg0.btns});
  await page.locator('#musicSceneActions button[data-music-act="bgm_toggle"]').click(); await page.waitForTimeout(160);
  const bg1=await page.evaluate(()=>({bgm:window.YJSP_V317.bgmState(), text:document.querySelector('#musicSceneText').textContent, label:[...document.querySelectorAll('#musicSceneActions button[data-music-act="bgm_toggle"]')].map(b=>b.textContent)}));
  check('bgm toggle switches to muted state & label updates', bg1.bgm.on===false && bg1.text.indexOf('已静音')>=0 && bg1.label[0] && bg1.label[0].indexOf('静音')>=0, {bgm:bg1.bgm,label:bg1.label});
  await page.locator('#musicSceneActions button[data-music-act="bgm_toggle"]').click(); await page.waitForTimeout(140);
  const bg2=await page.evaluate(()=>window.YJSP_V317.bgmState());
  check('bgm toggle back re-enables playback state', bg2.on===true, bg2);
  // photo & story image
  for(let i=0;i<3;i++){ await page.evaluate(()=>window.YJSP_V311.advanceShow()); }
  await page.evaluate(()=>window.YJSP_V312.photo()); await page.waitForTimeout(180);
  const ph=await page.evaluate(()=>({img:window.YJSP_V317.storyImg(), photo:window.YJSP_V312.photos().slice(-1)[0]}));
  check('takeShowPhoto story & photo record use event_livehouse image', ph.img && ph.img.src==='gallery/event_livehouse.webp' && ph.photo && ph.photo.img==='gallery/event_livehouse.webp', {img:ph.img&&ph.img.src,photo:ph.photo&&ph.photo.img});
  // leaving livehouse stops BGM
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'ramen'}); window.YJSP_V310.renderNextSteps(); });
  await page.waitForTimeout(160);
  const bg3=await page.evaluate(()=>window.YJSP_V317.bgmState());
  check('leaving livehouse stops BGM audio handle', bg3.hasAudio===false, bg3);
  check('V1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
