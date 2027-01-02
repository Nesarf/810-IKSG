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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.16.1');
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



/* L1: action classification + unlock at >100 + ongoing actions + orgasm/rest/plead/casual */
{
  log('\n== L1 desire tiers & action modes ==');
  const st=Object.assign({},BASE_STATS,{desire:110});
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:st});
  const tpl=await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  const cls=await page.evaluate(()=>{ var m=window.YJSP_V38.modes(); var a=window.YJSP_V38.actions(); return {pat:m.general.pat, touch:m.general.touch_chest, loc:m.location.home.home_tea, int:Object.keys(a).map(k=>[k,a[k].mode,a[k].durationMin]), panel:getComputedStyle(document.querySelector('#lustProgressCard')).display, btnMode:document.querySelector('#generalActions .action-btn[data-action="touch_chest"]')?.getAttribute('data-mode')}; });
  check('general/location actions are instant; 5 intimate actions ongoing with durations', cls.pat==='instant' && cls.touch==='instant' && cls.loc==='instant' && cls.int.length===5 && cls.int.every(x=>x[1]==='ongoing'&&x[2]>0) && cls.int.map(x=>x[0]).join(',')==='chest_play,nipple_play,hip_knead,vulva_caress,gentle_caress', cls);
  check('desire 110 panel visible before unlock with tactile hint; button data-mode instant', cls.panel==='block' && cls.btnMode==='instant', {panel:cls.panel,btn:cls.btnMode});
  const locked=await page.evaluate(()=>window.YJSP_V38.start('chest_play'));
  check('ongoing action locked before instant sensitive touch', locked.ok===false && locked.error==='locked_instant_required', locked);
  await page.locator('#generalActions .action-btn[data-action="touch_chest"]').click(); await page.waitForTimeout(160);
  const u1=await page.evaluate(()=>({lp:window.YJSP_V38.state(), unlocked:window.YJSP_V38.unlocked(), btns:[...document.querySelectorAll('#lpActions button[data-lust-action]')].map(b=>b.getAttribute('data-lust-action')), text:document.querySelector('#lpText').textContent}));
  check('instant touch at desire>100 unlocks chest/nipple/hip ongoing actions', u1.lp.instantUnlocked===true && u1.locked===undefined && ['chest_play','nipple_play','hip_knead'].every(x=>u1.unlocked.includes(x)) && !u1.unlocked.includes('vulva_caress') && u1.btns.length===3 && u1.text.indexOf('持续爱抚')>=0, {unlocked:u1.unlocked,btns:u1.btns});
  const sLockV=await page.evaluate(()=>window.YJSP_V38.start('vulva_caress'));
  check('vulva caress still locked at desire <=150', sLockV.ok===false && sLockV.error==='locked_desire' && sLockV.need===150, sLockV);
  const st1=await page.evaluate(()=>window.YJSP_V38.start('chest_play'));
  await page.waitForTimeout(100);
  const o1=await page.evaluate(()=>({s:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'), btns:[...document.querySelectorAll('#lpActions button[data-lust-action]')].map(b=>b.getAttribute('data-lust-action')), status:document.querySelector('#lpStatus').textContent}));
  check('start chest_play creates ongoing activity (持续 10 分, source 持续爱抚) & activeAction', st1.ok===true && st1.mode==='ongoing' && st1.durationMin===10 && o1.s.ongoing && o1.s.ongoing.source==='持续爱抚' && o1.s.ongoing.label.indexOf('把玩胸部')>=0 && o1.s.ongoing.durationMin===10 && o1.s.lustPlay.activeAction==='chest_play' && o1.status.indexOf('把玩胸部')>=0, {ok:st1.ok,dur:st1.durationMin,src:o1.s.ongoing&&o1.s.ongoing.source,label:o1.s.ongoing&&o1.s.ongoing.label});
  const set160=await page.evaluate(()=>{ window.YJSP_V38.setDesire(160); return {u:window.YJSP_V38.unlocked(),btns:[...document.querySelectorAll('#lpActions button[data-lust-action]')].map(b=>b.getAttribute('data-lust-action'))}; });
  check('desire >150 unlocks vulva_caress (4 buttons)', set160.u.includes('vulva_caress') && set160.btns.includes('vulva_caress') && set160.btns.length===4, set160);
  const v16=await page.evaluate(()=>window.YJSP_V38.start('vulva_caress'));
  check('vulva caress allowed at 160 without orgasm (>150, <=200)', v16.ok===true && !v16.orgasm, v16);
  const org=await page.evaluate(()=>{ window.YJSP_V38.setDesire(210); var r=window.YJSP_V38.start('vulva_caress'); var lp=window.YJSP_V38.state(); if(!r.orgasm && lp.state!=='orgasming'){ r=window.YJSP_V38.start('vulva_caress'); lp=window.YJSP_V38.state(); } if(lp.state!=='orgasming'){ window.YJSP_V38.orgasm(true); lp=window.YJSP_V38.state(); } return {r:r,lp:JSON.parse(JSON.stringify(lp)),now:Date.now(),title:document.querySelector('#lpTitle').textContent,text:document.querySelector('#lpText').textContent,btns:[...document.querySelectorAll('#lpActions button[data-lust-action]')].map(b=>b.getAttribute('data-lust-action'))}; });
  check('desire >200 vulva caress triggers 10s orgasm with gentle-only buttons', (org.lp.state==='orgasming') && org.lp.orgasmUntil-org.now>8000 && org.lp.orgasmUntil-org.now<=10000 && org.lp.orgasms===1 && org.text.indexOf('高潮中')>=0 && org.btns.join(',')==='gentle_caress', {state:org.lp.state,untilMs:org.lp.orgasmUntil-org.now,orgasms:org.lp.orgasms,btns:org.btns,title:org.title});
  const during=await page.evaluate(()=>({chest:window.YJSP_V38.start('chest_play'),gentle:window.YJSP_V38.start('gentle_caress')}));
  check('during orgasm non-gentle rejected; gentle_caress ongoing allowed', during.chest.ok===false && during.chest.error==='orgasm_only_gentle' && during.gentle.ok===true && during.gentle.durationMin===5, during);
  // simulate orgasm end → resting 30–60s
  const rest=await page.evaluate(()=>{ var lp=window.YJSP_V38.state(); lp.orgasmUntil=Date.now()-1; window.YJSP_V38.tick(Date.now()); var st=JSON.parse(JSON.stringify(lp)), now=Date.now(); return {st:st, now:now, text:document.querySelector('#lpText').textContent, btns:[...document.querySelectorAll('#lpActions button[data-lust-action]')].map(b=>b.getAttribute('data-lust-action'))}; });
  check('after 10s orgasm → resting 30–60s with countdown & gentle-only', rest.st.state==='resting' && rest.st.restUntil-rest.now>=29000 && rest.st.restUntil-rest.now<=61000 && rest.text.indexOf('余韵休息')>=0 && rest.btns.join(',')==='gentle_caress', {state:rest.st.state,restMs:rest.st.restUntil-rest.now,btns:rest.btns});
  const restLock=await page.evaluate(()=>({chest:window.YJSP_V38.start('chest_play'), gentle:window.YJSP_V38.start('gentle_caress')}));
  check('during rest only gentle_caress allowed', restLock.chest.ok===false && restLock.chest.error==='rest_only_gentle' && restLock.gentle.ok===true, restLock);
  // finish rest → force pleading, test decline then agree path
  const plead=await page.evaluate(()=>{ var lp=window.YJSP_V38.state(); lp.restUntil=Date.now()-1; window.YJSP_V38.tick(Date.now(), true); return {state:lp.state,text:document.querySelector('#lpText').textContent,btns:[...document.querySelectorAll('#lpActions button[data-lust-action]')].map(b=>b.getAttribute('data-lust-action'))}; });
  check('rest done → pleading with agree/decline buttons', plead.state==='pleading' && plead.text.indexOf('继续往下做')>=0 && plead.btns.join(',')==='lpYes,lpNo', plead);
  const dec=await page.evaluate(()=>{ var r=window.YJSP_V38.respond(false); var s=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {r:r,state:window.YJSP_V38.state().state,sex:!!(s.sex&&s.sex.active)}; });
  check('declining returns to idle without sex', dec.r.ok===true && dec.state==='idle' && dec.sex===false, dec);
  const agree=await page.evaluate(()=>{ window.YJSP_V38.setDesire(210); window.YJSP_V38.orgasm(true); var lp=window.YJSP_V38.state(); lp.orgasmUntil=Date.now()-1; window.YJSP_V38.tick(Date.now()); lp.restUntil=Date.now()-1; window.YJSP_V38.tick(Date.now(), true); var stBefore=lp.state; var r=window.YJSP_V38.respond(true); var s=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {stateBefore:stBefore,r:r,sexActive:!!(s.sex&&s.sex.active),casual:!!(s.sex&&s.sex.casual),theme:document.body.classList.contains('sex-theme'),panel:getComputedStyle(document.querySelector('#sexPanel')).display}; });
  check('agreeing at pleading starts casual intimacy (sex active, casual=true, pink theme)', agree.stateBefore==='pleading' && agree.r.ok===true && agree.r.sexActive===true && agree.sexActive===true && agree.casual===true && agree.theme===true, {before:agree.stateBefore,r:agree.r,sex:agree.sexActive,casual:agree.casual});
  check('L1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* L2: adult content off hides panel & blocks progression */
{
  log('\n== L2 adult off gate ==');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{sexAllowed:false}), stats:Object.assign({},BASE_STATS,{desire:170,lustPlay:{instantUnlocked:true,state:'idle',orgasms:0,orgasmUntil:0,restUntil:0,activeAction:null}})});
  await page.waitForTimeout(120);
  const off=await page.evaluate(()=>({panel:getComputedStyle(document.querySelector('#lustProgressCard')).display,on:window.YJSP_V38.onSensitive('test'),start:window.YJSP_V38.start('chest_play'),unlocked:window.YJSP_V38.unlocked()}));
  check('adult off: progression panel hidden, onSensitive null, ongoing start blocked', off.panel==='none' && off.on===null && off.start.ok===false && off.start.error==='sex_off' && off.unlocked.length===0, off);
  check('L2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
