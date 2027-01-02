import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'http://127.0.0.1:11434/v1', aiKey:'sk-secret-123', aiModel:'qwen2.5:7b', modelMode:'local', modelConnected:true, modelSig:'', memories:['m'], confessed:false, sexAllowed:true, outfitAuto:true, subtitleSpeed:'fast', activeCard:'senpai', providers:[{id:'p1',name:'Local',base:'http://127.0.0.1:11434/v1',key:'sk-prov-secret',model:'qwen2.5:7b'}], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const STATS = { talk:0, favor:4321, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:60, desire:30, energy:70, trust:40, possess:20, activity:'喝红茶', yen:3000, senpaiLocId:'home', ongoingDoneCount:0, ongoingTotalMin:0, outfitFxAt:{} };
const SELF = { 'custom.css':'body{--migration-marker:1}', 'custom.js':'window.__selfApplyCount=(window.__selfApplyCount||0)+1;', 'packages.json':'[]', 'nested/extra.js':'window.__nestedExtra=true;' };
const PREFS = {
  'yjsp.term.v1': JSON.stringify({ cwd:'/root/workspace', history:['ls','echo hi'], savedAt: 1798895000000 }),
  'yjsp.mapQuality.v1': 'high',
  'yjsp.taskAuto.v1': '1',
  'yjsp.codex.store.v1': JSON.stringify({ activeId:'m1', sessions:[{ id:'m1', title:'主会话', createdAt:1, updatedAt:2, messages:[{ role:'user', content:'hello' }] }] }),
  'yjsp.selfPkgDisabled': '{"pkgx":true}',
  'yjsp.selfPkgErrors': '{"pkgx":2}',
  'yjsp.safeMode': '0'
};

