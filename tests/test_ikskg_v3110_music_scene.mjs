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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.12.0');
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



/* M1: Shimokitazawa music scene — Livehouse show, record/vintage shops, theater, weather synergy */
{
  log('\n== M1 music scene ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{yen:5000})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  const api=await page.evaluate(()=>({bands:window.YJSP_V311.bands().length,records:window.YJSP_V311.records().length,vintage:window.YJSP_V311.vintage().length}));
  check('4 bands, 4 records, 4 vintage items defined', api.bands===4 && api.records===4 && api.vintage===4, api);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'}); window.YJSP_V35.maybeAuto('test'); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const c0=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#musicSceneCard')).display,title:document.querySelector('#musicSceneTitle').textContent,acts:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act')),text:document.querySelector('#musicSceneText').textContent}));
  check('livehouse music card visible with start show button', c0.disp==='block' && c0.title.indexOf('Livehouse')>=0 && c0.acts.includes('live_start') && c0.text.indexOf('演出')>=0, c0.acts);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(340);
  const st1=await page.evaluate(()=>({s:window.YJSP_V311.state(),btn:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act')),text:document.querySelector('#musicSceneText').textContent,dlg:document.querySelector('#activityDialogueBody').textContent,story:document.querySelector('#storyTitle').textContent}));
  check('live_show action starts a 3-song Livehouse show & music card switches to next button', st1.s && st1.s.active===true && st1.s.songs.length===3 && st1.s.song===0 && st1.s.hype===0 && st1.btn.includes('live_next') && st1.text.indexOf('正在演出')>=0 && st1.dlg.indexOf('下北沢')>=0, {band:st1.s&&st1.s.bandName,btn:st1.btn,story:st1.story});
  const f0=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(180);
  const st2=await page.evaluate(()=>window.YJSP_V311.state()); const f1=await getStats(page);
  check('advancing show: song 1/3, hype>0, favor/mood/desire increase', st2.song===1 && st2.hype>0 && f1.favor>f0.favor && f1.mood>f0.mood && f1.desire>f0.desire, {song:st2.song,hype:st2.hype,dFavor:f1.favor-f0.favor});
  for(let i=0;i<2;i++){ await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(180); }
  const st3=await page.evaluate(()=>({s:window.YJSP_V311.state(),mc:window.YJSP_V311.collection(),title:document.querySelector('#storyTitle').textContent,btn:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act')),col:document.querySelector('#musicCollectionLine').textContent}));
  const f2=await getStats(page);
  check('show finishes after 3 songs: done, collection.shows=1, encore story & replay button', st3.s.active===false && st3.s.done===true && st3.mc.shows===1 && st3.title.indexOf('安可结束')>=0 && st3.btn.includes('live_again') && st3.col.indexOf('Livehouse 演出 1 场')>=0 && f2.favor-f1.favor>=14, {shows:st3.mc.shows,title:st3.title,col:st3.col.slice(0,50)});
  // record shop
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'record'})); await page.waitForTimeout(240);
  const rec0=await page.evaluate(()=>({title:document.querySelector('#musicSceneTitle').textContent,btns:document.querySelectorAll('#musicSceneActions button[data-music-act="buy_record"]').length}));
  const rBefore=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="buy_record"]').first().click(); await page.waitForTimeout(200);
  const rAfter=await getStats(page);
  const rec1=await page.evaluate(()=>({mc:window.YJSP_V311.collection(),story:document.querySelector('#storyTitle').textContent,body:document.querySelector('#storyText').textContent,disabled:document.querySelector('#musicSceneActions button[data-music-act="buy_record"]').disabled,col:document.querySelector('#musicCollectionLine').textContent,again:window.YJSP_V311.buy('record', 'rec_shimokita_boys')}));
  check('record shop: buy LP spends yen, records collection, adds favor+8/mood+5, story & marks owned', rec0.title.indexOf('レコード')>=0 && rec0.btns===4 && rAfter.yen===rBefore.yen-1000 && rec1.mc.records.rec_shimokita_boys && rAfter.favor-rBefore.favor===8 && rAfter.mood-rBefore.mood>=5 && rec1.story.indexOf('下北沢レコード')>=0 && rec1.body.indexOf('LP')>=0 && rec1.disabled===true && rec1.again.ok===false && rec1.col.indexOf('唱片 1/4')>=0, {yen:rAfter.yen,dFavor:rAfter.favor-rBefore.favor,col:rec1.col.slice(0,30),again:rec1.again&&rec1.again.error});
  // vintage shop
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'vintage'})); await page.waitForTimeout(240);
  const vBefore=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="buy_vintage"]').first().click(); await page.waitForTimeout(200);
  const vAfter=await getStats(page);
  const vin1=await page.evaluate(()=>({mc:window.YJSP_V311.collection(),story:document.querySelector('#storyTitle').textContent,body:document.querySelector('#storyText').textContent,col:document.querySelector('#musicCollectionLine').textContent}));
  check('vintage shop: buy tour tee spends 650, collection & story, favor+6/mood+6', vAfter.yen===vBefore.yen-650 && vin1.mc.vintage.vin_tee_boys && vAfter.favor-vBefore.favor>=6 && vAfter.mood-vBefore.mood>=6 && vin1.story.indexOf('古着屋')>=0 && vin1.body.indexOf('T 恤')>=0 && vin1.col.indexOf('古着 1/4')>=0, {yen:vAfter.yen,dFavor:vAfter.favor-vBefore.favor,col:vin1.col.slice(0,40)});
  // theater show + weather synergy
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('rain'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'theater'}); }); await page.waitForTimeout(250);
  const th0=await page.evaluate(()=>({title:document.querySelector('#musicSceneTitle').textContent,acts:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act'))}));
  const tBefore=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="theater_show"]').click(); await page.waitForTimeout(360);
  const tAfter=await getStats(page);
  const th1=await page.evaluate(()=>({mc:window.YJSP_V311.collection(),info:document.querySelector('#mapEventInfo').textContent,la:window.YJSP_V310.lastAction(),story:document.querySelector('#storyTitle').textContent}));
  check('theater show via music card: theaterShows=1, rain synergy & first-show bonus', th0.title.indexOf('小劇場')>=0 && th0.acts.includes('theater_show') && th1.mc.theaterShows===1 && th1.info.indexOf('看小剧场演出')>=0 && th1.info.indexOf('天气联动 · 雨天室内演出')>=0 && th1.la && th1.la.source==='location' && tAfter.favor-tBefore.favor>=7, {theaterShows:th1.mc.theaterShows,info:th1.info.slice(0,70),dFavor:tAfter.favor-tBefore.favor});
  // snow onsen & sunny mountain synergy
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('snow'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'onsen'}); }); await page.waitForTimeout(240);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  const snow=await page.evaluate(()=>({info:document.querySelector('#mapEventInfo').textContent}));
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'mountain'}); }); await page.waitForTimeout(240);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  const sun=await page.evaluate(()=>({info:document.querySelector('#mapEventInfo').textContent}));
  check('weather-place synergy: snow onsen & sunny mountain', snow.info.indexOf('天气联动 · 雪天温泉')>=0 && snow.info.indexOf('雪天泡温泉格外治愈')>=0 && sun.info.indexOf('天气联动 · 晴天山顶')>=0 && sun.info.indexOf('晴天山顶视野绝佳')>=0, {snow:snow.info.slice(0,70),sun:sun.info.slice(0,70)});
  check('M1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
