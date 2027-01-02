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










/* D2: 3.26.0 date scene thumb / memory thumbnails / livehouse band accent */
{
  log('\n== D2 date media & band accent ==');
  const {page,errors}=await make({settings:Object.assign({},BASE_SETTINGS,{confessed:true}), stats:Object.assign({},BASE_STATS,{favor:12000, yen:3000})});
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'template'}); }); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'home'}); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const plan=await page.evaluate(()=>{ window.YJSP_V33.clearPlan(); var a=window.YJSP_V33.addStop('forest'); var b=window.YJSP_V33.addStop('beach'); return {a:a,b:b,plan:window.YJSP_V33.plan()}; });
  check('date plan accepts forest then beach stops', plan.plan.length===2 && plan.plan[0]==='forest' && plan.plan[1]==='beach', plan);
  await page.evaluate(()=>window.YJSP_V33.startDate()); await page.waitForTimeout(320);
  for(let i=0;i<12;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d||d.index>=1||d.itineraryDone) break; await page.evaluate(()=>window.YJSP_V33.goNext()); await page.waitForTimeout(180); }
  const ds=await page.evaluate(()=>({d:window.YJSP_V33.dateState(), img:window.YJSP_V318.dateScene(), cur:window.YJSP_MAP_SDK.handle({op:'info'}) }));
  check('during date at forest the date scene thumbnail shows event_forest image', ds.d && ds.d.active===true && ds.img && ds.img.visible===true && ds.img.src==='gallery/event_forest.webp', {idx:ds.d&&ds.d.index,img:ds.img});
  for(let i=0;i<30;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d||d.itineraryDone) break; await page.evaluate(()=>window.YJSP_V33.goNext()); await page.waitForTimeout(150); }
  const mem=await page.evaluate(()=>{ var d=window.YJSP_V33.dateState(); var mems=(JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').dateMemories)||[]; var last=mems[mems.length-1]; var btn=document.querySelector('#dateMemories button[data-date-memory]'); return {done:d&&d.itineraryDone, last:last, thumb:!!(btn&&btn.querySelector('img')), thumbSrc:btn&&btn.querySelector('img')?btn.querySelector('img').getAttribute('src'):''}; });
  check('completed date memory stores scene img (beach) & memory button renders thumbnail', mem.done===true && mem.last && mem.last.img==='gallery/event_beach.webp' && mem.thumb===true && mem.thumbSrc==='gallery/event_beach.webp', {done:mem.done,img:mem.last&&mem.last.img,thumb:mem.thumb,src:mem.thumbSrc});
  await page.locator('#dateMemories button[data-date-memory]').last().click(); await page.waitForTimeout(180);
  const look=await page.evaluate(()=>({title:document.querySelector('#storyTitle').textContent, img:(function(){var el=document.querySelector('#storyImg');return {src:el.getAttribute('src')||'',disp:getComputedStyle(el).display};})()}));
  check('clicking memory shows story with beach scene image', look.title.indexOf('约会回忆')===0 && look.img.src==='gallery/event_beach.webp' && look.img.disp!=='none', look);
  check('D2a no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}
{
  log('\n== D3 livehouse band accent ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{favor:12000})});
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'template'}); }); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'}); window.YJSP_V35.maybeAuto('test'); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  const ac0=await page.evaluate(()=>{ var s=window.YJSP_V311.state(); var card=document.querySelector('#musicSceneCard'); return {band:s.bandId, accent:card.style.getPropertyValue('--band-accent'), hint:document.querySelector('#musicSceneHint').textContent, map:window.YJSP_V318.bandAccents()}; });
  check('livehouse active show sets band accent color & 演出中 · band hint', ac0.accent===ac0.map[ac0.band] && ac0.hint.indexOf('演出中 · ')===0 && ac0.hint.indexOf(ac0.band==='shimokita_boys'?'下北沢ボーイズ':ac0.band==='shelter_girls'?'シェルター・ガールズ':ac0.band==='chasawa_blues'?'茶沢ブルースバンド':'ネオン・ノイズ')>=0, ac0);
  for(let i=0;i<3;i++){ await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(160); }
  const ac1=await page.evaluate(()=>({accent:document.querySelector('#musicSceneCard').style.getPropertyValue('--band-accent'), hint:document.querySelector('#musicSceneHint').textContent}));
  check('finished show keeps band accent & switches hint to 上一场 · band', ac1.accent===ac0.accent && ac1.hint.indexOf('上一场 · ')===0 && ac1.hint.indexOf('下北沢')>=0 || ac1.hint.indexOf('シェルター')>=0 || ac1.hint.indexOf('茶沢')>=0 || ac1.hint.indexOf('ネオン')>=0, ac1);
  check('D3 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
