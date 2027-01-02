import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const log=(...a)=>console.log(...a);
let pass=0, fail=0;
function check(name, cond, extra){ if(cond){ pass++; log('PASS', name, extra===undefined?'':JSON.stringify(extra)); } else { fail++; log('FAIL', name, extra===undefined?'':JSON.stringify(extra)); } }

const BASE_SETTINGS = { aiEnabled:false, aiCacheVersion:'2026-12-31.2', aiBase:'http://127.0.0.1:11434/v1', aiKey:'', aiModel:'qwen2.5:7b', modelMode:'local', modelConnected:true, modelSig:'', memories:[], confessed:false, sexAllowed:true, outfitAuto:true, activeCard:'senpai', providers:[], lorebook:[], cards:[], userLang:'zh-CN', avatar:'standee_casual', motion:true, vibrate:false, notify:false, voiceLocal:true };
const BASE_STATS = { talk:0, favor:900, kusa:0, favorScale:'v2', zhiyin:false, achievements:{}, mood:60, desire:30, energy:70, trust:40, possess:20, activity:'喝红茶', yen:3000, senpaiLocId:'home', ongoingDoneCount:0, ongoingTotalMin:0, outfitFxAt:{} };
const getStats=(page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.stats.v1')||'{}'));
const getSettings=(page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('yjsp.settings.v1')||'{}'));

async function make(seed){
  seed = seed || {};
  const page = await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push((e.stack||e.message)));
  await page.addInitScript((seed)=>{
    const load=(k,d)=>{ try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d} };
    window.__map = load('__map', {}); window.__bin = load('__bin', {});
    function persist(){ try{ localStorage.setItem('__map', JSON.stringify(window.__map)); localStorage.setItem('__bin', JSON.stringify(window.__bin)); }catch(e){} }
    const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
    localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version', seed.appVersion||'3.28.0');
    var st=Object.assign({}, seed.stats||{}); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0;
    if(st.senpaiLocId===undefined) st.senpaiLocId='home';
    if(!st.outfitFxAt) st.outfitFxAt={};
    localStorage.setItem('yjsp.stats.v1', JSON.stringify(st));
    localStorage.setItem('yjsp.settings.v1', JSON.stringify(Object.assign({}, seed.settings||{})));
    window.__httpLog=[];
    function respond(method,id,url,key,body){
      window.__httpLog.push({method:method,url:url,key:key||'',body:body||''});
      var txt = method==='GET' ? JSON.stringify({data:[{id:'qwen2.5:7b'}]}) : JSON.stringify({id:'chatcmpl-x',model:'mock',choices:[{message:{role:'assistant',content:'pong'}}]});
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
      execShell:(c,d,id)=>setTimeout(()=>window.__yjspExec(id,0,'',false),10),systemInfo:()=>'{}',info:()=>'{"version":"3.6.0"}' };
  }, seed);
  await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(500);
  await page.evaluate(()=>{ const s=document.querySelector('#splash'); if(s) s.click(); }); await page.waitForTimeout(250);
  return {page,errors};
}

