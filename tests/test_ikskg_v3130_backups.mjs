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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.28.0');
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





/* B1: 3.13.0 save backups rotation */
{
  log('\n== B1 save backups ==');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{aiKey:'sk-local-secret'}), stats:Object.assign({},BASE_STATS,{favor:12000})});
  await page.waitForTimeout(260);
  const auto=await page.evaluate(()=>{ var l=window.YJSP_V39.backups(); var day=localStorage.getItem('yjsp.backup.autoDay'); var again=window.YJSP_V39.autoBackup(); return {l:l, day:day, again:again, after:window.YJSP_V39.backups().length}; });
  check('daily auto backup created once on init (reason 每日自动备份, day guard)', auto.l.length===1 && auto.l[0].reason==='每日自动备份' && !!auto.day && auto.again.skipped===true && auto.after===1, {n:auto.l.length,reason:auto.l[0]&&auto.l[0].reason,again:auto.again});
  const pay=auto.l[0].payload;
  check('backup payload is yjsp-save-v1, API key stripped, stats/chat included', pay.format==='yjsp-save-v1' && pay.version==='3.28.0' && pay.settings && !pay.settings.aiKey && pay.stats.favor===12000 && Array.isArray(pay.chat) && typeof pay.codex==='object' && auto.l[0].chars>0, {fmt:pay.format,key:pay.settings&&pay.settings.aiKey,chars:auto.l[0].chars});
  // rotation: clear then create 6 manual backups
  const rot=await page.evaluate(()=>{ localStorage.removeItem('yjsp.backups.v1'); for(var i=1;i<=6;i++) window.YJSP_V39.backupNow('b'+i); var l=window.YJSP_V39.backups(); return {l:l, stored:JSON.parse(localStorage.getItem('yjsp.backups.v1')||'[]').length}; });
  check('keeps newest 5 backups and rotates oldest (b6..b2)', rot.l.length===5 && rot.stored===5 && rot.l.map(b=>b.reason).join(',')==='b6,b5,b4,b3,b2' && rot.l[0].payload.format==='yjsp-save-v1' && rot.l.every(b=>b.version==='3.28.0'), {reasons:rot.l.map(b=>b.reason),n:rot.l.length});
  // restore newest (favor 12000, settings key kept locally)
  const rest=await page.evaluate(()=>{ window.YJSP_V39.importSave({format:'yjsp-save-v1', settings:{aiKey:'', aiModel:'tmp-model'}, stats:{favor:777, mood:33}, chat:[{who:'bot',jp:'x'}]}); var mid=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); var r=window.YJSP_V39.restoreBackup(0); var s=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); var set=JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}'); return {mid:mid.favor,r:r,favor:s.favor,key:set.aiKey,model:set.aiModel,chat:(JSON.parse(localStorage.getItem('yjsp.chat.v1')||'[]')||[]).length}; });
  check('restoreSelected backup restores stats/chat and keeps local API key', rest.mid===777 && rest.r.ok===true && rest.favor===12000 && rest.key==='sk-local-secret' && rest.chat>=1, {mid:rest.mid,favor:rest.favor,key:rest.key,model:rest.model});
  // UI: settings tab shows backups, manual button & restore button work
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(220);
  const ui0=await page.evaluate(()=>({info:document.querySelector('#backupInfo').textContent,opts:[...document.querySelectorAll('#selBackup option')].map(o=>o.textContent),hasBtn:!!document.querySelector('#btnBackupNow'),hasRestore:!!document.querySelector('#btnBackupRestore')}));
  check('settings data card shows backup info, 5 options & buttons', ui0.info.indexOf('已保留 5/5 份')>=0 && ui0.opts.length===5 && ui0.hasBtn && ui0.hasRestore && ui0.opts[0].indexOf('b6')>=0, {info:ui0.info.slice(0,60),n:ui0.opts.length});
  await page.click('#btnBackupNow'); await page.waitForTimeout(180);
  const rot2=await page.evaluate(()=>({reasons:window.YJSP_V39.backups().map(b=>b.reason),info:document.querySelector('#backupInfo').textContent}));
  check('clicking 立即备份 rotates in 手动备份 & info updates', rot2.reasons.length===5 && rot2.reasons[0]==='手动备份' && rot2.reasons.indexOf('b6')===1 && rot2.info.indexOf('手动备份')>=0, rot2.reasons);
  // select option 2 and restore through button
  await page.selectOption('#selBackup','1'); await page.click('#btnBackupRestore'); await page.waitForTimeout(220);
  const uiRest=await page.evaluate(()=>({res:document.querySelector('#saveIoResult').textContent,favor:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').favor}));
  check('restore button restores selected backup & reports in result line', uiRest.res.indexOf('已从备份恢复')>=0 && uiRest.favor===12000, {res:uiRest.res.slice(0,60),favor:uiRest.favor});
  // import click creates 导入前自动备份
  await page.evaluate(()=>{ var ta=document.querySelector('#saveIoText'); ta.value=JSON.stringify(window.YJSP_V39.exportSave().json? JSON.parse(window.YJSP_V39.exportSave().json): {}); });
  await page.click('#btnSaveImport'); await page.waitForTimeout(220);
  const preImp=await page.evaluate(()=>window.YJSP_V39.backups().map(b=>b.reason));
  check('importing save auto-creates 导入前自动备份 at newest & keeps 5', preImp.length===5 && preImp[0]==='导入前自动备份', preImp);
  check('B1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
