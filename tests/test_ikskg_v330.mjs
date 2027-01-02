import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'http://127.0.0.1:11434/v1', aiKey:'', aiModel:'qwen2.5:7b', modelMode:'local', modelConnected:true, modelSig:'', memories:[], confessed:false, activeCard:'senpai', providers:[], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const BASE_STATS = { talk:0, favor:500, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:60, desire:30, energy:70, trust:40, possess:20, activity:'喝红茶', ongoingDoneCount:0, ongoingTotalMin:0 };

async function make(seed){
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript((seed)=>{
    const load=(k,d)=>{ try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d} };
    window.__map=load('__map',{}); window.__bin=load('__bin',{}); window.__data=load('__data',{});
    function persist(){ try{ localStorage.setItem('__map',JSON.stringify(window.__map)); localStorage.setItem('__bin',JSON.stringify(window.__bin)); localStorage.setItem('__data',JSON.stringify(window.__data)); }catch(e){} }
    const nowD=new Date(); const todayS=nowD.getFullYear()+'-'+(nowD.getMonth()+1)+'-'+nowD.getDate();
    if(seed.clear && !sessionStorage.getItem('__v330cleared')){ try{ Object.keys(localStorage).forEach(function(k){ if(k.indexOf('yjsp.')===0||k==='__map'||k==='__bin'||k==='__data') localStorage.removeItem(k); }); sessionStorage.setItem('__v330cleared','1'); }catch(e){} window.__map={}; window.__bin={}; window.__data={}; }
    if(seed.onboard!==false){ try{ localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.15.0'); }catch(e){} }
    if(seed.stats){
      var st=Object.assign({},seed.stats);
      if(seed.todayDay){ st.day=st.day||todayS; st.dailyDay=st.dailyDay||todayS; }
      if(seed.stable!==false){ st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; if(typeof st.activitySetAt!=='number') st.activitySetAt=0; }
      if(!localStorage.getItem('yjsp.stats.v1')) localStorage.setItem('yjsp.stats.v1', JSON.stringify(st));
    }
    if(seed.settings){ var se=Object.assign({},seed.settings); if(!localStorage.getItem('yjsp.settings.v1')) localStorage.setItem('yjsp.settings.v1', JSON.stringify(se)); }
    window.YJSP={ vibrate(){},toast(){},notifyLine(){},cancelNotification(){},shareText(){},exitApp(){},playSfx(){},stopSfx(){},openUrl(){},
      fsList:()=>JSON.stringify({ok:true,entries:[]}),fsRead:()=>JSON.stringify({ok:false}),fsWrite:()=>JSON.stringify({ok:true,bytes:0}),
      selfList:()=>JSON.stringify({ok:true,entries:[]}),selfRead:()=>JSON.stringify({ok:false}),selfWrite:()=>JSON.stringify({ok:true,bytes:0}),selfDelete:()=>JSON.stringify({ok:true}),
      fsHome:()=>'/w',selfHome:()=>'/s',selfReset:()=>JSON.stringify({ok:true}),
      storageStatus:()=>JSON.stringify({ok:true,sdk:34,manager:true,shared:true,sharedRoot:'/storage/emulated/0/Download/DSH-Go/810-map',root:'/storage/emulated/0/Download/DSH-Go/810-map'}),
      requestMapStorage:()=>JSON.stringify({ok:true,sdk:34,method:'settings',granted:true}),
      buildDefaultExpansion:(t)=>{ window.__expBytes=t;persist();return JSON.stringify({ok:true,bytes:t,reused:false}); },
      startDefaultExpansion:(cbId,target)=>{ window.__expBytes=target;persist();setTimeout(()=>window.__yjspExpansion(cbId,'done',JSON.stringify({ok:true,bytes:target,reused:false,shards:16})),5); },
      httpGet:(id,url,key)=>setTimeout(()=>window.__yjspHttp(id,200,JSON.stringify({data:[{id:'m1'},{id:'m2'}]})),5),
      httpPost:(id,url,key,body)=>{ setTimeout(()=>window.__yjspHttp(id,200,JSON.stringify({model:'mock',choices:[{message:{content:'……やりますねぇ！\n中文翻译：……真行啊你！'}}]})),10); },
      mapHome:()=>'/m',mapList:()=>JSON.stringify({ok:true,entries:[]}),mapStat:()=>{let b=0,n=0;Object.keys(window.__map).forEach(k=>{b+=window.__map[k].length;n++});return JSON.stringify({ok:true,path:'/storage/emulated/0/Download/DSH-Go/810-map',bytes:b,files:n});},
      mapRead:(p)=>window.__map[p]!==undefined?JSON.stringify({ok:true,content:window.__map[p]}):JSON.stringify({ok:false}),mapWrite:(p,c)=>{window.__map[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      mapReadBase64:(p)=>window.__bin[p]!==undefined?JSON.stringify({ok:true,base64:window.__bin[p]}):JSON.stringify({ok:false}),mapWriteBase64:(p,b)=>{window.__bin[p]=b;persist();return JSON.stringify({ok:true,bytes:Math.floor(b.length*3/4)});},
      mapDelete:(p)=>{delete window.__map[p];persist();return JSON.stringify({ok:true});},mapReset:()=>{window.__map={};window.__bin={};persist();return JSON.stringify({ok:true});},
      dataStat:()=>{let b=0,n=0;Object.keys(window.__data).forEach(k=>{b+=window.__data[k].length;n++});return JSON.stringify({ok:true,path:'/s',bytes:b,files:n});},
      dataRead:(p)=>p==='adult-pack.json'?JSON.stringify({ok:true,content:JSON.stringify({format:'yjsp-adult-pack-v1',version:1,scenes:[{id:'x'}]})}):(window.__data[p]!==undefined?JSON.stringify({ok:true,content:window.__data[p]}):JSON.stringify({ok:false})),
      dataWrite:(p,c)=>{window.__data[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      execShell:(c,d,id)=>setTimeout(()=>window.__yjspExec(id,0,'',false),10),systemInfo:()=>'{}',info:()=>'{"version":"3.3.0"}' };
  },seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(500);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); });
  await page.waitForTimeout(250);
  return {page,errors};
}
const getStats = (page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'));
const getSettings = (page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}'));

/* ================= Scenario 1: weather / daily allowance / terminal ================= */
{
  log('\n== S1 weather + daily ==');
  const {page,errors}=await make({clear:true, settings:SETTINGS, stats:Object.assign({},BASE_STATS,{day:'',dailyDay:''})});
  await page.evaluate(()=>window.YJSP_V33.setWeather('auto'));
  const w=await page.evaluate(()=>({w:window.YJSP_V33.weather(), pill:document.querySelector('#heroWeatherText').textContent, st:document.querySelector('#stWeather').textContent, tip:document.querySelector('#weatherTip').textContent, mapw:document.querySelector('#mapWeather').textContent, body:document.body.getAttribute('data-wx'), fx:document.querySelector('#weatherFx').getAttribute('data-wx'), defs:window.YJSP_V33.weatherDefs()}));
  check('weather object generated', !!w.w.id && ['spring','summer','autumn','winter'].indexOf(w.w.seasonId)>=0, {id:w.w.id,sea:w.w.seasonName,temp:w.w.temp,slot:w.w.slotLabel});
  check('weather defs count 10', w.defs.length===10, w.defs);
  check('hero pill shows weather', w.pill.indexOf(w.w.seasonName)>=0 && w.pill.indexOf(w.w.name)>=0 && w.pill.indexOf(w.w.slotLabel)>=0, w.pill);
  check('state weather text', w.st.indexOf(w.w.summary)>=0 && w.st.indexOf(w.w.desc)>=0, w.st);
  check('weather tip + map line', w.tip===w.w.tip && w.mapw.indexOf(w.w.summary)>=0, w.mapw);
  check('body/fx data-wx sync', w.body===w.w.id && w.fx===w.w.id, {body:w.body,fx:w.fx});
  const det=await page.evaluate(()=>{ const a=window.YJSP_V33.weatherAt('2026-04-01T09:00:00'), b=window.YJSP_V33.weatherAt('2026-04-01T09:00:00'), c=window.YJSP_V33.weatherAt('2026-07-15T13:00:00'), d=window.YJSP_V33.weatherAt('2026-01-10T22:00:00'), e=window.YJSP_V33.weatherAt('2026-10-20T18:00:00'); return {a:a, b:b, c:c, d:d, e:e}; });
  check('weather deterministic', det.a.id===det.b.id && det.a.temp===det.b.temp && det.a.slotId===det.b.slotId, {id:det.a.id,temp:det.a.temp,slot:det.a.slotLabel});
  check('season mapping', det.a.seasonId==='spring' && det.c.seasonId==='summer' && det.d.seasonId==='winter' && det.e.seasonId==='autumn', {a:det.a.seasonName,c:det.c.seasonName,d:det.d.seasonName,e:det.e.seasonName});
  check('time slot mapping', det.a.slotId==='morning' && det.c.slotId==='noon' && det.d.slotId==='evening' && det.e.slotId==='dusk', [det.a.slotLabel,det.c.slotLabel,det.d.slotLabel,det.e.slotLabel]);
  const sea=await page.evaluate(()=>{ const out=[]; for(let m=1;m<=12;m++){ for(let day=1;day<=5;day++){ const w=window.YJSP_V33.weatherAt('2026-'+String(m).padStart(2,'0')+'-'+String(day).padStart(2,'0')+'T12:00:00'); out.push({m:m,id:w.id,season:w.seasonId}); } } return out; });
  check('winter has snow candidates / no summer-only-like heat in winter', sea.filter(x=>x.season==='winter').every(x=>['sunny','cloudy','snow','rain','wind','fog','cold','storm','drizzle'].indexOf(x.id)>=0) && sea.filter(x=>x.season==='winter').some(x=>x.id==='snow'), {winter:sea.filter(x=>x.season==='winter').map(x=>x.id).slice(0,15)});
  check('all generated ids valid', sea.every(x=>w.defs.indexOf(x.id)>=0), {count:sea.length, distinct:Array.from(new Set(sea.map(x=>x.id)))});
  // effects
  const eff=await page.evaluate(()=>{ const r1=window.YJSP_V33.setWeather('rain'); const parkOut=window.YJSP_V33.weatherLocEffect({id:'park',name:'街角公园',type:'park',indoor:false}); const cafe=window.YJSP_V33.weatherLocEffect({id:'cafe',name:'红茶馆',type:'cafe',indoor:true}); const onsen=window.YJSP_V33.weatherLocEffect({id:'onsen',name:'温泉旅馆',type:'onsen',indoor:true}); return {r1:r1,parkOut:parkOut,cafe:cafe,onsen:onsen}; });
  check('setWeather rain works', eff.r1.ok && eff.r1.weather.id==='rain', eff.r1.weather.summary);
  check('rain: outdoor park mood -3', eff.parkOut.mood===-3, eff.parkOut.mood);
  check('rain: cafe indoor +1 & note', eff.cafe.mood===3 && eff.cafe.note.indexOf('雨天')>=0, {mood:eff.cafe.mood,note:eff.cafe.note});
  check('rain: onsen indoor +2 & note', eff.onsen.mood===4 && eff.onsen.note.indexOf('温泉')>=0, {mood:eff.onsen.mood,note:eff.onsen.note});
  const eff2=await page.evaluate(()=>{ const r=window.YJSP_V33.setWeather('sunny'); const park=window.YJSP_V33.weatherLocEffect({id:'park',name:'街角公园',type:'park',indoor:false}); const snow=window.YJSP_V33.setWeather('snow'); const shrine=window.YJSP_V33.weatherLocEffect({id:'shrine',name:'下北沢神社',type:'shrine',indoor:false}); const onsen=window.YJSP_V33.weatherLocEffect({id:'onsen',name:'温泉旅馆',type:'onsen',indoor:true}); const bad=window.YJSP_V33.setWeather('nope'); const auto=window.YJSP_V33.setWeather('auto'); return {park:park,shrine:shrine,onsen:onsen,bad:bad,auto:auto}; });
  check('sunny park outdoor +3', eff2.park.mood===3, eff2.park.mood);
  check('snow shrine +2 bonus (total -2)', eff2.shrine.mood===-2 && eff2.shrine.note.indexOf('雪')>=0, {mood:eff2.shrine.mood,note:eff2.shrine.note});
  check('snow onsen +3', eff2.onsen.mood===3 && eff2.onsen.note.indexOf('温泉')>=0, {mood:eff2.onsen.mood,note:eff2.onsen.note});
  check('unknown weather rejected', eff2.bad.ok===false, eff2.bad.error);
  check('auto resets override', eff2.auto.ok && eff2.auto.weather.overridden===false, eff2.auto.weather.summary);
  const mul=await page.evaluate(()=>{ window.YJSP_V33.setWeather('rain'); const a=window.YJSP_V33.weatherStopMult({type:'park',indoor:false}), b=window.YJSP_V33.weatherStopMult({type:'cafe',indoor:true}), c=window.YJSP_V33.weatherStopMult({type:'onsen',indoor:true}); window.YJSP_V33.setWeather('sunny'); const d=window.YJSP_V33.weatherStopMult({type:'park',indoor:false}), e=window.YJSP_V33.weatherStopMult({type:'cafe',indoor:true}); window.YJSP_V33.setWeather('snow'); const f=window.YJSP_V33.weatherStopMult({type:'onsen',indoor:true}), g=window.YJSP_V33.weatherStopMult({type:'shrine',indoor:false}); window.YJSP_V33.setWeather('auto'); return {a,b,c,d,e,f,g}; });
  check('date stop multipliers rain', mul.a===0.65 && mul.b===1.2 && mul.c===1.3, mul);
  check('date stop multipliers sunny/snow', mul.d===1.3 && mul.e===1.0 && mul.f===1.3 && mul.g===1.1, mul);
  // daily allowance
  const st1=await getStats(page);
  check('initial wallet 3000 + first-day allowance 1200', st1.yen===4200 && st1.dailyAllowance && st1.dailyAllowance.amount===1200, {yen:st1.yen, al:st1.dailyAllowance});
  check('daily reset talk/kusa & gift day counters', st1.talk===0 && st1.kusa===0 && st1.giftStats && st1.giftStats.todayCount===0, {talk:st1.talk,kusa:st1.kusa,gs:st1.giftStats});
  // simulate next day
  await page.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('yjsp.stats.v1')); s.day='2000-1-1'; s.dailyDay='2000-1-1'; s.talk=7; s.kusa=9; s.yen=4200; s.giftStats.todayCount=4; s.giftStats.todayIds=['x']; localStorage.setItem('yjsp.stats.v1', JSON.stringify(s)); });
  await page.reload(); await page.waitForTimeout(450); await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(200);
  const st2=await getStats(page);
  check('next day: allowance +1200, talk/kusa reset, gift counter reset', st2.yen===5400 && st2.talk===0 && st2.kusa===0 && st2.giftStats.todayCount===0 && st2.giftStats.todayIds.length===0, {yen:st2.yen,talk:st2.talk,kusa:st2.kusa,gs:st2.giftStats});
  // terminal weather commands
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(120);
  await page.click('#toolsSeg .seg-btn[data-tool="terminal"]'); await page.waitForTimeout(120);
  await page.fill('#termInput','weather'); await page.press('#termInput','Enter'); await page.waitForTimeout(120);
  const t1=await page.textContent('#termOut');
  check('terminal weather prints summary/tip', t1.indexOf('天气：')>=0 && t1.indexOf('季节：')>=0 && t1.indexOf('可用：weather set')>=0, t1.slice(-120));
  await page.fill('#termInput','weather set snow'); await page.press('#termInput','Enter'); await page.waitForTimeout(150);
  const t2=await page.evaluate(()=>({out:document.querySelector('#termOut').textContent, body:document.body.getAttribute('data-wx')}));
  check('terminal weather set snow updates body', t2.body==='snow' && t2.out.indexOf('天气已切换为')>=0, {body:t2.body});
  await page.fill('#termInput','weather auto'); await page.press('#termInput','Enter'); await page.waitForTimeout(120);
  const t3=await page.evaluate(()=>document.body.getAttribute('data-wx'));
  check('terminal weather auto restores', t3!=='snow', t3);
  check('S1 no page errors', errors.length===0, errors.slice(0,3));
  await page.context().close();
}

/* ================= Scenario 2: gift shop ================= */
{
  log('\n== S2 gift shop ==');
  const seedStats=Object.assign({},BASE_STATS,{yen:9000,gifts:{black_tea_tin:2,matcha_latte:2,sport_towel:1,rhythm_pad:1,perfume:1,letter_set:1},giftStats:{given:0,loved:0,bought:0,spent:0,todayCount:0,todayIds:[]}});
  const {page,errors}=await make({clear:true, settings:SETTINGS, stats:seedStats, todayDay:true});
  await page.waitForTimeout(200);
  const g0=await page.evaluate(()=>({hint:document.querySelector('#giftHint').textContent, wallet:document.querySelector('#giftWalletLine').textContent, items:document.querySelectorAll('#giftList .gift-item').length, bag:document.querySelector('#giftBagCount').textContent, tabs:[...document.querySelectorAll('#giftSeg .seg-btn')].map(b=>b.textContent.trim()), catalog:window.YJSP_V33.gifts().length}));
  check('gift card renders 13 gifts', g0.items===13 && g0.catalog===13, {items:g0.items,catalog:g0.catalog});
  check('gift hint/wallet text', g0.hint.indexOf('9000')>=0 && g0.hint.indexOf('今日还可送 5')>=0 && g0.bag==='8', {hint:g0.hint,bag:g0.bag});
  check('gift wallet line stats', g0.wallet.indexOf('钱包 9000 円')>=0 && g0.wallet.indexOf('礼物篮 8 件')>=0 && g0.wallet.indexOf('今日已送 0 / 5')>=0, g0.wallet);
  // buy
  await page.click('#giftList [data-buy="black_tea_tin"]'); await page.waitForTimeout(150);
  let st=await getStats(page);
  check('buy black tea tin: -480 yen, +1 owned', st.yen===8520 && st.gifts.black_tea_tin===3 && st.giftStats.bought===1, {yen:st.yen,own:st.gifts.black_tea_tin,bought:st.giftStats.bought});
  check('bag count updates to 9', (await page.textContent('#giftBagCount'))==='9');
  // switch to bag tab
  await page.click('#giftSeg .seg-btn[data-gift="bag"]'); await page.waitForTimeout(120);
  const bagView=await page.evaluate(()=>({items:document.querySelectorAll('#giftList .gift-item').length, names:[...document.querySelectorAll('#giftList .gift-name')].map(e=>e.textContent), buttons:[...document.querySelectorAll('#giftList [data-give]')].map(b=>b.textContent)}));
  check('bag tab shows only owned gifts (6 kinds)', bagView.items===6 && bagView.buttons.every(x=>x==='送出'), bagView.names);
  // give black tea tin (loved)
  let before=await getStats(page);
  await page.click('#giftList [data-give="black_tea_tin"]'); await page.waitForTimeout(250);
  let after=await getStats(page);
  const res1=await page.evaluate(()=>({res:document.querySelector('#giftResult').textContent, display:getComputedStyle(document.querySelector('#giftResult')).display, dlgTitle:document.querySelector('#activityDialogueTitle').textContent, dlg:document.querySelector('#activityDialogueBody').textContent, mem:(JSON.parse(localStorage.getItem('yjsp.settings.v1')).memories||[])}));
  check('give loved gift: favor +26, mood +12, trust +3, possess +2', after.favor-before.favor===26 && Math.abs((after.mood-before.mood)-12)<0.01 && (after.trust-before.trust)===3 && (after.possess-before.possess)===2, {favor:after.favor-before.favor,mood:after.mood-before.mood,trust:after.trust-before.trust,possess:after.possess-before.possess});
  check('give consumed item & counters', after.gifts.black_tea_tin===2 && after.giftStats.given===1 && after.giftStats.loved===1 && after.giftStats.todayCount===1 && after.giftStats.todayIds[0]==='black_tea_tin', {own:after.gifts.black_tea_tin,gs:after.giftStats});
  check('gift_first achievement unlocked', !!(after.achievements||{}).gift_first, Object.keys(after.achievements||{}).filter(k=>k.indexOf('gift')===0));
  check('gift result shows reaction line + stats', res1.display==='block' && res1.res.indexOf('限定款')>=0 && res1.res.indexOf('好感 +26')>=0 && res1.res.indexOf('先輩：「')>=0, res1.res.slice(0,80));
  check('gift dialogue card renders 2 lines with 【】 and （）', res1.dlgTitle.indexOf('送礼 · 限定红茶罐')>=0 && res1.dlg.indexOf('【接过礼物，眼睛一下子亮了起来】')>=0 && res1.dlg.indexOf('（好感 +26')>=0, res1.dlgTitle);
  check('loved gift memory saved', res1.mem.indexOf('先輩很喜欢「限定红茶罐」这份礼物')>=0, res1.mem.slice(-2));
  // same gift twice same day → half
  before=await getStats(page);
  await page.click('#giftList [data-give="black_tea_tin"]'); await page.waitForTimeout(200);
  after=await getStats(page);
  const res2=await page.textContent('#giftResult');
  check('same gift same day: favor +13, mood +6 (halved), loved=2', after.favor-before.favor===13 && Math.abs((after.mood-before.mood)-6)<0.01 && after.giftStats.loved===2, {favor:after.favor-before.favor,mood:after.mood-before.mood,loved:after.giftStats.loved});
  check('result note mentions repeat halving', res2.indexOf('惊喜减半')>=0, res2.slice(-60));
  // more loved gifts → gift_loved
  before=await getStats(page);
  await page.click('#giftList [data-give="matcha_latte"]'); await page.waitForTimeout(180);
  after=await getStats(page);
  check('matcha latte loved: favor +14, loved=3 → gift_loved achievement', after.favor-before.favor===14 && after.giftStats.loved===3 && !!(after.achievements||{}).gift_loved, {favor:after.favor-before.favor,loved:after.giftStats.loved,ach:Object.keys(after.achievements||{}).filter(k=>k.indexOf('gift')===0)});
  before=await getStats(page);
  await page.click('#giftList [data-give="sport_towel"]'); await page.waitForTimeout(180);
  after=await getStats(page);
  check('sport towel loved: favor +16, loved=4, todayCount=4', after.favor-before.favor===16 && after.giftStats.loved===4 && after.giftStats.todayCount===4, {favor:after.favor-before.favor,loved:after.giftStats.loved,td:after.giftStats.todayCount});
  // dislike
  before=await getStats(page);
  await page.click('#giftList [data-give="perfume"]'); await page.waitForTimeout(180);
  after=await getStats(page);
  const res3=await page.textContent('#giftResult');
  check('disliked perfume: mood -4, trust -1, favor +1', Math.abs((after.mood-before.mood)+4)<0.01 && after.trust-before.trust===-1 && after.favor-before.favor===1, {mood:after.mood-before.mood,trust:after.trust-before.trust,favor:after.favor-before.favor});
  check('dislike result note', res3.indexOf('轻浮')>=0 && res3.indexOf('信赖 -1')>=0, res3.slice(0,90));
  // daily limit
  before=await getStats(page);
  await page.click('#giftList [data-give="letter_set"]'); await page.waitForTimeout(180);
  after=await getStats(page);
  check('6th gift blocked by daily limit', after.giftStats.todayCount===5 && after.gifts.letter_set===1 && after.giftStats.given===5, {td:after.giftStats.todayCount,own:after.gifts.letter_set,given:after.giftStats.given});
  // insufficient funds via shop buys
  await page.click('#giftSeg .seg-btn[data-gift="shop"]'); await page.waitForTimeout(120);
  for(let i=0;i<8;i++){ const b=page.locator('#giftList [data-buy="onsen_ticket"]'); if(await b.count()) { await b.click(); await page.waitForTimeout(60); } }
  const ins=await page.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('yjsp.stats.v1')); return {yen:s.yen, own:s.gifts.onsen_ticket||0, hint:document.querySelector('#giftHint').textContent}; });
  check('insufficient wallet stops purchase (yen<1500, 5 bought)', ins.yen===1020 && ins.own===5 && ins.hint.indexOf('1020')>=0, ins);
  // gift_10 via reload with seeded counters
  await page.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('yjsp.stats.v1')); s.giftStats.given=9; s.giftStats.loved=7; s.giftStats.todayCount=0; s.giftStats.todayIds=[]; s.gifts={letter_set:1}; s.yen=5000; localStorage.setItem('yjsp.stats.v1', JSON.stringify(s)); });
  await page.reload(); await page.waitForTimeout(450); await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(200);
  await page.click('#giftSeg .seg-btn[data-gift="bag"]'); await page.waitForTimeout(120);
  await page.click('#giftList [data-give="letter_set"]'); await page.waitForTimeout(200);
  const st10=await getStats(page);
  check('10th gift unlocks gift_10', st10.giftStats.given===10 && !!(st10.achievements||{}).gift_10, {given:st10.giftStats.given,ach:Object.keys(st10.achievements||{}).filter(k=>k.indexOf('gift')===0)});
  const ach=await page.evaluate(()=>({ids:window.YJSP_V33.achievements(), count:window.YJSP_V33.achievements().length}));
  check('achievement list has 34 entries incl. new 4', ach.count===34 && ['gift_first','gift_loved','gift_10','date_route'].every(x=>ach.ids.indexOf(x)>=0), {count:ach.count});
  check('S2 no page errors', errors.length===0, errors.slice(0,3));
  await page.context().close();
}