/* V1: defaults, UI, settings select */
{
  log('\n== V1 defaults & subtitle speed setting ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  const d0=await page.evaluate(()=>({
    inMapCard: !!document.querySelector('#mapCard #mapTextBox'),
    boxDisplay: getComputedStyle(document.querySelector('#mapTextBox')).display,
    meta: document.querySelector('#vnMeta').textContent,
    placeholder: document.querySelector('#vnText').textContent,
    selVal: document.querySelector('#selSubtitleSpeed').value,
    opts: [...document.querySelectorAll('#selSubtitleSpeed option')].map(o=>o.value+':'+o.textContent),
    cps: window.YJSP_VN.cps(), key: window.YJSP_VN.speedKey(), metaApi: window.YJSP_VN.meta(),
    dataTyping: document.querySelector('#mapTextBox').getAttribute('data-typing') || ''
  }));
  check('mapTextBox lives inside mapCard and visible', d0.inMapCard && d0.boxDisplay==='block', {inMapCard:d0.inMapCard,display:d0.boxDisplay});
  check('default subtitle speed normal (30 cps) + meta + 4 options', d0.selVal==='normal' && d0.cps===30 && d0.key==='normal' && d0.meta=='文字速度：中（30 字/秒）' && d0.opts.join(',')==='slow:慢,normal:中,fast:快,instant:瞬间', {sel:d0.selVal,meta:d0.meta,opts:d0.opts});
  check('placeholder text shown before any story', d0.placeholder.indexOf('地图文本框已就绪')>=0, d0.placeholder.slice(0,30));
  // change select via settings tab
  await page.click('.tab[data-tab="settings"]'); await page.waitForTimeout(150);
  await page.selectOption('#selSubtitleSpeed','fast'); await page.waitForTimeout(120);
  let st=await getSettings(page);
  let m1=await page.evaluate(()=>({cps:window.YJSP_VN.cps(),meta:document.querySelector('#vnMeta').textContent,sel:document.querySelector('#selSubtitleSpeed').value}));
  check('select fast → saved + cps 60 + meta text', st.subtitleSpeed==='fast' && m1.cps===60 && m1.sel==='fast' && m1.meta=='文字速度：快（60 字/秒）', {saved:st.subtitleSpeed,cps:m1.cps,meta:m1.meta});
  await page.selectOption('#selSubtitleSpeed','slow'); await page.waitForTimeout(100);
  m1=await page.evaluate(()=>({cps:window.YJSP_VN.cps(),meta:document.querySelector('#vnMeta').textContent}));
  check('select slow → cps 15 + meta text', m1.cps===15 && m1.meta=='文字速度：慢（15 字/秒）', m1);
  await page.selectOption('#selSubtitleSpeed','instant'); await page.waitForTimeout(100);
  m1=await page.evaluate(()=>({cps:window.YJSP_VN.cps(),meta:document.querySelector('#vnMeta').textContent,sel:document.querySelector('#selSubtitleSpeed').value}));
  check('select instant → cps 0 + meta text', m1.cps===0 && m1.sel==='instant' && m1.meta=='文字速度：瞬间（立即显示）', m1);
  check('V1 no page errors', errors.length===0, errors);
  await page.context().close();
  // persistence of speed across reload (seed fast)
  const r=await make({settings:Object.assign({},BASE_SETTINGS,{subtitleSpeed:'fast'}), stats:BASE_STATS});
  const p2=await r.page.evaluate(()=>({sel:document.querySelector('#selSubtitleSpeed').value,meta:document.querySelector('#vnMeta').textContent,cps:window.YJSP_VN.cps()}));
  check('seeded subtitleSpeed=fast restored in select + meta', p2.sel==='fast' && p2.cps===60 && p2.meta=='文字速度：快（60 字/秒）', p2);
  await r.page.context().close();
}

