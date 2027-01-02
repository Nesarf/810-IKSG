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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.20.0');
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











const todayStr=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();

/* C1: daily commissions — record / vintage / live hooks, claims & all-claimed bonus */
{
  log('\n== C1 commissions: record, vintage, live ==');
  const seedStats=Object.assign({},BASE_STATS,{favor:900,yen:3000,mood:60,trust:40,possess:20,desire:30,commissions:{date:todayStr,items:['record_audition','vintage_try','live_finish'],counters:{},claimed:{},allClaimedAt:0}});
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:seedStats});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'record'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const c0=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#commissionCard')).display,hint:document.querySelector('#commissionHint').textContent,rows:document.querySelectorAll('#commissionList .commission-row').length,defs:window.YJSP_V320.commissionDefs().length,st:window.YJSP_V320.commissions()}));
  check('commission board renders 3 daily commissions with rewards & 8 definitions', c0.disp==='block' && c0.hint.indexOf('已领 0/3')>=0 && c0.rows===3 && c0.defs===8 && c0.st.items.length===3 && c0.st.items.map(x=>x.key).join(',')==='record_audition,vintage_try,live_finish' && c0.st.items.every(x=>x.done===false && x.target===1), {hint:c0.hint,rows:c0.rows,defs:c0.defs,items:c0.st.items.map(x=>x.key)});
  await page.locator('#musicSceneActions button[data-music-act="record_listen"]').click(); await page.waitForTimeout(200);
  const c1=await page.evaluate(()=>window.YJSP_V320.commissions());
  check('record audition advances record_audition commission and enables claim', c1.items.find(x=>x.key==='record_audition').done===true && c1.doneCount===1);
  const cb=await getStats(page);
  await page.locator('#commissionList button[data-commission-claim="record_audition"]').click(); await page.waitForTimeout(180);
  const ca=await getStats(page);
  const c2=await page.evaluate(()=>({st:window.YJSP_V320.commissions(),again:window.YJSP_V320.claimCommission('record_audition'),hint:document.querySelector('#commissionHint').textContent}));
  check('claiming record commission grants +300 yen/+3 favor, disables & updates hint', ca.yen-cb.yen===300 && ca.favor-cb.favor===3 && c2.st.items.find(x=>x.key==='record_audition').claimed===true && c2.again.ok===false && c2.again.error==='claimed' && c2.hint.indexOf('已领 1/3')>=0, {dYen:ca.yen-cb.yen,dFav:ca.favor-cb.favor,again:c2.again&&c2.again.error,hint:c2.hint});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'vintage'})); await page.waitForTimeout(180);
  await page.locator('#musicSceneActions button[data-music-act="vintage_try"]').click(); await page.waitForTimeout(200);
  const c3=await page.evaluate(()=>{ var a=window.YJSP_V320.commissions(); var r=window.YJSP_V320.claimCommission('vintage_try'); return {a:a,r:r,b:window.YJSP_V320.commissions()}; });
  check('vintage try advances vintage_try commission and claim works', c3.a.items.find(x=>x.key==='vintage_try').done===true && c3.r.ok===true && c3.b.items.find(x=>x.key==='vintage_try').claimed===true, {done:c3.a.items.map(x=>x.key+':'+x.done),claim:c3.r&&c3.r.ok});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'})); await page.waitForTimeout(180);
  await page.locator('#musicSceneActions button[data-music-act="live_start"]').click(); await page.waitForTimeout(200);
  for(let i=0;i<3;i++){ await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(160); }
  const cb2=await getStats(page);
  const c4=await page.evaluate(()=>{ var a=window.YJSP_V320.commissions(); var r=window.YJSP_V320.claimCommission('live_finish'); return {a:a,r:r,b:window.YJSP_V320.commissions(),hint:document.querySelector('#commissionHint').textContent}; });
  const ca2=await getStats(page);
  check('live finish advances live_finish commission, all 3 claims grant extra +300 yen/+6 favor bonus', c4.a.items.find(x=>x.key==='live_finish').done===true && c4.r.ok===true && c4.r.bonus===true && c4.r.allClaimed===true && c4.b.allClaimed===true && c4.b.claimedCount===3 && ca2.yen-cb2.yen===650 && ca2.favor-cb2.favor===10 && c4.hint.indexOf('额外奖励已领')>=0, {claim:c4.r,st:c4.b,dy:ca2.yen-cb2.yen,df:ca2.favor-cb2.favor,hint:c4.hint});
  check('C1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* C2: theater / gift / street-pass hooks + collection wall & vintage milestones */
{
  log('\n== C2 commissions hooks + collection wall ==');
  const seedStats=Object.assign({},BASE_STATS,{favor:900,yen:15000,mood:60,trust:40,possess:20,desire:30,commissions:{date:todayStr,items:['theater_finish','gift_send','street_pass'],counters:{},claimed:{},allClaimedAt:0},gifts:{black_tea_tin:1},giftStats:{given:0,loved:0,bought:0,spent:0,todayCount:0,todayIds:[]}});
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:seedStats});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'record'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  await page.locator('#musicSceneActions button[data-music-act="record_listen"]').click(); await page.waitForTimeout(160);
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'vintage'})); await page.waitForTimeout(160);
  await page.locator('#musicSceneActions button[data-music-act="vintage_try"]').click(); await page.waitForTimeout(160);
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'theater'})); await page.waitForTimeout(160);
  await page.locator('#musicSceneActions button[data-music-act="theater_start"][data-music-id="moonlight"]').click(); await page.waitForTimeout(180);
  for(let i=0;i<3;i++){ await page.locator('#musicSceneActions button[data-music-act="theater_next"]').click(); await page.waitForTimeout(130); }
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'})); await page.waitForTimeout(160);
  await page.locator('#musicSceneActions button[data-music-act="live_start"]').click(); await page.waitForTimeout(160);
  for(let i=0;i<3;i++){ await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(130); }
  const c0=await page.evaluate(()=>({gift:window.YJSP_V33.giveGift('black_tea_tin'),st:window.YJSP_V320.commissions()}));
  check('theater finale, gift and four-venue street pass each advance matching commission', c0.gift && c0.gift.ok===true && c0.st.items.every(x=>x.done===true) && c0.st.doneCount===3, {gift:c0.gift&&c0.gift.ok,items:c0.st.items.map(x=>x.key+':'+x.done)});
  const claims=await page.evaluate(()=>{ var out=[]; ['theater_finish','gift_send','street_pass'].forEach(function(k){ out.push(window.YJSP_V320.claimCommission(k)); }); return {out:out,st:window.YJSP_V320.commissions()}; });
  check('claiming all three commissions grants all-claimed bonus once', claims.out.every(x=>x.ok===true) && claims.st.allClaimed===true && claims.out.filter(x=>x.bonus===true).length===1, claims.out.map(x=>({k:x.key,b:x.bonus})));
  // collection wall + record play + vintage milestones
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'record'})); await page.waitForTimeout(160);
  await page.locator('#musicSceneActions button[data-music-act="buy_record"][data-music-id="rec_shimokita_boys"]').click(); await page.waitForTimeout(180);
  const play=await page.evaluate(()=>{ var r1=window.YJSP_V320.toggleRecordPlay('rec_shimokita_boys'); var a=window.YJSP_V320.recordPlayer(); var w=window.YJSP_V320.collectionWall(); return {r1:r1,a:a,w:w}; });
  const wall0=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#collectionWallCard')).display,txt:document.querySelector('#collectionWallCard').textContent,btn:!!document.querySelector('#wallGrid button[data-wall-play="rec_shimokita_boys"]')}));
  check('owned LP can play via API & collection wall shows record section, tickets & band levels', play.r1.ok===true && play.r1.playing===true && play.a.playing===true && play.w.listenLog.length>=1 && wall0.disp==='block' && wall0.btn===true && wall0.txt.indexOf('唱片收藏')>=0 && wall0.txt.indexOf('Livehouse 票根')>=0 && wall0.txt.indexOf('小剧场票根')>=0 && wall0.txt.indexOf('乐队粉丝等级')>=0, {play:play.a,btn:wall0.btn,wall:wall0.txt.slice(0,80)});
  await page.locator('#wallGrid button[data-wall-play="rec_shimokita_boys"]').click(); await page.waitForTimeout(160);
  const stopped=await page.evaluate(()=>window.YJSP_V320.recordPlayer());
  check('clicking wall play button stops record preview', stopped.playing===false, stopped);
  const mile=await page.evaluate(()=>{ var r=[]; ['vin_tee_boys','vin_tee_girls','vin_jacket','vin_hoodie'].forEach(function(id){ r.push(window.YJSP_V311.buy('vintage', id)); }); var w=window.YJSP_V320.collectionWall(); var st=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {r:r,w:w,favor:st.favor,trust:st.trust,possess:st.possess}; });
  check('vintage collection 2/4 & 4/4 milestones are granted once and recorded', mile.r.every(x=>x.ok===true) && mile.w.vintage.length===4 && mile.w.vintageMilestones.includes('2') && mile.w.vintageMilestones.includes('4'), {vints:mile.w.vintage,milestones:mile.w.vintageMilestones,favor:mile.favor});
  check('C2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* B: livehouse cheer styles & band level growth */
{
  log('\n== B livehouse cheer styles & band level ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{favor:900,yen:3000,mood:60,trust:40,desire:30,energy:70})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  await page.locator('#musicSceneActions button[data-music-act="live_start"]').click(); await page.waitForTimeout(200);
  const b0=await page.evaluate(()=>({s:window.YJSP_V311.state(),styles:[...document.querySelectorAll('#musicSceneActions button[data-music-act="live_style"]')].map(b=>({id:b.getAttribute('data-music-id'),t:b.textContent})),text:document.querySelector('#musicSceneText').textContent,stylesDef:window.YJSP_V320.cheerStyles(),levels:window.YJSP_V320.bandLevels()}));
  check('live card exposes 3 cheer styles, 5 band levels & rhythm default', b0.s.cheerStyle==='rhythm' && b0.styles.length===3 && b0.stylesDef.length===3 && b0.levels.length===5 && b0.text.indexOf('应援：节奏应援')>=0 && b0.text.indexOf('乐队 Lv.1 地下新星')>=0, {styles:b0.styles,text:b0.text.slice(0,160)});
  await page.locator('#musicSceneActions button[data-music-act="live_style"][data-music-id="sing"]').click(); await page.waitForTimeout(150);
  const b1=await page.evaluate(()=>({s:window.YJSP_V311.state(),text:document.querySelector('#musicSceneText').textContent,btn:[...document.querySelectorAll('#musicSceneActions button[data-music-id="sing"]')].map(x=>x.textContent)}));
  check('selecting sing style updates state, active button label & card text', b1.s.cheerStyle==='sing' && b1.btn[0].indexOf('当前 · 合唱应援')>=0 && b1.text.indexOf('应援：合唱应援')>=0, {style:b1.s.cheerStyle,btn:b1.btn});
  const sBefore=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(170);
  const b2=await page.evaluate(()=>({s:window.YJSP_V311.state(),st:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}')}));
  check('sing style adds trust+1/favor+3/mood+2/desire+1 and logs choice', b2.s.cheerLog.length===1 && b2.s.cheerLog[0].style==='sing' && b2.s.cheerLog[0].styleLabel==='合唱应援' && b2.st.trust-sBefore.trust===1 && b2.st.favor-sBefore.favor===3 && b2.st.mood-sBefore.mood===2 && b2.st.desire-sBefore.desire===1, {cheer:b2.s.cheerLog,dF:b2.st.favor-sBefore.favor,dT:b2.st.trust-sBefore.trust});
  await page.locator('#musicSceneActions button[data-music-act="live_style"][data-music-id="jump"]').click(); await page.waitForTimeout(130);
  const jBefore=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(160);
  const b3=await page.evaluate(()=>({s:window.YJSP_V311.state(),st:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'),bad:window.YJSP_V320.setCheerStyle('nope')}));
  check('jump style spends 1 energy, gives favor+1/mood+3/desire+3 and logs choice', b3.s.cheerLog.length===2 && b3.s.cheerLog[1].style==='jump' && b3.st.energy===jBefore.energy-1 && b3.st.favor-jBefore.favor===1 && b3.st.mood-jBefore.mood===3 && b3.st.desire-jBefore.desire===3 && b3.bad.ok===false && b3.bad.error==='unknown_style', {cheer:b3.s.cheerLog,energy:b3.st.energy-jBefore.energy,bad:b3.bad});
  // force fans to 24 so final song crosses level 2 threshold (25)
  const pre=await page.evaluate(()=>{ var s=window.YJSP_V311.state(); var mc=window.YJSP_V311.collection(); mc.bandFans[s.bandId]=24; mc.totalFans=24; var st=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {bandId:s.bandId,favor:st.favor,yen:st.yen,trust:st.trust}; });
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(220);
  const b4=await page.evaluate(()=>{ var s=window.YJSP_V311.state(); var st=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {s:s,st:st,lv:window.YJSP_V320.bandLevel(s.bandId),card:document.querySelector('#musicSceneText').textContent,col:document.querySelector('#musicCollectionLine').textContent}; });
  check('third song finishes show, crosses band Lv.2 threshold and grants level-up rewards', b4.s.done===true && b4.s.cheerLog.length===3 && b4.s.bandLevelUp===true && b4.s.bandLevel===2 && b4.lv.level===2 && b4.lv.title==='下北沢常客' && b4.st.yen-pre.yen===300 && b4.st.favor-pre.favor>=18 && b4.st.trust-pre.trust>=8 && b4.card.indexOf('乐队 Lv.2 下北沢常客')>=0 && b4.card.indexOf('升级奖励已发')>=0, {lv:b4.lv,bandLevelUp:b4.s.bandLevelUp,dy:b4.st.yen-pre.yen,df:b4.st.favor-pre.favor,dt:b4.st.trust-pre.trust,card:b4.card.slice(0,150)});
  check('B no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* M: map data v2 + distinct 3D models */
{
  log('\n== M map data & 3D models ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  const m=await page.evaluate(()=>{ var meta=window.YJSP_V320.mapMeta(); var ids=['livehouse','record','vintage','theater']; var models={}; ids.forEach(function(id){ models[id]=window.YJSP_V320.modelInfo(id); }); return {meta:meta,models:models}; });
  check('default map dataVersion 2 carries 4 venue metadata blocks & 49 locations', m.meta.dataVersion===2 && m.meta.locationCount===49 && m.meta.features.includes('music-district-3.20') && ['livehouse','record','vintage','theater'].every(id=>m.meta.venues[id] && m.meta.venues[id].sceneId && m.meta.venues[id].accent && m.meta.venues[id].dailyHint && m.meta.venues[id].modelStyle), {meta:m.meta});
  check('four music venues have distinct enhanced 3D models (vinyl disc, clothes rack, marquee bulbs, speakers)', ['livehouse','record','vintage','theater'].every(id=>m.models[id] && m.models[id].children>=14) && (m.models.record.types.CylinderGeometry||0)>=2 && (m.models.vintage.types.SphereGeometry||0)===0 && (m.models.theater.types.SphereGeometry||0)>=10 && (m.models.livehouse.types.CylinderGeometry||0)>=2, Object.fromEntries(Object.keys(m.models).map(id=>[id,{n:m.models[id].children,types:m.models[id].types,style:m.models[id].modelStyle}])));
  check('M no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* T: terminal & console UI/UX */
{
  log('\n== T terminal UI & console filters ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(200);
  await page.click('#toolsSeg .seg-btn[data-tool="terminal"]'); await page.waitForTimeout(160);
  const t0=await page.evaluate(()=>({pills:!!document.querySelector('#termStatusBar'),copy:!!document.querySelector('#btnTermCopy'),iclear:!!document.querySelector('#btnTermInputClear'),hchips:!!document.querySelector('#termHistoryChips'),run:document.querySelector('#termRunState').textContent,hist:document.querySelector('#termHistCount').textContent,sticky:getComputedStyle(document.querySelector('#view-tools > .seg')).position}));
  check('terminal toolbar shows status pills, copy/clear controls, history chips & sticky tools nav', t0.pills && t0.copy && t0.iclear && t0.hchips && t0.run==='空闲' && t0.hist==='历史 0' && t0.sticky==='sticky', t0);
  await page.evaluate(()=>{ window.YJSP.execShell=function(cmd,cwd,id){ setTimeout(function(){ window.__yjspExec(id,0,'mock:'+cmd,false); }, 180); }; });
  await page.fill('#termInput','echo hi'); await page.press('#termInput','Enter'); await page.waitForTimeout(50);
  const t1=await page.evaluate(()=>({run:document.querySelector('#termRunState').textContent,cls:document.querySelector('#termForm').className,last:document.querySelector('#termLastMeta').textContent}));
  check('running shell shows 运行中 pill and running form state', t1.run.indexOf('运行中')===0 && t1.cls.indexOf('running')>=0, t1);
  await page.waitForTimeout(300);
  const t2=await page.evaluate(()=>({run:document.querySelector('#termRunState').textContent,last:document.querySelector('#termLastMeta').textContent,out:document.querySelector('#termOut').textContent,hc:[...document.querySelectorAll('#termHistoryChips button[data-history-cmd]')].map(b=>b.textContent),hist:document.querySelector('#termHistCount').textContent,cls:document.querySelector('#termForm').className}));
  check('shell completion shows exit 0 + elapsed, output & clickable history chip', t2.run==='空闲' && t2.last.indexOf('exit 0')>=0 && t2.last.indexOf('s')>=0 && t2.out.indexOf('mock:echo hi')>=0 && t2.out.indexOf('[exit 0]')>=0 && t2.hc.length===1 && t2.hc[0]==='echo hi' && t2.hist==='历史 1' && t2.cls.indexOf('running')<0, t2);
  await page.fill('#termInput','xyz'); await page.click('#btnTermInputClear'); await page.waitForTimeout(60);
  const t3=await page.evaluate(()=>({v:document.querySelector('#termInput').value}));
  await page.locator('#termHistoryChips button[data-history-cmd]').first().click(); await page.waitForTimeout(60);
  const t4=await page.evaluate(()=>({v:document.querySelector('#termInput').value}));
  check('input clear button empties input & history chip click refills it', t3.v==='' && t4.v==='echo hi', {afterClear:t3.v,afterChip:t4.v});
  await page.click('#btnTermCopy'); await page.waitForTimeout(80);
  await page.locator('#toolsSeg .seg-btn[data-tool="console"]').click(); await page.waitForTimeout(150);
  const cf0=await page.evaluate(()=>({filters:[...document.querySelectorAll('#consoleFilters button[data-console-filter]')].map(b=>b.getAttribute('data-console-filter')),count:document.querySelector('#consoleCount').textContent,active:document.querySelector('#consoleFilters .chip.active').getAttribute('data-console-filter')}));
  await page.locator('#consoleFilters button[data-console-filter="ERROR"]').click(); await page.waitForTimeout(120);
  const cf1=await page.evaluate(()=>({count:document.querySelector('#consoleCount').textContent,active:document.querySelector('#consoleFilters .chip.active').getAttribute('data-console-filter'),rows:document.querySelectorAll('#consoleList .log-row').length}));
  await page.locator('#consoleFilters button[data-console-filter="ALL"]').click(); await page.waitForTimeout(100);
  const cf2=await page.evaluate(()=>({active:document.querySelector('#consoleFilters .chip.active').getAttribute('data-console-filter'),count:document.querySelector('#consoleCount').textContent}));
  check('console exposes ALL/INFO/WARN/ERROR filters and switches filtered count', cf0.filters.join(',')==='ALL,INFO,WARN,ERROR' && cf0.active==='ALL' && cf1.active==='ERROR' && cf1.count.indexOf('/')>=0 && cf2.active==='ALL' && cf2.count.indexOf('/')<0, {cf0:cf0,cf1:cf1,cf2:cf2});
  await page.click('#btnConsoleCopy'); await page.waitForTimeout(80);
  check('T no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
