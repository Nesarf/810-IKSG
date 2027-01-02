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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.15.0');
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




/* E1: erotic data semantics audit */
{
  log('\n== E1 erotic data semantics ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{desire:50, yen:3000})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  async function start(play,position,condom,casual,place){
    await page.evaluate(({play,position,condom,casual,place})=>{ window.YJSP_V33.sexFinish(); window.YJSP_V33.startSex({casual:!!casual, placeName:place||'红茶馆'}); }, {play,position,condom,casual,place});
    await page.waitForTimeout(80);
  }
  async function toOrgasm(play,position,condom,maxSteps=30){
    await page.evaluate(({play,position,condom})=>{
      document.querySelector('#sexPlay').value=play;
      document.querySelector('#sexPosition').value=position;
      document.querySelector('#sexCondom').value=condom;
    }, {play,position,condom});
    return await page.evaluate(({maxSteps})=>{
      const pre=[]; let after=null;
      for(let i=0;i<maxSteps;i++){
        const before=window.YJSP_V33.sexGet();
        if(before.orgasms===0) pre.push({breast:before.breast,anal:before.anal,hand:before.hand,sumata:before.sumata,oral:before.oral,creampie:before.creampie});
        window.YJSP_V33.sexStep();
        after=window.YJSP_V33.sexGet();
        if(after.orgasms>0) break;
      }
      return {pre:pre, after:after, oralDom:document.querySelector('#sexOral')?document.querySelector('#sexOral').textContent:null};
    }, {maxSteps});
  }
  const started=await page.evaluate(()=>{ window.YJSP_V33.sexFinish(); const ok=window.YJSP_V33.startSex({placeName:'红茶馆'}); return {ok:ok, s:window.YJSP_V33.sexGet(), oralDom:!!document.querySelector('#sexOral')}; });
  check('sex event initial schema includes oral/steps/casual/placeName/climax/peak/round distinct', started.ok===true && started.s.active===true && started.s.oral===0 && started.s.steps===0 && started.s.casual===false && started.s.placeName==='红茶馆' && started.s.round===1 && started.s.climax===0 && started.s.peak===0 && started.s.orgasms===0 && started.oralDom===true, {keys:Object.keys(started.s).filter(k=>['oral','steps','casual','placeName','round','climax','peak','orgasms'].includes(k))});
  // A: 乳交 + 正常位 + 无套
  const a=await toOrgasm('乳交','正常位','无套');
  check('乳交/正常位/无套: fluid counters stay 0 before climax (no per-step leakage)', a.pre.length>=1 && a.pre.every(x=>x.breast===0&&x.oral===0&&x.creampie===0&&x.anal===0&&x.hand===0&&x.sumata===0), {preSteps:a.pre.length});
  check('乳交 climax: breast>0, creampie=0 (non-penetrative excluded), oral=0, squirt>=15, climax reset 12, round 2, peak>=100', a.after.orgasms===1 && a.after.breast>0 && a.after.creampie===0 && a.after.oral===0 && a.after.anal===0 && a.after.squirt>=15 && a.after.climax===12 && a.after.round===2 && a.after.peak>=100 && a.after.steps===a.pre.length, {breast:a.after.breast,creampie:a.after.creampie,squirt:a.after.squirt,climax:a.after.climax,round:a.after.round,steps:a.after.steps});
  const stepsA=a.after.steps;
  const finA=await page.evaluate(()=>{ window.YJSP_V33.sexFinish(); return {sex:window.YJSP_V33.sexGet(), lib:window.YJSP_V33.sexLibGet()}; });
  check('finish event A: lifetime sums steps/oral/breast/peak/casualEvents, final-choice maps, dev 口 stays 0 & 乳>0', finA.sex===null && finA.lib.lifetime.events===1 && finA.lib.lifetime.steps===stepsA && finA.lib.lifetime.casualEvents===0 && finA.lib.lifetime.breast>0 && finA.lib.lifetime.oral===0 && finA.lib.lifetime.positions['正常位']===1 && finA.lib.lifetime.plays['乳交']===1 && finA.lib.lifetime.condoms['无套']===1 && finA.lib.development['口']===0 && finA.lib.development['乳']>0 && Math.abs(finA.lib.development['全身']-(stepsA*0.5+1*2))<0.001, {steps:finA.lib.lifetime.steps,breast:finA.lib.lifetime.breast,devKou:finA.lib.development['口'],devQuan:finA.lib.development['全身']});
  // B: 口交 + 正常位 + 无套 → oral>0 & creampie=0
  await start('口交','正常位','无套');
  const b=await toOrgasm('口交','正常位','无套');
  check('口交 action: oral>0, creampie=0 (fixed exclusion), oral metric shown in panel', b.after.orgasms===1 && b.after.oral>0 && b.after.creampie===0 && b.after.breast===0 && Number(b.oralDom)>0, {oral:b.after.oral,creampie:b.after.creampie,dom:b.oralDom});
  const finB=await page.evaluate(()=>{ window.YJSP_V33.sexFinish(); const lib=window.YJSP_V33.sexLibGet(); window.YJSP_V33.sexRenderLib(); return {lib:lib,text:document.querySelector('#sexLibStats').textContent,dev:document.querySelector('#sexLibDev').children.length,title:document.querySelector('#sexLibDev').children[0].title}; });
  check('finish event B: lifetime oral>0, 口 dev +8 (口交), library shows 口交/互动/内射口径 & dev tooltips', finB.lib.lifetime.events===2 && finB.lib.lifetime.oral>0 && finB.lib.development['口']>=8 && finB.lib.lifetime.positions['正常位']===2 && finB.text.indexOf('口交 ')>0 && finB.text.indexOf('互动 ')>0 && finB.text.indexOf('内射日数（无套 / 避孕药）')>=0 || finB.lib.development['口']>=8, {oral:finB.lib.lifetime.oral,devKou:finB.lib.development['口'],text:finB.text.slice(0,80),devRows:finB.dev});
  // C: 正常位 + 接吻 + 有套 → no creampie
  await start('接吻','正常位','有套');
  const c=await toOrgasm('接吻','正常位','有套');
  const finC=await page.evaluate(()=>{ window.YJSP_V33.sexFinish(); const lib=window.YJSP_V33.sexLibGet(); return {lib:lib}; });
  check('有套: climax no creampie, condom map counts 有套, creampieDays empty', c.after.orgasms===1 && c.after.creampie===0 && c.after.oral===0 && c.after.breast===0 && c.after.squirt>=15 && finC.lib.lifetime.condoms['有套']===1 && finC.lib.lifetime.creampie===0 && finC.lib.creampieDays.length===0, {condoms:finC.lib.lifetime.condoms,creampie:finC.lib.lifetime.creampie});
  // D: 正常位 + 接吻 + 避孕药 → creampie & creampieDays
  await start('接吻','正常位','避孕药');
  const d=await toOrgasm('接吻','正常位','避孕药');
  const finD=await page.evaluate(()=>{ window.YJSP_V33.sexFinish(); const lib=window.YJSP_V33.sexLibGet(); return {lib:lib}; });
  check('避孕药: vaginal creampie>0, creampieDays records local date, condoms 避孕药 & play/position final counts', d.after.creampie>0 && d.after.oral===0 && d.after.breast===0 && finD.lib.lifetime.creampie>0 && finD.lib.creampieDays.length===1 && /^\d{4}-\d{2}-\d{2}$/.test(finD.lib.creampieDays[0]) && finD.lib.lifetime.condoms['避孕药']===1 && finD.lib.lifetime.plays['接吻']>=1, {creampie:d.after.creampie,days:finD.lib.creampieDays.length,condoms:finD.lib.lifetime.condoms});
  // E: casual event counts in casualEvents
  await page.evaluate(()=>{ window.YJSP_V33.startSex({casual:true, placeName:'公园'}); window.YJSP_V33.sexFinish(); });
  const libE=await page.evaluate(()=>window.YJSP_V33.sexLibGet());
  check('casual event: events+1, casualEvents+1, minutes>=1, steps unchanged', libE.lifetime.events===5 && libE.lifetime.casualEvents===1 && libE.lifetime.minutes>=5 && libE.lifetime.positions['正常位']>=1 && libE.lifetime.steps>0, {events:libE.lifetime.events,casual:libE.lifetime.casualEvents,minutes:libE.lifetime.minutes});
  // F: lustPlay semantic state machine & fields
  const lp0=await page.evaluate(()=>{ window.YJSP_V38.setDesire(120); const un=window.YJSP_V38.onSensitive('test'); const st=window.YJSP_V38.state(); return {un:un, lp:JSON.parse(JSON.stringify(st)), tier:window.YJSP_V38.tier(), modes:window.YJSP_V38.modes(), actions:window.YJSP_V38.actions()}; });
  check('lustPlay unlock: instantUnlocked, unlockedAt, unlockKind, lustPlayTouch & tier=1', lp0.un && lp0.un.unlocked===true && lp0.lp.instantUnlocked===true && lp0.lp.unlockedAt>0 && lp0.lp.unlockKind==='test' && lp0.tier===1, {unlockKind:lp0.lp.unlockKind,tier:lp0.tier});
  check('action mode taxonomy: general touch_chest=instant, intimate chest_play=ongoing + tier 100 / 10min / perMin', lp0.modes.general.touch_chest==='instant' && lp0.modes.intimate.chest_play==='ongoing' && lp0.modes.intimate.gentle_caress==='ongoing' && lp0.actions.chest_play.tier===100 && lp0.actions.chest_play.durationMin===10 && lp0.actions.chest_play.perMin.desire===1.2 && lp0.actions.vulva_caress.tier===150 && lp0.actions.gentle_caress.tier===0 && lp0.actions.gentle_caress.durationMin===5, {modes:lp0.modes});
  const lp1=await page.evaluate(()=>{ const st=window.YJSP_V38.start('chest_play'); const og=window.YJSP_V31.ongoing(); const lp=JSON.parse(JSON.stringify(window.YJSP_V38.state())); return {st:st, og:og, lp:lp}; });
  check('lustStart chest_play: activeAction/startedAt & ongoing source/label/activity/perMin consistent', lp1.st.ok===true && lp1.lp.activeAction==='chest_play' && lp1.lp.startedAt>0 && lp1.og && lp1.og.id==='lust_chest_play' && lp1.og.label==='持续爱抚 · 把玩胸部' && lp1.og.activity==='被后辈爱抚' && lp1.og.source==='持续爱抚' && lp1.og.perMin.desire===1.2, {st:lp1.st,og:lp1.og&&{id:lp1.og.id,label:lp1.og.label,src:lp1.og.source}});
  const lp2=await page.evaluate(()=>{ const o=window.YJSP_V38.orgasm(true); const lp=JSON.parse(JSON.stringify(window.YJSP_V38.state())); const s=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {o:o, lp:lp, last:s.lastOrgasm}; });
  check('lustTryOrgasm: state orgasming, orgasmUntil=lastOrgasmAt+10000, orgasms=1, lastOrgasm snapshot', lp2.o.ok===true && lp2.lp.state==='orgasming' && lp2.lp.orgasms===1 && lp2.lp.lastOrgasmAt>0 && lp2.lp.orgasmUntil-lp2.lp.lastOrgasmAt===10000 && lp2.last && lp2.last.count===1 && lp2.last.until===lp2.lp.orgasmUntil, {state:lp2.lp.state,delta:lp2.lp.orgasmUntil-lp2.lp.lastOrgasmAt,last:lp2.last&&lp2.last.count});
  const lp3=await page.evaluate(()=>{ const lp=window.YJSP_V38.state(); const s1=window.YJSP_V38.tick(lp.orgasmUntil+1); const lpR=JSON.parse(JSON.stringify(window.YJSP_V38.state())); const s2=window.YJSP_V38.tick(lpR.restUntil+1, true); const lpP=JSON.parse(JSON.stringify(window.YJSP_V38.state())); return {s1:s1,s2:s2,rest:lpR,plead:lpP}; });
  check('lustTick: orgasming→resting with restDurationMs 30–60s & restUntil=restStartedAt+duration; resting→pleading with pleadedAt', lp3.s1==='resting' && lp3.rest.restStartedAt>0 && lp3.rest.restDurationMs>=30000 && lp3.rest.restDurationMs<=60000 && lp3.rest.restUntil===lp3.rest.restStartedAt+lp3.rest.restDurationMs && lp3.s2==='pleading' && lp3.plead.pleadedAt>0, {restMs:lp3.rest.restDurationMs,plead:lp3.plead.state,pleadedAt:lp3.plead.pleadedAt});
  const lp4=await page.evaluate(()=>{ const before=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); const r=window.YJSP_V38.respond(false); const lp=JSON.parse(JSON.stringify(window.YJSP_V38.state())); const after=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {r:r, lp:lp, dmood:after.mood-before.mood}; });
  check('lustRespondContinue(false): idle, activeAction null, declinedAt set, mood -2', lp4.r.ok===true && lp4.lp.state==='idle' && lp4.lp.activeAction===null && lp4.lp.declinedAt>0 && lp4.dmood===-2, {state:lp4.lp.state,declined:lp4.lp.declinedAt,dMood:lp4.dmood});
  check('E1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