/* V2: date story types into VN box; click completes / advances */
{
  log('\n== V2 story typing & click skip/next ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{favor:900})});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  await page.click('#btnDateAutoPlan'); await page.waitForTimeout(120);
  await page.click('#btnDateStart'); await page.waitForTimeout(300);
  for(let i=0;i<14;i++){ const d=await page.evaluate(()=>window.YJSP_V33.dateState()); if(!d||d.index>=1) break; const b=page.locator('#btnDateGoNext'); if(!(await b.count())||await b.isDisabled()) break; await b.click(); await page.waitForTimeout(90); }
  const mid=await page.evaluate(()=>({vn:window.YJSP_VN.state(), storyText:document.querySelector('#storyText').textContent, storyTitle:document.querySelector('#storyTitle').textContent, vnText:document.querySelector('#vnText').textContent, speaker:document.querySelector('#vnSpeaker').textContent, progress:document.querySelector('#vnProgress').textContent, dt:document.querySelector('#mapTextBox').getAttribute('data-typing'), title:document.querySelector('#mapTextBox').getAttribute('data-title')}));
  check('story trigger shows VN box typing at normal speed', mid.vn.typing===true && mid.vn.source==='story' && mid.dt==='1' && mid.vn.chars>10 && mid.vnText.length<mid.vn.chars && mid.vn.chars>mid.vnText.length, {shown:mid.vnText.length,chars:mid.vn.chars,typing:mid.vn.typing});
  check('story card text is already full (kept for history/tests)', mid.storyText.indexOf('到达奖励')>=0 && mid.storyText.length>mid.vnText.length, mid.storyText.length);
  check('VN speaker/title = story title & progress hint while typing', mid.speaker===mid.storyTitle && mid.title===mid.storyTitle && mid.speaker.indexOf('约会行程 1/')>=0 && mid.progress.indexOf('逐字显示中')>=0, {speaker:mid.speaker,progress:mid.progress});
  check('typed text is a prefix of the full page', mid.vn.chars>0 && mid.vnText.length>0 && mid.vn.chars>=mid.vnText.length, null);
  // click completes current page
  await page.click('#mapTextBox'); await page.waitForTimeout(80);
  const after1=await page.evaluate(()=>window.YJSP_VN.state());
  const ui1=await page.evaluate(()=>({dt:document.querySelector('#mapTextBox').getAttribute('data-typing'),progress:document.querySelector('#vnProgress').textContent}));
  check('click while typing completes the page instantly', after1.typing===false && after1.shown===after1.chars && after1.index===0 && ui1.dt==='0' && ui1.progress.indexOf('第 1 /')>=0, {idx:after1.index,shown:after1.shown,chars:after1.chars,progress:ui1.progress});
  // click advances to next page (typing)
  await page.click('#mapTextBox'); await page.waitForTimeout(60);
  const after2=await page.evaluate(()=>window.YJSP_VN.state());
  check('click again advances to page 2 and starts typing', after2.index===1 && after2.typing===true && after2.pages>=2, {idx:after2.index,pages:after2.pages,typing:after2.typing});
  // finish all pages
  for(let i=0;i<12;i++){ const s=await page.evaluate(()=>window.YJSP_VN.state()); if(s.index>=s.pages-1 && !s.typing) break; await page.click('#mapTextBox'); await page.waitForTimeout(40); }
  const end=await page.evaluate(()=>({s:window.YJSP_VN.state(),progress:document.querySelector('#vnProgress').textContent,next:window.YJSP_VN.next()}));
  check('clicking through reaches last page and shows end hint', end.s.index===end.s.pages-1 && end.s.typing===false && end.progress.indexOf('已显示完毕')>=0 && end.next==='end', {idx:end.s.index,pages:end.s.pages,progress:end.progress,next:end.next});
  check('V2 no page errors', errors.length===0, errors);
  await page.context().close();
}

/* V3: speed semantics slow/normal/fast/instant + speaker parsing */
{
  log('\n== V3 speed semantics & parsing ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  // slow typing of a single long page
  const slow=await page.evaluate(async()=>{
    window.YJSP_VN.setSpeed('slow');
    window.YJSP_VN.say('速度测试','第一句测试文本用来观察逐字显示速度是否与字幕速度设置一致并且保持前缀输出。');
    await new Promise(r=>setTimeout(r,220));
    var mid=window.YJSP_VN.state();
    return mid;
  });
  check('slow cps=15 partially types after 220ms', slow.typing===true && slow.shown>0 && slow.shown<slow.chars && slow.chars>25, {shown:slow.shown,chars:slow.chars});
  // wait for natural completion
  let done=null;
  for(let i=0;i<40;i++){ await page.waitForTimeout(100); done=await page.evaluate(()=>window.YJSP_VN.state()); if(done.pageDone) break; }
  check('slow typing completes naturally to full page', done.pageDone===true && done.typing===false && done.shown===done.chars && done.text.length===done.chars, {shown:done.shown,chars:done.chars});
  // instant
  const inst=await page.evaluate(()=>{
    window.YJSP_VN.setSpeed('instant');
    window.YJSP_VN.say('瞬间测试','瞬间显示测试第一行。\n第二行内容。');
    return {s:window.YJSP_VN.state(), dt:document.querySelector('#mapTextBox').getAttribute('data-typing'), progress:document.querySelector('#vnProgress').textContent};
  });
  check('instant shows entire page immediately and not typing', inst.s.typing===false && inst.s.pageDone===true && inst.s.shown===inst.s.chars && inst.dt==='0' && inst.progress.indexOf('第 1 / 2 句')>=0, {typing:inst.s.typing,shown:inst.s.shown,chars:inst.s.chars,progress:inst.progress});
  const nx=await page.evaluate(()=>{ var r=window.YJSP_VN.next(); var s=window.YJSP_VN.state(); return {r:r,s:s}; });
  check('instant next advances & shows page 2 fully', nx.r==='next' && nx.s.index===1 && nx.s.typing===false && nx.s.text==='第二行内容。', {r:nx.r,idx:nx.s.index,text:nx.s.text});
  // parsing speakers
  const parse=await page.evaluate(()=>{
    var pages=window.YJSP_VN.pagesFromStory('标题','先輩：「おはよう」\n后辈：早上好\n普通叙述');
    var d=window.YJSP_VN.sayDialogue('互动测试',[{who:'后辈',text:'甲'},{who:'先輩',text:'乙'}]);
    var s1=window.YJSP_VN.state();
    window.YJSP_VN.next(); window.YJSP_VN.next(); var s2=window.YJSP_VN.state();
    return {pages:pages, s1:s1, s2:s2};
  });
  check('pagesFromStory splits speaker lines correctly', parse.pages.length===3 && parse.pages[0].who==='先輩' && parse.pages[0].text==='「おはよう」' && parse.pages[1].who==='后辈' && parse.pages[2].who==='标题', parse.pages);
  check('vnSayDialogue uses line speakers & advances to 先輩', parse.s1.speaker==='后辈' && parse.s1.pages===2 && parse.s1.source==='dialogue' && parse.s2.index===1 && parse.s2.speaker==='先輩' && parse.s2.text==='乙', {s1:{who:parse.s1.speaker,pages:parse.s1.pages,src:parse.s1.source},s2:{idx:parse.s2.index,who:parse.s2.speaker}});
  check('V3 no page errors', errors.length===0, errors);
  await page.context().close();
}

/* V4: action results / dialogue / chat feed the bottom VN box */
{
  log('\n== V4 action + dialogue + chat in map bottom textbox ==');
  const {page,errors}=await make({settings:BASE_SETTINGS, stats:BASE_STATS});
  await page.evaluate(()=>window.YJSP_MAP_SDK.handle({op:'template'})); await page.waitForTimeout(250);
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(220);
  const layout=await page.evaluate(()=>{
    var box=document.querySelector('#mapTextBox').getBoundingClientRect(), cv=document.querySelector('#mapCanvas').getBoundingClientRect(), enc=document.querySelector('#btnScheduleEncounter').getBoundingClientRect();
    return {bw:box.width,bh:box.height,bx:box.x,by:box.y,canvasBottom:cv.bottom,encBottom:enc.bottom, inCard:!!document.querySelector('#mapCard #mapTextBox'), vw:window.innerWidth, display:getComputedStyle(document.querySelector('#mapTextBox')).display};
  });
  check('VN textbox sits at the bottom of the map card, within viewport', layout.display==='block' && layout.inCard && layout.bw>260 && layout.bw<=390 && layout.bh>=70 && layout.by>=layout.canvasBottom-2 && layout.by>=layout.encBottom-2 && layout.bx>=0, layout);
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(150);
  await page.locator('#generalActions .action-btn[data-action="pat"]').click(); await page.waitForTimeout(280);
  const d=await page.evaluate(()=>({dbody:document.querySelector('#activityDialogueBody').textContent, dtitle:document.querySelector('#activityDialogueTitle').textContent, vn:window.YJSP_VN.state(), speaker:document.querySelector('#vnSpeaker').textContent, result:document.querySelector('#generalActionResult').textContent}));
  check('pat action: full dialogue card kept + VN pages = action result + 后辈 + 先輩', d.dbody.indexOf('【')>=0 && d.dtitle.indexOf('互动对话')>=0 && d.vn.source==='action' && d.vn.pages===3 && d.speaker==='行动' && d.vn.all[0].who==='行动' && d.vn.all[0].text.indexOf('摸头')>=0 && d.vn.all[0].text.length>6 && d.vn.all[1].who==='后辈' && d.vn.all[2].who==='先輩', {src:d.vn.source,pages:d.vn.pages,who:d.vn.all.map(p=>p.who)});
  await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(200);
  // click sequence: complete page 0 → next page 1 → complete → next page 2
  await page.click('#mapTextBox'); await page.waitForTimeout(60);
  let v=await page.evaluate(()=>window.YJSP_VN.state());
  check('click completes action page 0', v.index===0 && v.typing===false && v.shown===v.chars, {idx:v.index,typing:v.typing});
  await page.click('#mapTextBox'); await page.waitForTimeout(60);
  v=await page.evaluate(()=>window.YJSP_VN.state());
  check('click advances to 后辈 dialogue page 1 (typing)', v.index===1 && v.speaker==='后辈' && v.typing===true, {idx:v.index,who:v.speaker,typing:v.typing});
  await page.click('#mapTextBox'); await page.waitForTimeout(50);
  await page.click('#mapTextBox'); await page.waitForTimeout(60);
  v=await page.evaluate(()=>window.YJSP_VN.state());
  check('click advances to 先輩 dialogue page 2', v.index===2 && v.speaker==='先輩', {idx:v.index,who:v.speaker});
  // location action at cafe → VN pages include story (if first time) + action + dialogue
  await page.evaluate(()=>{ window.YJSP_MAP_SDK.handle({op:'set_current', id:'cafe'}); }); await page.waitForTimeout(150);
  await page.locator('#mapActions .action-btn').first().click(); await page.waitForTimeout(350);
  const loc=await page.evaluate(()=>({vn:window.YJSP_VN.state(), ev:document.querySelector('#mapEventInfo').textContent}));
  check('location action feeds action result (and dialogue/story) into VN box', loc.vn.source==='action' && loc.vn.pages>=3 && loc.vn.all.some(p=>p.who==='行动' && p.text.indexOf('红茶')>=0) && loc.vn.all.some(p=>p.who==='先輩') && loc.vn.all.some(p=>p.who==='后辈') && loc.ev.indexOf('红茶品鉴')>=0, {pages:loc.vn.pages,who:loc.vn.all.map(p=>p.who),ev:loc.ev.slice(0,40)});
  // chat reply appears in VN box
  await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(150);
  await page.fill('#chatInput','你好'); await page.press('#chatInput','Enter'); await page.waitForTimeout(1100);
  const chat=await page.evaluate(()=>({vn:window.YJSP_VN.state(), title:window.YJSP_VN.state().title, last:[...document.querySelectorAll('#chatList .msg.bot')].slice(-1)[0]?.textContent||''}));
  check('chat reply is pushed into the bottom VN textbox', chat.vn.source==='chat' && chat.vn.title.indexOf('返事')>=0 && chat.vn.all.length>=1 && chat.vn.all[0].who==='先輩' && chat.vn.all[0].text.length>0 && chat.last.length>0, {src:chat.vn.source,title:chat.vn.title,pages:chat.vn.pages});
  check('V4 no page errors', errors.length===0, errors);
  await page.context().close();
}

/* V5: restore latest story/dialogue on init */
{
  log('\n== V5 restore latest on init ==');
  const now=Date.now();
  const sA=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{lastStory:{title:'旧故事',text:'这是恢复测试的第一行，长度足够观察逐字显示是否正在进行中，所以多写一些文字来保证在检查时字幕仍然在逐字显示而不是已经结束。\n第二行',at:now+2000}, lastDialogue:{title:'旧对话',lines:[{who:'后辈',text:'你好'}],at:now}})});
  await sA.page.waitForTimeout(120);
  const a=await sA.page.evaluate(()=>({vn:window.YJSP_VN.state(), story:document.querySelector('#storyText').textContent, boxDisplay:getComputedStyle(document.querySelector('#mapTextBox')).display}));
  check('init restores newer story into VN box (typing)', a.vn.source==='story' && a.vn.title==='旧故事' && a.vn.pages===2 && a.vn.typing===true && a.boxDisplay==='block' && a.story.indexOf('第一行')>=0, {src:a.vn.source,title:a.vn.title,pages:a.vn.pages,typing:a.vn.typing});
  await sA.page.context().close();
  const sB=await make({settings:BASE_SETTINGS, stats:Object.assign({},BASE_STATS,{lastStory:{title:'旧故事',text:'第一行',at:now}, lastDialogue:{title:'新对话',lines:[{who:'先輩',text:'欢迎回来'},{who:'后辈',text:'我回来了'}],at:now+3000}})});
  await sB.page.waitForTimeout(120);
  const b=await sB.page.evaluate(()=>({vn:window.YJSP_VN.state()}));
  check('init restores newer dialogue when dialogue is latest', b.vn.source==='dialogue' && b.vn.title==='新对话' && b.vn.pages===2 && b.vn.speaker==='先輩', {src:b.vn.source,title:b.vn.title,who:b.vn.speaker});
  await sB.page.context().close();
}

log('\n===== SUMMARY ===== pass='+pass+' fail='+fail);
await browser.close();
process.exit(fail?1:0);
