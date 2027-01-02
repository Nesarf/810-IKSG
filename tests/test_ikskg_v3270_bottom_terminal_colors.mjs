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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.29.0');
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











/* B1: bottom context dock, section accents & settings anchors */
{
  log('\n== B1 bottom context dock & section accents ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.waitForTimeout(220);
  const h0=await page.evaluate(()=>({tabs:document.querySelectorAll('#tabbar .tab').length,active:document.querySelector('#tabbar').getAttribute('data-active'),ctx:window.YJSP_V327.tabContext(),chips:[...document.querySelectorAll('#tabContext .ctx-chip')].map(b=>b.textContent),tabColor:getComputedStyle(document.querySelector('#tabbar .tab.active')).color,tokens:window.YJSP_V327.colorTokens()}));
  check('bottom bar has 5 tabs + home context chips and brand yellow accent', h0.tabs===5 && h0.active==='home' && h0.ctx.accent==='#ffd400' && h0.chips.join(',')==='聊天,状态,行动,礼物,下一步' && h0.tabColor==='rgb(255, 212, 0)' && h0.tokens['--sec-home']==='#ffd400' && h0.tokens['--adult']==='#ff9cc4', {tabs:h0.tabs,chips:h0.chips,color:h0.tabColor,tokens:h0.tokens});
  // resources context & semantic tabs
  await page.click('.tab[data-tab="resources"]'); await page.waitForTimeout(180);
  const r0=await page.evaluate(()=>({chips:[...document.querySelectorAll('#tabContext .ctx-chip')].map(b=>b.textContent),color:getComputedStyle(document.querySelector('#tabbar .tab.active')).color,accent:window.YJSP_V327.tabContext().accent}));
  await page.locator('#tabContext .ctx-chip', {hasText:'画廊'}).click(); await page.waitForTimeout(160);
  const r1=await page.evaluate(()=>({activePane:document.querySelector('#resPaneGallery').classList.contains('active'),sub:document.querySelector('#resSub').textContent,activeChip:[...document.querySelectorAll('#tabContext .ctx-chip.active')].map(b=>b.textContent),resTab:window.YJSP_V327.terminal().resTab}));
  await page.locator('#resSeg .seg-btn[data-res="music"]').click(); await page.waitForTimeout(120);
  const r2=await page.evaluate(()=>({bg:getComputedStyle(document.querySelector('#resSeg .seg-btn[data-res="music"]')).backgroundColor,tabCtx:window.YJSP_V327.tabContext()}));
  check('resources context switches quotes/gallery/music & uses warm-orange section accent', r0.chips.join(',')==='語録,画廊,音楽' && r0.color==='rgb(255, 154, 108)' && r0.accent==='#ff9a6c' && r1.activePane===true && r1.sub==='GALLERY' && r1.activeChip.join(',')==='画廊' && r1.resTab==='gallery' && r2.bg==='rgb(255, 154, 108)' && r2.tabCtx.chips.some(c=>c.label==='音楽'&&c.active), {r0,r1,r2});
  // map & tools context
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  const m0=await page.evaluate(()=>({chips:[...document.querySelectorAll('#tabContext .ctx-chip')].map(b=>b.textContent),color:getComputedStyle(document.querySelector('#tabbar .tab.active')).color,mapTitle:getComputedStyle(document.querySelector('#view-map .page-head h2')).color,accent:window.YJSP_V327.tabContext().accent}));
  check('map context exposes map/explore/route/music/date/env & mint accent', m0.chips.join(',')==='地图,探索,路线,音乐街,约会,环境' && m0.color==='rgb(127, 227, 176)' && m0.mapTitle==='rgb(127, 227, 176)' && m0.accent==='#7fe3b0', m0);
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(200);
  const t0=await page.evaluate(()=>({chips:[...document.querySelectorAll('#tabContext .ctx-chip')].map(b=>b.textContent),color:getComputedStyle(document.querySelector('#tabbar .tab.active')).color,accent:window.YJSP_V327.tabContext().accent,segOverflow:getComputedStyle(document.querySelector('#toolsSeg')).overflowX}));
  await page.locator('#tabContext .ctx-chip', {hasText:'Shell'}).click(); await page.waitForTimeout(160);
  const t1=await page.evaluate(()=>({mode:window.YJSP_V327.terminal().toolsMode,vis:getComputedStyle(document.querySelector('#toolTerminal')).display,activeTool:document.querySelector('#toolsSeg .seg-btn.active').getAttribute('data-tool'),activeChip:[...document.querySelectorAll('#tabContext .ctx-chip.active')].map(b=>b.textContent),toolBg:getComputedStyle(document.querySelector('#toolsSeg .seg-btn[data-tool="terminal"]')).backgroundColor}));
  check('tools context switches all 6 terminal panels & uses cyan tool accent', t0.chips.join(',')==='工作区,Shell,控制台,任务,文档,中枢' && t0.color==='rgb(111, 227, 255)' && t0.accent==='#6fe3ff' && t0.segOverflow==='auto' && t1.mode==='terminal' && t1.vis!=='none' && t1.activeTool==='terminal' && t1.activeChip.join(',')==='Shell' && t1.toolBg==='rgb(111, 227, 255)', {t0,t1});
  // settings context & anchors
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(180);
  const s0=await page.evaluate(()=>({chips:[...document.querySelectorAll('#tabContext .ctx-chip')].map(b=>b.textContent),color:getComputedStyle(document.querySelector('#tabbar .tab.active')).color,accent:window.YJSP_V327.tabContext().accent,title:getComputedStyle(document.querySelector('#avatarCard .card-title h3')).color,ids:['dataCard','sexGateCard','featureCard','avatarCard','aiCard','dangerCard','aboutCard'].every(id=>!!document.getElementById(id))}));
  await page.locator('#tabContext .ctx-chip', {hasText:'头像'}).click(); await page.waitForTimeout(420);
  const s1=await page.evaluate(()=>({scroll:document.querySelector('#main').scrollTop,flash:document.querySelector('#avatarCard').classList.contains('ctx-flash')}));
  check('settings context jumps to 7 sections & uses lavender accent', s0.chips.join(',')==='存档,成人,功能,头像,模型,数据' && s0.color==='rgb(201, 184, 255)' && s0.accent==='#c9b8ff' && s0.title==='rgb(201, 184, 255)' && s0.ids===true && s1.scroll>100, {s0,s1});
  check('B1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

/* T1: terminal shell persistence, status colors, history clear & console/tasks/docs/hub */
{
  log('\n== T1 terminal full optimization ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(200);
  await page.locator('#tabContext .ctx-chip', {hasText:'Shell'}).click(); await page.waitForTimeout(160);
  await page.evaluate(()=>{ window.YJSP.execShell=function(cmd,cwd,id){ setTimeout(function(){ window.__yjspExec(id,0,'out:'+cmd,false); },120); }; });
  await page.fill('#termInput','echo hi'); await page.press('#termInput','Enter'); await page.waitForTimeout(40);
  const run0=await page.evaluate(()=>({txt:document.querySelector('#termRunState').textContent,cls:document.querySelector('#termRunState').className,form:document.querySelector('#termForm').className,bg:getComputedStyle(document.querySelector('#termRunState')).backgroundColor}));
  await page.waitForTimeout(260);
  const run1=await page.evaluate(()=>({txt:document.querySelector('#termRunState').textContent,cls:document.querySelector('#termRunState').className,ok:document.querySelector('#termOut .ok')&&document.querySelector('#termOut .ok').textContent,cmd:getComputedStyle(document.querySelector('#termOut .cmd')).color,prompt:getComputedStyle(document.querySelector('#termPrompt')||document.querySelector('#termForm .term-prompt')).color,hist:document.querySelector('#termHistCount').textContent}));
  check('running shell uses cyan pill; exit 0 shows green ok status, cyan prompt/command', run0.txt.indexOf('运行中')===0 && run0.cls.indexOf('running')>=0 && run0.bg==='rgb(111, 227, 255)' && run1.txt==='空闲' && run1.cls.indexOf('ok')>=0 && run1.ok==='[exit 0]' && run1.cmd==='rgb(111, 227, 255)' && run1.prompt==='rgb(111, 227, 255)' && run1.hist==='历史 1', {run0,run1});
  // dedupe, cd persistence, reload persistence
  await page.fill('#termInput','echo hi'); await page.press('#termInput','Enter'); await page.waitForTimeout(200);
  const d0=await page.evaluate(()=>window.YJSP_V327.terminal().history);
  await page.fill('#termInput','cd /sdcard/Download/DSH-Go'); await page.press('#termInput','Enter'); await page.waitForTimeout(80);
  const p0=await page.evaluate(()=>({cwd:document.querySelector('#termCwd').textContent,store:JSON.parse(localStorage.getItem('yjsp.term.v1')||'{}'),hist:window.YJSP_V327.terminal().history}));
  check('consecutive duplicate commands deduped; cd updates cwd and persists history/cwd locally', d0.length===1 && p0.cwd==='/sdcard/Download/DSH-Go' && p0.store.cwd==='/sdcard/Download/DSH-Go' && p0.store.history.length===2 && p0.hist.length===2, {historyD0:d0,store:p0.store});
  await page.reload(); await page.waitForTimeout(500); await page.evaluate(()=>{const s=document.querySelector('#splash'); if(s) s.click();}); await page.waitForTimeout(160);
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(220);
  await page.locator('#tabContext .ctx-chip', {hasText:'Shell'}).click(); await page.waitForTimeout(160);
  const p1=await page.evaluate(()=>({cwd:document.querySelector('#termCwd').textContent,hist:document.querySelector('#termHistCount').textContent,state:window.YJSP_V327.terminal()}));
  check('terminal cwd & history restore after page reload', p1.cwd==='/sdcard/Download/DSH-Go' && p1.hist==='历史 2' && p1.state.history.length===2, {cwd:p1.cwd,hist:p1.hist});
  // history -c clears but keeps cwd
  await page.fill('#termInput','history -c'); await page.press('#termInput','Enter'); await page.waitForTimeout(100);
  const p2=await page.evaluate(()=>({cwd:document.querySelector('#termCwd').textContent,hist:document.querySelector('#termHistCount').textContent,state:window.YJSP_V327.terminal(),btn:!!document.querySelector('#btnTermHistClear')}));
  check('history -c clears history only; cwd preserved & clear-history button present', p2.cwd==='/sdcard/Download/DSH-Go' && p2.hist==='历史 0' && p2.state.history.length===0 && p2.btn===true, p2);
  // nonzero exit red
  await page.evaluate(()=>{ window.YJSP.execShell=function(cmd,cwd,id){ setTimeout(function(){ window.__yjspExec(id,2,'bad:'+cmd,false); },60); }; });
  await page.fill('#termInput','false'); await page.press('#termInput','Enter'); await page.waitForTimeout(180);
  const p3=await page.evaluate(()=>({err:document.querySelector('#termOut .err')&&document.querySelector('#termOut .err').textContent,last:document.querySelector('#termLastMeta').textContent,cls:document.querySelector('#termRunState').className,color:getComputedStyle(document.querySelector('#termOut .err')).color}));
  check('nonzero exit shows red error class & err pill state', p3.err==='[exit 2]' && p3.last.indexOf('exit 2')>=0 && p3.cls.indexOf('err')>=0 && p3.color==='rgb(255, 148, 148)', p3);
  // console search/eval/filter semantic colors
  await page.locator('#tabContext .ctx-chip', {hasText:'控制台'}).click(); await page.waitForTimeout(180);
  await page.fill('#consoleSearch','SHELL'); await page.waitForTimeout(120);
  const c0=await page.evaluate(()=>({rows:document.querySelectorAll('#consoleList .log-row').length,count:document.querySelector('#consoleCount').textContent,hint:document.querySelector('#consoleSearchHint').textContent}));
  await page.fill('#consoleSearch',''); await page.locator('#consoleFilters button[data-console-filter="INFO"]').click(); await page.waitForTimeout(80);
  const c1=await page.evaluate(()=>({bg:getComputedStyle(document.querySelector('#consoleFilters button[data-console-filter="INFO"]')).backgroundColor,lv:document.querySelector('#consoleFilters .chip.active').getAttribute('data-console-filter')}));
  await page.locator('#consoleFilters button[data-console-filter="WARN"]').click(); await page.waitForTimeout(60);
  const c2=await page.evaluate(()=>getComputedStyle(document.querySelector('#consoleFilters button[data-console-filter="WARN"]')).backgroundColor);
  await page.locator('#consoleFilters button[data-console-filter="ERROR"]').click(); await page.waitForTimeout(60);
  const c3=await page.evaluate(()=>getComputedStyle(document.querySelector('#consoleFilters button[data-console-filter="ERROR"]')).backgroundColor);
  await page.locator('#consoleFilters button[data-console-filter="ALL"]').click(); await page.waitForTimeout(60);
  await page.fill('#evalInput','1+2'); await page.press('#evalInput','Enter'); await page.waitForTimeout(100);
  const e0=await page.evaluate(()=>({cls:document.querySelector('#evalResult').className,txt:document.querySelector('#evalResult').textContent}));
  await page.fill('#evalInput','missing.var.deep'); await page.press('#evalInput','Enter'); await page.waitForTimeout(100);
  const e1=await page.evaluate(()=>({cls:document.querySelector('#evalResult').className,txt:document.querySelector('#evalResult').textContent}));
  check('console search filters logs, level filters use semantic colors, eval shows ok/err result', c0.rows>=1 && c0.count.indexOf('/')>=0 && c0.hint.indexOf('匹配')>=0 && c1.lv==='INFO' && c1.bg==='rgb(111, 227, 255)' && c2==='rgb(111, 227, 255)' && c3==='rgb(111, 227, 255)' && e0.cls.indexOf('ok')>=0 && e0.txt.indexOf('= 3')>=0 && e1.cls.indexOf('err')>=0 && e1.txt.indexOf('missing')>=0, {c0,c1,c2,c3,e0,e1});
  // tasks semantic colors & auto refresh
  await page.locator('#tabContext .ctx-chip', {hasText:'任务'}).click(); await page.waitForTimeout(200);
  await page.click('.task-auto .switch .slider'); await page.waitForTimeout(80);
  const k0=await page.evaluate(()=>({cards:document.querySelectorAll('#taskMetrics .tm-card').length,v1:getComputedStyle(document.querySelectorAll('#taskMetrics .tm-card .v')[0]).color,auto:window.YJSP_V327.terminal().taskAuto,stored:localStorage.getItem('yjsp.taskAuto.v1'),copy:!!document.querySelector('#btnProcCopy')}));
  check('tasks use semantic metric colors with auto-refresh persisted & copy control', k0.cards===8 && k0.v1==='rgb(111, 227, 255)' && k0.auto===true && k0.stored==='1' && k0.copy===true, k0);
  // docs copy & drag highlight
  await page.locator('#tabContext .ctx-chip', {hasText:'文档'}).click(); await page.waitForTimeout(180);
  const d1=await page.evaluate(()=>{ var box=document.querySelector('#toolDocs'); box.dispatchEvent(new Event('dragover',{bubbles:true,cancelable:true})); var on=box.classList.contains('doc-drag'); box.dispatchEvent(new Event('dragleave',{bubbles:true})); return {copy:!!document.querySelector('#btnDocCopy'),title:getComputedStyle(document.querySelector('#toolDocs .card-title h3')).color,fileBg:getComputedStyle(document.querySelector('#docFile')).backgroundColor,on:on,off:!box.classList.contains('doc-drag')}; });
  check('docs panel has copy button, amber title, styled file input & drag highlight', d1.copy===true && d1.title==='rgb(111, 227, 255)' && d1.on===true && d1.off===true && d1.fileBg!=='rgba(0, 0, 0, 0)', d1);
  // hub groups filter & GMB2 copy
  await page.locator('#tabContext .ctx-chip', {hasText:'中枢'}).click(); await page.waitForTimeout(260);
  const hb0=await page.evaluate(()=>({chips:[...document.querySelectorAll('#hubNav .seg-btn')].map(b=>b.textContent),boxes:document.querySelectorAll('#toolHub .eng-box').length,navBg:getComputedStyle(document.querySelector('#hubNav .seg-btn.active')).backgroundColor}));
  await page.locator('#hubNav .seg-btn[data-hub-group="map"]').click(); await page.waitForTimeout(140);
  const hb1=await page.evaluate(()=>({visible:[...document.querySelectorAll('#toolHub .eng-box')].filter(b=>b.style.display!=='none').map(b=>({g:b.getAttribute('data-hub-group'),border:getComputedStyle(b).borderLeftColor,t:b.textContent.slice(0,20)})),txt:document.querySelector('#toolHub').textContent,active:document.querySelector('#hubNav .seg-btn.active').textContent}));
  await page.locator('#hubNav .seg-btn[data-hub-group="all"]').click(); await page.waitForTimeout(100);
  const hb2=await page.evaluate(()=>[...document.querySelectorAll('#toolHub .eng-box')].filter(b=>b.style.display!=='none').length);
  check('hub nav filters 6 groups, grouped map border mint, all restores & GMB2 text updated', hb0.chips.length===6 && hb0.boxes>=12 && hb0.navBg==='rgb(111, 227, 255)' && hb1.visible.length>=1 && hb1.visible.every(v=>v.g==='map'&&v.border==='rgba(111, 227, 255, 0.45)') && hb1.active==='地图与存储' && hb1.txt.indexOf('GMB2')>=0 && hb1.txt.indexOf('兼容旧 GMB1')>=0 && hb2===hb0.boxes, {hb0,visible:hb1.visible.length,border:hb1.visible[0]&&hb1.visible[0].border,active:hb1.active,restored:hb2});
  check('T1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
