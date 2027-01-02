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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.16.0');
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


/* Y1: yukata outfit art / auto outfit / onsen, expanded Shimokitazawa map (49) */
{
  log('\n== Y1 yukata & Shimokitazawa map ==');
  const fsmod=await import('node:fs');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  const tplRaw=await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  const tplCount=JSON.parse(tplRaw).locations;
  const art={a1:fsmod.existsSync('/root/workspace/810-IKSG/assets/www/avatars/standee_yukata.webp'),a2:fsmod.existsSync('/root/workspace/810-IKSG/assets/www/avatars/event_yukata.webp'),g1:fsmod.existsSync('/root/workspace/810-IKSG/assets/www/gallery/standee_yukata.webp'),g2:fsmod.existsSync('/root/workspace/810-IKSG/assets/www/gallery/event_yukata.webp')};
  check('4 new yukata art assets exist (2 avatars + gallery standee/event)', art.a1&&art.a2&&art.g1&&art.g2, art);
  const of=await page.evaluate(()=>{ var defs=window.YJSP_V35.outfits(); var y=defs.filter(d=>d.name==='温泉浴衣')[0]; var changed=window.YJSP_V35.changeAvatar('event_yukata',{source:'test'}); return {len:defs.length,y:y?{name:y.name,perMin:y.perMin,mods:y.mods,scenes:y.scenes}:null,changed:changed,cur:window.YJSP_V35.current().id,img:document.querySelector('#homeAvatarImg').getAttribute('src'),hint:document.querySelector('#outfitHint').textContent}; });
  check('7 outfit defs incl. yukata + event_yukata avatar renders new webp', of.len===7 && of.y && of.y.perMin && of.y.mods && of.y.scenes.indexOf('温泉旅馆')>=0 && of.changed===true && of.cur==='event_yukata' && of.img==='avatars/event_yukata.webp' && of.hint.indexOf('温泉浴衣')>=0, {len:of.len,cur:of.cur,img:of.img,hint:of.hint.slice(0,30)});
  const auto=await page.evaluate(()=>{
    window.YJSP_V33.setWeather('sunny');
    function tgt(id){ window.YJSP_MAP_SDK.handle({op:'set_current',id:id}); return window.YJSP_V35.autoTarget(); }
    var f=window.YJSP_V37.festivalDefs().filter(x=>x.id==='summerfest')[0];
    return {onsen:tgt('onsen'),beach:tgt('beach'),forest:tgt('forest'),mountain:tgt('mountain'),live:tgt('livehouse'),rec:tgt('record'),vin:tgt('vintage'),thea:tgt('theater'),summer:f&&f.outfit};
  });
  check('onsen→event_yukata, beach→event_bikini, forest/mountain/livehouse/etc→event_casual, summerfest→event_yukata', auto.onsen==='event_yukata' && auto.beach==='event_bikini' && auto.forest==='event_casual' && auto.mountain==='event_casual' && auto.live==='event_casual' && auto.rec==='event_casual' && auto.vin==='event_casual' && auto.thea==='event_casual' && auto.summer==='event_yukata', auto);
  check('map now 49 locations', tplCount===49, {total:tplCount});
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const types=[['onsen','event_yukata'],['beach','event_bikini'],['forest','event_casual'],['mountain','event_casual'],['livehouse','event_casual'],['record','event_casual'],['vintage','event_casual'],['theater','event_casual']];
  const res=[];
  for(const [id,outfit] of types){
    await page.evaluate((id)=>{ window.YJSP_MAP_SDK.handle({op:'set_current',id:id}); window.YJSP_V35.maybeAuto('test'); }, id);
    await page.waitForTimeout(110);
    const r=await page.evaluate(()=>({acts:[...document.querySelectorAll('#mapActions .action-btn')].map(b=>b.textContent),cur:window.YJSP_V35.current().id}));
    res.push({id:r.acts.length,first:r.acts[0]||'',cur:r.cur,outfitOk:r.cur===outfit});
  }
  check('new places have location actions & auto outfit swaps', res[0].id===3 && res[1].id===4 && res[2].id===3 && res[3].id===3 && res[4].id===3 && res[5].id===2 && res[6].id===2 && res[7].id===2 && res.every(x=>x.outfitOk) && res[2].first.indexOf('林间散步')>=0 && res[3].first.indexOf('一起登山')>=0 && res[4].first.indexOf('看乐队演出')>=0 && res[5].first.indexOf('淘黑胶唱片')>=0 && res[6].first.indexOf('挑古着外套')>=0 && res[7].first.indexOf('看小剧场演出')>=0, res);
  // onsen yukata action & synergy + livehouse action dialogue
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current',id:'onsen'}); window.YJSP_V35.maybeAuto('test'); }); await page.waitForTimeout(130);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  const on=await page.evaluate(()=>({info:document.querySelector('#mapEventInfo').textContent,cur:window.YJSP_V35.current().id,dlg:document.querySelector('#activityDialogueBody').textContent,story:document.querySelector('#storyTitle').textContent}));
  check('onsen action uses yukata synergy & onsen dialogue', on.cur==='event_yukata' && on.info.indexOf('服装契合 · 温泉浴衣')>=0 && on.info.indexOf('温泉旅馆的浴衣最合适')>=0 && on.info.indexOf('泡温泉')>=0, {cur:on.cur,info:on.info.slice(0,80)});
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current',id:'livehouse'}); window.YJSP_V35.maybeAuto('test'); }); await page.waitForTimeout(130);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  const live=await page.evaluate(()=>({dlg:document.querySelector('#activityDialogueBody').textContent,info:document.querySelector('#mapEventInfo').textContent,la:window.YJSP_V310.lastAction()}));
  check('livehouse show action: music dialogue references Shimokitazawa bands & records location action', live.dlg.indexOf('下北沢')>=0 && live.dlg.indexOf('最高')>=0 && live.info.indexOf('看乐队演出')>=0 && live.la && live.la.source==='location', {dlg:live.dlg.slice(0,70),la:live.la&&live.la.source});
  check('Y1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