async function make(seed){
  seed = seed || {};
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push((e.stack||e.message)));
  await page.addInitScript((seed)=>{
    const load=(k,d)=>{ try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d} };
    window.__map = {}; window.__bin = {}; window.__data = {}; window.__dataB64 = {};
    window.__self = Object.assign({}, seed.selfFiles || {});
    function selfEntries(p){
      var prefix=''; p=String(p||'.').replace(/^\/+|\/+$/g,''); if(p && p!=='.') prefix=p+'/';
      var entries={}, dirs={};
      Object.keys(window.__self).forEach(function(k){
        if(prefix && k.indexOf(prefix)!==0) return;
        var rest=k.slice(prefix.length), i=rest.indexOf('/');
        if(i<0) entries[rest]={name:rest,dir:false,size:window.__self[k].length,mtime:Date.now()};
        else { var d=rest.slice(0,i); dirs[d]=true; }
      });
      Object.keys(dirs).forEach(function(d){ entries[d]={name:d,dir:true,size:0,mtime:Date.now()}; });
      return Object.keys(entries).map(function(k){return entries[k];});
    }
    function persist(){ try{ localStorage.setItem('__map', JSON.stringify(window.__map)); localStorage.setItem('__bin', JSON.stringify(window.__bin)); localStorage.setItem('__self', JSON.stringify(window.__self)); }catch(e){} }
    const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version','3.30.0');
    var st=Object.assign({}, seed.stats||{}); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0;
    if(st.senpaiLocId===undefined) st.senpaiLocId='home'; if(!st.outfitFxAt) st.outfitFxAt={};
    localStorage.setItem('yjsp.stats.v1', JSON.stringify(st));
    localStorage.setItem('yjsp.settings.v1', JSON.stringify(Object.assign({}, seed.settings||{})));
    localStorage.setItem('yjsp.chat.v1', JSON.stringify(seed.chat||[]));
    Object.keys(seed.prefs||{}).forEach(function(k){ localStorage.setItem(k, seed.prefs[k]); });
    window.YJSP={ vibrate(){},toast(){},notifyLine(){},cancelNotification(){},shareText(){},exitApp(){},playSfx(){},stopSfx(){},openUrl(){},
      fsList:()=>JSON.stringify({ok:true,entries:[]}),fsRead:()=>JSON.stringify({ok:false}),fsWrite:()=>JSON.stringify({ok:true,bytes:0}),
      selfList:(p)=>JSON.stringify({ok:true,entries:selfEntries(p)}),
      selfRead:(p)=>{ if(window.__self[p]===undefined) return JSON.stringify({ok:false,error:'not found'}); return JSON.stringify({ok:true,content:String(window.__self[p]),truncated:false}); },
      selfWrite:(p,c)=>{ window.__self[p]=String(c); persist(); return JSON.stringify({ok:true,bytes:String(c).length}); },
      selfReset:()=>{ window.__self={}; persist(); return JSON.stringify({ok:true}); },
      selfDelete:(p)=>{ delete window.__self[p]; persist(); return JSON.stringify({ok:true}); },
      fsHome:()=>'/w',selfHome:()=>'/s',
      storageStatus:()=>JSON.stringify({ok:true,shared:true,sharedRoot:'/m',root:'/m'}),requestMapStorage:()=>JSON.stringify({ok:true}),
      mapHome:()=>'/m',mapList:()=>JSON.stringify({ok:true,entries:[]}),
      mapStat:()=>{var b=0,n=0;Object.keys(window.__map).forEach(k=>{b+=window.__map[k].length;n++});Object.keys(window.__bin).forEach(k=>{b+=Math.floor(window.__bin[k].length*3/4);n++});return JSON.stringify({ok:true,path:'/m',bytes:b,files:n});},
      mapRead:(p)=>window.__map[p]!==undefined?JSON.stringify({ok:true,content:window.__map[p]}):JSON.stringify({ok:false}),
      mapWrite:(p,c)=>{window.__map[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      mapReadBase64:(p)=>window.__bin[p]!==undefined?JSON.stringify({ok:true,base64:window.__bin[p]}):JSON.stringify({ok:false}),
      mapWriteBase64:(p,b)=>{window.__bin[p]=b;persist();return JSON.stringify({ok:true,bytes:Math.floor(b.length*3/4)});},
      mapDelete:(p)=>{delete window.__map[p];delete window.__bin[p];persist();return JSON.stringify({ok:true});},
      mapReset:()=>{window.__map={};window.__bin={};persist();return JSON.stringify({ok:true});},
      dataRead:(p)=>p==='adult-pack.json'?JSON.stringify({ok:true,content:JSON.stringify({format:'yjsp-adult-pack-v1',version:1,scenes:[{id:'x'}]})}):(window.__data[p]!==undefined?JSON.stringify({ok:true,content:window.__data[p]}):JSON.stringify({ok:false})),
      dataWrite:(p,c)=>{window.__data[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
      dataWriteBase64:(p,b)=>{window.__dataB64[p]=String(b);persist();return JSON.stringify({ok:true,bytes:Math.floor(String(b).length*3/4)});},
      dataStat:()=>JSON.stringify({ok:true,path:'/s',bytes:100,files:1}),
      buildDefaultExpansion:(t,force)=>JSON.stringify({ok:true,bytes:1181116006,reused:true,shards:16,tiles:72000,elapsedMs:12,format:'yjsp-default-expansion-v2'}),
      startDefaultExpansion:(id,t,force)=>{ setTimeout(function(){ window.__yjspExpansion(id,'done',JSON.stringify({ok:true,bytes:1181116006,reused:false,shards:16,tiles:72000,format:'yjsp-default-expansion-v2'})); }, 20); },
      httpPost:()=>{},httpGet:()=>{},execShell:()=>{},systemInfo:()=>'{}',info:()=>'{"version":"3.30.0"}' };
  }, seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(520);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(200);
  return {page,errors};
}

/* M1: migration package UI, export zip, full restore, file input, validation */
{
  log('\n== M1 migration package ==');
  const {page,errors}=await make({settings:SETTINGS, stats:STATS, chat:[{ jp:'こんにちは', zh:'你好', at: 1798895000000 }], selfFiles:SELF, prefs:PREFS});
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'template'}); });
  await page.waitForTimeout(260);
  await page.evaluate(()=>{
    var w=JSON.parse(window.YJSP_V39.exportMap().json); w.current='cafe'; window.YJSP_V39.importMap(w);
  });
  const ui=await page.evaluate(()=>{
    var box=document.querySelector('#migrationBox'), be=document.querySelector('#btnMigrationExport'), bi=document.querySelector('#btnMigrationImport'), fi=document.querySelector('#migrationFile');
    return { box:!!box, be:!!be, bi:!!bi, fi:!!fi, accept:fi?fi.getAttribute('accept'):'', info:(document.querySelector('#migrationInfo')||{}).textContent||'', sum:window.YJSP_V330.summary() };
  });
  check('migration UI & API exist; summary counts self files and prefs', ui.box && ui.be && ui.bi && ui.fi && ui.accept.indexOf('zip')>=0 && ui.info.indexOf('API Key')>=0 && ui.info.indexOf('1.2GB LOD')>=0 && ui.sum.selfFiles===4 && ui.sum.prefsKeys===7, {sum:ui.sum,accept:ui.accept});

  await page.evaluate(()=>{ document.querySelector('#btnMigrationExport').click(); });
  await page.waitForFunction(()=>{ var k=Object.keys(window.__dataB64||{}).filter(function(x){return x.indexOf('migration-export-')===0}); return k.length>0 && (document.querySelector('#migrationResult')||{}).textContent.indexOf('已导出迁移包')>=0; }, {timeout:8000});
  const exp=await page.evaluate(()=>{
    var k=Object.keys(window.__dataB64).filter(function(x){return x.indexOf('migration-export-')===0}).pop();
    return { key:k, b64:window.__dataB64[k], res:document.querySelector('#migrationResult').textContent, btn:document.querySelector('#btnMigrationExport').textContent };
  });
  const _d=new Date(); const _dk=_d.getFullYear()+'-'+String(_d.getMonth()+1).padStart(2,'0')+'-'+String(_d.getDate()).padStart(2,'0');
  check('export button writes 810-data zip and reports result', exp.key==='migration-export-'+_dk+'.zip' && exp.res.indexOf('已导出迁移包')>=0 && exp.res.indexOf('810-data/migration-export-'+_dk+'.zip')>=0 && exp.res.indexOf('不含 API Key')>=0 && exp.btn==='导出迁移包', {key:exp.key,res:exp.res.slice(0,90),btn:exp.btn});

  const zipInfo=await page.evaluate(async()=>{
    var k=Object.keys(window.__dataB64).filter(function(x){return x.indexOf('migration-export-')===0}).pop();
    var b64=window.__dataB64[k];
    var zip=await window.JSZip.loadAsync(b64,{base64:true});
    var names=Object.keys(zip.files).filter(function(n){return !zip.files[n].dir}).sort();
    var manifest=JSON.parse(await zip.files['manifest.json'].async('string'));
    var save=JSON.parse(await zip.files['save.json'].async('string'));
    var map=JSON.parse(await zip.files['map.json'].async('string'));
    var prefs=JSON.parse(await zip.files['prefs.json'].async('string'));
    var css=await zip.files['self/custom.css'].async('string');
    return { names:names, manifest:manifest, saveKey:save.settings.aiKey, saveProv:(save.settings.providers||[]).map(function(p){return p.key}), favor:save.stats.favor, chat:(save.chat||[]).length, mapCurrent:map.current, mapLocations:(map.locations||[]).length, prefs:prefs, css:css, hasSecret:JSON.stringify(save).indexOf('sk-secret-123')>=0 };
  });
  const namesOk=['manifest.json','map.json','prefs.json','save.json','self/custom.css','self/custom.js','self/nested/extra.js','self/packages.json'].every(function(n){return zipInfo.names.indexOf(n)>=0});
  check('zip has manifest/save/map/prefs/self; no API key, LOD or adult pack; manifest counts correct', namesOk && zipInfo.names.every(function(n){return n.indexOf('default-expansion')<0 && n.indexOf('adult-pack')<0}) && zipInfo.manifest.format==='yjsp-migration-v1' && zipInfo.manifest.version==='3.30.0' && zipInfo.manifest.counts.locations===49 && zipInfo.manifest.counts.selfFiles===4 && zipInfo.manifest.counts.prefsKeys===7 && zipInfo.saveKey==='' && zipInfo.saveProv.every(function(k){return k===''}) && zipInfo.hasSecret===false && zipInfo.favor===4321 && zipInfo.chat===1 && zipInfo.mapCurrent==='cafe' && zipInfo.mapLocations===49 && zipInfo.prefs.format==='yjsp-migration-prefs-v1' && zipInfo.prefs.values['yjsp.mapQuality.v1']==='high' && zipInfo.css.indexOf('--migration-marker')>=0 && zipInfo.manifest.excluded.join('|').indexOf('API Key')>=0 && zipInfo.manifest.excluded.join('|').indexOf('1.2GB')>=0, {names:zipInfo.names,counts:zipInfo.manifest.counts,key:zipInfo.saveKey});

  const zipPath='/tmp/810-IKSG-migration-test.zip';
  fs.writeFileSync(zipPath, Buffer.from(exp.b64,'base64'));

  const imported=await page.evaluate(async()=>{
    var out={};
    window.YJSP_APP.setSettings({aiKey:'sk-local-new',providers:[{id:'p1',name:'Local',base:'http://127.0.0.1:11434/v1',key:'sk-local-prov',model:'qwen2.5:7b'}]});
    localStorage.setItem('yjsp.stats.v1', JSON.stringify({favor:1}));
    localStorage.setItem('yjsp.chat.v1', '[]');
    var w=JSON.parse(window.YJSP_V39.exportMap().json); w.current='home'; window.YJSP_V39.importMap(w);
    window.YJSP.selfReset(); window.YJSP.selfWrite('stray.txt','x'); window.YJSP.selfWrite('custom.css','/* old */');
    ['yjsp.term.v1','yjsp.mapQuality.v1','yjsp.taskAuto.v1','yjsp.codex.store.v1','yjsp.selfPkgDisabled','yjsp.selfPkgErrors','yjsp.safeMode'].forEach(function(k){localStorage.removeItem(k)});
    localStorage.setItem('yjsp.term.v1', JSON.stringify({cwd:'/tmp',history:['bad']})); localStorage.setItem('yjsp.mapQuality.v1','low'); localStorage.setItem('yjsp.taskAuto.v1','0');
    var b64=window.__dataB64[Object.keys(window.__dataB64).filter(function(x){return x.indexOf('migration-export-')===0}).pop()];
    var r=await window.YJSP_V330.importPackage(b64);
    var se=JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}'), st=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'), ch=JSON.parse(localStorage.getItem('yjsp.chat.v1')||'[]');
    var prefs={}; ['yjsp.term.v1','yjsp.mapQuality.v1','yjsp.taskAuto.v1','yjsp.codex.store.v1','yjsp.selfPkgDisabled','yjsp.selfPkgErrors','yjsp.safeMode'].forEach(function(k){prefs[k]=localStorage.getItem(k)});
    var selfKeys=Object.keys(window.__self).sort();
    var cur=''; try { cur=JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'})).current; } catch(e) {}
    var bk=window.YJSP_V39.backups();
    out={ r:r, key:se.aiKey, provKey:(se.providers||[]).map(function(p){return p.key}), favor:st.favor, chat:ch.length, cur:cur, selfKeys:selfKeys, prefs:prefs, bkTop:bk[0]&&bk[0].reason, res:document.querySelector('#migrationResult').textContent, applied:window.__selfApplyCount||0 };
    return out;
  });
  check('import restores save/map/self/prefs, keeps local API key and writes pre-import backup', imported.r.ok===true && imported.r.version==='3.30.0' && imported.r.mapLocations===49 && imported.r.selfFiles===4 && imported.r.prefsKeys===7 && imported.r.errors.length===0 && imported.key==='sk-local-new' && imported.provKey.join(',')==='sk-local-prov' && imported.favor===4321 && imported.chat===1 && imported.cur==='cafe' && imported.selfKeys.join(',')==='custom.css,custom.js,nested/extra.js,packages.json' && imported.prefs['yjsp.term.v1']===PREFS['yjsp.term.v1'] && imported.prefs['yjsp.mapQuality.v1']==='high' && imported.prefs['yjsp.taskAuto.v1']==='1' && imported.prefs['yjsp.codex.store.v1']===PREFS['yjsp.codex.store.v1'] && imported.prefs['yjsp.selfPkgDisabled']==='{"pkgx":true}' && imported.bkTop==='迁移导入前自动备份' && imported.res.indexOf('迁移包导入完成')>=0, {ok:imported.r.ok,errors:imported.r.errors,key:imported.key,prov:imported.provKey,favor:imported.favor,cur:imported.cur,self:imported.selfKeys,bk:imported.bkTop});

  const fileImp=await page.evaluate(()=>{
    localStorage.setItem('yjsp.term.v1', JSON.stringify({cwd:'/bad',history:['bad2']}));
    window.YJSP.selfWrite('stray2.txt','y');
    var w=JSON.parse(window.YJSP_V39.exportMap().json); w.current='home'; window.YJSP_V39.importMap(w);
    window.__migrationLast=null; document.querySelector('#migrationResult').textContent='';
  });
  await page.setInputFiles('#migrationFile', zipPath);
  await page.waitForFunction(()=>window.__migrationLast && window.__migrationLast.at>0, {timeout:8000});
  await page.waitForTimeout(120);
  const fi=await page.evaluate(()=>{
    var r=window.__migrationLast, t=JSON.parse(localStorage.getItem('yjsp.term.v1')||'{}'), cur=''; try { cur=JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'})).current; } catch(e) {}
    return { ok:r.ok, files:r.selfFiles, prefs:r.prefsKeys, termCwd:t.cwd, cur:cur, hasStray:window.__self['stray2.txt']!==undefined, res:document.querySelector('#migrationResult').textContent, inputVal:document.querySelector('#migrationFile').value };
  });
  check('file input import works, clears stray self file and restores terminal/map', fi.ok===true && fi.files===4 && fi.prefs===7 && fi.termCwd==='/root/workspace' && fi.cur==='cafe' && fi.hasStray===false && fi.res.indexOf('迁移包导入完成')>=0 && fi.inputVal==='', {ok:fi.ok,term:fi.termCwd,cur:fi.cur,stray:fi.hasStray});

  const bad=await page.evaluate(async()=>{
    var z=new window.JSZip(); z.file('manifest.json', JSON.stringify({format:'bad-format'})); z.file('save.json','{}');
    var b64=await z.generateAsync({type:'base64'});
    var r=await window.YJSP_V330.importPackage(b64);
    return { r:r, key:JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}').aiKey, selfKeys:Object.keys(window.__self).sort(), res:document.querySelector('#migrationResult').textContent };
  });
  check('invalid migration zip is rejected with error and leaves state untouched', bad.r.ok===false && bad.r.error.indexOf('迁移包格式不是 yjsp-migration-v1')>=0 && bad.key==='sk-local-new' && bad.selfKeys.join(',')==='custom.css,custom.js,nested/extra.js,packages.json' && bad.res.indexOf('迁移包导入失败')>=0, {ok:bad.r.ok,err:bad.r.error,key:bad.key});

  check('M1 no page errors', errors.length===0, errors.slice(0,3));
  await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
