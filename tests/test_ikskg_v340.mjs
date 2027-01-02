import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const BASE_SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'http://127.0.0.1:11434/v1', aiKey:'', aiModel:'qwen2.5:7b', modelMode:'local', modelConnected:true, modelSig:'', memories:[], confessed:false, sexAllowed:true, activeCard:'senpai', providers:[], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const BASE_STATS = { talk:0, favor:800, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:60, desire:30, energy:70, trust:40, possess:20, activity:'喝红茶', yen:3000, senpaiLocId:'home', ongoingDoneCount:0, ongoingTotalMin:0 };

async function make(seed){
  seed = seed || {};
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript((seed)=>{
    const load=(k,d)=>{ try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d} };
    window.__map = load('__map', {}); window.__bin = load('__bin', {});
    function persist(){ try{ localStorage.setItem('__map', JSON.stringify(window.__map)); localStorage.setItem('__bin', JSON.stringify(window.__bin)); }catch(e){} }
    const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.25.0');
    var st=Object.assign({}, seed.stats||{}); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0;
    if(st.senpaiLocId===undefined) st.senpaiLocId='home';
    localStorage.setItem('yjsp.stats.v1', JSON.stringify(st));
    localStorage.setItem('yjsp.settings.v1', JSON.stringify(Object.assign({}, seed.settings||{})));
    window.__httpLog=[];
    function respond(method,id,url,key,body){
      window.__httpLog.push({method:method,url:url,key:key||'',body:body||''});
      var txt = method==='GET' ? JSON.stringify({data:[{id:'qwen2.5:7b'}]}) : JSON.stringify({id:'chatcmpl-x',model:'mock',choices:[{message:{role:'assistant',content:'やりますねぇ！\n中文翻译：真行啊你！'}}]});
      setTimeout(function(){ window.__yjspHttp(id, 200, txt); }, 5);
    }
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
      dataRead:(p)=>p==='adult-pack.json'?JSON.stringify({ok:true,content:JSON.stringify({format:'yjsp-adult-pack-v1',version:1,scenes:[{id:'x'}]})}):JSON.stringify({ok:false}),dataWrite:()=>JSON.stringify({ok:true,bytes:0}),dataStat:()=>JSON.stringify({ok:true,bytes:100,files:1}),
      buildDefaultExpansion:(t)=>JSON.stringify({ok:true,bytes:t,reused:true}),startDefaultExpansion:(id,t)=>{setTimeout(()=>window.__yjspExpansion(id,'done',JSON.stringify({ok:true,bytes:t,reused:true})),5);},
      httpPost:(id,url,key,body)=>respond('POST',id,url,key,body),httpGet:(id,url,key)=>respond('GET',id,url,key,''),
      execShell:(c,d,id)=>setTimeout(()=>window.__yjspExec(id,0,'',false),10),systemInfo:()=>'{}',info:()=>'{"version":"3.4.0"}' };
  }, seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(500);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(250);
  return {page,errors};
}
const state=(page)=>page.evaluate(()=>window.YJSP_V34.state());
const worldCurrent=(page)=>page.evaluate(()=>{ try { return JSON.parse(window.__map['world.json']).current; } catch(e) { return null; } });