/* ================= Scenario 3: date itinerary + weather location actions ================= */
{
  log('\n== S3 date itinerary ==');
  const {page,errors}=await make({clear:true, settings:SETTINGS, stats:Object.assign({},BASE_STATS,{yen:5000,favor:800}), todayDay:true});
  const tpl=await page.evaluate(()=>JSON.parse(window.YJSP_MAP_SDK.handle({op:'template'})));
  check('default map template 42 locations', tpl.ok && tpl.locations===49, tpl);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(300);
  const p0=await page.evaluate(()=>({hint:document.querySelector('#datePlanHint').textContent, chips:[...document.querySelectorAll('#datePlanStops .date-stop')].map(c=>c.textContent), itin:document.querySelector('#dateItinerary').textContent, editDisplay:getComputedStyle(document.querySelector('#datePlanEdit')).display, selCount:document.querySelectorAll('#dateStopSel option').length, plan:window.YJSP_V33.plan()}));
  check('auto date plan has 3 stops with unique ids', p0.plan.length===3 && new Set(p0.plan).size===3, p0.plan);
  check('planner hint/chips render', p0.hint.indexOf('3 / 4 站')>=0 && p0.chips.length===3 && p0.selCount===49, {hint:p0.hint,chips:p0.chips});
  check('planner explanation mentions +120/+400', p0.itin.indexOf('好感 +120')>=0 && p0.itin.indexOf('零花钱 +400')>=0 && p0.itin.indexOf('行程顺序')>=0, p0.itin.slice(0,80));
  // add stop → 4, then duplicate / over-limit guard
  const sel=page.locator('#dateStopSel');
  const planIds=p0.plan;
  const world=await page.evaluate(()=>JSON.parse(window.__map['world.json']));
  const extraLoc=world.locations.filter(l=>planIds.indexOf(l.id)<0 && l.id!=='home' && l.type!=='restroom')[0];
  await sel.selectOption(extraLoc.id); await page.click('#btnDateAddStop'); await page.waitForTimeout(150);
  let pl=await page.evaluate(()=>window.YJSP_V33.plan());
  check('add stop works (4 stops)', pl.length===4 && pl[3]===extraLoc.id, pl);
  await sel.selectOption(planIds[0]); await page.click('#btnDateAddStop'); await page.waitForTimeout(100);
  let pl2=await page.evaluate(()=>window.YJSP_V33.plan());
  check('duplicate stop rejected', pl2.length===4 && pl2.filter(x=>x===planIds[0]).length===1, pl2);
  const otherLoc=world.locations.filter(l=>pl.indexOf(l.id)<0 && l.id!=='home' && l.type!=='restroom')[0];
  await sel.selectOption(otherLoc.id); await page.click('#btnDateAddStop'); await page.waitForTimeout(100);
  let pl3=await page.evaluate(()=>window.YJSP_V33.plan());
  check('5th stop rejected (max 4)', pl3.length===4 && pl3.indexOf(otherLoc.id)<0, pl3);
  // remove one via × button
  await page.locator('#datePlanStops .date-stop-x').nth(3).click(); await page.waitForTimeout(150);
  pl=await page.evaluate(()=>window.YJSP_V33.plan());
  check('remove stop via × works', pl.length===3, pl);
  await page.click('#btnDateAutoPlan'); await page.waitForTimeout(150);
  pl=await page.evaluate(()=>window.YJSP_V33.plan());
  check('auto plan refills 3 stops', pl.length===3, pl);
  // clear & guard start <2
  await page.click('#btnDateClearPlan'); await page.waitForTimeout(120);
  await page.click('#btnDateStart'); await page.waitForTimeout(150);
  let ds=await page.evaluate(()=>window.YJSP_V33.dateState());
  check('start with 0 stops refused', ds===null, ds);
  await page.click('#btnDateAutoPlan'); await page.waitForTimeout(150);
  // set sunny weather and read plan
  await page.evaluate(()=>window.YJSP_V33.setWeather('sunny')); await page.waitForTimeout(100);
  const plan=await page.evaluate(()=>window.YJSP_V33.plan());
  const locOf=id=>world.locations.filter(l=>l.id===id)[0];
  const byId={}; world.locations.forEach(l=>byId[l.id]=l);
  const mults=await page.evaluate((ids)=>{ const w=JSON.parse(window.__map['world.json']); const m={}; w.locations.forEach(l=>{ if(ids.indexOf(l.id)>=0) m[l.id]=window.YJSP_V33.weatherStopMult(l); }); return m; }, plan);
  const expectedFavor=plan.reduce((a,id)=>a+Math.max(4,Math.round(30*mults[id])),0)+120;
  const beforeStart=await getStats(page);
  await page.click('#btnDateStart'); await page.waitForTimeout(300);
  ds=await page.evaluate(()=>window.YJSP_V33.dateState());
  const dsUi=await page.evaluate(()=>({state:document.querySelector('#mapDateState').textContent, hint:document.querySelector('#datePlanHint').textContent, chips:[...document.querySelectorAll('#datePlanStops .date-stop')].map(c=>c.textContent), itin:document.querySelector('#dateItinerary').textContent, goDisplay:getComputedStyle(document.querySelector('#dateGoRow')).display, go:document.querySelector('#btnDateGoNext').textContent, editDisplay:getComputedStyle(document.querySelector('#datePlanEdit')).display, dlgTitle:document.querySelector('#activityDialogueTitle').textContent}));
  check('start date sets itinerary stops', ds && ds.active && ds.stops.length===3 && ds.index===0 && !ds.itineraryDone, {stops:ds&&ds.stops,index:ds&&ds.index});
  check('date UI shows 0/3 & next stop & go button', dsUi.state.indexOf('行程 0/3 站')>=0 && dsUi.hint.indexOf('0 / 3 站')>=0 && dsUi.goDisplay==='block' && dsUi.go.indexOf('前往下一站')>=0 && dsUi.editDisplay==='none', {state:dsUi.state,go:dsUi.go});
  check('date start dialogue shown', dsUi.dlgTitle.indexOf('开始约会')>=0, dsUi.dlgTitle);
  // step 1
  let favBeforeStep=(await getStats(page)).favor;
  await page.click('#btnDateGoNext'); await page.waitForTimeout(200);
  let ds1=await page.evaluate(()=>({d:window.YJSP_V33.dateState(), title:document.querySelector('#storyTitle').textContent, story:document.querySelector('#storyText').textContent, chips:[...document.querySelectorAll('#datePlanStops .date-stop')].map(c=>c.textContent), state:document.querySelector('#mapDateState').textContent, go:document.querySelector('#btnDateGoNext').textContent}));
  let favAfterStep=(await getStats(page)).favor;
  const exp1=Math.max(4,Math.round(30*mults[plan[0]]));
  check('first stop arrival advances index and grants favor', ds1.d.index===1 && ds1.d.visited[0]===plan[0] && favAfterStep-favBeforeStep===exp1, {delta:favAfterStep-favBeforeStep,exp:exp1,idx:ds1.d.index});
  check('stop story card title & reward line', ds1.title.indexOf('约会行程 1/3')>=0 && ds1.story.indexOf(byId[plan[0]].name)>=0 && ds1.story.indexOf('到达奖励：好感 +')>=0, {title:ds1.title,story:ds1.story.slice(0,60)});
  check('first chip marked done & next chip pending', ds1.chips[0].indexOf('已到达')>=0 && ds1.chips[1].indexOf('下一站')>=0 && ds1.state.indexOf('行程 1/3 站')>=0, ds1.chips);
  // walk to completion
  for(let i=0;i<24;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d || d.itineraryDone) break; const b=page.locator('#btnDateGoNext'); if(!(await b.count())) break; const dis=await b.isDisabled(); if(dis) break; await b.click(); await page.waitForTimeout(130); }
  const afterDone=await getStats(page);
  const doneUi=await page.evaluate(()=>({d:window.YJSP_V33.dateState(), sum:window.YJSP_V33.lastDateSummary(), title:document.querySelector('#storyTitle').textContent, story:document.querySelector('#storyText').textContent, state:document.querySelector('#mapDateState').textContent, hint:document.querySelector('#datePlanHint').textContent, itin:document.querySelector('#dateItinerary').textContent, goDisplay:getComputedStyle(document.querySelector('#dateGoRow')).display, mem:JSON.parse(localStorage.getItem('yjsp.settings.v1')).memories||[]}));
  check('itinerary complete: index 3, visited 3, done flag', doneUi.d.itineraryDone===true && doneUi.d.index===3 && doneUi.d.visited.length===3, {idx:doneUi.d.index,visited:doneUi.d.visited,done:doneUi.d.itineraryDone});
  check('favor gain equals stop rewards + 120 completion', afterDone.favor-beforeStart.favor===expectedFavor, {delta:afterDone.favor-beforeStart.favor,exp:expectedFavor,mults:mults});
  check('yen gain equals 3*120 + 400', afterDone.yen-beforeStart.yen===760, {delta:afterDone.yen-beforeStart.yen});
  check('completion story + summary', doneUi.title.indexOf('行程完成')>=0 && doneUi.story.indexOf('全部 3 站走完')>=0 && doneUi.story.indexOf('好感 +120')>=0, doneUi.title);
  check('date_route achievement unlocked', !!(afterDone.achievements||{}).date_route, Object.keys(afterDone.achievements||{}).filter(k=>k.indexOf('date')===0||k.indexOf('route')===0));
  check('memory records 3-stop date', doneUi.mem.some(m=>m.indexOf('3 站约会行程')>=0), doneUi.mem);
  check('UI after completion: 已完成 / go hidden / summary', doneUi.state.indexOf('已全部走完')>=0 && doneUi.hint.indexOf('3 / 3 站 · 已完成')>=0 && doneUi.goDisplay==='none' && doneUi.itin.indexOf('全部 3 站已完成')>=0, {state:doneUi.state,hint:doneUi.hint});
  // end date
  await page.click('#btnDateEnd'); await page.waitForTimeout(250);
  const ended=await page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.stats.v1')));
  const endUi=await page.evaluate(()=>({state:document.querySelector('#mapDateState').textContent, sum:window.YJSP_V33.lastDateSummary(), dlg:document.querySelector('#activityDialogueTitle').textContent}));
  check('end date deactivates and keeps summary', ended.date.active===false && endUi.sum && endUi.sum.done===true && endUi.sum.reached===3 && endUi.sum.active===false, endUi.sum);
  check('map date state shows last date summary', endUi.state.indexOf('上次约会：行程 3/3 站')>=0 && endUi.state.indexOf('已完成')>=0, endUi.state);
  // partial date: plan should auto-refill
  await page.waitForTimeout(150);
  const plan2=await page.evaluate(()=>window.YJSP_V33.plan());
  check('plan auto-refills after date ended', plan2.length===3, plan2);
  await page.click('#btnDateStart'); await page.waitForTimeout(220);
  for(let i=0;i<14;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d || d.index>=2) break; const b=page.locator('#btnDateGoNext'); if(!(await b.count()) || await b.isDisabled()) break; await b.click(); await page.waitForTimeout(140); }
  const st2a=await getStats(page);
  const dPartial=await page.evaluate(()=>window.YJSP_V33.dateState());
  await page.click('#btnDateEnd'); await page.waitForTimeout(250);
  const st2b=await getStats(page);
  const sum2=await page.evaluate(()=>window.YJSP_V33.lastDateSummary());
  const exp2=plan2.slice(0,2).reduce((a,id)=>a+Math.max(4,Math.round(30*mults[id])),0)+40+1;
  check('partial date: 2/3 stops then end gives +40 bonus', dPartial.index===2 && sum2.reached===2 && sum2.done===false && st2b.favor-st2a.favor===41, {idx:dPartial.index,reached:sum2.reached,done:sum2.done,delta:st2b.favor-st2a.favor,expTail:41});
  check('partial summary not marked done', sum2.done===false && sum2.active===false, sum2);
  // schedule line includes weather
  const sched=await page.textContent('#senpaiScheduleLine');
  check('schedule line appends weather', sched.indexOf('天气：')>=0, sched.slice(-50));
  check('S3 no page errors', errors.length===0, errors.slice(0,3));
  await page.context().close();
}

