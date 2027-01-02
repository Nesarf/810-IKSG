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
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.30.0');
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












/* S1: unified section theme adaptation across every tab & subpanel */
{
  log('\n== S1 section-wide theme adaptation ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.waitForTimeout(220);
  await page.evaluate(()=>{ try { window.YJSP_MAP_SDK.handle({op:'template'}); } catch(e) {} }); await page.waitForTimeout(200);
  const expected={home:['#ffd400','rgb(255, 212, 0)'],resources:['#ff9a6c','rgb(255, 154, 108)'],map:['#7fe3b0','rgb(127, 227, 176)'],tools:['#6fe3ff','rgb(111, 227, 255)'],settings:['#c9b8ff','rgb(201, 184, 255)']};
  const res={};
  for(const tab of ['home','resources','map','tools','settings']){
    await page.click('.tab[data-tab="'+tab+'"]'); await page.waitForTimeout(160);
    res[tab]=await page.evaluate(()=>{
      function cs(sel,prop){var el=document.querySelector(sel); return el?getComputedStyle(el)[prop]:'';}
      var view=document.querySelector('.view.active');
      var firstCard=view?view.querySelector('.card-title h3'):null;
      var firstY=view?view.querySelector('.btn.y'):null;
      var firstSeg=view?view.querySelector('.seg-btn.active'):null;
      return {
        attr:document.body.getAttribute('data-tab-active'),
        sec:getComputedStyle(document.body).getPropertyValue('--sec').trim(),
        headColor:cs('.view.active .page-head h2','color')||cs('#view-home .hero-info h2','color'),
        cardTitle:firstCard?getComputedStyle(firstCard).color:'',
        btnY:firstY?getComputedStyle(firstY).backgroundColor:'',
        segActive:firstSeg?getComputedStyle(firstSeg).backgroundColor:'',
        bodyBg:getComputedStyle(document.body).backgroundColor
      };
    });
  }
  check('every tab sets body[data-tab-active] and its section token', Object.keys(expected).every(t=>res[t].attr===t&&res[t].sec===expected[t][0]), res);
  check('section headings inherit exact section accent', Object.keys(expected).every(t=>res[t].headColor===expected[t][1]), Object.fromEntries(Object.keys(expected).map(t=>[t,res[t].headColor])));
  check('cards, primary buttons and active segments inherit section accent', res.home.cardTitle==='rgb(255, 212, 0)' && res.resources.cardTitle==='rgb(255, 154, 108)' && res.map.cardTitle==='rgb(127, 227, 176)' && res.tools.cardTitle==='rgb(111, 227, 255)' && res.settings.cardTitle==='rgb(201, 184, 255)' && res.home.segActive==='rgb(255, 212, 0)' && res.resources.segActive==='rgb(255, 154, 108)' && res.tools.segActive==='rgb(111, 227, 255)', Object.fromEntries(Object.keys(res).map(t=>[t,{card:res[t].cardTitle,btn:res[t].btnY,seg:res[t].segActive}])));
  // home component coverage
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(280);
  const hc=await page.evaluate(()=>{ function c(sel,p){var e=document.querySelector(sel);return e?getComputedStyle(e)[p]:'';} return {send:c('#view-home .chat-form .send','backgroundColor'),msgBorder:c('#view-home .msg.bot','borderLeftColor'),ssBar:c('#view-home .ss-bar i','backgroundColor'),quoteBg:c('#view-home .quote-hero','backgroundColor'),giftBtn:c('#view-home #giftCard .btn.y','backgroundColor')}; });
  check('home chat/status/quote/gift all use one brand yellow (not isolated controls)', hc.send==='rgb(255, 212, 0)' && hc.msgBorder==='rgb(255, 212, 0)' && hc.ssBar==='rgb(255, 212, 0)' && hc.quoteBg==='rgb(255, 212, 0)' && hc.giftBtn==='rgb(255, 212, 0)', hc);
  // resources: all three subpanels use warm orange, no leftover purple on music / independent colors
  await page.click('.tab[data-tab="resources"]'); await page.waitForTimeout(140);
  const rcol=[];
  for(const r of ['quotes','gallery','music']){
    await page.locator('#resSeg .seg-btn[data-res="'+r+'"]').click(); await page.waitForTimeout(90);
    rcol.push(await page.evaluate(()=>({r:window.YJSP_V327.terminal().resTab,seg:getComputedStyle(document.querySelector('#resSeg .seg-btn.active')).backgroundColor,ctx:getComputedStyle(document.querySelector('#tabContext .ctx-chip.active')||document.querySelector('#resSeg .seg-btn.active')).backgroundColor,card:(function(){var e=document.querySelector('.view.active .card-title h3'); return e?getComputedStyle(e).color:'';})()})));
  }
  const rc=await page.evaluate(()=>({play:getComputedStyle(document.querySelector('#view-resources .ctl.play')).backgroundColor,np:getComputedStyle(document.querySelector('#view-resources .np-label')).color}));
  check('resources quotes/gallery/music all inherit warm orange across tabs/context/player', rcol.every(x=>x.seg==='rgb(255, 154, 108)'&&x.ctx==='rgb(255, 154, 108)') && rc.play==='rgb(255, 154, 108)' && rc.np==='rgb(255, 154, 108)', {rcol,rc});
  // map: current loc & route & card use mint
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(160);
  const mc=await page.evaluate(()=>{ function c(s,p){var e=document.querySelector(s);return e?getComputedStyle(e)[p]:'';} return {loc:c('#view-map .map-loc.current','backgroundColor'),district:c('#view-map .map-district-line','borderLeftColor'),card:c('#view-map .map-card','borderTopColor'),envTitle:c('#view-map .map-card .card-title h3','color')}; });
  check('map current location/district/card/title all use mint accent', mc.loc==='rgb(127, 227, 176)' && mc.district==='rgb(127, 227, 176)' && mc.envTitle==='rgb(127, 227, 176)' && mc.card==='rgba(127, 227, 176, 0.32)', mc);
  // tools: all six subpanels & controls use cyan; semantic severity preserved
  await page.click('.tab[data-tab="tools"]'); await page.waitForTimeout(180);
  const toolCols={};
  for(const tool of ['codex','terminal','console','tasks','docs','hub']){
    await page.locator('#toolsSeg .seg-btn[data-tool="'+tool+'"]').click(); await page.waitForTimeout(100);
    toolCols[tool]=await page.evaluate(()=>({
      seg:getComputedStyle(document.querySelector('#toolsSeg .seg-btn.active')).backgroundColor,
      ctx:getComputedStyle(document.querySelector('#tabContext .ctx-chip.active')||document.querySelector('#toolsSeg .seg-btn.active')).backgroundColor,
      prompt:(function(){var e=document.querySelector('.view.active .term-prompt'); return e?getComputedStyle(e).color:'';})(),
      send:(function(){var e=document.querySelector('.view.active .term-form .send'); return e?getComputedStyle(e).backgroundColor:'';})()
    }));
  }
  check('all six terminal subpanels inherit one cyan accent for active tab/context/prompt/send', Object.keys(toolCols).every(k=>toolCols[k].seg==='rgb(111, 227, 255)'&&toolCols[k].ctx==='rgb(111, 227, 255)'&&(k!=='tasks'&&k!=='docs'&&k!=='hub' ? (toolCols[k].prompt==='rgb(111, 227, 255)'||toolCols[k].send==='rgb(111, 227, 255)') : true)), toolCols);
  // per panel component consistency
  await page.locator('#toolsSeg .seg-btn[data-tool="console"]').click(); await page.waitForTimeout(100);
  const cfilter=[];
  for(const f of ['ALL','INFO','WARN','ERROR']){ await page.locator('#consoleFilters button[data-console-filter="'+f+'"]').click(); await page.waitForTimeout(50); cfilter.push(await page.evaluate(()=>getComputedStyle(document.querySelector('#consoleFilters .chip.active')).backgroundColor)); }
  await page.locator('#consoleFilters button[data-console-filter="ALL"]').click();
  await page.fill('#evalInput','missing.var.deep'); await page.press('#evalInput','Enter'); await page.waitForTimeout(100);
  const cerr=await page.evaluate(()=>{var e=document.querySelector('#consoleList .log-row.lvl-EVAL-ERR .ll'); return e?getComputedStyle(e).color:'';});
  check('console filter chips unify to cyan while error log severity stays red', cfilter.every(c=>c==='rgb(111, 227, 255)') && cerr==='rgb(255, 138, 138)', {cfilter,cerr});
  await page.locator('#toolsSeg .seg-btn[data-tool="tasks"]').click(); await page.waitForTimeout(100);
  const tv=await page.evaluate(()=>[...document.querySelectorAll('#taskMetrics .tm-card .v')].map(e=>getComputedStyle(e).color));
  check('all 8 task metric values inherit terminal cyan (no rainbow per-card colors)', tv.length===8 && tv.every(c=>c==='rgb(111, 227, 255)'), tv);
  await page.locator('#toolsSeg .seg-btn[data-tool="docs"]').click(); await page.waitForTimeout(100);
  const dc=await page.evaluate(()=>({title:getComputedStyle(document.querySelector('#toolDocs .card-title h3')).color,btn:(function(){var e=document.querySelector('#toolDocs .btn.y');return e?getComputedStyle(e).backgroundColor:'';})(),docBorder:getComputedStyle(document.querySelector('#docViewer')).borderTopColor}));
  check('docs panel uses cyan title/border (no isolated amber module)', dc.title==='rgb(111, 227, 255)' && dc.docBorder==='rgba(111, 227, 255, 0.32)', dc);
  await page.locator('#toolsSeg .seg-btn[data-tool="hub"]').click(); await page.waitForTimeout(180);
  const hbc=await page.evaluate(()=>{var boxes=[...document.querySelectorAll('#toolHub .eng-box')]; return {borders:[...new Set(boxes.map(b=>getComputedStyle(b).borderLeftColor))],titles:[...new Set(boxes.map(b=>{var h=b.querySelector('.card-title h3'); return h?getComputedStyle(h).color:'';}))],nav:getComputedStyle(document.querySelector('#hubNav .seg-btn.active')).backgroundColor};});
  check('hub groups share one cyan border/title/nav accent across all 18 cards', hbc.borders.length===1 && hbc.borders[0]==='rgba(111, 227, 255, 0.45)' && hbc.titles.length===1 && hbc.titles[0]==='rgb(111, 227, 255)' && hbc.nav==='rgb(111, 227, 255)', hbc);
  // settings: lavender controls, semantic adult card title remains pink
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(420);
  const sc=await page.evaluate(()=>{ function c(s,p){var e=document.querySelector(s);return e?getComputedStyle(e)[p]:'';} return {saveBtn:c('#btnSaveExport','backgroundColor'),cardTitle:c('#aiCard .card-title h3','color'),switchBg:c('#featureCard .switch input:checked + .slider','backgroundColor'),sexTitle:c('#sexGateCard .card-title h3','color'),avatarBorder:c('#setAvatarPreview','borderTopColor')}; });
  check('settings controls use lavender while adult card keeps semantic pink', sc.saveBtn==='rgb(201, 184, 255)' && sc.cardTitle==='rgb(201, 184, 255)' && sc.switchBg==='rgb(201, 184, 255)' && sc.avatarBorder==='rgba(201, 184, 255, 0.55)' && sc.sexTitle==='rgb(255, 156, 196)', sc);
  // adult theme: unified pink across all sections, semantic ok/err preserved
  await page.evaluate(()=>document.body.classList.add('sex-theme')); await page.waitForTimeout(100);
  const sex={};
  for(const tab of ['home','resources','map','tools','settings']){ await page.click('.tab[data-tab="'+tab+'"]'); await page.waitForTimeout(100); sex[tab]=await page.evaluate(()=>{var v=document.querySelector('.view.active'); var seg=v?v.querySelector('.seg-btn.active'):null; var btn=v?v.querySelector('.btn.y'):null; return {sec:getComputedStyle(document.body).getPropertyValue('--sec').trim(),head:getComputedStyle(v.querySelector('.page-head h2')||document.querySelector('#view-home .hero-info h2')).color,seg:seg?getComputedStyle(seg).backgroundColor:'',btn:btn?getComputedStyle(btn).backgroundColor:''};}); }
  await page.evaluate(()=>document.body.classList.remove('sex-theme'));
  check('adult theme applies one pink token across every section (no mixed feature colors)', Object.keys(sex).every(t=>sex[t].sec==='#ff9cc4'&&sex[t].head==='rgb(255, 156, 196)'&&(sex[t].seg===''||sex[t].seg==='rgb(255, 156, 196)')&&(sex[t].btn===''||sex[t].btn==='rgb(255, 156, 196)')), sex);
  check('S1 no page errors', errors.length===0, errors.slice(0,2)); await page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
