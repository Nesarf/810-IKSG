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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.19.0');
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

/* F1: festival date mapping */
{
  log('\n== F1 festivals & seasons ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  const f=await page.evaluate(()=>({defs:window.YJSP_V37.festivalDefs(),vf:window.YJSP_V37.festivalForDate('2027-02-14'),ny:window.YJSP_V37.festivalForDate('2027-01-01'),sf:window.YJSP_V37.festivalForDate('2027-07-20'),bd:window.YJSP_V37.festivalForDate('2027-08-10'),xm:window.YJSP_V37.festivalForDate('2027-12-25'),none:window.YJSP_V37.festivalForDate('2027-03-15')}));
  check('5 festival defs with outfits & gifts', f.defs.length===5 && f.defs.every(x=>x.outfit&&x.giftName) && f.defs.map(x=>x.id).join(',')==='newyear,valentine,summerfest,birthday,christmas', f.defs.map(x=>x.id));
  check('festivalForDate maps dates & seasons', f.vf.def.id==='valentine'&&f.vf.seasonId==='winter'&&f.ny.def.id==='newyear'&&f.ny.seasonId==='winter'&&f.sf.def.id==='summerfest'&&f.sf.seasonId==='summer'&&f.bd.def.id==='birthday'&&f.xm.def.id==='christmas'&&f.none.def===null&&f.none.seasonId==='spring', {vf:f.vf.def&&f.vf.def.id,ny:f.ny.seasonId,none:f.none.def});
  check('F1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* F2: valentine banner, gift, date, outfit */
{
  log('\n== F2 festival UI actions ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_V37.setTestDate('2027-02-14')); await page.waitForTimeout(120);
  const ui=await page.evaluate(()=>({disp:getComputedStyle(document.querySelector('#festivalBanner')).display,title:document.querySelector('#festivalBanner .card-title h3').textContent,text:document.querySelector('#festivalText').textContent,map:document.querySelector('#mapFestival').textContent,gift:document.querySelector('#btnFestivalGift').textContent,date:document.querySelector('#btnFestivalDate').textContent,outfit:document.querySelector('#btnFestivalOutfit').textContent}));
  check('valentine banner + map festival line + buttons', ui.disp==='block' && ui.title.indexOf('情人节')>=0 && ui.text.indexOf('情人节')>=0 && ui.text.indexOf('巧克力')>=0 && ui.map.indexOf('情人节')>=0 && ui.gift.indexOf('本命巧克力')>=0 && ui.date.indexOf('节日约会')>=0 && ui.outfit.indexOf('节日服装')>=0, {title:ui.title,gift:ui.gift});
  const before=await getStats(page);
  await page.click('#btnFestivalGift'); await page.waitForTimeout(120);
  const afterGift=await getStats(page);
  const gv=await page.evaluate(()=>({story:document.querySelector('#storyText').textContent,giftBtn:document.querySelector('#btnFestivalGift').disabled,giftLabel:document.querySelector('#btnFestivalGift').textContent,vn:window.YJSP_VN.state().source,again:window.YJSP_V37.claimGift()}));
  check('claim valentine gift once: rewards + story + VN + disabled', afterGift.favor-before.favor===30 && afterGift.mood-before.mood===10 && afterGift.trust-before.trust===4 && afterGift.desire-before.desire===4 && gv.story.indexOf('本命巧克力')>=0 && gv.giftBtn===true && gv.giftLabel==='今日赠礼已领取' && gv.vn==='story' && gv.again.ok===false, {dFavor:afterGift.favor-before.favor,giftBtn:gv.giftBtn,again:gv.again&&gv.again.error});
  await page.click('#btnFestivalDate'); await page.waitForTimeout(120);
  const st2=await getStats(page);
  const dv=await page.evaluate(()=>({story:document.querySelector('#storyText').textContent,dateBtn:document.querySelector('#btnFestivalDate').disabled,again:window.YJSP_V37.startDate()}));
  check('festival date once: favor +40, story, disabled, second rejected', st2.favor-afterGift.favor===40 && dv.story.indexOf('情人节限定约会')>=0 && dv.dateBtn===true && dv.again.ok===false, {dFavor:st2.favor-afterGift.favor,btn:dv.dateBtn,story:dv.story.slice(0,80),again:dv.again});
  await page.click('#btnFestivalOutfit'); await page.waitForTimeout(100);
  const ov=await page.evaluate(()=>({cur:window.YJSP_V35.current(),outfitBtn:document.querySelector('#btnFestivalOutfit').disabled,text:document.querySelector('#btnFestivalOutfit').textContent}));
  check('festival outfit swaps to event_maid & disables button', ov.cur && ov.cur.id==='event_maid' && ov.outfitBtn===true && ov.text==='已换上节日服装', ov);
  check('F2 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* F3: newyear omikuji + plain day */
{
  log('\n== F3 newyear omikuji / plain day ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_V37.setTestDate('2027-01-01')); await page.waitForTimeout(120);
  const u=await page.evaluate(()=>({title:document.querySelector('#festivalBanner .card-title h3').textContent,om:!!document.querySelector('#btnFestivalOmikuji'),text:document.querySelector('#bnOk')?1:0}));
  check('newyear shows 初诣 & omikuji button', u.title.indexOf('初诣')>=0 && u.om===true, u);
  const b=await getStats(page);
  await page.click('#btnFestivalOmikuji'); await page.waitForTimeout(120);
  const a=await page.evaluate(()=>({s:JSON.parse(localStorage.getItem('yjsp.stats.v1')),story:document.querySelector('#storyText').textContent,title:document.querySelector('#storyTitle').textContent,btn:document.querySelector('#btnFestivalOmikuji').disabled,label:document.querySelector('#btnFestivalOmikuji').textContent,again:window.YJSP_V37.omikuji()}));
  const luck=a.s.festival&&a.s.festival.omikuji;
  check('omikuji once: luck stored, mood +4, story, button disabled, second rejected', ['大吉','中吉','小吉','吉','末吉'].indexOf(luck)>=0 && a.s.mood-b.mood===4 && a.title.indexOf('初诣抽签')>=0 && a.story.indexOf('今日运势')>=0 && a.btn===true && a.label.indexOf('今日签：')>=0 && a.again.ok===false, {luck:luck,dMood:a.s.mood-b.mood,title:a.title,label:a.label});
  await page.evaluate(()=>window.YJSP_V37.setTestDate('2027-03-15')); await page.waitForTimeout(100);
  const p=await page.evaluate(()=>({title:document.querySelector('#festivalBanner .card-title h3').textContent,actions:document.querySelector('#festivalActions').children.length,map:document.querySelector('#mapFestival').textContent}));
  check('plain day shows weather brief without festival buttons', p.title==='季节与天气小报' && p.actions===0 && p.map.indexOf('今日无节日')>=0, p);
  check('F3 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* F4: date 2.0 branches / rating / memory / night flag */
{
  log('\n== F4 date 2.0 ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_V37.setTestDate(null));
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  await page.click('#btnDateAutoPlan'); await page.waitForTimeout(100);
  await page.click('#btnDateStart'); await page.waitForTimeout(280);
  for(let i=0;i<10;i++){ const s=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!s||s.index>=1) break; const b=page.locator('#btnDateGoNext'); if(!(await b.count())||await b.isDisabled()) break; await b.click(); await page.waitForTimeout(120); if((await page.evaluate(()=>{var d=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').date||{}; return d.index||0;}))>=1) break; }
  const br=await page.evaluate(()=>{var d=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').date||{}; var row=document.querySelector('#dateBranchRow'); return {branchFor:d.branchFor,idx:d.index,disp:row?getComputedStyle(row).display:'none',btns:row?row.querySelectorAll('button[data-date-branch]').length:0};});
  check('after first date stop branch row visible with 3 options', br.branchFor===0 && br.idx>=1 && br.disp==='flex' && br.btns===3, br);
  const f1=await getStats(page);
  await page.locator('#dateBranchRow button[data-date-branch="gentle"]').click(); await page.waitForTimeout(120);
  const afterBranch=await page.evaluate(()=>({d:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').date||{},story:document.querySelector('#storyText').textContent,title:document.querySelector('#storyTitle').textContent,rowDisp:getComputedStyle(document.querySelector('#dateBranchRow')).display,again:window.YJSP_V37.chooseBranch('tease')}));
  const f2=await getStats(page);
  check('branch choice recorded once, mood+2 trust+1, story shown, row hides, re-choose rejected', afterBranch.d.branches && afterBranch.d.branches[0] && afterBranch.d.branches[0].id==='gentle' && afterBranch.title.indexOf('约会分支')>=0 && afterBranch.story.indexOf('心情 +2')>=0 && afterBranch.rowDisp==='none' && afterBranch.again.ok===false && f2.mood-f1.mood===2 && f2.trust-f1.trust>=1, {title:afterBranch.title,story:afterBranch.story.slice(0,70),again:afterBranch.again,row:afterBranch.rowDisp,dMood:f2.mood-f1.mood,dTrust:f2.trust-f1.trust});
  // advance to completion
  for(let i=0;i<40;i++){ const st=await page.evaluate(()=>{var d=JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').date||{}; return {active:d.active,done:d.itineraryDone,reached:d.index||0,total:(d.stops||[]).length};}); if(st.done||!st.active) break; const b=page.locator('#btnDateGoNext'); if(!(await b.count())||await b.isDisabled()) break; await b.click(); await page.waitForTimeout(130); }
  const comp=await page.evaluate(()=>({s:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'),story:document.querySelector('#storyText').textContent,memLine:document.querySelector('#dateMemoryLine').textContent,memBtns:document.querySelectorAll('#dateMemories button[data-date-memory]').length}));
  const dm=comp.s.dateMemories && comp.s.dateMemories[0];
  check('date completed: rating/score memory saved & summary shows', comp.s.date && comp.s.date.itineraryDone===true && dm && ['S','A','B','C'].indexOf(dm.rating)>=0 && dm.score>=80 && dm.branches.length>=1 && dm.stops.length>=2 && comp.story.indexOf('约会评价：')>=0 && comp.story.indexOf('行程完成奖励：好感 +120')>=0 && comp.memLine.indexOf('约会回忆相册：1 条')>=0 && comp.memBtns>=1, {rating:dm&&dm.rating,score:dm&&dm.score,stops:dm&&dm.stops.length,memLine:comp.memLine});
  await page.locator('#dateMemories button[data-date-memory]').first().click(); await page.waitForTimeout(100);
  const hist=await page.evaluate(()=>({story:document.querySelector('#storyText').textContent,vn:window.YJSP_VN.state().source}));
  check('clicking memory reopens story in card + VN box', hist.story.indexOf('约会评价：')>=0 && hist.vn==='story', hist.vn);
  check('F4 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* F5: weather reroute */
{
  log('\n== F5 weather reroute ==');
  const st=Object.assign({},BASE_STATS,{weatherOverride:'rain',datePlan:['park','cafe']});
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:st});
  await page.evaluate(()=>window.YJSP_V37.setTestDate(null));
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(180);
  await page.click('#btnDateStart'); await page.waitForTimeout(250);
  const pre=await page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').date||{});
  await page.click('#btnDateGoNext'); await page.waitForTimeout(150);
  const post=await page.evaluate(()=>({d:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').date||{},info:document.querySelector('#dateBranchInfo').textContent}));
  check('rain reroutes outdoor stop to indoor & records reroutes', pre.stops && pre.stops[0]==='park' && post.d.stops && post.d.stops[0]!=='park' && post.d.reroutes===1 && post.info.indexOf('天气突变')>=0 && post.info.indexOf('改道')>=0, {before:pre.stops&&pre.stops[0],after:post.d.stops&&post.d.stops[0],reroutes:post.d.reroutes,info:post.info.slice(0,30)});
  check('F5 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* F6: wishlist & gift codex */
{
  log('\n== F6 wishlist / gift codex ==');
  const st=Object.assign({},BASE_STATS,{yen:5000});
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:st});
  const before=await getStats(page);
  await page.evaluate(()=>window.YJSP_V37.setWishOverride('black_tea_tin'));
  const ui=await page.evaluate(()=>{ window.YJSP_V37.setWishOverride('black_tea_tin'); var seg=document.querySelector('#giftSeg .seg-btn[data-gift="bag"]'); if(seg) seg.click(); var shop=document.querySelector('#giftSeg .seg-btn[data-gift="shop"]'); if(shop) shop.click(); return {line:document.querySelector('#giftWishLine').textContent,btn:document.querySelector('#btnGiftWish').textContent,codex:document.querySelector('#giftCodexLine').textContent}; });
  check('wish line & button show today wish', ui.line.indexOf('限定红茶罐')>=0 && ui.btn.indexOf('限定红茶罐')>=0 && ui.codex.indexOf('礼物图鉴')>=0, {line:ui.line.slice(0,40),btn:ui.btn});
  const wr=await page.evaluate(()=>window.YJSP_V37.wishSend()); await page.waitForTimeout(150);
  const after=await page.evaluate(()=>({s:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'),story:document.querySelector('#storyText').textContent,title:document.querySelector('#storyTitle').textContent,codex:document.querySelector('#giftCodexLine').textContent,btn:document.querySelector('#btnGiftWish').disabled}));
  const dF=(after.s.favor||0)-(before.favor||0), dY=(before.yen||0)-(after.s.yen||0);
  check('wish send: buys+gives wish, extra favor +15/trust+2, return story, codex++', wr.ok===true && wr.wish==='black_tea_tin' && wr.returnItem==='手写书签' && dF>=26+15 && dY===480 && after.title.indexOf('先輩的回礼')>=0 && after.story.indexOf('手写书签')>=0 && after.btn===true && after.codex.indexOf('已收集 1 / 13 种')>=0 && after.s.giftReturn && after.s.giftReturn[Object.keys(after.s.giftReturn)[0]].name==='限定红茶罐', {ok:wr.ok,dF:dF,dY:dY,btn:after.btn,codex:after.codex.slice(0,30)});
  const again=await page.evaluate(()=>window.YJSP_V37.wishSend());
  check('second wish send same day rejected, no extra favor', again.ok===false, again&&again.error);
  check('F6 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}


/* F7: chat <-> activities linkage */
{
  log('\n== F7 chat activity linkage ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_V37.setTestDate('2027-01-01'));
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(150);
  const c0=await page.evaluate(()=>({bar:document.querySelector('#chatContextBar').textContent,chips:[...document.querySelectorAll('#chatCtxChips button[data-chat-ctx]')].map(b=>b.getAttribute('data-chat-ctx')),feed:document.querySelector('#chatEventFeed').textContent}));
  check('chat context bar shows location/outfit/route/mood + festival', c0.bar.indexOf('地点：')>=0 && c0.bar.indexOf('服装：')>=0 && c0.bar.indexOf('关系：')>=0 && c0.bar.indexOf('心情 ')>=0 && c0.bar.indexOf('节日：初诣')>=0, c0.bar.slice(0,90));
  check('dynamic context chips include ask/outfit/invite/festival/where', ['ask','outfit','invite','festival','where'].every(x=>c0.chips.includes(x)), c0.chips);
  const f0=await getStats(page);
  await page.locator('#chatCtxChips button[data-chat-ctx="outfit"]').click(); await page.waitForTimeout(120);
  const f1=await getStats(page);
  const a1=await page.evaluate(()=>({last:[...document.querySelectorAll('#chatList .msg')].slice(-1)[0].textContent,vn:window.YJSP_VN.state().source,ctx:window.YJSP_V37.chatContext()}));
  check('outfit compliment chip: chat pair, favor+4, mood+3, VN chat', (f1.favor-f0.favor===4) && a1.last.indexOf('照れる')>=0 && a1.vn==='chat', {dFavor:f1.favor-f0.favor,dMood:f1.mood-f0.mood,last:a1.last.slice(-30)});
  await page.locator('#chatCtxChips button[data-chat-ctx="invite"]').click(); await page.waitForTimeout(120);
  const inv=await page.evaluate(()=>({og:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').ongoing,feed:document.querySelector('#chatEventFeed').textContent,bar:document.querySelector('#chatContextBar').textContent,chips:[...document.querySelectorAll('#chatCtxChips button[data-chat-ctx]')].map(b=>b.getAttribute('data-chat-ctx'))}));
  check('invite chip starts ongoing activity linked to chat + event feed updates', inv.og && inv.og.source==='聊天邀请' && inv.og.label.indexOf('一起')>=0 && inv.feed.indexOf('进行中：')>=0 && inv.bar.indexOf('进行中：')>=0 && inv.chips.includes('join'), {og:inv.og&&{label:inv.og.label,src:inv.og.source},feed:inv.feed.slice(0,50)});
  const beforeJoin=await getStats(page);
  const endBefore=beforeJoin.ongoing.endsAt;
  await page.locator('#chatCtxChips button[data-chat-ctx="join"]').click(); await page.waitForTimeout(120);
  const afterJoin=await getStats(page);
  check('join chip boosts ongoing (endsAt -~45s, mood/trust +1) & chat reply', afterJoin.ongoing.endsAt<endBefore-30000 && afterJoin.trust-beforeJoin.trust>0.2, {dEnd:endBefore-afterJoin.ongoing.endsAt,dMood:afterJoin.mood-beforeJoin.mood,dTrust:afterJoin.trust-beforeJoin.trust});
  await page.locator('#chatCtxChips button[data-chat-ctx="ask"]').click(); await page.waitForTimeout(100);
  const ask=await page.evaluate(()=>[...document.querySelectorAll('#chatList .msg')].slice(-1)[0].textContent);
  check('ask chip replies with current ongoing activity', ask.indexOf('中だよ')>=0 || ask.indexOf('现在正在')>=0, ask.slice(-50));
  await page.locator('#chatCtxChips button[data-chat-ctx="festival"]').click(); await page.waitForTimeout(100);
  const fest=await getStats(page);
  const festMsg=await page.evaluate(()=>[...document.querySelectorAll('#chatList .msg')].slice(-1)[0].textContent);
  check('festival chip adds favor+3/mood+3 & reply', fest.favor-afterJoin.favor>=3 && festMsg.indexOf('ありがとう')>=0, {dFavor:fest.favor-afterJoin.favor});
  // normal chat while ongoing boosts activity
  const b4=await getStats(page);
  await page.fill('#chatInput','先輩、がんばって'); await page.press('#chatInput','Enter'); await page.waitForTimeout(60);
  const b5=await getStats(page);
  check('normal chat during ongoing activity reduces remaining time & adds mood/trust', b5.ongoing && b5.ongoing.endsAt<b4.ongoing.endsAt-30000 && b5.lastChatBoost && b5.lastChatBoost.label===b4.ongoing.label, {dEnd:b4.ongoing.endsAt-(b5.ongoing&&b5.ongoing.endsAt),boost:b5.lastChatBoost});
  check('F7 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}


/* F8: beach map + bikini + homewear zip fantasies + lovehotel bunny */
{
  log('\n== F8 beach / homewear fantasy / lovehotel bunny ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_V37.setTestDate('2027-03-15'));
  const tpl=await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(260);
  const tplObj=JSON.parse(tpl);
  const map={total:tplObj.locations};
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'beach'}); });
  const auto=await page.evaluate(()=>({target:window.YJSP_V35.autoTarget(),changed:window.YJSP_V35.maybeAuto('test-beach'),cur:window.YJSP_V35.current(),info:JSON.parse(window.YJSP_MAP_SDK.handle({op:'info'}))}));
  check('default map now 49 locations incl. beach; beach auto outfit = event_bikini', map.total===49 && auto.info.current==='beach' && auto.target==='event_bikini' && auto.cur && auto.cur.id==='event_bikini', {total:map.total,current:auto.info.current,target:auto.target,cur:auto.cur&&auto.cur.id});
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const acts=await page.evaluate(()=>[...document.querySelectorAll('#mapActions .action-btn')].map(b=>b.textContent));
  check('beach has 4 location actions', acts.length===4 && acts.join(',').indexOf('海边散步')>=0 && acts.join(',').indexOf('海水里嬉戏')>=0, acts);
  const b0=await getStats(page);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(320);
  const b1=await getStats(page);
  const ev=await page.evaluate(()=>({info:document.querySelector('#mapEventInfo').textContent,vn:window.YJSP_VN.state().source,story:document.querySelector('#storyText').textContent}));
  check('beach action shows bikini bonus & applies favor/desire +2', ev.info.indexOf('海滩比基尼契合')>=0 && ev.info.indexOf('好感 +2')>=0 && ev.info.indexOf('性欲 +2')>=0 && b1.favor-b0.favor>=4 && ev.vn==='action', {info:ev.info.slice(0,90),dFavor:b1.favor-b0.favor,vn:ev.vn});
  // homewear at home
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'home'}); });
  const auto2=await page.evaluate(()=>({target:window.YJSP_V35.autoTarget(),changed:window.YJSP_V35.maybeAuto('test-home'),cur:window.YJSP_V35.current()}));
  check('home auto outfit = standee_homewear', auto2.cur && auto2.cur.id==='standee_homewear', auto2.cur&&auto2.cur.id);
  const h0=await getStats(page);
  const f1=await page.evaluate(()=>window.YJSP_V37.homewearFantasy('test'));
  await page.waitForTimeout(120);
  const h1=await getStats(page);
  const fui=await page.evaluate(()=>({story:document.querySelector('#storyText').textContent,title:document.querySelector('#storyTitle').textContent,vn:window.YJSP_VN.state().source,last:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').lastOutfitFantasy}));
  check('homewear fantasy 1 (zip sex): returns zip_sex, desire+8/possess+3/mood+2, story+title+lastOutfitFantasy', f1 && f1.id==='zip_sex' && h1.desire-h0.desire>=8 && h1.possess-h0.possess>=3 && h1.mood-h0.mood>=2 && fui.title.indexOf('宅家连体衣')>=0 && fui.story.indexOf('拉链')>=0 && fui.story.indexOf('做爱')>=0 && fui.vn==='story' && fui.last && fui.last.id==='zip_sex', {f1:f1&&f1.id,dDesire:h1.desire-h0.desire,dPossess:h1.possess-h0.possess,dMood:h1.mood-h0.mood,title:fui.title});
  const blocked=await page.evaluate(()=>window.YJSP_V37.homewearFantasy('test'));
  check('homewear fantasy has 8-minute cooldown (second call null)', blocked===null, blocked);
  const f2=await page.evaluate(()=>{ window.YJSP_V37.clearFantasyCooldown(); return window.YJSP_V37.homewearFantasy('test2'); });
  await page.waitForTimeout(120);
  const fui2=await page.evaluate(()=>({story:document.querySelector('#storyText').textContent,last:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').lastOutfitFantasy}));
  check('homewear fantasy 2 (zip paizuri) alternates & story mentions 乳交', f2 && f2.id==='zip_paizuri' && fui2.story.indexOf('乳交')>=0 && fui2.last.id==='zip_paizuri', {f2:f2&&f2.id,story:fui2.story.slice(0,40)});
  // chat context zip chip + trigger
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(180);
  const chips=await page.evaluate(()=>[...document.querySelectorAll('#chatCtxChips button[data-chat-ctx]')].map(b=>b.getAttribute('data-chat-ctx')));
  await page.evaluate(()=>window.YJSP_V37.clearFantasyCooldown());
  const z0=await getStats(page);
  await page.locator('#chatCtxChips button[data-chat-ctx="zip"]').click(); await page.waitForTimeout(150);
  const z1=await getStats(page);
  const zui=await page.evaluate(()=>({last:[...document.querySelectorAll('#chatList .msg')].slice(-1)[0].textContent,lastFantasy:JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}').lastOutfitFantasy,story:document.querySelector('#storyText').textContent}));
  check('homewear chat chip appears & triggers fantasy + chat pair', chips.includes('zip') && zui.lastFantasy && zui.lastFantasy.reason==='chat' && zui.last.indexOf('今はダメ')>=0 && z1.desire>=z0.desire && zui.story.indexOf('拉链')>=0, {chips:chips,reason:zui.lastFantasy&&zui.lastFantasy.reason,last:zui.last.slice(-40)});
  // lovehotel bunny
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'lovehotel'}); });
  const lh=await page.evaluate(()=>({target:window.YJSP_V35.autoTarget(),cur:window.YJSP_V35.maybeAuto('test-lovehotel'),after:window.YJSP_V35.current()}));
  check('lovehotel auto outfit = event_bunny', lh.target==='event_bunny' && lh.after && lh.after.id==='event_bunny', {target:lh.target,cur:lh.after&&lh.after.id});
  check('F8 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
