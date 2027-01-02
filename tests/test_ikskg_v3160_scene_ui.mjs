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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.30.0');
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








/* U1: 3.16.0 location scene strip + gallery viewer + photo thumb */
{
  log('\n== U1 scene UI integration ==');
  const fsmod=await import('node:fs');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const tabfixed=await page.evaluate(()=>{ var tb=document.querySelector('#tabbar'), m=document.querySelector('#main'); var r=tb.getBoundingClientRect(); var vh=window.innerHeight; var before={pos:getComputedStyle(tb).position,z:getComputedStyle(tb).zIndex,top:r.top,bottom:r.bottom,vh:vh}; m.scrollTop=Math.max(0,m.scrollHeight); var r2=tb.getBoundingClientRect(); var el=document.elementFromPoint(Math.round(r2.left+r2.width/2), Math.round(r2.top+r2.height/2)); return {before:before, afterTop:r2.top, afterBottom:r2.bottom, hit:!!(el&&el.closest&&el.closest('#tabbar'))}; });
  check('tabbar fixed to viewport bottom & stays on top regardless of main scroll', tabfixed.before.pos==='fixed' && Number(tabfixed.before.z)>=70 && tabfixed.before.bottom<=tabfixed.before.vh+1 && tabfixed.before.top>=tabfixed.before.vh-90 && tabfixed.afterTop===tabfixed.before.top && tabfixed.afterBottom===tabfixed.before.bottom && tabfixed.hit, tabfixed);
  const cases=[['forest','event_forest.webp','森林的午后'],['mountain','event_mountain.webp','茶沢山山顶'],['beach','event_beach.webp','夏日海滩'],['livehouse','event_livehouse.webp','下北沢ライブハウス'],['onsen','event_yukata.webp','温泉旅馆的傍晚'],['theater','event_theater_stage.webp','小劇場舞台'],['record','event_record.webp','レコード店内'],['vintage','event_vintage.webp','古着屋店内']];
  const res=[];
  for(const [type,img,title] of cases){
    await page.evaluate((type)=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:type}); }, type);
    await page.waitForTimeout(140);
    res.push(await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#mapSceneStrip')).display,img:document.querySelector('#mapSceneImg').getAttribute('src')||'',title:document.querySelector('#mapSceneTitle').textContent,cur:window.YJSP_V316.current()})));
  }
  check('map scene strip maps 8 location types to gallery scene images incl record/vintage/theater stage', cases.every((c,i)=> res[i].disp==='block' && res[i].img.indexOf(c[1])>=0 && res[i].title.indexOf(c[2])>=0 && res[i].cur && res[i].cur.loc===cases[i][0]), res.map((r,i)=>({loc:cases[i][0],disp:r.disp,img:r.img})));
  check('theater venue & 3.29.0 scene webp exist, gallery has 15 event scenes incl theater_venue/record/vintage/theater_stage', ['event_theater_venue.webp','event_record.webp','event_vintage.webp','event_theater_stage.webp','event_cafe.webp','event_home.webp','event_park.webp','event_arcade.webp'].every(f=>fsmod.existsSync('/root/workspace/810-IKSG/assets/www/gallery/'+f)) && (await page.evaluate(()=>window.YJSP_V315.eventCount()===19 && ['theater_venue','record','vintage','theater_stage','cafe','home','park','arcade'].every(id=>window.YJSP_V315.gallery().event.some(x=>x.id===id&&x.img==='gallery/event_'+id+'.webp')))), {});
  // reopen forest & click open gallery big image
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'forest'})); await page.waitForTimeout(150);
  await page.locator('#btnMapSceneView').click(); await page.waitForTimeout(180);
  const gv=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#galleryViewer')).display,txt:document.querySelector('#galleryViewer').textContent.slice(0,120)}));
  check('open gallery big image button opens viewer on current scene', gv.disp!=='none' && (gv.txt.indexOf('森林的午后')>=0 || gv.txt.indexOf('森林')>=0), {disp:gv.disp,txt:gv.txt.slice(0,50)});
  const bar=await page.evaluate(()=>{ const tb=document.querySelector('#tabbar'); const r=tb.getBoundingClientRect(); const el=document.elementFromPoint(Math.round(r.left+r.width/2), Math.round(r.top+r.height/2)); const btn=document.querySelector('#gvCloseBottom'); const br=btn?btn.getBoundingClientRect():null; return {gvOpen:document.body.classList.contains('gv-open'), z:getComputedStyle(tb).zIndex, topEl:!!(el&&el.closest&&el.closest('#tabbar')), closeBtn:!!btn&&br.width>0&&br.height>0}; });
  check('gallery viewer keeps bottom tabbar visible on top & provides bottom close button', bar.gvOpen && bar.topEl && bar.closeBtn && Number(bar.z)>=70, bar);
  await page.click('#gvCloseBottom'); await page.waitForTimeout(160);
  const closed=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#galleryViewer')).display, body:document.body.classList.contains('gv-open')}));
  check('bottom close button hides viewer & restores body state', closed.disp==='none' && closed.body===false, closed);
  check('U1a no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}
{
  log('\n== U2 show photo thumb ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{yen:5000})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'}); window.YJSP_V35.maybeAuto('test'); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  for(let i=0;i<3;i++){ await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(170); }
  const t0=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#musicPhotoThumb')).display}));
  await page.locator('#musicSceneActions button[data-music-act="photo"]').click(); await page.waitForTimeout(200);
  const ph=await page.evaluate(()=>({photos:window.YJSP_V312.photos(),thumb:document.querySelector('#musicPhotoThumb').getAttribute('src'),disp:getComputedStyle(document.querySelector('#musicPhotoThumb')).display}));
  check('Livehouse photo records event_livehouse image & shows thumbnail on music card', ph.photos.length===1 && ph.photos[0].img==='gallery/event_livehouse.webp' && ph.thumb==='gallery/event_livehouse.webp' && ph.disp==='block', {img:ph.photos[0]&&ph.photos[0].img,thumb:ph.thumb,disp:ph.disp});
  check('U2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
