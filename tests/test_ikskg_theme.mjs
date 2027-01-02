import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_CORE || '/root/workspace/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath:(process.env.CHROME_PATH || '/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome'), headless:true, args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
const BASE_SETTINGS={aiEnabled:false,aiCacheVersion:'2026-12-31.2',aiBase:'http://127.0.0.1:11434/v1',aiKey:'',aiModel:'qwen2.5:7b',modelMode:'local',modelConnected:true,modelSig:'',memories:[],confessed:false,sexAllowed:true,outfitAuto:true,subtitleSpeed:'normal',activeCard:'senpai',providers:[],lorebook:[],cards:[],userLang:'zh-CN',avatar:'standee_casual',motion:true,vibrate:false,notify:false,voiceLocal:true};
const BASE_STATS={talk:5,favor:900,kusa:2,favorScale:'v2',zhiyin:false,achievements:{},mood:60,desire:30,energy:70,trust:40,possess:20,activity:'喝红茶',yen:3000,senpaiLocId:'home',ongoingDoneCount:0,ongoingTotalMin:0,outfitFxAt:{},gifts:{black_tea_tin:1},datePlan:['park','cafe'],dateMemories:[{id:'dm_x',at:Date.now(),date:'2027-01-01',title:'公园 → 茶馆',names:'公园 → 茶馆',rating:'A',score:92,branches:[],reroutes:0,nightEscort:false,outfit:'standee_casual',text:'回忆文本'}],lastStory:{title:'旧故事',text:'第一段\n先輩：第二段',at:Date.now()-1000},lastDialogue:{id:'pat',title:'摸头 · 互动对话',lines:[{who:'后辈',text:'【摸头】'},{who:'先輩',text:'【笑】'}],at:Date.now()}};
const page=await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
const errors=[]; page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(({SET,STATS})=>{
  const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return d}};
  window.__map=load('__map',{}); window.__bin=load('__bin',{});
  const persist=()=>{try{localStorage.setItem('__map',JSON.stringify(window.__map));localStorage.setItem('__bin',JSON.stringify(window.__bin));}catch(e){}};
  const todayS=(()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();})();
  localStorage.setItem('yjsp.onboard.v1','done'); localStorage.setItem('yjsp.app.version','3.7.0');
  var st=Object.assign({},STATS); st.day=todayS; st.dailyDay=todayS; st.stateAt=Date.now(); st.activityUntil=Date.now()+1800000; st.autoNextAt=Date.now()+3600000; st.activitySetAt=0; if(!st.outfitFxAt) st.outfitFxAt={};
  localStorage.setItem('yjsp.stats.v1',JSON.stringify(st));
  localStorage.setItem('yjsp.settings.v1',JSON.stringify(SET));
  window.__data={};
  window.YJSP={vibrate(){},toast(){},notifyLine(){},cancelNotification(){},shareText(){},exitApp(){},playSfx(){},stopSfx(){},openUrl(){},
    fsList:()=>JSON.stringify({ok:true,entries:[]}),fsRead:()=>JSON.stringify({ok:false}),fsWrite:()=>JSON.stringify({ok:true,bytes:0}),selfList:()=>JSON.stringify({ok:true,entries:[]}),selfRead:()=>JSON.stringify({ok:false}),selfWrite:()=>JSON.stringify({ok:true,bytes:0}),selfDelete:()=>JSON.stringify({ok:true}),fsHome:()=>'/w',selfHome:()=>'/s',selfReset:()=>JSON.stringify({ok:true}),
    storageStatus:()=>JSON.stringify({ok:true,shared:true,sharedRoot:'/m',root:'/m'}),requestMapStorage:()=>JSON.stringify({ok:true}),mapHome:()=>'/m',mapList:()=>JSON.stringify({ok:true,entries:[]}),
    mapStat:()=>JSON.stringify({ok:true,path:'/m',bytes:0,files:0}),
    mapRead:(p)=>window.__map[p]!==undefined?JSON.stringify({ok:true,content:window.__map[p]}):JSON.stringify({ok:false}),
    mapWrite:(p,c)=>{window.__map[p]=c;persist();return JSON.stringify({ok:true,bytes:c.length});},
    mapReadBase64:(p)=>window.__bin[p]!==undefined?JSON.stringify({ok:true,base64:window.__bin[p]}):JSON.stringify({ok:false}),
    mapWriteBase64:(p,b)=>{window.__bin[p]=b;persist();return JSON.stringify({ok:true,bytes:Math.floor(b.length*3/4)});},
    mapDelete:(p)=>{delete window.__map[p];delete window.__bin[p];persist();return JSON.stringify({ok:true});},mapReset:()=>{window.__map={};window.__bin={};persist();return JSON.stringify({ok:true});},
    dataRead:(p)=>p==='adult-pack.json'?JSON.stringify({ok:true,content:JSON.stringify({format:'yjsp-adult-pack-v1',version:1,scenes:[{id:'x'}]})}):(window.__data[p]!==undefined?JSON.stringify({ok:true,content:window.__data[p]}):JSON.stringify({ok:false})),
    dataWrite:(p,c)=>{window.__data[p]=c;return JSON.stringify({ok:true,bytes:c.length});},dataStat:()=>JSON.stringify({ok:true,bytes:100,files:1}),
    buildDefaultExpansion:(t)=>JSON.stringify({ok:true,bytes:t,reused:true}),startDefaultExpansion:()=>{},
    httpPost:()=>{},httpGet:()=>{},execShell:()=>{},systemInfo:()=>'{}',info:()=>'{"version":"3.7.0"}'};
},{SET:BASE_SETTINGS,STATS:BASE_STATS});
await page.goto('file://' + ROOT + '/assets/www/index.html'); await page.waitForTimeout(500);
await page.evaluate(()=>{const s=document.querySelector('#splash');if(s)s.click();}); await page.waitForTimeout(200);
await page.evaluate(()=>{ try{window.YJSP_MAP_SDK.handle({op:'template'});}catch(e){} }); await page.waitForTimeout(200);
// open map + reveal hidden cards for style audit
const auditFn = async (label) => {
  const res = await page.evaluate(()=>{
    function parse(c){const m=/rgba?\(([^)]+)\)/.exec(c||''); if(!m) return null; const p=m[1].split(',').map(Number); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};}
    function lum(c){const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}; return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);}
    function contrast(a,b){const l1=lum(a),l2=lum(b);return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);}
    function blend(fg,bg){const a=fg.a; return {r:fg.r*a+bg.r*(1-a),g:fg.g*a+bg.g*(1-a),b:fg.b*a+bg.b*(1-a),a:1};}
    function effBg(el){let cur=el, out={r:9,g:9,b:11,a:1}; const chain=[]; while(cur&&cur.nodeType===1){const cs=getComputedStyle(cur); const c=parse(cs.backgroundColor); if(c&&c.a>0) chain.push(c); cur=cur.parentElement;} for(let i=chain.length-1;i>=0;i--) out=blend(chain[i],out); return out;}
    const white=[]; const low=[]; const seen=new Set();
    const all=[...document.querySelectorAll('body *')];
    for(const el of all){
      const cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0) continue;
      const r=el.getBoundingClientRect(); if(r.width<2||r.height<2) continue;
      if(el.closest('svg,canvas,script,style,option')) continue;
      const bgc=parse(cs.backgroundColor);
      if(bgc && bgc.a>0.5 && Math.min(bgc.r,bgc.g,bgc.b)>195){ white.push({tag:el.tagName,id:el.id,cls:String(el.className||'').slice(0,50),bg:cs.backgroundColor}); }
      // own text?
      let txt=''; for(const n of el.childNodes){ if(n.nodeType===3) txt+=n.textContent; } txt=txt.trim(); if(!txt) continue;
      if(el.closest('.date-stop.far,.map-loc.far')) continue;
      const fg=parse(cs.color); if(!fg) continue;
      const bg=effBg(el); const cr=contrast(blend(fg,bg),bg);
      const fs=parseFloat(cs.fontSize)||12, bold=(parseInt(cs.fontWeight)||400)>=700;
      const need=(fs>=18||(bold&&fs>=14))?3.0:4.5;
      if(cr<need){ const key=el.tagName+'#'+el.id+'.'+String(el.className||'').slice(0,30)+'|'+txt.slice(0,20); if(!seen.has(key)){seen.add(key); low.push({tag:el.tagName,id:el.id,cls:String(el.className||'').slice(0,40),txt:txt.slice(0,24),fg:cs.color,bg:`rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`,ratio:Math.round(cr*100)/100,need});} }
    }
    return {white,low};
  });
  console.log('\n== '+label+' == white:'+res.white.length+' lowContrast:'+res.low.length);
  if(res.white.length) console.log(' WHITE:', JSON.stringify(res.white.slice(0,12)));
  if(res.low.length) console.log(' LOW:', JSON.stringify(res.low.slice(0,25)));
  return res;
};
let totalW=0,totalL=0;
for(const tab of ['home','resources','map','tools','settings']){
  await page.click('.tab[data-tab="'+tab+'"]'); await page.waitForTimeout(220);
  if(tab==='resources'){
    for(const b of await page.locator('#view-resources .seg-btn').all()){ try{await b.click(); await page.waitForTimeout(100);}catch(e){} }
  }
  if(tab==='tools'){
    for(const b of await page.locator('#view-tools [data-tool]').all()){ try{await b.click(); await page.waitForTimeout(100);}catch(e){} }
  }
  const r=await auditFn(tab); totalW+=r.white.length; totalL+=r.low.length;
}
// reveal hidden panels for audit (home)
await page.click('.tab[data-tab="home"]'); await page.waitForTimeout(150);
await page.evaluate(()=>{ ['#storyCard','#activityDialogueCard','#sexCard','#casualCard','#lustCard','#inviteCard','#ongoingCard','#festivalBanner','#giftCard'].forEach(s=>{const el=document.querySelector(s); if(el){el.style.display='block';}}); });
const rh=await auditFn('home-revealed'); totalW+=rh.white.length; totalL+=rh.low.length;
// sex theme
await page.evaluate(()=>document.body.classList.add('sex-theme')); await page.waitForTimeout(100);
const rs=await auditFn('sex-theme home'); totalW+=rs.white.length; totalL+=rs.low.length;
await page.click('.tab[data-tab="map"]'); await page.waitForTimeout(150);
const rsm=await auditFn('sex-theme map'); totalW+=rsm.white.length; totalL+=rsm.low.length;
for(const tab of ['resources','tools','settings']){
  await page.click('.tab[data-tab="'+tab+'"]'); await page.waitForTimeout(180);
  if(tab==='resources'){ for(const b of await page.locator('#view-resources .seg-btn').all()){ try{await b.click(); await page.waitForTimeout(90);}catch(e){} } }
  if(tab==='tools'){ for(const b of await page.locator('#view-tools [data-tool]').all()){ try{await b.click(); await page.waitForTimeout(90);}catch(e){} } }
  const rr=await auditFn('sex-theme '+tab); totalW+=rr.white.length; totalL+=rr.low.length;
}
await page.evaluate(()=>document.body.classList.remove('sex-theme'));
console.log('\n===== THEME SUMMARY ===== white='+totalW+' lowContrast='+totalL+' errors='+errors.length);
await browser.close();
process.exit((totalW+totalL+errors.length)?1:0);
