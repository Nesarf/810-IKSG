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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.24.0');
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











const fsmod=await import('node:fs');

/* N1: 4 new scenes & map data v3 */
{
  log('\n== N1 extra scenes & map data v3 ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const files=['event_cafe.webp','event_home.webp','event_park.webp','event_arcade.webp'].every(f=>fsmod.existsSync(ROOT+'/assets/www/gallery/'+f));
  const g=await page.evaluate(()=>({n:window.YJSP_V321.sceneCount(), scenes:window.YJSP_V321.scenes(), ids:window.YJSP_V315.gallery().event.map(x=>x.id), meta:window.YJSP_V320.mapMeta(), loc:window.YJSP_V321.locationSceneMeta()}));
  check('4 new scene webp files exist & gallery has 19 event scenes', files && g.n===19 && ['cafe','home','park','arcade'].every(id=>g.ids.includes(id)), {files,n:g.n,ids:g.ids.slice(-6)});
  check('scene map & map data v4 include cafe/home/park/arcade', g.scenes.cafe.galleryId==='cafe' && g.scenes.home.galleryId==='home' && g.scenes.park.galleryId==='park' && g.scenes.arcade.galleryId==='arcade' && g.meta.dataVersion===4 && g.meta.features.includes('scene-cards-19') && g.meta.features.includes('organic-layout-v2') && ['home','cafe','park','arcade'].every(t=>g.loc[t]===t), {scenes:g.scenes,meta:g.meta,loc:g.loc});
  const cases=[['cafe','event_cafe.webp','红茶馆'],['home','event_home.webp','野獃邸'],['park','event_park.webp','夜色公园'],['arcade','event_arcade.webp','霓虹街机厅']];
  const res=[];
  for(const [loc,img,title] of cases){
    await page.evaluate((loc)=>window.YJSP_MAP_SDK.handle({op:'set_current', id:loc}), loc); await page.waitForTimeout(150);
    res.push(await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#mapSceneStrip')).display,img:document.querySelector('#mapSceneImg').getAttribute('src')||'',title:document.querySelector('#mapSceneTitle').textContent,cur:window.YJSP_V316.current(),scene:window.YJSP_V317.sceneForLoc(null)})));
    await page.evaluate((loc)=>{ window.YJSP_V321.sceneForLocTest=loc; }, loc);
  }
  const res2=[];
  for(const [loc,img,title] of cases){
    await page.evaluate((loc)=>window.YJSP_MAP_SDK.handle({op:'set_current', id:loc}), loc); await page.waitForTimeout(120);
    res2.push(await page.evaluate((loc)=>({scene:window.YJSP_V317.sceneForLoc(loc),img:document.querySelector('#mapSceneImg').getAttribute('src')||'',disp:getComputedStyle(document.querySelector('#mapSceneStrip')).display,title:document.querySelector('#mapSceneTitle').textContent}), loc));
  }
  check('map scene strip & story scene resolver show cafe/home/park/arcade scenes', cases.every((c,i)=>res2[i].disp==='block' && res2[i].img.indexOf(c[1])>=0 && res2[i].title.indexOf(c[2])>=0 && res2[i].scene && res2[i].scene.img==='gallery/'+c[1]), res2.map((r,i)=>({loc:cases[i][0],img:r.img,title:r.title,scene:r.scene&&r.scene.img})));
  check('N1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* N2: band-specific BGM tracks */
{
  log('\n== N2 band BGM ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{yen:5000})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const bg=await page.evaluate(()=>window.YJSP_V321.bandBgm());
  const audioFiles=['band_shimokita_boys.ogg','band_shelter_girls.ogg','band_chasawa_blues.ogg','band_neon_noise.ogg'].every(f=>fsmod.existsSync(ROOT+'/assets/audio/'+f));
  await page.locator('#musicSceneActions button[data-music-act="live_start"]').click(); await page.waitForTimeout(200);
  const l0=await page.evaluate(()=>({s:window.YJSP_V311.state(),bgm:window.YJSP_V317.bgmState()}));
  check('4 band BGM files exist & live show uses band-specific track', audioFiles && Object.keys(bg).length===4 && bg[l0.s.bandId] && l0.s.bgmTrack===bg[l0.s.bandId] && l0.bgm.track===l0.s.bgmTrack, {bg,band:l0.s.bandId,track:l0.s.bgmTrack});
  // finish show then buy that band's record and play it -> same band track
  for(let i=0;i<3;i++){ await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(130); }
  const bid=l0.s.bandId, recId='rec_'+bid;
  await page.evaluate((recId)=>window.YJSP_V311.buy('record', recId), recId); await page.waitForTimeout(160);
  const p1=await page.evaluate((recId)=>window.YJSP_V320.toggleRecordPlay(recId), recId); await page.waitForTimeout(80);
  const p2=await page.evaluate(()=>window.YJSP_V320.recordPlayer());
  check('record preview uses same band-specific track', p1.ok===true && p1.track===bg[bid] && p2.playing===true && p2.recordId===recId, {p1,p2});
  await page.evaluate((recId)=>window.YJSP_V320.toggleRecordPlay(recId), recId);
  check('N2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* N3: terminal ANSI colors & completion */
{
  log('\n== N3 terminal ANSI & completion ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(180);
  await page.click('#toolsSeg .seg-btn[data-tool="terminal"]'); await page.waitForTimeout(140);
  const t0=await page.evaluate(()=>({comp:!!document.querySelector('#btnTermComplete'),hint:document.querySelector('#termCompleteHint').textContent}));
  await page.fill('#termInput','wea'); await page.press('#termInput','Tab'); await page.waitForTimeout(60);
  const c1=await page.evaluate(()=>document.querySelector('#termInput').value);
  await page.fill('#termInput','his'); await page.click('#btnTermComplete'); await page.waitForTimeout(60);
  const c2=await page.evaluate(()=>document.querySelector('#termInput').value);
  check('terminal exposes completion button/hint; Tab completes weather and button completes history', t0.comp && t0.hint.indexOf('ANSI')>=0 && c1.indexOf('weather')===0 && c2==='history', {t0,c1,c2});
  await page.evaluate(()=>{ window.YJSP.execShell=function(cmd,cwd,id){ setTimeout(function(){ window.__yjspExec(id,0,'\u001b[31mred\u001b[0m \u001b[1;32mgreen\u001b[0m',false); }, 60); }; });
  await page.fill('#termInput','printf test'); await page.press('#termInput','Enter'); await page.waitForTimeout(180);
  const ansi=await page.evaluate(()=>({red:document.querySelector('#termOut .ansi-red')&&document.querySelector('#termOut .ansi-red').textContent,green:document.querySelector('#termOut .ansi-green')&&document.querySelector('#termOut .ansi-green').textContent,bold:!!document.querySelector('#termOut .ansi-bold'),txt:document.querySelector('#termOut').textContent,raw:!!document.querySelector('#termOut').textContent.match(/\[31m/)}));
  check('ANSI SGR output renders red/green/bold spans without escape codes in text', ansi.red==='red' && ansi.green==='green' && ansi.bold===true && ansi.txt.indexOf('red green')>=0 && ansi.raw===false, ansi);
  await page.click('#btnTermCopy'); await page.waitForTimeout(80);
  check('N3 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