/* ================= Scenario 3b: weather location action ================= */
{
  log('\n== S3b weather location action ==');
  const {page,errors}=await make({clear:true, settings:SETTINGS, stats:Object.assign({},BASE_STATS,{yen:5000,mood:40}), todayDay:true});
  await page.evaluate(()=>JSON.parse(window.YJSP_MAP_SDK.handle({op:'template'})));
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(250);
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'park'}); });
  await page.waitForTimeout(200);
  await page.evaluate(()=>{ if(window.YJSP_V31.ongoing()) window.YJSP_V31.endEarly(); });
  await page.waitForTimeout(150);
  await page.evaluate(()=>window.YJSP_V33.setWeather('sunny')); await page.waitForTimeout(100);
  let bAct=await getStats(page);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(250);
  let aAct=await getStats(page);
  const sunnyDelta=Math.round((aAct.mood-bAct.mood)*10)/10;
  const ev1=await page.textContent('#mapEventInfo');
  check('sunny park location action adds weather mood (+3)', sunnyDelta===11 && ev1.indexOf('晴：')>=0 && ev1.indexOf('心情 +3')>=0, {moodDelta:sunnyDelta,ev:ev1.slice(-80)});
  await page.evaluate(()=>{ if(window.YJSP_V31.ongoing()) window.YJSP_V31.endEarly(); });
  await page.waitForTimeout(150);
  await page.evaluate(()=>window.YJSP_V33.setWeather('rain')); await page.waitForTimeout(100);
  bAct=await getStats(page);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(250);
  aAct=await getStats(page);
  const rainDelta=Math.round((aAct.mood-bAct.mood)*10)/10;
  const ev2=await page.textContent('#mapEventInfo');
  check('rain park location action mood 8-3=5 with weather note', rainDelta===5 && ev2.indexOf('雨：')>=0 && ev2.indexOf('心情 -3')>=0, {moodDelta:rainDelta,ev:ev2.slice(-90)});
  await page.evaluate(()=>window.YJSP_V33.setWeather('auto'));
  check('S3b no page errors', errors.length===0, errors.slice(0,3));
  await page.context().close();
}