/* S1: detection & venue helpers */
{
  log('\n== S1 detection & venues ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  const r=await page.evaluate(()=>{
    var V=window.YJSP_V34, p=function(t,w){ var h=V.placeFromText(t,w); return h?h.id:null; };
    return {
      arcade:p('我们去街机厅打音游吧'), onsen:p('去泡温泉吧'), park:p('一起去公园散步'), ramen:p('我想吃拉面'),
      home:p('回自宅休息'), hotel:p('去 Love Hotel'), null1:p('今天天气不错'), null2:p('我喜欢街机厅'),
      botArcade:p('我在街机厅等你哦','bot'), botPark:p('先輩は公園にいるよ','bot'), botNull:p('今天天气真好','bot'),
      vOnsen:V.venueForActivity('泡温泉'), vArcade:V.venueForActivity('打音游'), vTea:V.venueForActivity('喝红茶'),
      vSleep:V.venueForActivity('看手机'), vDate:V.venueForActivity('约会'), vRamen:V.venueForActivity('给后辈挑礼物'),
      aOnsen:V.venueForAction('onsen'), aTea:V.venueForAction('tea'), aCook:V.venueForAction('cook'), aHug:V.venueForAction('hug'),
      planCur:V.planVenue('@current'), res1:V.resolveLocation('温泉'), res2:V.resolveLocation('街机厅'), res3:V.resolveLocation('onsen'), res4:V.resolveLocation('不存在')
    };
  });
  check('user text → arcade/onsen/park/ramen/home/hotel', r.arcade==='arcade'&&r.onsen==='onsen'&&r.park==='park'&&r.ramen==='ramen'&&r.home==='home'&&r.hotel==='lovehotel', r);
  check('non-intent chat ignored', r.null1===null && r.null2===null, [r.null1,r.null2]);
  check('bot text locative detection', r.botArcade==='arcade'&&r.botPark==='park'&&r.botNull===null, [r.botArcade,r.botPark,r.botNull]);
  check('venueForActivity mapping', r.vOnsen&&r.vOnsen.id==='onsen'&&r.vArcade&&r.vArcade.id==='arcade'&&r.vTea&&r.vTea.id==='cafe'&&r.vSleep===null&&r.vDate&&r.vDate.id==='home'&&r.vRamen&&r.vRamen.id==='shop', {onsen:r.vOnsen,arcade:r.vArcade,tea:r.vTea,shop:r.vRamen,date:r.vDate});
  check('venueForAction mapping', r.aOnsen.id==='onsen'&&r.aTea.id==='cafe'&&r.aCook.id==='home'&&r.aHug.id==='home', [r.aOnsen.id,r.aTea.id,r.aCook.id,r.aHug.id]);
  check('planVenue @current & resolveLocation', r.planCur.id==='home' && r.res1.id==='onsen' && r.res2.id==='arcade' && r.res3.id==='onsen' && r.res4===null, {r1:r.res1,r2:r.res2,r3:r.res3,r4:r.res4});
  check('S1 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S2: chat → map sync (user, bot, /go, /where) */
{
  log('\n== S2 chat sync ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  await page.fill('#chatInput','我们去街机厅打音游吧'); await page.press('#chatInput','Enter'); await page.waitForTimeout(950);
  let st=await state(page);
  const ui=await page.evaluate(()=>({stMapSync:document.querySelector('#stMapSync').textContent, stLoc:document.querySelector('#stLocation').textContent, mapLine:document.querySelector('#mapSyncLine').textContent, sched:document.querySelector('#senpaiScheduleLine').textContent, prompt:window.YJSP_V34.prompt(), chat:[...document.querySelectorAll('#chatList .msg')].slice(-2).map(m=>m.textContent)}));
  check('user chat moves player + senpai to arcade', st.current==='arcade' && st.currentName==='街机厅' && st.senpaiLocId==='arcade' && st.senpaiName==='街机厅', {cur:st.current,senpai:st.senpaiLocId});
  check('lastMapSync records chat source/label/from/to', st.lastMapSync && st.lastMapSync.source==='对话' && st.lastMapSync.to==='arcade' && st.lastMapSync.from==='home' && st.lastMapSync.moved===true && st.lastMapSync.label==='街机厅', st.lastMapSync);
  check('senpaiSync active & follow', st.senpaiSync && st.senpaiSync.locId==='arcade' && st.senpaiSync.follow===true && st.senpaiSync.until>Date.now(), st.senpaiSync);
  check('activity updated by chat (打音游)', st.activity==='打音游', st.activity);
  check('lastLocationEvent records chat location', st.lastLocationEvent.indexOf('街机厅')>=0 && st.lastLocationEvent.indexOf('对话')>=0, st.lastLocationEvent);
  check('world.json saved current=arcade', (await worldCurrent(page))==='arcade');
  check('UI lines show arcade sync', ui.stMapSync.indexOf('当前地点：街机厅')>=0 && ui.stMapSync.indexOf('先輩：街机厅（同行）')>=0 && ui.stLoc.indexOf('先輩现在：街机厅')>=0 && ui.mapLine.indexOf('地图同步：')>=0 && ui.sched.indexOf('先輩現在：街机厅')>=0, {a:ui.stMapSync,b:ui.stLoc,c:ui.sched});
  check('system prompt includes map sync + 当前地点 街机厅', ui.prompt.indexOf('地图同步：当前地点：街机厅')>=0 && ui.prompt.indexOf('当前地点：街机厅')>=0, ui.prompt.substr(ui.prompt.indexOf('地图同步'),60));
  // bot text sync: senpai mentions park, player stays
  const b1=await page.evaluate(()=>window.YJSP_V34.syncFromConversation('先輩は公園にいるよ','bot'));
  st=await state(page);
  check('bot text moves only senpai to park', b1 && b1.ok && st.current==='arcade' && st.senpaiLocId==='park' && st.senpaiSync.source==='对话·先輩', {cur:st.current,senpai:st.senpaiLocId,src:st.senpaiSync&&st.senpaiSync.source});
  // /go and /where
  await page.fill('#chatInput','/go 温泉'); await page.press('#chatInput','Enter'); await page.waitForTimeout(300);
  st=await state(page);
  let bots=await page.evaluate(()=>[...document.querySelectorAll('#chatList .msg.bot')].map(m=>m.textContent));
  let last=bots[bots.length-1]||'';
  check('/go 温泉 moves both to onsen', st.current==='onsen' && st.senpaiLocId==='onsen' && st.lastMapSync.source==='指令 /go' && st.lastMapSync.to==='onsen' && last.indexOf('已同步到「温泉旅馆」')>=0, {cur:st.current,src:st.lastMapSync&&st.lastMapSync.source,last:last.slice(0,70)});
  await page.fill('#chatInput','/where'); await page.press('#chatInput','Enter'); await page.waitForTimeout(250);
  bots=await page.evaluate(()=>[...document.querySelectorAll('#chatList .msg.bot')].map(m=>m.textContent));
  last=bots[bots.length-1]||'';
  check('/where reports current + senpai location', last.indexOf('当前地点：温泉旅馆')>=0 && last.indexOf('先輩：温泉旅馆')>=0, last.slice(0,120));
  await page.fill('#chatInput','/go 不存在的地方'); await page.press('#chatInput','Enter'); await page.waitForTimeout(250);
  bots=await page.evaluate(()=>[...document.querySelectorAll('#chatList .msg.bot')].map(m=>m.textContent));
  last=bots[bots.length-1]||'';
  check('/go unknown place gives helpful list', last.indexOf('没有识别到地点')>=0 && last.indexOf('温泉旅馆')>=0, last.slice(0,90));
  check('S2 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S3: general actions → map sync + schedule override */
{
  log('\n== S3 general actions sync ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  await page.locator('#generalActions .action-btn[data-action="arcade"]').click(); await page.waitForTimeout(400);
  let st=await state(page), res=await page.textContent('#generalActionResult');
  check('arcade action moves both to arcade', st.current==='arcade' && st.senpaiLocId==='arcade' && st.lastMapSync && st.lastMapSync.source.indexOf('一般行动')===0 && st.lastMapSync.label==='一起打音游' && res.indexOf('一起打音游')>=0, {cur:st.current,src:st.lastMapSync&&st.lastMapSync.source,label:st.lastMapSync&&st.lastMapSync.label});
  check('instant action creates no ongoing & world saved arcade', (await page.evaluate(()=>window.YJSP_V31.ongoing()===null)) && (await worldCurrent(page))==='arcade');
  // onsen action (instant, no ongoing duration)
  await page.locator('#generalActions .action-btn[data-action="onsen"]').click(); await page.waitForTimeout(400);
  st=await state(page);
  check('onsen action moves both to onsen', st.current==='onsen' && st.senpaiLocId==='onsen' && st.lastMapSync.label==='泡温泉' && st.lastMapSync.to==='onsen', {cur:st.current,label:st.lastMapSync&&st.lastMapSync.label});
  // hug stays at current but senpai sync source updates
  await page.locator('#generalActions .action-btn[data-action="hug"]').click(); await page.waitForTimeout(400);
  st=await state(page);
  check('hug keeps location, senpaiSync reason = 与后辈拥抱', st.current==='onsen' && st.senpaiLocId==='onsen' && st.senpaiSync && st.senpaiSync.source==='一般行动·拥抱' && st.senpaiSync.reasonLabel==='与后辈拥抱', st.senpaiSync);
  // tea moves to cafe
  await page.locator('#generalActions .action-btn[data-action="tea"]').click(); await page.waitForTimeout(400);
  st=await state(page);
  check('tea action moves both to cafe', st.current==='cafe' && st.senpaiLocId==='cafe' && st.lastMapSync.label==='喂红茶' && st.lastMapSync.source==='一般行动·喂红茶', {cur:st.current,label:st.lastMapSync&&st.lastMapSync.label});
  const ui1=await page.evaluate(()=>({s:document.querySelector('#stMapSync').textContent, m:document.querySelector('#mapSyncLine').textContent}));
  check('UI sync lines update to cafe', ui1.s.indexOf('当前地点：红茶馆')>=0 && ui1.m.indexOf('一般行动·喂红茶')>=0, ui1.m);
  // solo senpai activity sync
  await page.evaluate(()=>{ window.YJSP_V34.clearSenpaiSync(); window.YJSP_V34.syncSenpaiActivity('吃拉面',{source:'测试'}); });
  st=await state(page);
  const ui2=await page.evaluate(()=>window.YJSP_V34.mapSummary());
  check('solo senpai activity moves only senpai to ramen', st.current==='cafe' && st.senpaiLocId==='ramen' && st.senpaiName==='拉面屋' && st.senpaiSync.reasonLabel==='吃拉面', {cur:st.current,senpai:st.senpaiLocId});
  check('summary shows senpai at ramen while player at cafe', ui2.indexOf('当前地点：红茶馆')>=0 && ui2.indexOf('先輩：拉面屋（吃拉面）')>=0, ui2);
  // schedule override while senpai sync active
  const ov=await page.evaluate(()=>window.YJSP_V28.updateSchedulePosition({speed:12}));
  st=await state(page);
  check('schedule update respects senpaiSync override', ov && ov.synced===true && ov.locationId==='ramen' && st.senpaiLocId==='ramen', ov);
  const after=await page.evaluate(()=>{ window.YJSP_V34.clearSenpaiSync(); var r=window.YJSP_V28.updateSchedulePosition({speed:12}); return {r:r, sync:window.YJSP_V34.state().senpaiSync, loc:window.YJSP_V34.state().senpaiLocId}; });
  check('after clear, schedule resumes (not synced flag)', after.sync===null && after.r && after.r.synced!==true, {r:after.r,loc:after.loc});
  check('S3 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S4: date itinerary sync across stops */
{
  log('\n== S4 date sync ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{favor:900})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  await page.click('#btnDateAutoPlan'); await page.waitForTimeout(150);
  const plan=await page.evaluate(()=>window.YJSP_V33.plan());
  check('auto plan 3 stops, next stop is not shrine', plan.length===3 && plan[1]!=='shrine', plan);
  await page.click('#btnDateStart'); await page.waitForTimeout(350);
  let st=await state(page);
  check('date start syncs senpai at current with hold & follow', st.senpaiSync && st.senpaiSync.source==='约会' && st.senpaiSync.follow===true && st.senpaiSync.locId==='home', st.senpaiSync);
  for(let i=0;i<14;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d||d.index>=1) break; const b=page.locator('#btnDateGoNext'); if(!(await b.count())||await b.isDisabled()) break; await b.click(); await page.waitForTimeout(150); }
  st=await state(page);
  const d1=await page.evaluate(()=>window.YJSP_V33.dateState());
  check('first stop arrival: player & senpai at stop, source 约会同行', d1.index===1 && st.current===plan[0] && st.senpaiLocId===plan[0] && st.senpaiSync.source==='约会同行' && st.senpaiSync.follow===true, {idx:d1.index,cur:st.current,senpai:st.senpaiLocId,src:st.senpaiSync&&st.senpaiSync.source});
  check('mapMoveTo recorded lastMapSync 手动移动', st.lastMapSync && st.lastMapSync.source==='手动移动' && st.lastMapSync.to===plan[0], st.lastMapSync);
  // chat during date moves both to shrine (not the next stop) — chat input lives in home view
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(150);
  await page.fill('#chatInput','我们去神社看看吧'); await page.press('#chatInput','Enter'); await page.waitForTimeout(900);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  st=await state(page);
  check('chat during date moves player+senpai to shrine', st.current==='shrine' && st.senpaiLocId==='shrine' && st.lastMapSync.source==='对话' && st.lastMapSync.label==='神社', {cur:st.current,label:st.lastMapSync&&st.lastMapSync.label});
  const dmid=await page.evaluate(()=>window.YJSP_V33.dateState());
  check('date still active after chat detour', dmid && dmid.active===true && dmid.index===1, {idx:dmid&&dmid.index});
  // continue to finish
  for(let i=0;i<60;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d||d.itineraryDone) break; const b=page.locator('#btnDateGoNext'); if(!(await b.count())||await b.isDisabled()) break; await b.click(); await page.waitForTimeout(120); }
  st=await state(page);
  const ddone=await page.evaluate(()=>window.YJSP_V33.dateState());
  check('date completes with senpai following at final stop', ddone.itineraryDone===true && st.current===plan[2] && st.senpaiLocId===plan[2] && st.senpaiSync.follow===true, {idx:ddone.index,cur:st.current,senpai:st.senpaiLocId});
  // end date → senpai goes home, summary kept
  await page.click('#btnDateEnd'); await page.waitForTimeout(350);
  st=await state(page);
  const ui=await page.evaluate(()=>({date:document.querySelector('#mapDateState').textContent, sync:document.querySelector('#stMapSync').textContent}));
  check('end date sends senpai home (sync source 送后辈回家)', st.senpaiLocId==='home' && st.senpaiSync && st.senpaiSync.source==='活动·送后辈回家' && st.senpaiSync.follow===false && st.current===plan[2], {senpai:st.senpaiLocId,src:st.senpaiSync&&st.senpaiSync.source,cur:st.current});
  check('date summary & sync line shown', ui.date.indexOf('上次约会：行程 3/3 站')>=0 && ui.sync.indexOf('先輩：野獃邸')>=0, ui.date.slice(0,60));
  check('S4 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S5: location action sync & sex sync */
{
  log('\n== S5 location action + sex sync ==');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{confessed:true}), stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'cafe'}); }); await page.waitForTimeout(150);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(350);
  let st=await state(page);
  const pr=await page.evaluate(()=>window.YJSP_V34.prompt());
  check('location action syncs senpai present at cafe & event', st.current==='cafe' && st.senpaiLocId==='cafe' && st.senpaiSync.source.indexOf('地点行动')===0 && st.lastLocationEvent.indexOf('红茶馆')>=0, {src:st.senpaiSync&&st.senpaiSync.source,ev:st.lastLocationEvent});
  check('prompt shows 地点行动 location', pr.indexOf('当前地点：红茶馆')>=0 && pr.indexOf('最近地点事件：红茶馆')>=0, pr.substr(pr.indexOf('最近地点事件'),40));
  // sex sync
  await page.evaluate(()=>{ window.YJSP_V34.syncMapTo('lovehotel',{source:'测试'}); });
  const sex=await page.evaluate(()=>{ var r=window.YJSP_V33.startSex({placeName:'Love Hotel'}); var s=window.YJSP_V34.state(); return {r:r, cur:s.current, senpai:s.senpaiLocId, sync:s.senpaiSync}; });
  check('startSex syncs senpai at current with source 与后辈做爱', sex.r===true && sex.cur==='lovehotel' && sex.senpai==='lovehotel' && sex.sync && sex.sync.source==='与后辈做爱' && sex.sync.follow===true, {r:sex.r,sync:sex.sync&&sex.sync.source});
  await page.evaluate(()=>{ window.YJSP_V33.setSexAllowed(false); });
  const sexOff=await page.evaluate(()=>({gate:window.YJSP_V33.sexGate(), active:(JSON.parse(localStorage.getItem('yjsp.stats.v1')).sex||{}).active}));
  check('sex off still works with map sync (aborts event)', sexOff.gate.setting===false && sexOff.active===false, sexOff.gate);
  check('S5 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S6: chunked map — sync loads target chunk & updates manifest */
{
  log('\n== S6 chunked map sync ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'}));
  const bc=await page.evaluate(()=>JSON.parse(window.YJSP_MAP_SDK.handle({op:'build_chunks', gridSize:3, name:'chunk-sync-test'})));
  await page.waitForTimeout(300);
  check('chunked map created with >1 chunks', bc.ok && bc.chunks>1, {chunks:bc.chunks,locations:bc.locations,loaded:bc.loadedChunks});
  const target=await page.evaluate(()=>{
    var info=JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'}));
    var man=JSON.parse(window.__map['manifest.json']);
    var loaded={}; (info.loadedIds||[]).forEach(function(x){loaded[x]=true;});
    var cids=Object.keys(man.chunks);
    for(var i=0;i<cids.length;i++){
      if(loaded[cids[i]]) continue;
      var ch=JSON.parse(window.__map[cids[i]+'.json']||window.__map[man.chunks[cids[i]].file]||'null');
      if(ch && ch.locations && ch.locations.length){ var l=ch.locations[0]; return {id:l.id,name:l.name,type:l.type,chunk:cids[i],info:info}; }
    }
    return null;
  });
  check('found an unloaded chunk target', !!target, target && {id:target.id,name:target.name,chunk:target.chunk,chunks:target.info.chunks,loaded:(target.info.loadedIds||[]).length});
  if(target){
    await page.fill('#chatInput','我们去'+target.name+'吧'); await page.press('#chatInput','Enter'); await page.waitForTimeout(950);
    const st=await state(page);
    const info2=await page.evaluate(()=>JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'})));
    const man2=await page.evaluate(()=>JSON.parse(window.__map['manifest.json']));
    check('chat to unloaded chunk target moves map & loads chunk', st.current===target.id && st.currentName===target.name && info2.loadedIds.indexOf(target.chunk)>=0, {cur:st.current,name:st.currentName,loaded:info2.loadedIds});
    check('chunked manifest current persisted', man2.current===target.id && man2.currentChunk===target.chunk, {cur:man2.current,chunk:man2.currentChunk});
  }
  check('S6 no errors', errors.length===0, errors);
  await page.context().close();
}

/* S7: rebuild default 42-location map */
{
  log('\n== S7 rebuild default map ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'}));
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'build_chunks', gridSize:3, name:'chunk-sync-test'}));
  await page.waitForTimeout(200);
  const rb=await page.evaluate(()=>{
    var b={keys:Object.keys(window.__map),bin:Object.keys(window.__bin)};
    var r=window.YJSP_V34.rebuildDefaultMap();
    var a={keys:Object.keys(window.__map),bin:Object.keys(window.__bin)};
    return {r:r,b:b,a:a,info:JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'})),state:window.YJSP_V34.state(),hasBtn:!!document.querySelector('#btnMapRebuildDefault')};
  });
  check('before rebuild: multiple chunks', rb.b.keys.filter(k=>k.indexOf('chunks/')===0).length>1, {chunks:rb.b.keys.filter(k=>k.indexOf('chunks/')===0).length,baked:rb.b.bin.length});
  check('rebuild_default_map returns 49 locations / 1 chunk / 1 baked', rb.r.ok && rb.r.locations===49 && rb.r.chunks===1 && rb.r.baked===1, rb.r);
  check('info after rebuild: 49 locations, 1 chunk, 1 baked (GMB)', rb.info.totalLocations===49 && rb.info.chunks===1 && rb.info.bakedChunks===1 && rb.info.current==='home', {total:rb.info.totalLocations,chunks:rb.info.chunks,baked:rb.info.bakedChunks,current:rb.info.current});
  check('old chunk/baked files removed, new ones present', rb.a.keys.filter(k=>k.indexOf('chunks/')===0).join(',')==='chunks/g_0_0.json' && rb.a.keys.indexOf('manifest.json')>=0 && rb.a.bin.filter(k=>k.indexOf('baked/')===0).join(',')==='baked/g_0_0.gmb', {keys:rb.a.keys,bin:rb.a.bin});
  check('rebuild resets senpai sync & home current', rb.state.current==='home' && rb.state.senpaiLocId==='home' && rb.state.senpaiSync===null, {cur:rb.state.current,senpai:rb.state.senpaiLocId});
  check('hub rebuild button exists in DOM', rb.hasBtn, rb.hasBtn);
  check('S7 no errors', errors.length===0, errors);
  await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
