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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.13.0');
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




/* D1: 3.12.0 Livehouse deep — lyrics, ticket, fans, photo, signed record, set bonus */
{
  log('\n== D1 music deep ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{yen:5000})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.evaluate(()=>{ window.YJSP_V33.setWeather('sunny'); window.YJSP_MAP_SDK.handle({op:'set_current', id:'livehouse'}); window.YJSP_V35.maybeAuto('test'); });
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const api=await page.evaluate(()=>({lyrics:Object.keys(window.YJSP_V312.lyrics()).length,sets:window.YJSP_V312.setDefs().length}));
  check('4 band lyric sets & 4 music sets defined', api.lyrics===4 && api.sets===4, api);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(330);
  const st0=await page.evaluate(()=>window.YJSP_V311.state());
  await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(200);
  const mid=await page.evaluate(()=>{ var s=window.YJSP_V311.state(); return {s:s, ly:window.YJSP_V312.lyrics()[s.bandId], text:document.querySelector('#musicSceneText').textContent, vn:window.YJSP_VN.state()}; });
  check('advance shows song lyric in state/card/VN stage line', mid.s.song===1 && mid.s.lastLyric===mid.ly[0] && mid.text.indexOf('歌词「'+mid.ly[1]+'」')>=0 && mid.vn && mid.vn.source==='action' && JSON.stringify(mid.vn).indexOf(mid.ly[0])>=0, {lyric:mid.s.lastLyric,text:mid.text.slice(0,70)});
  const fBefore=await getStats(page);
  for(let i=0;i<2;i++){ await page.locator('#musicSceneActions button[data-music-act="live_next"]').click(); await page.waitForTimeout(180); }
  const fin=await page.evaluate(()=>({s:window.YJSP_V311.state(),tk:window.YJSP_V312.tickets(),fans:window.YJSP_V312.fans(),col:document.querySelector('#musicCollectionLine').textContent,title:document.querySelector('#storyTitle').textContent,body:document.querySelector('#storyText').textContent,acts:[...document.querySelectorAll('#musicSceneActions button[data-music-act]')].map(b=>b.getAttribute('data-music-act'))}));
  const fAfter=await getStats(page);
  check('finish awards ticket SHM-0001, fans, story mention & action buttons', fin.s.done===true && fin.tk.count===1 && fin.tk.last && fin.tk.last.no==='SHM-0001' && fin.tk.last.bandId===st0.bandId && fin.fans.seen.includes(st0.bandId) && fin.fans.bands[st0.bandId]>=5 && fin.fans.total>=5 && fin.title.indexOf('安可结束')>=0 && fin.body.indexOf('票根 SHM-0001')>=0 && fin.body.indexOf('粉丝度 +')>=0 && fin.acts.includes('photo') && fin.acts.includes('buy_signed') && fin.col.indexOf('票根 1')>=0 && fin.col.indexOf('粉丝度 ')>=0 && fin.col.indexOf('合影 0')>=0 && fin.col.indexOf('套装 0/4')>=0, {tk:fin.tk&&fin.tk.last, fans:fin.fans, acts:fin.acts, col:fin.col.slice(0,80)});
  // photo
  const pBefore=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="photo"]').click(); await page.waitForTimeout(200);
  const ph=await page.evaluate(()=>({s:window.YJSP_V311.state(),photos:window.YJSP_V312.photos(),title:document.querySelector('#storyTitle').textContent,body:document.querySelector('#storyText').textContent,again:window.YJSP_V312.photo(),btn:[...document.querySelectorAll('#musicSceneActions button[data-music-act="photo"]')].map(b=>({t:b.textContent,d:b.disabled}))}));
  const pAfter=await getStats(page);
  check('photo: one per show, favor+8/possess+3/mood+2, caption saved & button disabled', ph.s.photoTaken===true && ph.photos.length===1 && ph.photos[0].caption.indexOf('合影')>=0 && ph.title.indexOf('合影留念')>=0 && ph.again.ok===false && ph.again.error==='photo_taken' && pAfter.favor-pBefore.favor===8 && pAfter.possess-pBefore.possess===3 && pAfter.mood-pBefore.mood===2 && ph.btn[0] && ph.btn[0].d===true, {photos:ph.photos.length,dF:pAfter.favor-pBefore.favor,dP:pAfter.possess-pBefore.possess,again:ph.again});
  // signed record
  const sBefore=await getStats(page);
  await page.locator('#musicSceneActions button[data-music-act="buy_signed"]').click(); await page.waitForTimeout(200);
  const sg=await page.evaluate(()=>({mc:window.YJSP_V311.collection(),title:document.querySelector('#storyTitle').textContent,again:window.YJSP_V312.buySigned(),btn:[...document.querySelectorAll('#musicSceneActions button[data-music-act="buy_signed"]')].map(b=>({t:b.textContent,d:b.disabled}))}));
  const sAfter=await getStats(page);
  check('signed record: costs 1400, owned in collection, favor+18/mood+8/trust+4/possess+4, once only', sAfter.yen===sBefore.yen-1400 && sg.mc.signed[st0.bandId] && sAfter.favor-sBefore.favor===18 && sAfter.mood-sBefore.mood===8 && sAfter.trust-sBefore.trust===4 && sAfter.possess-sBefore.possess===4 && sg.title.indexOf('签名纪念盘')>=0 && sg.again.ok===false && sg.again.error==='owned' && sg.btn[0] && sg.btn[0].d===true, {yen:sAfter.yen,dF:sAfter.favor-sBefore.favor,again:sg.again});
  // set completion: buy same band record + vintage via API
  const setMap=await page.evaluate((bandId)=>{ var defs=window.YJSP_V312.setDefs(); var st=defs.filter(x=>x.bandId===bandId)[0]; var b0=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); var r1=window.YJSP_V311.buy('record', st.record); var b1=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); var r2=window.YJSP_V311.buy('vintage', st.vintage); var b2=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); var s=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'); return {st:st, r1:r1, r2:r2, fav1:b1.favor-b0.favor, fav2:b2.favor-b1.favor, sets:window.YJSP_V312.sets(), has:window.YJSP_V312.hasSet(bandId), body:document.querySelector('#storyText').textContent, title:document.querySelector('#storyTitle').textContent, col:document.querySelector('#musicCollectionLine').textContent, yen:s.yen}; }, st0.bandId);
  check('buying same-band LP + vintage completes set: +10 favor/+5 trust/+5 mood bonus & collection 套装 1/4', setMap.r1 && setMap.r1.ok===true && setMap.r2 && setMap.r2.ok===true && setMap.has===true && setMap.sets.includes(st0.bandId) && setMap.fav1===8 && setMap.fav2>=16 && setMap.col.indexOf('套装 1/4')>=0, {fav1:setMap.fav1,fav2:setMap.fav2,sets:setMap.sets,col:setMap.col.slice(0,90)});
  // set bonus on next show of same band (loop until same band appears)
  const bonus=await page.evaluate((bandId)=>{ var found=null; for(var k=0;k<10 && !found;k++){ var st=window.YJSP_V31&&0; var r=window.YJSP_V311.startShow(); if(!r||!r.ok) break; var s=window.YJSP_V311.state(); var last=null; for(var i=0;i<3;i++) last=window.YJSP_V311.advanceShow(); if(s.bandId===bandId) found={res:last, band:s.bandId, body:document.querySelector('#storyText').textContent}; } return {found:found, coll:window.YJSP_V311.collection(), tickets:window.YJSP_V312.tickets().count}; }, st0.bandId);
  check('completed set boosts matching Livehouse show (setBonus true, extra +5 favor/+3 trust/+5 fans)', bonus.found && bonus.found.res && bonus.found.res.finished===true && bonus.found.res.setBonus===true && bonus.found.res.fansGain>=Math.round(bonus.found.res.hype/5)+5 && bonus.found.body.indexOf('图鉴套装加成生效')>=0 && bonus.found.body.indexOf('好感 +17')>=0 && bonus.found.body.indexOf('信赖 +9')>=0, {found:bonus.found&&{res:bonus.found.res,body:bonus.found.body.slice(0,60)}});
  check('D1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