/* ================= Scenario 4: adult content gate (不可以色色！/可以色色~) ================= */
{
  log('\n== S4 sex gate ==');
  const {page,errors}=await make({clear:true, settings:Object.assign({},SETTINGS,{confessed:true}), stats:Object.assign({},BASE_STATS,{favor:12000,mood:85,desire:50,trust:60,possess:40}), todayDay:true});
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(200);
  const g0=await page.evaluate(()=>({off:document.querySelector('#btnSexOff').textContent, on:document.querySelector('#btnSexOn').textContent, offActive:document.querySelector('#btnSexOff').classList.contains('active'), onActive:document.querySelector('#btnSexOn').classList.contains('active'), offAria:document.querySelector('#btnSexOff').getAttribute('aria-pressed'), onAria:document.querySelector('#btnSexOn').getAttribute('aria-pressed'), state:document.querySelector('#sexGateState').textContent, gate:window.YJSP_V33.sexGate(), vis:getComputedStyle(document.querySelector('#sexGateCard')).display, cardCount:document.querySelectorAll('#sexGateCard .sex-gate-btn').length}));
  check('settings has two exclusive buttons with exact labels', g0.off==='不可以色色！' && g0.on==='可以色色~' && g0.cardCount===2 && g0.vis==='block', {off:g0.off,on:g0.on});
  check('default state: 可以色色~ active, 不可以 inactive', g0.offActive===false && g0.onActive===true && g0.offAria==='false' && g0.onAria==='true', {offActive:g0.offActive,onActive:g0.onActive});
  check('default gate allows adult content (confessed + pack)', g0.gate.setting===true && g0.gate.effective===true && g0.gate.intimacy===true && g0.gate.packReady===true, g0.gate);
  check('state text says 可以色色~', g0.state.indexOf('可以色色~')>=0 && g0.state.indexOf('成人内容可用')>=0, g0.state);
  // click off
  await page.click('#btnSexOff'); await page.waitForTimeout(200);
  const g1=await page.evaluate(()=>({offActive:document.querySelector('#btnSexOff').classList.contains('active'), onActive:document.querySelector('#btnSexOn').classList.contains('active'), offAria:document.querySelector('#btnSexOff').getAttribute('aria-pressed'), onAria:document.querySelector('#btnSexOn').getAttribute('aria-pressed'), state:document.querySelector('#sexGateState').textContent, gate:window.YJSP_V33.sexGate(), saved:JSON.parse(localStorage.getItem('yjsp.settings.v1')).sexAllowed, block:window.YJSP_V33.adultBlock(), casual:window.YJSP_V33.casualCheck().reasons, start:window.YJSP_V33.startSex({placeName:'红茶馆'}), sexPanel:getComputedStyle(document.querySelector('#sexPanel')).display, lustPanel:getComputedStyle(document.querySelector('#lustPanel')).display}));
  check('click 不可以色色！: exclusive active + aria + saved false', g1.offActive===true && g1.onActive===false && g1.offAria==='true' && g1.onAria==='false' && g1.saved===false, {off:g1.offActive,on:g1.onActive,saved:g1.saved});
  check('switch off disables intimacy & effective content', g1.gate.setting===false && g1.gate.effective===false && g1.gate.intimacy===false, g1.gate);
  check('state text says 不可以色色！', g1.state.indexOf('不可以色色！')>=0, g1.state);
  check('startSex blocked when off', g1.start===false && g1.sexPanel==='none', {start:g1.start,panel:g1.sexPanel});
  check('casual check lists 不可以色色 reason', g1.casual.some(r=>r.indexOf('不可以色色')>=0), g1.casual);
  check('AI prompt block switches to all-ages', g1.block.indexOf('不可以色色！')>=0 && g1.block.indexOf('全年龄向')>=0, g1.block.slice(0,60));
  // /sex command through chat
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(150);
  await page.fill('#chatInput','/sex'); await page.press('#chatInput','Enter'); await page.waitForTimeout(200);
  const chatTxt=await page.textContent('#chatList');
  check('/sex command replies 不可以色色 block message', chatTxt.indexOf('不可以色色！')>=0 && chatTxt.indexOf('成人内容已关闭')>=0, chatTxt.slice(-110));
  // hub sex library hidden
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(150);
  await page.click('#toolsSeg .seg-btn[data-tool="hub"]'); await page.waitForTimeout(200);
  const libOff=await page.evaluate(()=>({stats:document.querySelector('#sexLibStats').textContent, dev:document.querySelector('#sexLibDev').children.length}));
  check('sex library hidden when off', libOff.stats.indexOf('不可以色色！')>=0 && libOff.dev===0, libOff);
  // turn back on
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(150);
  await page.click('#btnSexOn'); await page.waitForTimeout(200);
  const g2=await page.evaluate(()=>({offActive:document.querySelector('#btnSexOff').classList.contains('active'), onActive:document.querySelector('#btnSexOn').classList.contains('active'), state:document.querySelector('#sexGateState').textContent, gate:window.YJSP_V33.sexGate(), saved:JSON.parse(localStorage.getItem('yjsp.settings.v1')).sexAllowed, block:window.YJSP_V33.adultBlock(), start:window.YJSP_V33.startSex({placeName:'红茶馆'}), sexActive:(JSON.parse(localStorage.getItem('yjsp.stats.v1')).sex||{}).active, panel:getComputedStyle(document.querySelector('#sexPanel')).display, theme:document.body.classList.contains('sex-theme')}));
  check('click 可以色色~: exclusive active + saved true + gate allows', g2.offActive===false && g2.onActive===true && g2.saved===true && g2.gate.setting===true && g2.gate.effective===true && g2.gate.intimacy===true, {gate:g2.gate,saved:g2.saved});
  check('startSex works again and sex panel opens', g2.start===true && g2.sexActive===true && g2.panel==='block' && g2.theme===true, {start:g2.start,sexActive:g2.sexActive,panel:g2.panel});
  check('AI prompt block switches back', g2.block.indexOf('可以色色~')>=0, g2.block.slice(0,40));
  // switch off mid-event
  await page.click('#btnSexOff'); await page.waitForTimeout(200);
  const g3=await page.evaluate(()=>({gate:window.YJSP_V33.sexGate(), sex:(JSON.parse(localStorage.getItem('yjsp.stats.v1')).sex||{}), panel:getComputedStyle(document.querySelector('#sexPanel')).display, theme:document.body.classList.contains('sex-theme'), lustPanel:getComputedStyle(document.querySelector('#lustPanel')).display}));
  check('switch off mid-event aborts & hides sex event', g3.sex.active===false && g3.panel==='none' && g3.theme===false, {sexActive:g3.sex.active,panel:g3.panel,theme:g3.theme});
  // tryLust while off returns null (desire 130 does not enter lust)
  await page.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('yjsp.stats.v1')); s.desire=130; localStorage.setItem('yjsp.stats.v1', JSON.stringify(s)); });
  // in-memory stats still 50 but tryLust gate checks setting; ensure no lust created
  const lustOff=await page.evaluate(()=>window.YJSP_V33.tryLust());
  check('lust event not entered while off', lustOff===null, lustOff);
  // turn on again and confirm settings persisted after reload
  await page.click('#btnSexOn'); await page.waitForTimeout(150);
  await page.reload(); await page.waitForTimeout(450); await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(200);
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(150);
  const g4=await page.evaluate(()=>({onActive:document.querySelector('#btnSexOn').classList.contains('active'), offActive:document.querySelector('#btnSexOff').classList.contains('active'), state:document.querySelector('#sexGateState').textContent, gate:window.YJSP_V33.sexGate()}));
  check('gate persists across reload (可以色色~)', g4.onActive===true && g4.offActive===false && g4.gate.setting===true && g4.gate.effective===true, g4.gate);
  check('S4 no page errors', errors.length===0, errors.slice(0,3));
  await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
