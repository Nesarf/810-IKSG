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











/* S1: 3.29.0 three shop scene cards + date scene linkage */
{
  log('\n== S1 scene cards & date linkage ==');
  const fsmod=await import('node:fs');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{confessed:true}), stats:Object.assign({},BASE_STATS,{favor:12000, yen:3000})});
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'template'}); }); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'home'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const gallery=await page.evaluate(()=>({n:window.YJSP_V315.eventCount(), has:window.YJSP_V315.gallery().event.map(x=>x.id), scenes:window.YJSP_V319.scenes()}));
  const files=['event_record.webp','event_vintage.webp','event_theater_stage.webp'].every(f=>fsmod.existsSync(ROOT+'/assets/www/gallery/'+f));
  check('gallery has 19 event scenes incl record/vintage/theater_stage and 3.29.0 cafe/home/park/arcade', gallery.n===19 && ['record','vintage','theater_stage','theater_venue','cafe','home','park','arcade'].every(x=>gallery.has.includes(x)) && files, {n:gallery.n,has:gallery.has.slice(-4),files});
  check('scene map covers record/vintage/theater with new gallery ids', gallery.scenes.record.galleryId==='record' && gallery.scenes.vintage.galleryId==='vintage' && gallery.scenes.theater.galleryId==='theater_stage', gallery.scenes);
  const cases=[['record','event_record.webp','店内'],['vintage','event_vintage.webp','店内'],['theater','event_theater_stage.webp','舞台']];
  const res=[];
  for(const [loc,img,word] of cases){
    await page.evaluate((loc)=>window.YJSP_MAP_SDK.handle({op:'set_current', id:loc}), loc); await page.waitForTimeout(160);
    res.push(await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#mapSceneStrip')).display,img:document.querySelector('#mapSceneImg').getAttribute('src')||'',title:document.querySelector('#mapSceneTitle').textContent,cur:window.YJSP_V316.current()})));
  }
  check('map scene strip shows new scene cards for record/vintage/theater', cases.every((c,i)=>res[i].disp==='block' && res[i].img.indexOf(c[1])>=0 && res[i].title.indexOf(c[2])>=0 && res[i].cur && res[i].cur.loc===c[0]), res.map((r,i)=>({loc:cases[i][0],img:r.img,title:r.title})));
  const plan=await page.evaluate(()=>{ window.YJSP_V33.clearPlan(); return {a:window.YJSP_V33.addStop('record'), b:window.YJSP_V33.addStop('vintage'), p:window.YJSP_V33.plan()}; });
  await page.evaluate(()=>window.YJSP_V33.startDate()); await page.waitForTimeout(280);
  for(let i=0;i<14;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d||d.index>=1||d.itineraryDone) break; await page.evaluate(()=>window.YJSP_V33.goNext()); await page.waitForTimeout(170); }
  const ds=await page.evaluate(()=>({d:window.YJSP_V33.dateState(), img:window.YJSP_V318.dateScene(), scene:window.YJSP_V317.sceneForLoc('record')}));
  check('date at record shows event_record scene thumbnail & story scene resolver maps record', plan.p.length===2 && ds.d && ds.d.active===true && ds.img && ds.img.src==='gallery/event_record.webp' && ds.img.visible===true && ds.scene && ds.scene.img==='gallery/event_record.webp', {idx:ds.d&&ds.d.index,img:ds.img,scene:ds.scene&&ds.scene.img});
  for(let i=0;i<25;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d||d.itineraryDone) break; await page.evaluate(()=>window.YJSP_V33.goNext()); await page.waitForTimeout(150); }
  const mem=await page.evaluate(()=>{ var d=window.YJSP_V33.dateState(); var ms=(JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').dateMemories)||[]; var last=ms[ms.length-1]; return {done:d&&d.itineraryDone,img:last&&last.img}; });
  check('completed date memory stores vintage scene image', mem.done===true && mem.img==='gallery/event_vintage.webp', mem);
  check('S1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* S2: record audition + vintage try-on daily systems */
{
  log('\n== S2 daily record audition & vintage try-on ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{favor:900,yen:3000,mood:60,desire:30,trust:40,possess:20})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'record'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const r0=await page.evaluate(()=>({title:document.querySelector('#musicSceneTitle').textContent,accent:document.querySelector('#musicSceneCard').style.getPropertyValue('--band-accent'),disp:getComputedStyle(document.querySelector('#musicPhaseStrip')).display,btn:!!document.querySelector('#musicSceneActions button[data-music-act="record_listen"]'),disabled:!!(document.querySelector('#musicSceneActions button[data-music-act="record_listen"]')||{}).disabled,text:document.querySelector('#musicSceneText').textContent}));
  check('record store card uses amber accent, hides phase strip & offers daily free audition', r0.title.indexOf('レコード')>=0 && r0.accent==='#ffb347' && r0.disp==='none' && r0.btn && r0.disabled===false && r0.text.indexOf('今日推荐 LP')>=0, r0);
  const rb=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="record_listen"]').click(); await page.waitForTimeout(220);
  const ra=await getStats(page);
  const r1=await page.evaluate(()=>({mc:window.YJSP_V311.collection(),story:document.querySelector('#storyTitle').textContent,body:document.querySelector('#storyText').textContent,btnDisabled:document.querySelector('#musicSceneActions button[data-music-act="record_listen"]').disabled,pass:window.YJSP_V319.streetPass(),again:window.YJSP_V319.recordDaily(),col:document.querySelector('#musicCollectionLine').textContent}));
  check('daily audition grants favor+3/mood+4/trust+1/fans+2 and records once-per-day', ra.favor-rb.favor===3 && ra.mood-rb.mood===4 && ra.trust-rb.trust===1 && r1.mc.totalFans===2 && r1.mc.recordAudition && r1.mc.recordAudition.date && r1.story.indexOf('今日试听')>=0 && r1.body.indexOf('今日推荐')<0 && r1.btnDisabled===true && r1.again.ok===false && r1.again.error==='daily_done' && r1.pass.count===1 && r1.col.indexOf('今日巡礼 1/4')>=0, {dF:ra.favor-rb.favor,dM:ra.mood-rb.mood,dT:ra.trust-rb.trust,fans:r1.mc.totalFans,again:r1.again&&r1.again.error,pass:r1.pass});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'vintage'})); await page.waitForTimeout(200);
  const v0=await page.evaluate(()=>({title:document.querySelector('#musicSceneTitle').textContent,accent:document.querySelector('#musicSceneCard').style.getPropertyValue('--band-accent'),btn:!!document.querySelector('#musicSceneActions button[data-music-act="vintage_try"]'),text:document.querySelector('#musicSceneText').textContent}));
  check('vintage card uses coral accent & offers daily free try-on', v0.title.indexOf('古着屋')>=0 && v0.accent==='#ff8c69' && v0.btn && v0.text.indexOf('今日试搭')>=0, v0);
  const vb=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="vintage_try"]').click(); await page.waitForTimeout(220);
  const va=await getStats(page);
  const v1=await page.evaluate(()=>({mc:window.YJSP_V311.collection(),story:document.querySelector('#storyTitle').textContent,btnDisabled:document.querySelector('#musicSceneActions button[data-music-act="vintage_try"]').disabled,pass:window.YJSP_V319.streetPass(),again:window.YJSP_V319.vintageDaily()}));
  check('daily try-on grants favor+3/mood+4/desire+2/possess+1 and records once-per-day', va.favor-vb.favor===3 && va.mood-vb.mood===4 && va.desire-vb.desire===2 && va.possess-vb.possess===1 && v1.mc.vintageTryOn && v1.mc.vintageTryOn.date && v1.story.indexOf('今日试搭')>=0 && v1.btnDisabled===true && v1.again.ok===false && v1.again.error==='daily_done' && v1.pass.count===2, {dF:va.favor-vb.favor,dM:va.mood-vb.mood,dD:va.desire-vb.desire,dP:va.possess-vb.possess,again:v1.again&&v1.again.error,pass:v1.pass});
  check('S2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* S3: small theater three-act plays */
{
  log('\n== S3 theater three-act plays ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{favor:900,yen:3000,mood:60,trust:40})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'theater'}); window.YJSP_V35.maybeAuto('test'); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const t0=await page.evaluate(()=>({title:document.querySelector('#musicSceneTitle').textContent,acts:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act')),plays:window.YJSP_V319.theaterPlays(),accent:document.querySelector('#musicSceneCard').style.getPropertyValue('--band-accent'),disp:getComputedStyle(document.querySelector('#musicPhaseStrip')).display}));
  check('theater card lists 3 three-act plays + daily recommendation + backstage, default red accent', t0.title.indexOf('小劇場')>=0 && t0.acts.filter(a=>a==='theater_start').length===3 && t0.acts.includes('theater_show') && t0.acts.includes('theater_backstage') && t0.plays.length===3 && t0.plays.every(p=>p.acts.length===3) && t0.accent==='#ff6b7f' && t0.disp==='none', {acts:t0.acts,plays:t0.plays.map(p=>p.name+':'+p.acts.length),accent:t0.accent});
  const before=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="theater_start"][data-music-id="moonlight"]').click(); await page.waitForTimeout(240);
  const t1=await page.evaluate(()=>({run:window.YJSP_V319.theaterState(),mc:window.YJSP_V311.collection(),story:document.querySelector('#storyTitle').textContent,img:window.YJSP_V317.storyImg(),accent:document.querySelector('#musicSceneCard').style.getPropertyValue('--band-accent'),hint:document.querySelector('#musicSceneHint').textContent,steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>({t:x.textContent,s:x.getAttribute('data-phase-state')})),activeDup:window.YJSP_V319.theaterStart('glass_distance'),pass:window.YJSP_V319.streetPass()}));
  const afterStart=await getStats(page);
  check('starting moonlight play sets run act 0, ticket TH-0001, stage image & 4-step strip with first act current', t1.run && t1.run.active===true && t1.run.playId==='moonlight' && t1.run.act===0 && t1.run.ticketNo==='TH-0001' && t1.mc.theaterShows===1 && t1.mc.theaterTickets===1 && t1.story.indexOf('第一幕')>=0 && t1.img && t1.img.src==='gallery/event_theater_stage.webp' && t1.img.visible===true && t1.accent==='#ff6b7f' && t1.hint.indexOf('上演中')===0 && t1.steps.length===4 && t1.steps[0].s==='current' && t1.steps[3].s==='todo' && t1.activeDup.ok===false && t1.activeDup.error==='active' && t1.pass.count===1, {run:t1.run,story:t1.story,img:t1.img,steps:t1.steps,dup:t1.activeDup});
  check('starting a play grants favor/trust/mood and first-show bonus once', afterStart.favor-before.favor>=8 && afterStart.trust-before.trust>=2 && afterStart.mood-before.mood>=6, {dF:afterStart.favor-before.favor,dT:afterStart.trust-before.trust,dM:afterStart.mood-before.mood});
  await page.locator('#musicSceneActions button[data-music-act="theater_next"]').click(); await page.waitForTimeout(190);
  const t2=await page.evaluate(()=>({run:window.YJSP_V319.theaterState(),story:document.querySelector('#storyTitle').textContent,steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>x.getAttribute('data-phase-state'))}));
  check('theater next advances to second act & strip updates', t2.run.act===1 && t2.story.indexOf('第二幕')>=0 && t2.steps[0]==='done' && t2.steps[1]==='current' && t2.steps[2]==='todo', t2);
  await page.locator('#musicSceneActions button[data-music-act="theater_next"]').click(); await page.waitForTimeout(190);
  const t3=await page.evaluate(()=>({run:window.YJSP_V319.theaterState(),story:document.querySelector('#storyTitle').textContent,steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>x.getAttribute('data-phase-state')),btn:document.querySelector('#musicSceneActions button[data-music-act="theater_next"]').textContent}));
  check('theater next advances to third act with curtain-call button label', t3.run.act===2 && t3.story.indexOf('第三幕')>=0 && t3.steps[2]==='current' && t3.btn.indexOf('谢幕')>=0, t3);
  const beforeEnd=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="theater_next"]').click(); await page.waitForTimeout(230);
  const t4=await page.evaluate(()=>({run:window.YJSP_V319.theaterState(),mc:window.YJSP_V311.collection(),story:document.querySelector('#storyTitle').textContent,steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>x.getAttribute('data-phase-state')),acts:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act')),hint:document.querySelector('#musicSceneHint').textContent,col:document.querySelector('#musicCollectionLine').textContent}));
  const afterEnd=await getStats(page);
  check('theater finale marks run finished, rewards favor+5/trust+3/mood+4, all strip steps done & shows replay choices', t4.run.active===false && t4.run.finished===true && t4.mc.theaterFinished===1 && t4.story.indexOf('谢幕')>=0 && t4.steps.every(s=>s==='done') && t4.acts.includes('theater_show') && t4.acts.includes('theater_start') && t4.hint.indexOf('上一场')===0 && afterEnd.favor-beforeEnd.favor===5 && afterEnd.trust-beforeEnd.trust===3 && afterEnd.mood-beforeEnd.mood===4 && t4.col.indexOf('小剧场 1 场（完成 1 场）')>=0, {run:t4.run,story:t4.story,steps:t4.steps,acts:t4.acts,dF:afterEnd.favor-beforeEnd.favor,dT:afterEnd.trust-beforeEnd.trust,dM:afterEnd.mood-beforeEnd.mood});
  check('S3 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* S4: livehouse four phases + daily street-pass completion */
{
  log('\n== S4 livehouse phases & street pass ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{favor:900,yen:3000,mood:60,trust:40,possess:20,desire:30})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'record'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  await page.locator('#musicSceneActions button[data-music-act="record_listen"]').click(); await page.waitForTimeout(180);
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'vintage'})); await page.waitForTimeout(180);
  await page.locator('#musicSceneActions button[data-music-act="vintage_try"]').click(); await page.waitForTimeout(180);
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'theater'})); await page.waitForTimeout(180);
  await page.locator('#musicSceneActions button[data-music-act="theater_start"][data-music-id="glass_distance"]').click(); await page.waitForTimeout(200);
  for(let i=0;i<3;i++){ await page.locator('#musicSceneActions button[data-music-act="theater_next"]').click(); await page.waitForTimeout(150); }
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'})); await page.waitForTimeout(200);
  await page.locator('#musicSceneActions button[data-music-act="live_start"]').click(); await page.waitForTimeout(230);
  const l0=await page.evaluate(()=>({s:window.YJSP_V311.state(),ph:window.YJSP_V319.livePhase(),steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>({t:x.textContent,s:x.getAttribute('data-phase-state')})),text:document.querySelector('#musicSceneText').textContent,hint:document.querySelector('#musicSceneHint').textContent,btn:document.querySelector('#musicSceneActions button[data-music-act="live_next"]').textContent}));
  check('live start sets enter phase, strip 入场 current, hint 演出中 & entry button', l0.s.phase==='enter' && l0.ph.id==='enter' && l0.ph.idx===0 && l0.steps.length===4 && l0.steps[0].s==='current' && l0.steps[1].s==='todo' && l0.hint.indexOf('演出中 · ')===0 && l0.text.indexOf('阶段 1/4 · 入场')>=0 && l0.btn.indexOf('入场')>=0, {phase:l0.s.phase,steps:l0.steps,hint:l0.hint,btn:l0.btn});
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(190);
  const l1=await page.evaluate(()=>({s:window.YJSP_V311.state(),ph:window.YJSP_V319.livePhase(),steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>x.getAttribute('data-phase-state')),text:document.querySelector('#musicSceneText').textContent}));
  check('first rhythm click enters playing phase, song 1/3, strip 入场 done & 演出中 current', l1.s.phase==='playing' && l1.s.song===1 && l1.ph.id==='playing' && l1.ph.idx===1 && l1.steps[0]==='done' && l1.steps[1]==='current' && l1.steps[2]==='todo' && l1.text.indexOf('阶段 2/4 · 演出中')>=0, {phase:l1.s.phase,song:l1.s.song,steps:l1.steps});
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(170);
  const l2=await page.evaluate(()=>({s:window.YJSP_V311.state(),steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>x.getAttribute('data-phase-state')),text:document.querySelector('#musicSceneText').textContent}));
  check('second rhythm click stays playing on song 2/3', l2.s.phase==='playing' && l2.s.song===2 && l2.steps[1]==='current' && l2.text.indexOf('阶段 2/4 · 演出中')>=0, {phase:l2.s.phase,song:l2.s.song,steps:l2.steps});
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(240);
  const l3=await page.evaluate(()=>({s:window.YJSP_V311.state(),ph:window.YJSP_V319.livePhase(),steps:[...document.querySelectorAll('#musicPhaseStrip .music-phase-step')].map(x=>x.getAttribute('data-phase-state')),story:document.querySelector('#storyTitle').textContent,pass:window.YJSP_V319.streetPass(),col:document.querySelector('#musicCollectionLine').textContent}));
  const sf=await getStats(page);
  check('third rhythm click plays encore → ended, all 4 phases logged & all strip steps done', l3.s.done===true && l3.s.active===false && l3.s.phase==='ended' && l3.s.phaseHistory.map(x=>x.phase).join(',')==='enter,playing,encore,ended' && l3.ph.id==='ended' && l3.steps.every(s=>s==='done') && l3.story.indexOf('安可结束')>=0, {phase:l3.s.phase,hist:l3.s.phaseHistory.map(x=>x.phase),steps:l3.steps,story:l3.story});
  check('completing all four venues grants street-pass bonus +200 yen, +8 favor, claimed once', l3.pass.count===4 && l3.pass.claimed===true && l3.pass.stamps.length===4 && sf.yen===3200 && l3.col.indexOf('今日巡礼 4/4')>=0, {pass:l3.pass,yen:sf.yen,col:l3.col.slice(-40)});
  const again=await page.evaluate(()=>{ var s=window.YJSP_V319.streetPass(); return {pass:s}; });
  check('street pass remains claimed after all stamps collected', again.pass.claimed===true && again.pass.stamps.length===4, again.pass);
  check('S4 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
