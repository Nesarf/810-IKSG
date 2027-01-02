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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.25.0');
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











/* D1: districts, enriched names & detailed models */
{
  log('\n== D1 districts, names & models ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.waitForTimeout(200);
  const info=await page.evaluate(()=>{
    var ds=window.YJSP_V323.districts(), locs=window.YJSP_V323.locations(), w=window.YJSP_V322.mapWorld();
    var dcount={}; locs.forEach(function(l){ dcount[l.district]= (dcount[l.district]||0)+1; });
    var by={}; locs.forEach(function(l){ by[l.id]=l; });
    var models={}; ['home','home_2','school','library','gym','cafe','bookstore','ramen','arcade','station','shrine','river','park','park_3','street_1','street_6','alley','vending','onsen_2','beach','forest','mountain','livehouse','record','vintage','theater','lovehotel','restroom'].forEach(function(id){ models[id]=window.YJSP_V323.modelChildren(id); });
    return {ds:Object.keys(ds).map(function(k){return {id:k,name:ds[k].name,color:ds[k].color};}), locs:locs, dcount:dcount, by:by, models:models, worldHasDistricts:w.locations.every(function(l){return !!l.district && !!l.subName;})};
  });
  check('six districts defined & all 49 locations have district + subName', info.ds.length===6 && ['住宅区','站前商业区','本通り商店街','音乐街','河岸绿地','茶沢山麓'].every(n=>info.ds.some(d=>d.name===n)) && info.locs.length===49 && info.locs.every(l=>l.district && l.districtName && l.subName && l.displayName.indexOf('「')>=0) && info.worldHasDistricts, {districts:info.ds,counts:info.dcount});
  check('district distribution covers all six areas', Object.keys(info.dcount).length===6 && info.dcount.music===4 && info.dcount.residential>=10, info.dcount);
  check('enriched names keep core names & add flavor suffixes', info.by.home.name==='野獃邸' && info.by.cafe.name==='红茶馆' && info.by.arcade.name==='街机厅' && info.by.onsen.name==='温泉旅馆' && info.by.shop.name.indexOf('小倉')>=0 && info.by.bookstore.name.indexOf('紙月')>=0 && info.by.arcade_2.name.indexOf('RHYTHM')>=0 && info.by.arcade_3.name.indexOf('8BIT')>=0 && info.by.cafe.name!==info.by.cafe_2.name, {shop:info.by.shop.name,book:info.by.bookstore.name,cafe2:info.by.cafe_2.name});
  check('per-location 3D detail layers add extra children to all sampled types', Object.keys(info.models).every(id=>info.models[id]>0) && info.models.home_2>=12 && info.models.school>=10 && info.models.shrine>=12 && info.models.livehouse>=20, info.models);
  check('D1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* D2: exploration progress, district line & explore-next mechanics */
{
  log('\n== D2 map exploration & district UI ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(240);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const e0=await page.evaluate(()=>({
    line:document.querySelector('#mapDistrictLine').textContent,disp:getComputedStyle(document.querySelector('#mapDistrictLine')).display,
    btn:!!document.querySelector('#btnMapExploreNext'), btnT:document.querySelector('#btnMapExploreNext')&&document.querySelector('#btnMapExploreNext').textContent,
    ex:window.YJSP_V323.exploration(), near:window.YJSP_V323.nearby(),
    locTexts:[...document.querySelectorAll('#mapLocations .map-loc')].map(b=>b.textContent)
  }));
  check('district line shows district/current/explored count & explore-next button exists', e0.disp==='block' && e0.line.indexOf('街区：')>=0 && e0.line.indexOf('已探索')>=0 && e0.line.indexOf('/49')>=0 && e0.btn===true && e0.btnT.indexOf('探索')>=0 && e0.ex.count>=1, {line:e0.line.slice(0,140),btn:e0.btnT,ex:e0.ex});
  check('location chips show subName and explored/unexplored tags', e0.locTexts.length>=2 && e0.locTexts.every(t=>t.indexOf('「')>=0 && (t.indexOf('已探索')>=0 || t.indexOf('未探索')>=0)), e0.locTexts.slice(0,4));
  check('nearby locations expose district and sorted positive distances', e0.near.length>=1 && e0.near.every((n,i)=>n.distanceM>0 && (i===0||e0.near[i-1].distanceM<=n.distanceM) && n.district), e0.near.slice(0,4));
  const before=await page.evaluate(()=>({cur:window.YJSP_V323.exploration().current,count:window.YJSP_V323.exploration().count}));
  await page.click('#btnMapExploreNext'); await page.waitForTimeout(420);
  const e1=await page.evaluate(()=>({ex:window.YJSP_V323.exploration(),line:document.querySelector('#mapDistrictLine').textContent,next:window.YJSP_V323.nextUnexplored(),curName:(JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').lastMapSync||{}).toName||''}));
  check('explore-next moves to a new location, increments exploration and updates line', e1.ex.current!==before.cur && e1.ex.count===before.count+1 && e1.line.indexOf('当前：')>=0 && e1.line.indexOf('已探索 '+e1.ex.count+'/49')>=0 && e1.ex.visited.length===e1.ex.count, {before,after:{cur:e1.ex.current,count:e1.ex.count},line:e1.line.slice(0,120)});
  const api=await page.evaluate(()=>{ var r=window.YJSP_V323.exploreNext(); var st=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {ok:r.ok,locId:r.loc&&r.loc.id,locName:r.loc&&r.loc.name,stored:Object.keys(st.mapExplored||{}).length}; }); await page.waitForTimeout(300);
  const e2=await page.evaluate(()=>window.YJSP_V323.exploration());
  check('exploreNext API works and exploration persists in localStorage', api.ok===true && e2.count===e1.ex.count+1 && e2.current===api.locId && api.stored===e2.count, {api:api,count:e2.count});
  check('D2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
