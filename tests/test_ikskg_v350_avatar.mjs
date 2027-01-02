import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const BASE_SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'http://127.0.0.1:11434/v1', aiKey:'', aiModel:'qwen2.5:7b', modelMode:'local', modelConnected:true, modelSig:'', memories:[], confessed:true, sexAllowed:true, outfitAuto:true, activeCard:'senpai', providers:[], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const BASE_STATS = { talk:0, favor:12000, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:50, desire:30, energy:50, trust:40, possess:20, activity:'喝红茶', yen:3000, senpaiLocId:'home', ongoingDoneCount:0, ongoingTotalMin:0, outfitFxAt:{} };

async function make(seed){
  seed = seed || {};
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript((seed)=>{
    const load=(k,d)=>{ try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d} };
    window.__map = load('__map', {}); window.__bin = load('__bin', {});
    function persist(){ try{ localStorage.setItem('__map', JSON.stringify(window.__map)); localStorage.setItem('__bin', JSON.stringify(window.__bin)); }catch(e){} }
    const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.21.0');
    var st=Object.assign({}, seed.stats||{}); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0;
    if(st.senpaiLocId===undefined) st.senpaiLocId='home';
    if(!st.outfitFxAt) st.outfitFxAt={};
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
      execShell:(c,d,id)=>setTimeout(()=>window.__yjspExec(id,0,'',false),10),systemInfo:()=>'{}',info:()=>'{"version":"3.5.0"}' };
  }, seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(500);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(250);
  return {page,errors};
}
const getStats=(page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'));
const getSettings=(page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}'));

/* A1: outfit definitions, switch effects, cooldown, UI, prompt */
{
  log('\n== A1 outfit defs & switch effects ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  const d0=await page.evaluate(()=>({defs:window.YJSP_V35.outfits(), cur:window.YJSP_V35.current(), st:window.JYSP_V35?null:document.querySelector('#stOutfit').textContent, hint:document.querySelector('#outfitHint').textContent, img:document.querySelector('#homeAvatarImg').getAttribute('src')}));
  check('7 outfit defs with perMin / switchFx / mods', d0.defs.length===7 && d0.defs.every(d=>d.name&&d.perMin&&d.switchFx&&d.mods&&d.scenes), d0.defs.map(d=>d.name));
  check('default outfit standee_casual & UI lines', d0.cur.id==='standee_casual' && d0.cur.name==='立绘版·常服' && d0.st.indexOf('立绘版·常服')>=0 && d0.hint.indexOf('当前服装：立绘版·常服')>=0 && d0.img==='avatars/standee_casual.webp', {cur:d0.cur,st:d0.st});
  // manual switch to event_maid (first time → fx)
  let s0=await getStats(page);
  const r1=await page.evaluate(()=>window.YJSP_V35.changeAvatar('event_maid',{source:'测试手动'}));
  let s1=await getStats(page);
  const u1=await page.evaluate(()=>({settings:JSON.parse(localStorage.getItem('yjsp.settings.v1')), img:document.querySelector('#homeAvatarImg').getAttribute('src'), prev:document.querySelector('#setAvatarPreview').getAttribute('src'), st:document.querySelector('#stOutfit').textContent, hint:document.querySelector('#outfitHint').textContent, last:window.YJSP_V35.lastOutfit(), prompt:window.YJSP_V34.prompt()}));
  check('manual switch event_maid applies mood+4, trust+4 (event +1)', r1===true && u1.settings.avatar==='event_maid' && s1.mood-s0.mood===4 && s1.trust-s0.trust===4 && s1.desire===s0.desire, {mood:s1.mood-s0.mood,trust:s1.trust-s0.trust});
  check('avatars updated on home/settings + UI text', u1.img==='avatars/event_maid.webp' && u1.prev==='avatars/event_maid.webp' && u1.st.indexOf('场景版·女仆装')>=0 && u1.hint.indexOf('红茶馆')>=0 && u1.hint.indexOf('信赖 ×1.20')>=0, {st:u1.st});
  check('lastOutfit recorded & prompt includes outfit', u1.last.id==='event_maid' && u1.last.parts.join(',').indexOf('心情 +4')>=0 && u1.prompt.indexOf('先輩服装（头像即衣服）：场景版·女仆装')>=0 && u1.prompt.indexOf('信赖 ×1.20')>=0, u1.last);
  // switch to bunny then back to maid within 10min → cooldown, stats unchanged
  const r2=await page.evaluate(()=>window.YJSP_V35.changeAvatar('standee_bunny',{source:'测试'}));
  let s2=await getStats(page);
  check('switch standee_bunny: mood+2, desire+6, possess+3', r2===true && s2.mood-s1.mood===2 && s2.desire-s1.desire===6 && s2.possess-s1.possess===3, {mood:s2.mood-s1.mood,desire:s2.desire-s1.desire,possess:s2.possess-s1.possess});
  await page.evaluate(()=>window.YJSP_V35.changeAvatar('event_maid',{source:'冷却测试'}));
  let s3=await getStats(page);
  check('same avatar within cooldown gives no extra fx', s3.mood===s2.mood && s3.trust===s2.trust && s3.desire===s2.desire && s3.possess===s2.possess, {mood:s3.mood,trust:s3.trust});
  // mods
  const mods=await page.evaluate(()=>{ var out={}; ['standee_casual','standee_bunny','standee_maid','event_bikini','standee_kendo','event_homewear'].forEach(function(id){ window.YJSP_V35.changeAvatar(id,{force:true,fx:false}); out[id]=window.YJSP_V35.mods(); }); return out; });
  check('outfit mods values', mods.standee_casual.__active===false && mods.standee_bunny.desire===1.25 && mods.standee_bunny.possess===1.15 && mods.standee_maid.trust===1.2 && mods.standee_maid.mood===1.05 && mods.event_bikini.desire===1.2 && mods.event_bikini.possess===1.1 && mods.standee_kendo.energy===0.8 && mods.event_homewear.mood===1.15, mods);
  // applyInteractionEffects scaling with bunny
  const sc=await page.evaluate(()=>{
    window.YJSP_V35.changeAvatar('standee_bunny',{force:true,fx:false});
    var before=JSON.parse(JSON.stringify(JSON.parse(localStorage.getItem('yjsp.stats.v1'))));
    window.YJSP_V35.applyInteractionEffects({mood:10,desire:10,trust:10,possess:10,energy:-10},'缩放测试');
    var after=JSON.parse(localStorage.getItem('yjsp.stats.v1'));
    return {before:before,after:after};
  });
  const dMood=+(sc.after.mood-sc.before.mood).toFixed(2), dDes=+(sc.after.desire-sc.before.desire).toFixed(2), dTrust=+(sc.after.trust-sc.before.trust).toFixed(2), dPos=+(sc.after.possess-sc.before.possess).toFixed(2), dEn=+(sc.after.energy-sc.before.energy).toFixed(2);
  check('bunny scales flirting effects: desire ×1.25, possess ×1.15 (others ×1)', dMood===10 && dDes===12.5 && dTrust===10 && dPos===11.5 && dEn===-10, {dMood,dDes,dTrust,dPos,dEn});
  // maid scaling
  const sc2=await page.evaluate(()=>{
    window.YJSP_V35.changeAvatar('standee_maid',{force:true,fx:false});
    var before=JSON.parse(localStorage.getItem('yjsp.stats.v1'));
    before.mood=50; before.trust=40; before.energy=60; before.desire=30; before.possess=20;
    // in-memory state differs from localStorage; use a direct call and compare deltas via a second call
    var b=JSON.parse(localStorage.getItem('yjsp.stats.v1'));
    window.YJSP_V35.applyInteractionEffects({mood:10,trust:10,energy:-10},'缩放测试2');
    var a=JSON.parse(localStorage.getItem('yjsp.stats.v1'));
    return {dMood:+(a.mood-b.mood).toFixed(2), dTrust:+(a.trust-b.trust).toFixed(2), dEn:+(a.energy-b.energy).toFixed(2)};
  });
  check('maid scales mood ×1.05, trust ×1.20; kendo-like energy unchanged', sc2.dMood===10.5 && sc2.dTrust===12 && sc2.dEn===-10, sc2);
  check('A1 no errors', errors.length===0, errors);
  await page.context().close();
}

/* A2: auto outfit by location/weather/date/sex + auto switch UI */
{
  log('\n== A2 auto outfit ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  const seq=await page.evaluate(async()=>{
    var out={};
    function go(id){ window.YJSP_V34.syncMapTo(id,{source:'换装测试'}); var s=window.YJSP_V35.state(); out[id]={id:s.id,name:s.name,last:s.lastOutfit&&s.lastOutfit.source,img:document.querySelector('#homeAvatarImg').getAttribute('src')}; }
    go('home'); go('cafe'); go('onsen'); go('gym'); go('lovehotel'); go('street');
    return out;
  });
  check('home → standee_homewear', seq.home.id==='standee_homewear' && seq.home.img==='avatars/standee_homewear.webp', seq.home);
  check('cafe → event_maid', seq.cafe.id==='event_maid', seq.cafe);
  check('onsen → event_yukata', seq.onsen.id==='event_yukata', seq.onsen);
  check('gym → event_kendo', seq.gym.id==='event_kendo', seq.gym);
  check('lovehotel → event_bunny', seq.lovehotel.id==='event_bunny', seq.lovehotel);
  check('street → event_casual', seq.street.id==='event_casual', seq.street);
  check('auto switches did not grant switch fx (lastOutfit.fx null)', await page.evaluate(()=>window.YJSP_V35.lastOutfit() && window.YJSP_V35.lastOutfit().fx===null), await page.evaluate(()=>window.YJSP_V35.lastOutfit()));
  // weather driven
  const wx=await page.evaluate(()=>{
    window.YJSP_V33.setWeather('snow'); window.YJSP_V34.syncMapTo('park',{source:'换装测试'}); var a=window.YJSP_V35.state().id;
    window.YJSP_V33.setWeather('heat'); window.YJSP_V34.syncMapTo('street',{source:'换装测试'}); var b=window.YJSP_V35.state().id;
    window.YJSP_V33.setWeather('auto'); window.YJSP_V34.syncMapTo('arcade',{source:'换装测试'}); var c=window.YJSP_V35.state().id;
    return {snowPark:a,heatStreet:b,arcade:c};
  });
  check('weather context: snow park → kendo, heat street → bikini, arcade → casual', wx.snowPark==='event_kendo' && wx.heatStreet==='event_bikini' && wx.arcade==='event_casual', wx);
  // auto off via settings switch
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(200);
  const sw0=await page.evaluate(()=>({checked:document.querySelector('#swOutfitAuto').checked, auto:window.YJSP_V35.state().auto}));
  check('settings auto outfit switch checked by default', sw0.checked===true && sw0.auto===true, sw0);
  await page.evaluate(()=>document.querySelector('#swOutfitAuto').click()); await page.waitForTimeout(180);
  let st=await getSettings(page);
  check('unchecking switch saves outfitAuto=false', st.outfitAuto===false && await page.evaluate(()=>window.YJSP_V35.state().auto===false));
  const off=await page.evaluate(()=>{ window.YJSP_V34.syncMapTo('onsen',{source:'换装测试'}); return {id:window.YJSP_V35.state().id, avatar:JSON.parse(localStorage.getItem('yjsp.settings.v1')).avatar}; });
  check('auto off keeps avatar on context change', off.id==='event_casual' && off.avatar==='event_casual', off);
  // manual switch still works with auto off
  const man=await page.evaluate(()=>{ var r=window.YJSP_V35.changeAvatar('standee_homewear',{source:'自动关闭时手动'}); return {r:r,id:window.YJSP_V35.state().id}; });
  check('manual switch works while auto off', man.r===true && man.id==='standee_homewear', man);
  await page.evaluate(()=>document.querySelector('#swOutfitAuto').click()); await page.waitForTimeout(220);
  const on=await page.evaluate(()=>({auto:window.YJSP_V35.state().auto, id:window.YJSP_V35.state().id, checked:document.querySelector('#swOutfitAuto').checked}));
  check('re-enable auto switch triggers context outfit (onsen → yukata)', on.auto===true && on.checked===true && on.id==='event_yukata', on);
  // sex context
  const sx=await page.evaluate(()=>{ window.YJSP_V34.syncMapTo('home',{source:'换装测试'}); var before=window.YJSP_V35.state().id; var r=window.YJSP_V33.startSex({placeName:'野獃邸'}); var after=window.YJSP_V35.state(); window.YJSP_V33.setSexAllowed(false); return {before:before, r:r, after:after.id, active:(JSON.parse(localStorage.getItem('yjsp.stats.v1')).sex||{}).active}; });
  check('homewear at home then sex switches to event_bunny', sx.before==='standee_homewear' && sx.r===true && sx.after==='event_bunny', sx);
  // date start at home kind event
  await page.evaluate(()=>window.YJSP_V33.setSexAllowed(true));
  const dt=await page.evaluate(()=>{
    window.YJSP_V34.syncMapTo('home',{source:'换装测试'}); window.YJSP_V35.setAuto(true);
    var b=window.YJSP_V35.state().id;
    return {b:b, target:window.YJSP_V35.autoTarget()};
  });
  check('auto target at home with auto on = standee_homewear', dt.target==='standee_homewear', dt);
  check('A2 no errors', errors.length===0, errors);
  await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
