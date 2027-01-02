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





/* N1: next steps card, action follow-up, outfit synergy, location→lust, ongoing/sex handoff */
{
  log('\n== N1 interaction flow ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{desire:90})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(180);
  const n0=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#nextStepsCard')).display,text:document.querySelector('#nextStepsText').textContent,btns:[...document.querySelectorAll('#nextStepsActions button[data-next-step]')].map(b=>b.getAttribute('data-next-step')),steps:window.YJSP_V310.nextSteps().map(s=>s.kind)}));
  check('next steps card visible with default suggestions + status line', n0.disp==='block' && n0.btns.includes('chat_invite') && (n0.btns.includes('gift_open')||n0.btns.includes('fest_gift')) && n0.text.indexOf('模型健康：未检测')>=0, {btns:n0.btns,text:n0.text.slice(0,60)});
  await page.locator('#generalActions .action-btn[data-action="pat"]').click(); await page.waitForTimeout(220);
  const a1=await page.evaluate(()=>({la:window.YJSP_V310.lastAction(),btns:[...document.querySelectorAll('#nextStepsActions button[data-next-step]')].map(b=>b.getAttribute('data-next-step')),text:document.querySelector('#nextStepsText').textContent}));
  check('general action records lastActionResult & exposes ask_last in next steps', a1.la && a1.la.source==='general' && a1.la.label==='摸头' && a1.la.text.indexOf('摸头')>=0 && a1.btns.includes('ask_last') && a1.text.indexOf('最近行动：摸头')>=0, {la:a1.la&&{src:a1.la.source,label:a1.la.label},btns:a1.btns});
  const f0=await getStats(page);
  await page.locator('#nextStepsActions button[data-next-step="ask_last"]').click(); await page.waitForTimeout(150);
  const a2=await page.evaluate(()=>({last:[...document.querySelectorAll('#chatList .msg')].slice(-1)[0].textContent,vn:window.YJSP_VN.state().source,la:window.YJSP_V310.lastAction()}));
  const f1=await getStats(page);
  check('ask_last sends contextual chat pair, updates VN, adds favor, keeps action context', a2.last.indexOf('悪くない')>=0 && a2.vn==='chat' && f1.favor>f0.favor && a2.la&&a2.la.label==='摸头', {last:a2.last.slice(-40),vn:a2.vn,dFavor:f1.favor-f0.favor});
  // outfit synergy: maid at cafe
  await page.evaluate(()=>{ var Y=window.YJSP_V35; if(Y.changeAvatar) Y.changeAvatar('event_maid',{source:'test'}); else if(Y.setAvatar) Y.setAvatar('event_maid'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'cafe'}); });
  const sy=await page.evaluate(()=>({s:window.YJSP_V310.synergy('cafe'),cur:window.YJSP_V35.current().id}));
  check('outfit scene synergy detects maid × cafe', sy.cur==='event_maid' && sy.s && sy.s.label==='女仆装' && sy.s.fx.trust===2, {cur:sy.cur,s:sy.s&&sy.s.label});
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(180);
  const favBefore=await getStats(page);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  const cafe=await page.evaluate(()=>({info:document.querySelector('#mapEventInfo').textContent,la:window.YJSP_V310.lastAction()}));
  const favAfter=await getStats(page);
  check('location action appends outfit synergy & records lastActionResult(location)', cafe.info.indexOf('服装契合 · 女仆装')>=0 && cafe.info.indexOf('红茶馆里的女仆装格外合拍')>=0 && cafe.la && cafe.la.source==='location' && cafe.la.label.indexOf('红茶馆')>=0 && favAfter.favor>favBefore.favor, {info:cafe.info.slice(0,80),la:cafe.la&&cafe.la.source});
  // location sensitive action unlocks lust with homewear
  await page.evaluate(()=>{ var Y=window.YJSP_V35; if(Y.changeAvatar) Y.changeAvatar('standee_homewear',{source:'test'}); window.YJSP_MAP_SDK.handle({op:'set_current', id:'home'}); window.YJSP_V38.setDesire(110); });
  await page.waitForTimeout(260);
  await page.locator('#mapActions .action-btn', { hasText: '一起发呆' }).click(); await page.waitForTimeout(380);
  const locLust=await page.evaluate(()=>({lp:window.YJSP_V38.state(),la:window.YJSP_V310.lastAction(),info:document.querySelector('#mapEventInfo').textContent,steps:window.YJSP_V310.nextSteps().map(s=>s.kind),text:document.querySelector('#nextStepsText').textContent}));
  check('location sensitive action unlocks lust progression (instantUnlocked) & records location action', locLust.lp.instantUnlocked===true && locLust.la && locLust.la.source==='location' && locLust.info.indexOf('服装契合 · 宅家连体衣')>=0, {unlocked:locLust.lp.instantUnlocked,la:locLust.la&&locLust.la.label,info:locLust.info.slice(0,50)});
  // instant actions never create ongoing activity / duration
  const inst=await page.evaluate(()=>({og:window.YJSP_V31.ongoing(), stored:!!(JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').ongoing)}));
  check('instant general/location actions create no ongoing activity or duration', inst.og===null && inst.stored===false, inst);
  // explicit ongoing activity (chat invite style) must remain untouched by instant actions
  await page.evaluate(()=>{ window.YJSP_V31.start({id:'test_ongoing', label:'一起喝红茶', activity:'喝红茶', durationMin:15, perMin:{mood:0.3, trust:0.2}, source:'聊天邀请'}); });
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(160);
  const beforeJoin=await getStats(page);
  await page.locator('#generalActions .action-btn[data-action="pat"]').click(); await page.waitForTimeout(190);
  const afterPat=await getStats(page);
  const stepsOng=await page.evaluate(()=>window.YJSP_V310.nextSteps().map(s=>s.kind));
  check('instant action leaves existing ongoing unchanged & next steps exposes chat_join', afterPat.ongoing && beforeJoin.ongoing && afterPat.ongoing.id==='test_ongoing' && afterPat.ongoing.endsAt===beforeJoin.ongoing.endsAt && stepsOng.includes('chat_join'), {og:afterPat.ongoing&&afterPat.ongoing.id,steps:stepsOng});
  if(stepsOng.includes('chat_join')){
    await page.locator('#nextStepsActions button[data-next-step="chat_join"]').click(); await page.waitForTimeout(170);
  }
  const afterJoin=await getStats(page);
  check('next steps rail includes ongoing join and reduces remaining time', afterJoin.ongoing && beforeJoin.ongoing && afterJoin.ongoing.endsAt < beforeJoin.ongoing.endsAt - 30000, {hasOngoing:!!afterJoin.ongoing,dEnd:beforeJoin.ongoing&&afterJoin.ongoing?beforeJoin.ongoing.endsAt-afterJoin.ongoing.endsAt:0});
  // ongoing completion handoff
  const comp=await page.evaluate(()=>{ var og=window.YJSP_V310.ongoing(); window.YJSP_V310.completeOngoing(og); return {done:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').lastOngoingDone,la:window.YJSP_V310.lastAction(),vn:window.YJSP_VN.state().source,steps:window.YJSP_V310.nextSteps().map(s=>s.kind),text:document.querySelector('#nextStepsText').textContent}; });
  check('ongoing completion writes handoff (lastOngoingDone, lastActionResult, VN action, next steps ask_last)', comp.done && comp.done.label && comp.la && comp.la.source==='ongoing' && comp.vn==='action' && comp.text.indexOf('上次完成：')>=0 && comp.steps.includes('ask_last'), {done:comp.done&&comp.done.label,la:comp.la&&comp.la.source,vn:comp.vn});
  // finish sex resets lust and hands off
  const sex=await page.evaluate(()=>{ window.YJSP_V33.startSex({placeName:'红茶馆'}); var active=!!(JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').sex||{}).active; window.YJSP_V310.finishSex(); var s=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {active:active,sexNull:!s.sex,la:window.YJSP_V310.lastAction(),lp:window.YJSP_V38.state().state,vn:window.YJSP_VN.state().source,text:document.querySelector('#nextStepsText').textContent,steps:window.YJSP_V310.nextSteps().map(x=>x.kind)}; });
  check('finish sex resets lust state & handoff to chat/next action', sex.active===true && sex.sexNull===true && sex.la && sex.la.source==='sex' && sex.lp==='idle' && sex.vn==='chat' && sex.text.indexOf('最近行动：与后辈做爱')>=0 && sex.steps.includes('ask_last'), {active:sex.active,sexNull:sex.sexNull,la:sex.la&&sex.la.source,steps:sex.steps});
  check('N1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
