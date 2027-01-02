(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var Bridge = window.YJSP || null;
  var APP_LOGS = [];
  function addLog(level, msg) {
    var d = new Date();
    var t = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
    APP_LOGS.push({ level: String(level || 'INFO'), msg: String(msg == null ? '' : msg), time: t });
    if (APP_LOGS.length > 400) APP_LOGS.shift();
    if (typeof currentTab !== 'undefined' && currentTab === 'tools') renderConsole();
  }
  (function hookConsole() {
    ['log', 'info', 'warn', 'error'].forEach(function (lv) {
      try {
        var orig = console[lv] ? console[lv].bind(console) : null;
        console[lv] = function () {
          var parts = [];
          for (var i = 0; i < arguments.length; i++) {
            var a = arguments[i];
            try { parts.push(typeof a === 'string' ? a : JSON.stringify(a)); } catch (e) { parts.push(String(a)); }
          }
          addLog(lv.toUpperCase(), parts.join(' '));
          if (orig) orig.apply(console, arguments);
        };
      } catch (e) {}
    });
  })();
  var VOICE_LIB = window.YJSP_VOICE_LIB || [];
  var VOICE_SECTIONS = window.YJSP_VOICE_SECTIONS || [];
  var VOICE_POS = {};
  VOICE_LIB.forEach(function (r, i) { VOICE_POS[r[0]] = i; });
  function voiceSectionAt(pos) {
    for (var i = 0; i < VOICE_SECTIONS.length; i++) {
      if (pos >= VOICE_SECTIONS[i].start && pos < VOICE_SECTIONS[i].end) return VOICE_SECTIONS[i];
    }
    return null;
  }
  var AI_CACHE = window.YJSP_AI_CACHE || null;

  /* ============================================================
   *  Storage
   * ============================================================ */
  var LS = { set: 'yjsp.settings.v1', chat: 'yjsp.chat.v1', stats: 'yjsp.stats.v1', codex: 'yjsp.codex.v1', codexStore: 'yjsp.codex.store.v1', sex: 'yjsp.sex.v1' };

  function load(key, def) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return (v && typeof v === 'object') ? v : def;
    } catch (e) {
      return def;
    }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var DEFAULT_LOREBOOK = [
    { id: 'lore_home', keys: ['810', '家里', '房间', '服务器', '3D打印', '3D 打印'], content: '先輩的家：非常富有的宅邸，有一间专门运行服务器与 3D 打印机的房间；一周至少两天去街机厅打音游。', enabled: true, constant: false },
    { id: 'lore_arcade', keys: ['街机', '音游', '游戏', 'ゲーム'], content: '先輩意外地是个游戏宅，街机音游水平很高；提到游戏时会变得兴奋，也爱约后辈一起去街机厅。', enabled: true, constant: false },
    { id: 'lore_relation', keys: ['表白', '喜欢', '恋人', '告白'], content: '先輩暗恋后辈却因为关爱一直克制；如果后辈主动表白，会像虎狼一般疯狂索取后辈。', enabled: true, constant: false },
    { id: 'lore_body', keys: ['身体', '训练', '健身', '体力', '技術'], content: '先輩身体机能强悍、能歌善舞、性技熟练；虽然是个变态但很善良。', enabled: true, constant: false }
  ];
  var DEFAULT_SETTINGS = {
    vibrate: true, notify: false, motion: true,
    voiceLocal: true,
    voiceLang: 'zh-CN',
    voiceEngine: 'system',
    mmkRules: true,
    avatar: 'standee_casual',
    aiEnabled: true,
    aiBase: 'https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1',
    aiKey: '',
    aiModel: 'qwen3.8-flash',
    aiCacheVersion: '',
    persona: 'senpai',
    memories: [],
    providers: [],
    providerActive: '',
    schedules: [],
    webhook: '',
    cards: [],
    activeCard: 'senpai',
    userName: '',
    userPersona: '',
    userLang: 'zh-CN',
    lorebook: null,
    confessed: false,
    sexAllowed: true,
    outfitAuto: true,
    subtitleSpeed: 'normal',
    routeCursor: { lover: 0, zhiyin: 0 },
    lastScheduleEncounter: '',
    lastMemorySummary: '',
    trpgCampaign: null,
    chatPlugins: { tarot: true, dice: true, trpg: true }
  };
  var settings = Object.assign({}, DEFAULT_SETTINGS, load(LS.set, {}));

  var stats = Object.assign({ talk: 0, favor: 200, kusa: 0, day: '' }, load(LS.stats, {}));
  var FAVOR_STAGES = [{"min":200,"name":"初识の后辈"},{"min":216,"name":"点头之交"},{"min":234,"name":"记得名字"},{"min":253,"name":"常来的后辈"},{"min":273,"name":"会打招呼"},{"min":296,"name":"聊得来"},{"min":320,"name":"开始在意"},{"min":346,"name":"熟悉的脸"},{"min":374,"name":"会等你来"},{"min":404,"name":"会关心你"},{"min":437,"name":"记得你的口味"},{"min":473,"name":"为你留茶"},{"min":511,"name":"偶尔捉弄"},{"min":553,"name":"喜欢逗你"},{"min":598,"name":"会吃小醋"},{"min":647,"name":"偷偷看你"},{"min":699,"name":"目光追随"},{"min":756,"name":"心跳加速"},{"min":818,"name":"主动找你"},{"min":884,"name":"想多聊一会"},{"min":956,"name":"舍不得结束"},{"min":1034,"name":"会惦记你"},{"min":1118,"name":"为你担心"},{"min":1209,"name":"想见你"},{"min":1308,"name":"想靠近"},{"min":1414,"name":"只对你笑"},{"min":1529,"name":"特别的後辈"},{"min":1654,"name":"越来越喜欢"},{"min":1788,"name":"主动约你"},{"min":1934,"name":"想和你独处"},{"min":2091,"name":"想牵你的手"},{"min":2261,"name":"想靠肩膀"},{"min":2446,"name":"想要拥抱"},{"min":2645,"name":"偷偷想你"},{"min":2860,"name":"占有欲萌芽"},{"min":3092,"name":"不想你走"},{"min":3344,"name":"准备小惊喜"},{"min":3616,"name":"心里有你"},{"min":3911,"name":"为你吃醋"},{"min":4229,"name":"只看着你"},{"min":4573,"name":"想一起回家"},{"min":4945,"name":"会想未来"},{"min":5348,"name":"想陪很久"},{"min":5783,"name":"心动难藏"},{"min":6254,"name":"想吻你"},{"min":6762,"name":"想更近一步"},{"min":7313,"name":"只属于你"},{"min":7908,"name":"想独占你"},{"min":8551,"name":"移不开眼"},{"min":9247,"name":"渴望触碰"},{"min":10000,"name":"想和你一起"},{"min":13335,"name":"愿意等"},{"min":17783,"name":"会为你改"},{"min":23714,"name":"只想宠你"},{"min":31623,"name":"想和你过夜"},{"min":42170,"name":"想要更多"},{"min":56234,"name":"心照不宣"},{"min":74989,"name":"只差一句"},{"min":100000,"name":"知音"},{"min":130000,"name":"想要名分"},{"min":200000,"name":"恋人未满"},{"min":350000,"name":"灵魂相通"},{"min":800000,"name":"心之归宿"},{"min":1919810,"name":"传说の后辈"}];
  function favorFloor() { return (stats && stats.zhiyin) ? 100000 : 200; }
  function favor() {
    var f = Number(stats && stats.favor);
    if (!isFinite(f)) f = 200;
    return Math.max(favorFloor(), Math.min(1919810, f));
  }
  function formatFavor(v) {
    v = (v == null ? favor() : Number(v));
    if (!isFinite(v)) v = 200;
    v = Math.max(200, Math.min(1919810, v));
    return v >= 1919810 ? '1919810+' : String(Math.round(v));
  }
  function addFavor(delta) {
    if (!(delta > 0)) return favor();
    stats.favor = Math.max(200, Math.min(1919810, favor() + delta));
    checkFavorMilestones();
    return stats.favor;
  }
  function energyLabel(v) { v = Number(v) || 0; if (v < 20) return '疲惫'; if (v < 40) return '有点累'; if (v < 60) return '一般'; if (v < 80) return '充足'; return '元气满满'; }
  function trustLabel(v) { v = Number(v) || 0; if (v < 25) return '戒备'; if (v < 45) return '观察中'; if (v < 65) return '信任'; if (v < 85) return '依赖'; return '完全信赖'; }
  function possessLabel(v) { v = Number(v) || 0; if (v < 20) return '平静'; if (v < 40) return '有点在意'; if (v < 60) return '想独占'; if (v < 80) return '吃醋了'; return '虎狼模式'; }
  function fmtDelta(n) { n = Math.round(Number(n) || 0); return (n > 0 ? '+' : '') + n; }
  function applyInteractionEffects(eff, source) {
    eff = eff || {};
    var om = outfitMods();
    if (om && om.__active) {
      var scaled = {};
      Object.keys(eff).forEach(function (k) {
        var v = eff[k];
        if (typeof v === 'number' && k !== 'favor' && om[k] != null) v = Math.round(v * om[k] * 100) / 100;
        scaled[k] = v;
      });
      eff = scaled;
    }
    var parts = [];
    if (eff.mood) { stats.mood = clampState((Number(stats.mood) || 0) + eff.mood); parts.push('心情 ' + fmtDelta(eff.mood)); }
    if (eff.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + eff.desire); parts.push('性欲 ' + fmtDelta(eff.desire)); }
    if (eff.favor > 0) { addFavor(eff.favor); parts.push('好感 +' + Math.round(eff.favor)); }
    if (eff.energy) { stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + eff.energy)); parts.push('精力 ' + fmtDelta(eff.energy)); }
    if (eff.trust) { stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + eff.trust)); parts.push('信赖 ' + fmtDelta(eff.trust)); }
    if (eff.possess) { stats.possess = Math.max(0, Math.min(100, (Number(stats.possess) || 0) + eff.possess)); parts.push('占有欲 ' + fmtDelta(eff.possess)); }
    if (!parts.length) parts.push('平稳');
    stats.lastEffects = { source: source || '互动', parts: parts, deltas: eff, at: Date.now() };
    stats.stateAt = Date.now();
    save(LS.stats, stats);
    try { refreshStats(); } catch (e) {}
    return stats.lastEffects;
  }
  function favorStage() {
    var f = Math.max(200, Math.min(1919810, favor())), idx = 0;
    for (var i = 0; i < FAVOR_STAGES.length; i++) if (f >= FAVOR_STAGES[i].min) idx = i;
    var cur = FAVOR_STAGES[idx], next = FAVOR_STAGES[idx + 1] || null;
    return { index: idx, count: FAVOR_STAGES.length, name: cur.name, min: cur.min, next: next ? next.min : null, nextName: next ? next.name : null };
  }
  function checkFavorMilestones() {
    if (!stats) return;
    if (typeof stats.zhiyin !== 'boolean') stats.zhiyin = false;
    if (favor() >= 1000) unlockAchievement('favor_1000');
    if (favor() >= 10000) unlockAchievement('favor_10000');
    if (favor() >= 100000) unlockAchievement('favor_100000');
    if (favor() >= 1919810) unlockAchievement('favor_1919810');
    if (!settings.confessed && !stats.zhiyin && favor() >= 100000) {
      stats.zhiyin = true;
      stats.favor = Math.max(favor(), 100000);
      save(LS.stats, stats);
      if (!Array.isArray(settings.memories)) settings.memories = [];
      var mem = '触发「知音」成就：好感度达到 100000，无法与先輩成为恋人，但解锁了所有和先輩能做的事';
      if (settings.memories.indexOf(mem) < 0) {
        settings.memories.push(mem);
        if (settings.memories.length > 30) settings.memories.shift();
        save(LS.set, settings);
      }
      unlockAchievement('zhiyin');
      addLog('ACHIEVE', '知音成就触发：好感度达到 100000，无法成为恋人，但解锁所有能做的事');
      try { toast('成就解锁：知音（无法成为恋人，但解锁所有和先輩能做的事）'); } catch (e) {}
    }
    if (favor() >= 1919810) stats.favor = 1919810;
  }
  function sexAllowedSetting() { return !(settings && settings.sexAllowed === false); }
  function sexAllowedNow() { return sexAllowedSetting() && adultPackReady(); }
  function canIntimacy() { return sexAllowedNow() && !!(settings.confessed || (stats && stats.zhiyin)); }
  function adultContentBlock() {
    if (!sexAllowedSetting()) return '\n【成人内容开关：不可以色色！】用户已在设置中关闭成人内容：请保持全年龄向的回应，回避露骨的性描写与情色展开；即使关系为恋人 / 知音，也以日常陪伴与轻度亲昵为主，不要主动提起性话题。\n';
    return '\n【成人内容开关：可以色色~】用户已开启成人内容：按当前关系阶段与先輩的性格自然回应。\n';
  }
  function renderSexGate() {
    var off = $('#btnSexOff'), on = $('#btnSexOn'), st = $('#sexGateState');
    var setting = sexAllowedSetting(), ready = adultPackReady();
    if (off) { off.classList.toggle('active', !setting); off.setAttribute('aria-pressed', (!setting) ? 'true' : 'false'); }
    if (on) { on.classList.toggle('active', setting); on.setAttribute('aria-pressed', setting ? 'true' : 'false'); }
    if (st) {
      if (!setting) st.textContent = '当前：不可以色色！——做爱事件、意外缠绵、色欲缠身、成人记录与成人向聊天都已关闭；聊天保持全年龄向。';
      else if (!ready) st.textContent = '当前：可以色色~（已选择开启）——成人内容包尚未本地编译，完成首次本地编译后生效。';
      else st.textContent = '当前：可以色色~——成人内容可用（做爱、意外缠绵、色欲缠身、成人记录与按关系阶段自然回应）。';
    }
  }
  function setSexAllowed(on) {
    on = !!on;
    settings.sexAllowed = on;
    save(LS.set, settings);
    if (!on) {
      if (stats.sex && stats.sex.active) {
        stats.sex.active = false;
        addLog('SEX', '成人内容开关关闭：当前做爱事件中止并隐藏');
      }
      if (stats.lust) stats.lust = null;
      save(LS.stats, stats);
      var cc = $('#casualCard'); if (cc) cc.style.display = 'none';
    }
    try { renderSexPanel(); } catch (e) {}
    try { renderLustPanel(); } catch (e) {}
    try { renderSexLibrary(); } catch (e) {}
    try { renderSexGate(); } catch (e) {}
    try { refreshStats(); } catch (e) {}
    addLog('GATE', '成人内容开关：' + (on ? '可以色色~' : '不可以色色！'));
    try { toast(on ? '可以色色~ 成人内容已恢复' : '不可以色色！成人内容已关闭'); } catch (e) {}
    return { ok: true, setting: sexAllowedSetting(), effective: sexAllowedNow() };
  }
  function relationStage() {
    var fs = favorStage();
    if (settings.confessed) return { id: 'lover', name: '恋人', hint: '已确立恋人关系；先輩会像虎狼一般索取后辈，占有欲强、黏人又宠爱用户。', favorStage: fs };
    if (stats.zhiyin) return { id: 'zhiyin', name: '知音', hint: '已触发「知音」成就：无法成为恋人，但先輩解锁了所有能做的事，彼此是最懂对方的知音。', favorStage: fs };
    if (favor() >= 10000) return { id: 'eligible', name: '可告白', hint: '好感度已达到恋爱线 10000；如果后辈主动表白，先輩会接受并进入恋人关系。', favorStage: fs };
    return { id: 'junior', name: '后辈', hint: '好感度尚未达到恋爱线 10000；先輩关爱后辈但不会接受表白。', favorStage: fs };
  }
  function relationBlock() {
    var st = relationStage(), fs = favorStage();
    var out = '\n【好感度与关系】\n- ♡ 好感度：' + formatFavor() + ' / 1919810+（第 ' + (fs.index + 1) + '/' + fs.count + ' 阶段：' + fs.name + '）\n- 关系状态：' + st.name + '\n';
    if (fs.next) out += '- 下一阶段：' + fs.nextName + '（需 ' + formatFavor(fs.next) + '）\n';
    out += '- 行为提示：' + st.hint + '\n- 规则：好感度从 200 起步且只升不降；10000 起可接受表白成为恋人；100000 且未确立恋人会自动触发「知音」成就（无法成为恋人，但解锁所有能做的事）。\n';
    return out;
  }
  function loreActiveEntries(recent) {
    var hay = String(recent || '').toLowerCase(), out = [];
    (settings.lorebook || []).forEach(function (e) {
      if (!e || e.enabled === false || !e.content) return;
      var keys = Array.isArray(e.keys) ? e.keys : [];
      var hit = false;
      for (var i = 0; i < keys.length; i++) {
        if (keys[i] && hay.indexOf(String(keys[i]).toLowerCase()) >= 0) { hit = true; break; }
      }
      if (e.constant || hit) out.push(e);
    });
    return out.slice(0, 4);
  }
  function loreBlock(recent) {
    var es = loreActiveEntries(recent);
    if (!es.length) return '';
    return '\n【世界书】\n- ' + es.map(function (e) { return e.content; }).join('\n- ') + '\n';
  }
  function autoMemoryFromText(text) {
    var s = String(text || '');
    if (!s || s.charAt(0) === '/') return;
    function add(m) {
      if (!m) return;
      m = String(m).trim().slice(0, 80);
      if (m.length < 2) return;
      if (!Array.isArray(settings.memories)) settings.memories = [];
      if (settings.memories.indexOf(m) >= 0) return;
      settings.memories.push(m);
      if (settings.memories.length > 30) settings.memories.shift();
      save(LS.set, settings); addLog('MEMORY', '自动记忆：' + m);
    }
    var m;
    if ((m = s.match(/我叫([^\s，。,.!?！？]{1,12})/)) || (m = s.match(/我的名字是([^\s，。,.!?！？]{1,12})/))) add('用户称呼：' + (m[1] || m[2]));
    m = s.match(/我(?:很|超|最)?喜欢([^。！？!?\n]{1,24})/); if (m) add('用户喜欢' + m[1].trim());
    m = s.match(/我(?:很|超|最)?讨厌([^。！？!?\n]{1,24})/); if (m) add('用户讨厌' + m[1].trim());
  }
  var ACTIVITY_DEFS = {
    '喝红茶': { dur: [5, 15], mood: 0.5, desire: -0.1, favor: 0 },
    '打音游': { dur: [20, 60], mood: 0.6, desire: -0.15, favor: 0 },
    '健身': { dur: [30, 60], mood: 0.4, desire: 0.05, favor: 0 },
    '调试服务器': { dur: [15, 45], mood: 0.3, desire: -0.1, favor: 0 },
    '3D打印小物件': { dur: [20, 60], mood: 0.35, desire: 0, favor: 0 },
    '吃拉面': { dur: [10, 20], mood: 0.5, desire: 0, favor: 0 },
    '晒太阳': { dur: [15, 30], mood: 0.4, desire: 0.1, favor: 0 },
    '看手机': { dur: [5, 15], mood: 0.1, desire: 0.05, favor: 0 },
    '整理房间': { dur: [10, 25], mood: 0.2, desire: 0, favor: 0 },
    '听音乐': { dur: [10, 30], mood: 0.3, desire: 0.05, favor: 0 },
    '在街机厅排队': { dur: [10, 30], mood: 0.1, desire: 0, favor: 0 },
    '给后辈挑礼物': { dur: [10, 25], mood: 0.3, desire: 0.1, favor: 0.08 },
    '胡思乱想': { dur: [5, 20], mood: -0.05, desire: 0.3, favor: 0.03 },
    '盯着后辈': { display: '正看着你', dur: [2, 10], mood: 0.2, desire: 0.25, favor: 0.1 },
    '0721': { dur: [10, 25], mood: 0.15, desire: 0.35, favor: 0.02, endDesire: -14, endMood: 3 },
    '被后辈摸头': { dur: [2, 8], mood: 0.8, desire: 0.1, favor: 0.15 },
    '与后辈牵手': { dur: [5, 15], mood: 0.6, desire: 0.15, favor: 0.1 },
    '靠着后辈': { dur: [3, 10], mood: 0.5, desire: 0.18, favor: 0.1 },
    '被后辈触碰': { dur: [2, 5], mood: 0.3, desire: 0.2, favor: 0.1 },
    '与后辈拥抱': { dur: [3, 10], mood: 0.6, desire: 0.18, favor: 0.15 },
    '和后辈泡温泉': { dur: [30, 60], mood: 0.5, desire: 0.16, favor: 0.08 },
    '与后辈做爱': { dur: [20, 60], mood: 0.2, desire: 0.25, favor: 0.15, sex: true },
    '约会': { dur: [30, 90], mood: 0.6, desire: 0.25, favor: 0.12 },
    '送后辈回家': { dur: [10, 20], mood: 0.35, desire: 0.08, favor: 0.08 },
    '靠在後辈怀里休息': { dur: [10, 25], mood: 0.45, desire: 0.05, favor: 0.1 },
    '看电影': { dur: [25, 45], mood: 0.5, desire: 0.15, favor: 0.1 },
    '一起做饭': { dur: [15, 30], mood: 0.4, desire: 0.1, favor: 0.08 },
    '被后辈揉肩': { dur: [5, 15], mood: 0.8, desire: 0.15, favor: 0.1 },
    '膝枕': { dur: [10, 20], mood: 0.9, desire: 0.3, favor: 0.1 }
  };
  var SENPAI_ACTIVITIES = Object.keys(ACTIVITY_DEFS).filter(function (k) { return !ACTIVITY_DEFS[k].sex; });
  function activityDisplayName(name) { var d = ACTIVITY_DEFS[name]; return (d && d.display) ? d.display : (name || '喝红茶'); }
  function clampState(v) { return Math.max(0, Math.min(100, v)); }
  function moodLabel(v) {
    v = Number(v) || 0;
    if (v < 20) return '低落'; if (v < 40) return '有点低落'; if (v < 60) return '平静';
    if (v < 80) return '不错'; if (v < 92) return '开心'; return '超好';
  }
  function desireLabel(v) {
    v = Number(v) || 0;
    if (v < 20) return '平静'; if (v < 40) return '微热'; if (v < 60) return '心动';
    if (v < 80) return '高涨'; if (v < 100) return '难耐'; return '色欲缠身';
  }
  function defaultSexLibrary() {
    return {
      lifetime: { events: 0, minutes: 0, steps: 0, casualEvents: 0, orgasms: 0, squirt: 0, creampie: 0, breast: 0, anal: 0, hand: 0, sumata: 0, oral: 0, peak: 0, condoms: { '无套': 0, '有套': 0, '避孕药': 0 }, positions: {}, plays: {} },
      development: { '口': 0, '乳': 0, '膣': 0, '肛': 0, '手': 0, '素股': 0, '潮吹': 0, '全身': 0 },
      creampieDays: []
    };
  }
  function normalizeSexLibrary(raw) {
    var d = defaultSexLibrary();
    if (!raw || typeof raw !== 'object') return d;
    var L = raw.lifetime || {}, D = raw.development || {};
    ['events', 'minutes', 'steps', 'casualEvents', 'orgasms', 'squirt', 'creampie', 'breast', 'anal', 'hand', 'sumata', 'oral', 'peak'].forEach(function (k) { d.lifetime[k] = Number(L[k]) || 0; });
    ['无套', '有套', '避孕药'].forEach(function (k) { d.lifetime.condoms[k] = Number((L.condoms || {})[k]) || 0; });
    d.lifetime.positions = (L.positions && typeof L.positions === 'object') ? L.positions : {};
    d.lifetime.plays = (L.plays && typeof L.plays === 'object') ? L.plays : {};
    Object.keys(d.development).forEach(function (k) { d.development[k] = Math.max(0, Math.min(100, Number(D[k]) || 0)); });
    var cd = Array.isArray(raw.creampieDays) ? raw.creampieDays : [];
    var seen = {};
    cd.forEach(function (k) {
      k = String(k || '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && !seen[k]) { seen[k] = true; d.creampieDays.push(k); }
    });
    d.creampieDays.sort();
    return d;
  }
  var sexLib = normalizeSexLibrary(load(LS.sex, defaultSexLibrary()));
  function saveSexLib() { save(LS.sex, sexLib); }
  function localDayKey(d) {
    var dt = d ? new Date(d) : new Date();
    var y = dt.getFullYear(), m = String(dt.getMonth() + 1).padStart(2, '0'), day = String(dt.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function recordCreampieDay(dayKey) {
    if (!Array.isArray(sexLib.creampieDays)) sexLib.creampieDays = [];
    var key = dayKey ? String(dayKey) : localDayKey();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) key = localDayKey();
    var isNew = sexLib.creampieDays.indexOf(key) < 0;
    if (isNew) { sexLib.creampieDays.push(key); sexLib.creampieDays.sort(); saveSexLib(); }
    if (sexLib.creampieDays.length >= 20) {
      var newly = unlockAchievement('no_pregnancy');
      if (newly) {
        addLog('ADULT', '隐藏成就解锁：你该不会是在期待先辈怀孕吧？ · 累计内射 ' + sexLib.creampieDays.length + ' 个不同日期（无套或避孕药，避孕药同样计入）');
        toast('「你该不会是在期待先辈怀孕吧？」——810 是恋爱喜剧，先輩不会怀孕');
        try { renderSexLibrary(); } catch (e) {}
      }
    }
    return { day: key, isNew: isNew, days: sexLib.creampieDays.length };
  }
  function newSexEvent() {
    return { active: true, startedAt: Date.now(), round: 1, position: '正常位', play: '接吻', condom: '无套', climax: 0, squirt: 0, creampie: 0, breast: 0, anal: 0, hand: 0, sumata: 0, oral: 0, orgasms: 0, peak: 0, steps: 0, lastTickAt: Date.now() };
  }
  function renderSexPanel() {
    var active = !!(stats.sex && stats.sex.active) && adultPackReady() && sexAllowedSetting();
    var panel = $('#sexPanel');
    document.body.classList.toggle('sex-theme', active);
    if (panel) panel.style.display = active ? 'block' : 'none';
    if (!active) return;
    var sx = stats.sex;
    var posEl = $('#sexPosition'); if (posEl) posEl.value = sx.position || '正常位';
    var playEl = $('#sexPlay'); if (playEl) playEl.value = sx.play || '接吻';
    var condEl = $('#sexCondom'); if (condEl) condEl.value = sx.condom || '无套';
    var roundEl = $('#sexRound'); if (roundEl) roundEl.textContent = (sx.casual ? '意外缠绵 · ' : '') + '第 ' + (sx.round || 1) + ' 回合 · 高潮 ' + (sx.orgasms || 0) + ' 次';
    var pct = Math.min(100, Math.round(sx.climax || 0));
    var pctEl = $('#sexClimaxPct'); if (pctEl) pctEl.textContent = pct + '%';
    var bar = $('#sexClimaxBar'); if (bar) bar.style.width = pct + '%';
    var map = { sexSquirt: sx.squirt, sexCreampie: sx.creampie, sexBreast: sx.breast, sexAnal: sx.anal, sexHand: sx.hand, sexSumata: sx.sumata, sexOral: sx.oral };
    Object.keys(map).forEach(function (id) { var el = $('#' + id); if (el) el.textContent = String(Math.round(map[id] || 0)); });
  }
  function startSexEvent(opts) {
    if (!sexAllowedSetting()) { toast('不可以色色！先輩把成人内容收起来了'); return false; }
    if (!adultPackReady()) { toast(onboardingNeeded() ? '做爱内容尚未本地编译，请先完成首次引导' : '成人内容尚未施工：请在终端运行 map_sdk construct_now 即刻施工'); if (onboardingNeeded()) showOnboarding(); return false; }
    if (stats.sex && stats.sex.active) { renderSexPanel(); return true; }
    opts = opts || {};
    stats.sex = newSexEvent();
    stats.sex.casual = !!opts.casual;
    stats.sex.placeName = opts.placeName || '';
    if (stats.date) stats.date.active = false;
    stats.lust = null;
    stats.activity = '与后辈做爱';
    stats.activityUntil = Date.now() + 30 * 60000;
    stats.activitySetAt = Date.now();
    stats.stateAt = Date.now();
    save(LS.stats, stats);
    try { if (localMap) syncSenpaiTo(localMap.current, { source: '与后辈做爱', label: opts.placeName || '与后辈做爱', follow: true, holdMs: 60 * 60000, reasonLabel: '与后辈做爱' }); } catch (e) {}
    try { maybeAutoOutfit('做爱'); } catch (e) {}
    renderSexPanel(); refreshStats(); renderSexLibrary();
    addLog('SEX', (stats.sex.casual ? '意外缠绵开始 · ' + (stats.sex.placeName || '') + ' · 粉色主题' : '与后辈做爱开始 · 粉色主题'));
    toast(stats.sex.casual ? '意外缠绵 · 粉色主题已开启' : '与后辈做爱 · 粉色主题已开启');
    try { applyInteractionEffects({ energy: -2, trust: 1, possess: 3 }, '与后辈做爱'); } catch (e) {}
    renderLustPanel(); renderMapCard();
    addLog('ADULT', '本地编译成人内容包已启用 · ' + ((ADULT_PACK && ADULT_PACK.scenes) ? ADULT_PACK.scenes.length : 0) + ' 场景');
    return true;
  }
  function sexStep() {
    var sx = stats.sex; if (!sx || !sx.active) return;
    var posEl = $('#sexPosition'); if (posEl) sx.position = posEl.value;
    var playEl = $('#sexPlay'); if (playEl) sx.play = playEl.value;
    var condEl = $('#sexCondom'); if (condEl) sx.condom = condEl.value;
    sx.steps = (Number(sx.steps) || 0) + 1;
    var playBonus = { '接吻': 4, '爱抚': 6, '口交': 8, '手交': 6, '乳交': 7, '素股': 5, '肛交': 9, '玩具': 10, '言语羞辱': 5 };
    var gain = 7 + (Number(stats.desire) || 0) * 0.14 + (playBonus[sx.play] || 5) + (sx.condom === '有套' ? -2 : 0) + Math.random() * 9;
    if (sx.position === '骑乘位' || sx.position === '后背位') gain += 2;
    sx.climax = Math.min(100, (sx.climax || 0) + gain);
    sx.peak = Math.max(sx.peak || 0, sx.climax);
    function rnd(a, b) { return Math.round(a + Math.random() * (b - a)); }
    // 玩法出液量只在「高潮结算」时写入对应计数：口交→口腔、乳交→乳交、肛交→肛交、手交→手交、素股→素股；
    // 正常位/后背位/骑乘位/侧卧位/立位/浴室且玩法不是上述非插入玩法、避孕方式不是「有套」时→阴道内射（无套或避孕药均可）。
    if (sx.play === '玩具' && Math.random() < 0.5) sx.squirt += rnd(2, 8);
    var climaxed = sx.climax >= 100;
    if (climaxed) {
      sx.orgasms = (sx.orgasms || 0) + 1;
      sx.squirt += rnd(15, 45);
      if (sx.play === '口交') sx.oral += rnd(8, 15);
      if (sx.play === '乳交') sx.breast += rnd(8, 18);
      if (sx.play === '肛交') sx.anal += rnd(6, 15);
      if (sx.play === '手交') sx.hand += rnd(8, 15);
      if (sx.play === '素股') sx.sumata += rnd(6, 14);
      var canCreampie = sx.condom !== '有套' && ['正常位', '后背位', '骑乘位', '侧卧位', '立位', '浴室'].indexOf(sx.position) >= 0 && ['口交', '乳交', '手交', '素股', '肛交'].indexOf(sx.play) < 0;
      if (canCreampie) { sx.creampie += rnd(12, 35); recordCreampieDay(); }
    }
    sx.lastTickAt = Date.now();
    if (climaxed) { sx.climax = 12; sx.round = (sx.round || 1) + 1; }
    save(LS.stats, stats);
    renderSexPanel();
    if (climaxed) {
      unlockAchievement('sex_orgasm'); if ((sx.squirt || 0) > 0) unlockAchievement('squirt'); if ((sx.creampie || 0) > 0) unlockAchievement('creampie');
      toast('高潮了！累计 ' + (sx.orgasms || 1) + ' 次');
      addLog('SEX', '高潮 #' + (sx.orgasms || 1) + ' · 潮吹 ' + Math.round(sx.squirt) + 'ml · 内射 ' + Math.round(sx.creampie) + 'ml');
    }
    addLog('SEX', '继续 · ' + sx.position + ' / ' + sx.play + ' / ' + sx.condom + ' · 高潮度 ' + Math.round(sx.climax) + '%');
    refreshStats();
  }
  function finishSexEvent() {
    var sx = stats.sex; if (!sx || !sx.active) return;
    var mins = Math.max(1, Math.round((Date.now() - (sx.startedAt || Date.now())) / 60000));
    var L = sexLib.lifetime, D = sexLib.development;
    L.events = (L.events || 0) + 1;
    L.minutes = (L.minutes || 0) + mins;
    L.steps = (L.steps || 0) + (Number(sx.steps) || 0);
    L.casualEvents = (L.casualEvents || 0) + (sx.casual ? 1 : 0);
    L.orgasms = (L.orgasms || 0) + (sx.orgasms || 0);
    L.squirt = (L.squirt || 0) + (sx.squirt || 0);
    L.creampie = (L.creampie || 0) + (sx.creampie || 0);
    L.breast = (L.breast || 0) + (sx.breast || 0);
    L.anal = (L.anal || 0) + (sx.anal || 0);
    L.hand = (L.hand || 0) + (sx.hand || 0);
    L.sumata = (L.sumata || 0) + (sx.sumata || 0);
    L.oral = (L.oral || 0) + (sx.oral || 0);
    L.peak = Math.max(L.peak || 0, sx.peak || 0);
    // condoms / positions / plays 均按「本次事件结束时最终选择的那一项」各计 1 次（不是步骤次数）
    L.condoms[sx.condom] = (L.condoms[sx.condom] || 0) + 1;
    L.positions[sx.position] = (L.positions[sx.position] || 0) + 1;
    L.plays[sx.play] = (L.plays[sx.play] || 0) + 1;
    // 开发度 = 0–100 的游戏内「熟练度」，每次事件结束时按固定公式增加（只增不减，封顶 100）
    function dev(k, inc) { D[k] = Math.max(0, Math.min(100, (Number(D[k]) || 0) + inc)); }
    dev('口', sx.play === '口交' ? 8 : sx.play === '接吻' ? 3 : 0);
    dev('乳', (sx.breast || 0) / 5 + (sx.play === '乳交' ? 4 : 0));
    dev('膣', (sx.creampie || 0) / 6 + (sx.orgasms || 0) * 3);
    dev('肛', (sx.anal || 0) / 4 + (sx.play === '肛交' ? 5 : 0));
    dev('手', (sx.hand || 0) / 4 + (sx.play === '手交' ? 4 : 0));
    dev('素股', (sx.sumata || 0) / 3 + (sx.play === '素股' ? 4 : 0));
    dev('潮吹', (sx.squirt || 0) / 3 + (sx.orgasms || 0) * 2);
    dev('全身', (Number(sx.steps) || 0) * 0.5 + (sx.orgasms || 0) * 2);
    saveSexLib();
    unlockAchievement('sex_first');
    if (sx.casual) {
      addFavor(600);
      if (!Array.isArray(settings.memories)) settings.memories = [];
      var cm = '与先輩发生了意外缠绵（' + (sx.placeName || '私密地点') + '）';
      if (settings.memories.indexOf(cm) < 0) { settings.memories.push(cm); if (settings.memories.length > 30) settings.memories.shift(); save(LS.set, settings); }
    }
    stats.sex = null;
    try { var lpAfter = lustPlayState(); lpAfter.state = 'idle'; lpAfter.activeAction = null; } catch (e) {}
    try { setLastActionResult('sex', 'sex', '与后辈做爱', '结束做爱（' + mins + ' 分钟 · ' + sx.position + ' / ' + sx.play + '）'); } catch (e) {}
    try { vnSayChat('先輩', '……後輩、よかったよ。少し休んでから、またお話ししようね。', '……后辈，很舒服哦。休息一会儿再聊吧。'); } catch (e) {}
    setSenpaiActivity('靠在後辈怀里休息');
    save(LS.stats, stats);
    try { applyInteractionEffects({ energy: -12, trust: 4, possess: 6 }, '结束做爱事件'); } catch (e) {}
    renderSexPanel(); refreshStats(); renderSexLibrary();
    addLog('SEX', '结束 · ' + sx.position + ' / ' + sx.play + ' · 已计入总做爱记录');
    toast('这次结束了：已计入总做爱记录与身体开发度');
  }
  function renderSexLibrary() {
    var box = $('#sexLibStats'), devBox = $('#sexLibDev');
    if (!box && !devBox) return;
    if (!sexAllowedSetting()) {
      if (box) box.textContent = '当前为「不可以色色！」，成人记录已隐藏。';
      if (devBox) devBox.innerHTML = '';
      return;
    }
    var L = sexLib.lifetime || {}, D = sexLib.development || {};
    if (box) {
      box.textContent = '次数 ' + (L.events || 0) + ' · 总时长 ' + (L.minutes || 0) + ' 分 · 互动 ' + (L.steps || 0) + ' 次 · 意外缠绵 ' + (L.casualEvents || 0) + ' 次 · 高潮 ' + (L.orgasms || 0) + ' 次 · 潮吹 ' + Math.round(L.squirt || 0) + 'ml · 被内射 ' + Math.round(L.creampie || 0) + 'ml · 乳交 ' + Math.round(L.breast || 0) + 'ml · 肛交 ' + Math.round(L.anal || 0) + 'ml · 手交 ' + Math.round(L.hand || 0) + 'ml · 素股 ' + Math.round(L.sumata || 0) + 'ml · 口交 ' + Math.round(L.oral || 0) + 'ml' + (((stats.achievements || {})['no_pregnancy']) ? ' · 内射日数（无套 / 避孕药）' + ((sexLib.creampieDays || []).length) + ' 天（你该不会是在期待先辈怀孕吧？）' : '');
    }
    if (devBox) {
      devBox.innerHTML = '';
      var devNotes = {
        '口': '口交：每次 +8（结束时玩法为口交）；接吻 +3；其它玩法 +0',
        '乳': '乳交：乳交出量/5 + 4（结束时玩法为乳交）',
        '膣': '膣（阴道）：内射量/6 + 高潮次数×3',
        '肛': '肛交：肛交出量/4 + 5（结束时玩法为肛交）',
        '手': '手交：手交出量/4 + 4（结束时玩法为手交）',
        '素股': '素股：素股出量/3 + 4（结束时玩法为素股）',
        '潮吹': '潮吹：潮吹量/3 + 高潮次数×2',
        '全身': '全身：互动次数×0.5 + 高潮次数×2'
      };
      ['口', '乳', '膣', '肛', '手', '素股', '潮吹', '全身'].forEach(function (k) {
        var v = Math.round(D[k] || 0);
        var row = document.createElement('div'); row.className = 'sex-dev-row';
        row.title = devNotes[k] || '';
        row.innerHTML = '<span>' + k + '开发度</span><div class="sex-dev-bar"><i style="width:' + v + '%"></i></div><b>' + v + '%</b>';
        devBox.appendChild(row);
      });
    }
  }
  function resetSexLibrary() {
    sexLib = defaultSexLibrary(); saveSexLib(); renderSexLibrary();
    addLog('SEX', '清空总做爱记录'); toast('总做爱记录已清空');
  }
  function senpaiStateBlock() {
    var st = relationStage();
    return '\n【先輩实时状态（由 810 系统根据实况独立更新，不要念出数值或自行改写）】\n' +
      '- ♡ 好感度：' + formatFavor() + '（' + st.name + ' · ' + favorStage().name + '）\n' +
      '- 心情：' + Math.round(stats.mood) + ' / 100（' + moodLabel(stats.mood) + '）\n' +
      '- ☥ 性欲：' + Math.round(stats.desire) + ' / 100（' + desireLabel(stats.desire) + '）\n' +
      '- 精力：' + Math.round(stats.energy || 0) + ' / 100（' + energyLabel(stats.energy) + '） · 信赖：' + Math.round(stats.trust || 0) + ' / 100（' + trustLabel(stats.trust) + '） · 占有欲：' + Math.round(stats.possess || 0) + ' / 100（' + possessLabel(stats.possess) + '）\n' +
      '- 路线：' + routeLabel() + ' · 今日训话 ' + stats.talk + ' 回 · 今日の草 ' + stats.kusa + ' · 最近互动：' + ((stats.lastEffects && stats.lastEffects.parts) ? stats.lastEffects.source + '（' + stats.lastEffects.parts.join('、') + '）' : '暂无') + '\n' +
      '- 先輩最近自主行动：' + ((stats.lastAutoAction && stats.lastAutoAction.text) ? ('【' + stats.lastAutoAction.activity + '】' + stats.lastAutoAction.label + ' · ' + stats.lastAutoAction.text + '（' + (stats.lastAutoAction.parts || []).join('、') + '）') : '还没有记录') + '\n' +
      '- 正在做的事：' + activityDisplayName(stats.activity) + (stats.sex && stats.sex.active ? '（' + (stats.sex.casual ? '意外缠绵 · ' : '') + '第 ' + (stats.sex.round || 1) + ' 回合，高潮度 ' + Math.round(stats.sex.climax || 0) + '%）' : '') + '\n' +
      '- 当前地点：' + (localMap && mapCurrent() ? mapCurrent().name : '未知') + (stats.date && stats.date.active ? '（约会中 · 意外缠绵条件：' + (casualIntimacyCheck().available ? '满足' : '未满足') + '）' : '') + '\n' +
      '- 地图同步：' + mapSyncSummary() + '\n' +
      '- 先輩服装（头像即衣服）：' + outfitFullName(currentAvatarId()) + '（' + ((outfitDefOf(currentAvatarId()) || {}).desc || '') + ' · 每分钟 ' + outfitPassiveText(currentAvatarId()) + ' · ' + outfitModsText(currentAvatarId()) + ' · 自动换装：' + (settings.outfitAuto === false ? '关闭' : '开启') + '）\n' +
      (stats.lastOutfit && stats.lastOutfit.name ? '- 最近换装：' + stats.lastOutfit.name + '（' + (stats.lastOutfit.source || '换装') + '）\n' : '') +
      '- 天气与时段：' + weatherFor().summary + '（' + weatherFor().desc + '）\n' +
      (stats.lastGift ? '- 最近收到的礼物：' + stats.lastGift.name + '（' + (stats.lastGift.love ? '非常喜欢' : stats.lastGift.dislike ? '有点为难' : '收下了') + '）\n' : '') +
      (stats.lust && stats.lust.phase ? '- 色欲状态：' + lustPhaseTitle(stats.lust.phase) + '\n' : '') +
      (stats.lastLocationEvent ? '- 最近地点事件：' + stats.lastLocationEvent + '\n' : '') +
      (stats.lastStory ? '- 最近剧情：' + stats.lastStory.title + '（' + String(stats.lastStory.text || '').slice(0, 50) + '）\n' : '') +
      '- 表现提示：心情好时更元气，低落时更安静；性欲高时更容易暧昧、主动或吃醋；不会拒绝后辈的肢体接触，但未恋爱且未知音时会因伦理克制不出手、性欲反而升得更多；性欲满 100 后进入色欲缠身。\n';
  }
  function chooseNextActivity(exclude) {
    var desire = Number(stats.desire) || 0, mood = Number(stats.mood) || 0, rel = relationStage().id, intimate = (rel === 'lover' || rel === 'zhiyin'), pool = [];
    function add(name, w) { if (w > 0 && name !== exclude) pool.push({ name: name, w: w }); }
    add('喝红茶', 2); add('打音游', 2); add('健身', 1.5); add('调试服务器', 1.3); add('3D打印小物件', 1); add('吃拉面', 1.2); add('晒太阳', 1); add('看手机', 1); add('整理房间', 0.8); add('听音乐', 1); add('在街机厅排队', 0.8); add('给后辈挑礼物', 1);
    add('胡思乱想', 1 + (desire > 50 ? 2 : 0) + (mood < 45 ? 2 : 0));
    add('盯着后辈', intimate ? 2.5 : rel === 'eligible' ? 1.8 : 0.8);
    add('被后辈摸头', intimate ? 1.8 : 0.9);
    add('与后辈拥抱', intimate ? 1.8 : 0.6);
    add('和后辈泡温泉', intimate ? 1.2 : 0.5);
    add('0721', desire > 55 ? (desire - 50) * 0.12 : 0);
    if (canIntimacy() && desire >= 65) add('与后辈做爱', 0.35 + (desire - 65) * 0.025);
    if (!pool.length) return '喝红茶';
    var total = 0; pool.forEach(function (p) { total += p.w; });
    var r = Math.random() * total, acc = 0;
    for (var i = 0; i < pool.length; i++) { acc += pool[i].w; if (r <= acc) return pool[i].name; }
    return pool[0].name;
  }
  function pickSenpaiActivity(exclude) { return chooseNextActivity(exclude); }
  function setSenpaiActivity(a) {
    if (!a) return;
    if (stats.ongoing && stats.ongoing.endsAt > Date.now()) return;
    if (a === '与后辈做爱') {
      if (canIntimacy() && startSexEvent()) return;
      a = '胡思乱想';
    }
    var def = ACTIVITY_DEFS[a] || ACTIVITY_DEFS['喝红茶'];
    if (stats.activity !== a) { stats.activity = a; addLog('STATE', '先輩正在做：' + activityDisplayName(a)); }
    stats.activitySetAt = Date.now();
    var dur = def.dur || [5, 15];
    stats.activityUntil = Date.now() + (dur[0] + Math.random() * (dur[1] - dur[0])) * 60000;
    save(LS.stats, stats);
    try {
      if (localMap) {
        var venue = venueForActivity(a);
        if (venue) {
          var hold = Math.max(12 * 60000, ((Number(stats.activityUntil) || Date.now()) - Date.now()) + 5 * 60000);
          syncSenpaiTo(venue.id, { source: '先輩活动·' + activityDisplayName(a), label: a, holdMs: hold, follow: venue.id === localMap.current, reasonLabel: a });
        } else if (stats.senpaiSync && String(stats.senpaiSync.source || '').indexOf('先輩活动') === 0) {
          clearSenpaiSync();
        }
      }
    } catch (e) {}
    try { maybeAutoOutfit('先輩活动'); } catch (e) {}
    refreshStats();
  }
  function endSenpaiActivity(prev) {
    var def = ACTIVITY_DEFS[prev];
    if (!def) return;
    if (def.endDesire) stats.desire = clampDesire(stats.desire + def.endDesire);
    if (def.endMood) stats.mood = clampState(stats.mood + def.endMood);
    if (prev === '0721') addLog('STATE', '0721 结束：性欲回落');
  }
  var ACTION_DURATION_MIN = {
    pat: 5, hand: 8, hug: 8, lean: 8, arcade: 20, tea: 8, onsen: 30,
    touch_chest: 6, touch_hip: 6, touch_thigh: 6, touch_crotch: 6,
    home_tea: 12, home_game: 20, home_3d: 15, home_rest: 10,
    arcade_rhythm: 25, arcade_claw: 12, arcade_drink: 10,
    park_walk: 20, park_stars: 15, park_hug: 10,
    cafe_tea: 12, cafe_cake: 10, cafe_chat: 20,
    hotel_rest: 20, hotel_date: 30, hotel_sex: 0,
    rest_clean: 5, rest_0721: 10,
    onsen_soak: 30, onsen_wash: 20, onsen_milk: 8,
    street_walk: 20, street_snack: 10, street_hand: 15,
    def_walk: 15, def_sit: 10, date: 45,
    movie: 30, cook: 20, massage: 10, lap: 15
  };
  function durationForAction(id) { var d = ACTION_DURATION_MIN[id]; return (typeof d === 'number') ? d : 8; }
  function perMinForAction(id, a) {
    var g = {
      pat: { mood: 1.0, desire: 0.4, trust: 0.5, energy: 0.2 },
      hand: { mood: 0.7, desire: 0.7, trust: 0.4, possess: 0.3 },
      hug: { mood: 0.7, desire: 0.8, trust: 0.4, possess: 0.4 },
      lean: { mood: 0.6, desire: 0.7, trust: 0.4, possess: 0.3 },
      arcade: { mood: 0.9, trust: 0.4, energy: -0.4, desire: 0.1 },
      tea: { mood: 0.8, energy: 0.5, trust: 0.3 },
      onsen: { mood: 0.8, desire: 0.5, energy: 1.0, trust: 0.3 },
      movie: { mood: 0.8, desire: 0.3, trust: 0.5, energy: 0.1 },
      cook: { mood: 0.7, energy: 0.4, trust: 0.5, possess: 0.1 },
      massage: { mood: 0.8, energy: 0.3, trust: 0.6, possess: 0.2 },
      lap: { mood: 0.9, desire: 0.5, trust: 0.5, possess: 0.3 }
    };
    if (g[id]) return g[id];
    if (id.indexOf('touch_') === 0) return { mood: 0.3, desire: 1.0, possess: 0.5, energy: -0.2 };
    var out = { mood: 0, desire: 0, favor: 0, energy: 0.2, trust: 0.3, possess: 0.1 };
    if (a) {
      out.mood += (Number(a.mood) || 0) * 0.16;
      out.desire += (Number(a.desire) || 0) * 0.14;
      if (a.favor) out.favor += Number(a.favor) * 0.1;
    }
    if (/^hotel_/.test(id || '')) { out.possess += 0.4; out.desire += 0.4; out.energy -= 0.1; }
    if (/^onsen/.test(id || '') || /onsen_milk/.test(id || '')) out.energy += 0.6;
    if (/^arcade/.test(id || '')) out.energy -= 0.3;
    if (/^rest_/.test(id || '')) { out.energy += 0.3; out.trust += 0.2; }
    if (/^park_/.test(id || '')) out.trust += 0.3;
    if (/^cafe_|^home_tea/.test(id || '')) out.energy += 0.3;
    if (/^street_/.test(id || '')) out.trust += 0.2;
    return out;
  }
  function renderOngoingCard() {
    var card = $('#ongoingCard'); if (!card) return;
    var og = stats.ongoing;
    if (!og || !og.endsAt) { card.style.display = 'none'; return; }
    card.style.display = 'block';
    var now = Date.now(), total = Math.max(1000, og.endsAt - og.startedAt), left = Math.max(0, og.endsAt - now);
    var pct = Math.max(0, Math.min(100, Math.round((now - og.startedAt) / total * 100)));
    var title = $('#ongoingTitle'); if (title) title.textContent = og.label + ' · ' + og.activity;
    var remain = $('#ongoingRemain'); if (remain) remain.textContent = left > 0 ? ('剩余 ' + Math.ceil(left / 60000) + ' 分钟 / 共 ' + og.durationMin + ' 分') : '即将完成';
    var desc = $('#ongoingDesc'); if (desc) desc.textContent = '活动中：' + og.label + '（' + (og.source || '互动') + '）· 每分钟持续影响：' + (og.perMinText || '数值微调') + ' · 已进行 ' + pct + '%' + (og.lastMilestone ? ' · 里程碑 ' + og.lastMilestone.percent + '%：' + og.lastMilestone.text : '');
    var bar = $('#ongoingBar'); if (bar) bar.style.width = pct + '%';
  }
  function applyOngoingMins(og, mins) {
    if (!og || !og.perMin || mins <= 0) return [];
    var p = og.perMin, parts = [];
    if (p.mood) { var dm = p.mood * mins; stats.mood = clampState((Number(stats.mood) || 0) + dm); parts.push('心情 ' + fmtDelta(dm)); }
    if (p.desire) { var dd = p.desire * mins; stats.desire = clampDesire((Number(stats.desire) || 0) + dd); parts.push('性欲 ' + fmtDelta(dd)); }
    if (p.favor > 0) { var df = p.favor * mins; addFavor(df); parts.push('好感 +' + df.toFixed(1)); }
    if (p.energy) { var de = p.energy * mins; stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + de)); parts.push('精力 ' + fmtDelta(de)); }
    if (p.trust) { var dt = p.trust * mins; stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + dt)); parts.push('信赖 ' + fmtDelta(dt)); }
    if (p.possess) { var dp = p.possess * mins; stats.possess = Math.max(0, Math.min(100, (Number(stats.possess) || 0) + dp)); parts.push('占有欲 ' + fmtDelta(dp)); }
    return parts;
  }
  var MID_LINES = {
    '喝红茶': '【轻轻吹了吹杯口的热气】……後輩と飲む紅茶は、やっぱり特別だね。 （時間がゆっくり流れる。）',
    '打音游': '【手指跟着节拍轻轻敲桌面】……この曲、後輩と一緒だと調子がいい。 （もう少し続けよう。）',
    '泡温泉': '【把毛巾搭在额头上，长出一口气】……ふぅ、いい湯だな。 （後輩と入ると温まる。）',
    '看电影': '【借着银幕的光偷偷看向后辈】……やっぱり、後輩の方が気になる。 （この時間が続けばいい。）',
    '一起做饭': '【尝了一口锅里的汤，眼睛弯起来】……いい味。後輩と作ると楽しいな。 （もっと作りたくなる。）',
    '被后辈揉肩': '【肩膀彻底放松下来】……後輩、そこ上手だね。 （もう少し続けてほしい。）',
    '膝枕': '【侧过脸，把脸颊贴在后辈腿上】……ここ、落ち着く。 （眠くなってきた。）',
    '一起打音游': '【屏幕上的连击数不断上升】……後輩、負けないからね。 （楽しい。）',
    '__default': '【安静地享受着和後辈一起的时间】……こういう時間、好きだな。 （もっと続けばいい。）'
  };
  function fireOngoingMilestone(og, ms) {
    if (!og) return;
    if (!og.milestones || typeof og.milestones !== 'object') og.milestones = {};
    if (og.milestones[ms]) return;
    og.milestones[ms] = true;
    var line = MID_LINES[og.activity] || MID_LINES.__default;
    stats.mood = clampState((Number(stats.mood) || 0) + 1);
    stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + 1));
    stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + 0.5));
    og.lastMilestone = { percent: ms, text: line, at: Date.now() };
    stats.lastMilestone = { label: og.label, activity: og.activity, percent: ms, text: line, at: Date.now() };
    addLog('ONGOING', '活动里程碑 ' + ms + '%：' + og.label + ' · ' + line + ' · 心情 +1 / 信赖 +1 / 精力 +0.5');
    try { toast(og.label + ' ' + ms + '% · ' + line.slice(0, 26)); } catch (e) {}
    save(LS.stats, stats);
  }
  function startOngoingActivity(opts) {
    if (!modelConnected()) { requireModelConnected(); return null; }
    opts = opts || {};
    var dur = Number(opts.durationMin);
    if (!(dur > 0)) dur = durationForAction(opts.id);
    if (!(dur > 0)) return null;
    if (stats.ongoing) { try { completeOngoingActivity(stats.ongoing, true); } catch (e) {} }
    var now = Date.now();
    var perMin = opts.perMin || perMinForAction(opts.id, opts.action);
    var pmText = [];
    function fmtPer(n) { n = Number(n) || 0; return (n > 0 ? '+' : '') + n.toFixed(1); }
    if (perMin.mood) pmText.push('心情 ' + fmtPer(perMin.mood));
    if (perMin.desire) pmText.push('性欲 ' + fmtPer(perMin.desire));
    if (perMin.favor) pmText.push('好感 ' + fmtPer(perMin.favor));
    if (perMin.energy) pmText.push('精力 ' + fmtPer(perMin.energy));
    if (perMin.trust) pmText.push('信赖 ' + fmtPer(perMin.trust));
    if (perMin.possess) pmText.push('占有欲 ' + fmtPer(perMin.possess));
    stats.ongoing = { id: opts.id || 'activity', label: opts.label || opts.activity || '活动', activity: opts.activity || opts.label || '活动', source: opts.source || '互动', startedAt: now, endsAt: now + dur * 60000, durationMin: dur, perMin: perMin, perMinText: pmText.join(' / '), tickAt: now, milestones: {} };
    stats.activity = stats.ongoing.activity;
    stats.activityUntil = stats.ongoing.endsAt;
    stats.activitySetAt = now;
    stats.stateAt = now;
    save(LS.stats, stats);
    if (/胡思乱想/.test(String(opts.activity || opts.label || ''))) { try { maybeHomewearFantasy('activity'); } catch (e) {} }
    try {
      var src = opts.source || '互动';
      var hold = (Number(dur) || 30) * 60000 + 10 * 60000;
      if (src === '约会' || src === '地点行动') {
        syncSenpaiTo(localMap.current, { source: src + '·' + (opts.label || opts.activity || ''), label: opts.label || opts.activity || '', holdMs: hold, follow: true, reasonLabel: opts.activity || src });
      } else if (src === '一般行动') {
        syncActionVenue(opts.id, opts.activity, { label: opts.label || opts.activity || '', source: '一般行动·' + (opts.label || opts.activity || opts.id), holdMs: hold });
      } else if (src === '先輩邀请') {
        syncActivityVenue(opts.activity, { label: opts.label || opts.activity || '', source: '先輩邀请·' + (opts.label || opts.activity || ''), holdMs: hold });
      } else {
        syncActionVenue(opts.id, opts.activity, { label: opts.label || opts.activity || opts.id, source: src + '·' + (opts.label || opts.activity || opts.id), holdMs: hold });
      }
    } catch (e) {}
    try { maybeAutoOutfit(src || '活动'); } catch (e) {}
    addLog('ONGOING', '开始持续活动：' + stats.ongoing.label + ' · ' + dur + ' 分钟 · 每分钟 ' + stats.ongoing.perMinText);
    try { unlockAchievement('ongoing_first'); } catch (e) {}
    renderOngoingCard(); refreshStats();
    return stats.ongoing;
  }
  function completeOngoingActivity(og, silent) {
    if (!og || !stats.ongoing || stats.ongoing !== og) return;
    stats.ongoing = null;
    addFavor(1);
    stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + 1));
    stats.ongoingDoneCount = (Number(stats.ongoingDoneCount) || 0) + 1;
    stats.ongoingTotalMin = Number(stats.ongoingTotalMin || 0) + (Number(og.durationMin) || 0);
    stats.lastOngoingDone = { label: og.label, activity: og.activity, minutes: og.durationMin, at: Date.now(), totalCount: stats.ongoingDoneCount, totalMin: stats.ongoingTotalMin };
    if (!silent) { try { setLastActionResult('ongoing', og.id || 'ongoing', og.label, '完成了持续活动「' + og.label + '」（' + og.durationMin + ' 分钟）'); } catch (e) {} }
    if (stats.ongoingDoneCount >= 10) { try { unlockAchievement('ongoing_10'); } catch (e) {} }
    if (stats.ongoingTotalMin >= 300) { try { unlockAchievement('ongoing_300'); } catch (e) {} }
    addLog('ONGOING', '持续活动完成：' + og.label + ' · ' + og.durationMin + ' 分钟 · 完成奖励 信赖 +1 / 好感 +1');
    if (!silent) { try { toast('活动完成：' + og.label + '（' + og.durationMin + ' 分钟）'); } catch (e) {} }
    save(LS.stats, stats);
    if (!silent) { try { vnSayAction('持续活动完成 · ' + og.label, '「' + og.label + '」完成了（' + og.durationMin + ' 分钟）。先輩：「……後輩と一緒だと、あっという間だね。」', [{ who: '先輩', text: '……後輩と一緒だと、あっという間だね。' }], null); } catch (e) {} }
    renderOngoingCard(); refreshStats();
    if (!silent) { try { setSenpaiActivity('喝红茶'); } catch (e) {} }
  }
  function tickOngoingActivity(now) {
    var og = stats.ongoing; if (!og || !og.endsAt) return null;
    now = now || Date.now();
    var last = Number(og.tickAt) || og.startedAt || now;
    if (now <= last) { renderOngoingCard(); return null; }
    var ended = now >= og.endsAt;
    var upto = ended ? og.endsAt : now;
    var mins = (upto - last) / 60000;
    var parts = applyOngoingMins(og, mins);
    var totalSpan = Math.max(1000, og.endsAt - og.startedAt);
    var pctNow = Math.min(100, Math.floor((upto - og.startedAt) / totalSpan * 100));
    [25, 50, 75].forEach(function (ms) { if (pctNow >= ms && !(og.milestones && og.milestones[ms])) fireOngoingMilestone(og, ms); });
    og.tickAt = upto;
    stats.lastOngoingTick = { label: og.label, minutes: Number(mins.toFixed(2)), parts: parts, at: Date.now() };
    if (ended) {
      completeOngoingActivity(og, false);
    } else {
      save(LS.stats, stats);
      addLog('ONGOING', '持续活动进行中：' + og.label + ' · +' + mins.toFixed(1) + ' 分 · ' + parts.join(' · '));
      renderOngoingCard(); refreshStats();
    }
    return stats.lastOngoingTick;
  }
  function endOngoingActivityEarly() {
    var og = stats.ongoing; if (!og) return null;
    tickOngoingActivity(Date.now());
    if (stats.ongoing) {
      var rec = stats.ongoing;
      stats.ongoing = null;
      addFavor(1); stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + 1));
      stats.lastOngoingDone = { label: rec.label, activity: rec.activity, minutes: Number(Math.min(rec.durationMin, Math.max(0, (Date.now() - rec.startedAt) / 60000)).toFixed(1)), at: Date.now(), early: true };
      addLog('ONGOING', '提前结束活动：' + rec.label + '（已进行 ' + stats.lastOngoingDone.minutes + ' 分钟）');
      save(LS.stats, stats); renderOngoingCard(); refreshStats();
      try { setSenpaiActivity('喝红茶'); } catch (e) {}
      try { toast('已提前结束：' + rec.label); } catch (e) {}
    }
    return stats.lastOngoingDone || null;
  }
  var AUTO_ACTIONS = {
    '喝红茶': [
      { label: '自己续了一杯红茶', text: '【端起茶壶给自己的杯子续满】……後輩が来るまで、もう一杯。（今天这壶红茶泡得不错。）', effects: { mood: 3, energy: 2, trust: 1 } },
      { label: '给后辈留了茶', text: '【把另一只干净的茶杯摆在对面】……後輩の分も。 （早く来ないかな。）', effects: { mood: 2, trust: 2, possess: 1 } }
    ],
    '打音游': [
      { label: '自己刷了一局高分', text: '【手指在机台上飞快敲击】……この曲、後輩に見せたいな。 （手有点热，但很爽。）', effects: { mood: 4, energy: -3, desire: 1 } },
      { label: '偷偷练了新曲', text: '【戴着耳机小声哼着节拍】後輩と対戦する前に、練習しておかないと。 （不想输。）', effects: { mood: 2, energy: -2, trust: 1 } }
    ],
    '健身': [
      { label: '做完了一组训练', text: '【擦掉额角的汗，把毛巾搭在肩上】……後輩も一緒に鍛える？ （体力还是得保持好。）', effects: { mood: 4, energy: -4, possess: 1 }, chat: { jp: '……後輩、今度一緒に鍛えようね。', zh: '……后辈，下次一起锻炼吧。' } },
      { label: '拉伸放松', text: '【慢慢伸展手臂和肩膀】ふぅ……疲れたけど、気持ちいい。 （身体轻了不少。）', effects: { mood: 2, energy: 3, trust: 1 } }
    ],
    '调试服务器': [
      { label: '修好了一个服务', text: '【敲下最后一行命令，看着终端里亮起的 OK】……やっと動いた。 （後輩に自慢しようかな。）', effects: { mood: 4, energy: -3, trust: 1 } },
      { label: '重启了服务器', text: '【盯着机柜的指示灯，按下重启键】……頼むぞ。 （今晚还得靠它跑数据。）', effects: { mood: -1, energy: -2, trust: 1 } }
    ],
    '3D打印小物件': [
      { label: '检查打印喷头', text: '【凑近打印机观察正在成型的零件】……層がきれいに出てる。 （後輩にあげるやつ、完成が楽しみ。）', effects: { mood: 3, energy: -1, trust: 1 } },
      { label: '换了新耗材', text: '【换上一卷新的金色耗材】次はこれで何を作ろうかな。 （後輩の部屋に置けるものがいいな。）', effects: { mood: 2, energy: -1, possess: 1 } }
    ],
    '吃拉面': [
      { label: '埋头吃拉面', text: '【吸溜吸溜地吃着拉面，眼睛眯起来】……うまい。 （湯まで飲みたい。）', effects: { mood: 5, energy: 5, desire: 1 } },
      { label: '给后辈加了个蛋', text: '【把自己碗里的溏心蛋夹到旁边的空碗里】後輩の分、取っておくね。 （一起吃会更香。）', effects: { mood: 3, trust: 2, possess: 1 } }
    ],
    '晒太阳': [
      { label: '在阳光里伸懒腰', text: '【眯着眼睛仰起脸晒太阳】……あったかい。 （眠くなってきた。）', effects: { mood: 4, energy: 4, desire: 1 } },
      { label: '打了个小盹', text: '【靠着椅背轻轻打了个哈欠】……少しだけ。 （後輩が来たら起こしてね。）', effects: { mood: 2, energy: 5, trust: 1 } }
    ],
    '看手机': [
      { label: '刷了会儿手机', text: '【低头划着手机屏幕】……後輩、何か面白いことないかな。 （ニュースより後輩の顔が見たい。）', effects: { mood: 1, energy: 1, possess: 1 }, chat: { jp: '……後輩、今何してる？', zh: '……后辈，现在在做什么？' } },
      { label: '给后辈发了条消息', text: '【盯着对话框看了一会儿，又删掉重打】……なんて送ればいいんだろう。 （既読つくかな。）', effects: { mood: 2, trust: 1, possess: 2 }, chat: { jp: '……後輩、元気してる？', zh: '……后辈，还好吗？' } }
    ],
    '整理房间': [
      { label: '整理了桌面', text: '【把散落的书和线材收进盒子里】……これで少し綺麗になった。 （後輩が来ても恥ずかしくない。）', effects: { mood: 2, energy: -2, trust: 1 } },
      { label: '把椅子摆正', text: '【把两把椅子拉近了一点】……後輩が座る場所、確保しておかないと。 （ふふ。）', effects: { mood: 2, trust: 1, possess: 2 } }
    ],
    '听音乐': [
      { label: '跟着音乐哼歌', text: '【戴着耳机轻轻晃着手指打拍子】……この曲、後輩にも聴かせたいな。 （気分が上がる。）', effects: { mood: 4, energy: 1, desire: 1 } },
      { label: '把歌单收藏起来', text: '【在播放器上点了收藏】後輩と一緒に聴く用のリスト。 （増やしておこう。）', effects: { mood: 2, trust: 2, possess: 1 } }
    ],
    '在街机厅排队': [
      { label: '排队时观察机台', text: '【站在队伍里探头看前面的人打音游】……あの人のリズム、参考になる。 （早く順番来ないかな。）', effects: { mood: 2, energy: -1, desire: 1 } },
      { label: '买了杯饮料', text: '【捧着刚买的饮料回到队伍里】……後輩が来たら、これ半分こしよう。 （まだ来ないかな。）', effects: { mood: 2, energy: 2, trust: 1 } }
    ],
    '给后辈挑礼物': [
      { label: '认真挑着礼物', text: '【拿起一个小挂件对着灯光看】……これ、後輩に似合うかな。 （喜んでくれるといいけど。）', effects: { mood: 3, trust: 2, possess: 2 }, chat: { jp: '……後輩、今度ちょっとしたものをあげるね。', zh: '……后辈，下次送你个小东西。' } },
      { label: '偷偷把礼物包好', text: '【把挑好的礼物放进袋子里藏到身后】……内緒だよ。 （びっくりさせたいな。）', effects: { mood: 2, trust: 1, possess: 2 } }
    ],
    '胡思乱想': [
      { label: '开始胡思乱想', text: '【抱着抱枕在沙发上滚了一圈】……後輩のことばかり考えてしまう。 （顔が熱い。）', effects: { mood: 1, desire: 5, possess: 2 } },
      { label: '想起和后辈的事', text: '【望着天花板发呆，嘴角慢慢翘起来】……あの時の後輩、可愛かったな。 （もっと一緒にいたい。）', effects: { mood: 3, desire: 3, trust: 2, possess: 1 }, chat: { jp: '……後輩、今ちょっと顔が見たいな。', zh: '……后辈，现在有点想见你。' } }
    ],
    '0721': [
      { label: '自己解决了一次', text: '【锁上房门，把被子拉到肩上】……っ、後輩のこと考えてた。 （はぁ、少し落ち着いた。）', effects: { mood: 3, desire: -18, energy: -4, possess: 1 } },
      { label: '偷偷收拾好现场', text: '【红着脸把纸巾丢进垃圾桶，打开窗户通风】……誰にも見られてないよね。 （後輩にばれませんように。）', effects: { mood: 1, desire: -8, energy: -2 } }
    ],
    '被后辈摸头': [
      { label: '偷偷回味摸头', text: '【抬手摸了摸自己的头顶】……まだ、後輩の手の温かさが残ってる。 （もう一回してほしいな。）', effects: { mood: 4, trust: 2, desire: 2, possess: 1 } }
    ],
    '与后辈牵手': [
      { label: '看着被牵过的手', text: '【低头看着自己的手指，轻轻握了握】……後輩の手、温かかったな。 （もう離したくない。）', effects: { mood: 3, trust: 2, possess: 2, desire: 2 } }
    ],
    '靠着后辈': [
      { label: '回忆靠肩的感觉', text: '【不知不觉把肩膀往旁边偏了一下】……ここに後輩がいたらな。 （まだ肩の感覚が残ってる。）', effects: { mood: 3, trust: 2, possess: 2 } }
    ],
    '被后辈触碰': [
      { label: '红着脸按住被碰过的地方', text: '【轻轻按住自己的手臂，耳根发热】……後輩の手、急に来るんだから。 （心臓がうるさい。）', effects: { mood: 2, desire: 6, possess: 2 } }
    ],
    '与后辈拥抱': [
      { label: '抱紧手臂回味拥抱', text: '【抱着自己的手臂，把脸埋进去】……あったかかった。 （もう少し抱きしめられていたかった。）', effects: { mood: 3, trust: 2, desire: 3, possess: 2 } }
    ],
    '和后辈泡温泉': [
      { label: '在温泉里放松', text: '【把头发挽起，靠在池边吐了口气】……ふぅ、極楽。 （後輩と入ると余計に温まる。）', effects: { mood: 3, energy: 6, desire: 3, trust: 1 } }
    ],
    '与后辈做爱': [
      { label: '主动贴近后辈', text: '【主动环住后辈的脖子，呼吸有点乱】……後輩、もっと。 （もう自分から止まれない。）', effects: { mood: 2, desire: 6, possess: 2 } }
    ],
    '约会': [
      { label: '偷偷看后辈的侧脸', text: '【并肩走着，悄悄侧头看后辈】……今日の後輩、いつもよりかっこいい。 （もっと一緒にいたい。）', effects: { mood: 4, trust: 2, possess: 2, desire: 2 }, chat: { jp: '……後輩、今日は楽しいね。', zh: '……后辈，今天真的很开心。' } }
    ],
    '送后辈回家': [
      { label: '在路口停下脚步', text: '【站在路灯下朝后辈挥手】……気をつけて帰ってね。 （まだ後ろ姿を見ていたい。）', effects: { mood: 2, trust: 3, possess: 2 } }
    ],
    '靠在後辈怀里休息': [
      { label: '在后辈怀里蹭了蹭', text: '【闭着眼睛往後辈怀里靠得更近】……ここ、落ち着く。 （このままずっと。）', effects: { mood: 4, energy: 4, trust: 3, desire: 2, possess: 2 } }
    ],
    '盯着后辈': [
      { label: '一直盯着后辈看', text: '【托着腮目不转睛地看着后辈】……後輩、ずっと見てても飽きないな。 （视线移不开。）', effects: { mood: 3, desire: 3, possess: 3, trust: 1 }, chat: { jp: '……後輩、こっち見て。', zh: '……后辈，看看我这边。' } }
    ],
    '给后辈泡红茶': [
      { label: '给后辈泡了茶', text: '【把热红茶端到后辈习惯的位置】……冷めないうちに飲んでね。 （喜んでくれるといいな。）', effects: { mood: 3, trust: 2, energy: 1, possess: 1 } }
    ],
    '看电影': [
      { label: '偷偷看后辈的侧脸', text: '【借着银幕的光看向旁边的后辈】……映画より、後輩の方が気になる。 （ずっと隣にいたい。）', effects: { mood: 4, desire: 2, trust: 2, possess: 2 }, chat: { jp: '……後輩、映画よりこっち見てる？', zh: '……后辈，比起电影更在意这边吗？' } },
      { label: '把爆米花递过去', text: '【把爆米花桶往後辈那边推了推】……後輩、食べる？ （同じ桶から食べたいな。）', effects: { mood: 3, energy: 2, trust: 2, possess: 1 } }
    ],
    '一起做饭': [
      { label: '偷偷试吃了一口', text: '【用勺子舀了一口汤吹凉】……うん、味は悪くない。 （後輩と作ると楽しい。）', effects: { mood: 4, energy: 2, trust: 2 } },
      { label: '把围裙递给后辈', text: '【拿着另一条围裙看向后辈】……これ、後輩の分。 （似合うかな。）', effects: { mood: 2, trust: 2, possess: 1 } }
    ],
    '被后辈揉肩': [
      { label: '舒服得眯起眼睛', text: '【肩膀慢慢放松下来，轻轻叹了口气】……そこ、気持ちいい。 （後輩の手、上手だな。）', effects: { mood: 4, energy: 4, trust: 3, desire: 2 } }
    ],
    '膝枕': [
      { label: '在膝枕上蹭了蹭', text: '【侧过脸把脸颊贴在后辈腿上】……ここ、落ち着く。 （このまま眠ってしまいそう。）', effects: { mood: 4, energy: 3, trust: 3, desire: 3, possess: 2 } }
    ],
    '__default': [
      { label: '做了点自己的事', text: '【安静地做着自己的事，偶尔抬头看向门口】……後輩、まだかな。 （そろそろ来てくれるとうれしい。）', effects: { mood: 1, energy: 1, trust: 1, possess: 1 } }
    ]
  };
  function runSenpaiAutonomousAction(forceActivity, opts) {
    opts = opts || {};
    var act = forceActivity || stats.activity || '喝红茶';
    if (act === '与后辈做爱' && stats.sex && stats.sex.active) {
      sexStep();
      stats.lastAutoAction = { activity: act, label: '做爱中主动迎合', text: '【主动贴近后辈，呼吸变得急促】……後輩、もっと。 （身体自己动起来了。）', parts: ['性欲/高潮度推进'], at: Date.now() };
      save(LS.stats, stats); addLog('AUTO', act + ' · 先輩自主行动：主动迎合后辈'); refreshStats();
      return stats.lastAutoAction;
    }
    var list = AUTO_ACTIONS[act] || AUTO_ACTIONS.__default;
    var actDef = list[Math.floor(Math.random() * list.length)];
    var e = actDef.effects || {}, parts = [];
    if (e.mood) { stats.mood = clampState((Number(stats.mood) || 0) + e.mood); parts.push('心情 ' + fmtDelta(e.mood)); }
    if (e.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + e.desire); parts.push('性欲 ' + fmtDelta(e.desire)); }
    if (e.favor > 0) { addFavor(e.favor); parts.push('好感 +' + Math.round(e.favor)); }
    if (e.energy) { stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + e.energy)); parts.push('精力 ' + fmtDelta(e.energy)); }
    if (e.trust) { stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + e.trust)); parts.push('信赖 ' + fmtDelta(e.trust)); }
    if (e.possess) { stats.possess = Math.max(0, Math.min(100, (Number(stats.possess) || 0) + e.possess)); parts.push('占有欲 ' + fmtDelta(e.possess)); }
    if (!parts.length) parts.push('安静陪伴');
    var rec = { activity: act, label: actDef.label, text: actDef.text, parts: parts, at: Date.now() };
    stats.lastAutoAction = rec;
    if (!Array.isArray(stats.autoLog)) stats.autoLog = [];
    stats.autoLog.push({ activity: act, label: actDef.label, text: actDef.text, parts: parts, at: rec.at });
    if (stats.autoLog.length > 20) stats.autoLog.shift();
    save(LS.stats, stats);
    addLog('AUTO', act + ' · 先輩自主行动：' + actDef.label + ' · ' + parts.join(' · '));
    if (actDef.chat) {
      chat.push({ who: 'bot', jp: actDef.chat.jp, zh: actDef.chat.zh, auto: true, card: '先輩本体' });
      persistChat(); renderChat();
      try { vnSayChat('先輩', actDef.chat.jp, actDef.chat.zh); } catch (e) {}
    }
    if (/胡思乱想/.test(String(act)) && homewearEquipped()) { try { maybeHomewearFantasy('auto'); } catch (e) {} }
    refreshStats();
    return rec;
  }
  var INVITE_DEFS = [
    { actionId: 'home_tea', label: '一起喝红茶', activity: '喝红茶', line: '【端着两杯热红茶朝后辈晃了晃】……後輩、今ちょっとお茶しない？ （隣で飲みたいな。）' },
    { actionId: 'movie', label: '一起看电影', activity: '看电影', line: '【挥了挥手里的电影票】……後輩、今から一緒に映画どう？ （隣で見たいな。）' },
    { actionId: 'arcade_rhythm', label: '一起打音游', activity: '打音游', line: '【拍了拍旁边的音游机】後輩、一局勝負しない？ （本気でやりたい。）' },
    { actionId: 'onsen_soak', label: '一起泡温泉', activity: '和后辈泡温泉', line: '【把毛巾搭在肩上】……後輩、温泉行かない？ （ゆっくり温まりたいな。）' },
    { actionId: 'park_walk', label: '一起散步', activity: '约会', line: '【站在门口系好鞋带】……後輩、少し散歩しない？ （夜風が気持ちいいよ。）' },
    { actionId: 'cook', label: '一起做饭', activity: '一起做饭', line: '【把围裙递给后辈】……後輩、一緒にご飯作らない？ （楽しく作れそう。）' }
  ];
  function renderInviteCard() {
    var card = $('#inviteCard'); if (!card) return;
    var inv = stats.autoInvite;
    if (!inv || (inv.expiresAt && Date.now() >= inv.expiresAt)) { card.style.display = 'none'; return; }
    card.style.display = 'block';
    var t = $('#inviteTitle'); if (t) t.textContent = '先輩の誘い · ' + inv.label;
    var rm = $('#inviteRemain'); if (rm) rm.textContent = '剩余 ' + Math.max(0, Math.ceil((inv.expiresAt - Date.now()) / 60000)) + ' 分钟';
    var tx = $('#inviteText'); if (tx) tx.textContent = inv.line + '（接受后开始持续活动 ' + inv.durationMin + ' 分钟）';
  }
  function createSenpaiInvite(actionId) {
    var def = null;
    if (actionId) def = INVITE_DEFS.filter(function (d) { return d.actionId === actionId; })[0] || null;
    if (!def) def = INVITE_DEFS[Math.floor(Math.random() * INVITE_DEFS.length)];
    var dur = durationForAction(def.actionId);
    var inv = { actionId: def.actionId, label: def.label, activity: def.activity, line: def.line, durationMin: dur, createdAt: Date.now(), expiresAt: Date.now() + 5 * 60000 };
    stats.autoInvite = inv; save(LS.stats, stats);
    renderInviteCard();
    addLog('INVITE', '先輩发起邀请：' + inv.label + ' · ' + def.line);
    try { toast('先輩的邀请：' + inv.label); } catch (e) {}
    return inv;
  }
  function acceptSenpaiInvite() {
    var inv = stats.autoInvite; if (!inv) { toast('当前没有待处理的邀请'); return null; }
    stats.autoInvite = null; save(LS.stats, stats);
    startOngoingActivity({ id: inv.actionId, label: '先輩の誘い · ' + inv.label, activity: inv.activity, source: '先輩邀请', action: GENERAL_ACTIONS[inv.actionId] || null });
    applyInteractionEffects({ mood: 3, trust: 2, possess: 2 }, '接受先輩邀请');
    try { unlockAchievement('invite_accept'); } catch (e) {}
    try { showActivityDialogue(inv.actionId, inv.label); } catch (e) {}
    renderInviteCard(); renderOngoingCard();
    addLog('INVITE', '接受邀请：' + inv.label + ' · 开始 ' + inv.durationMin + ' 分钟持续活动');
    toast('接受了先輩的邀请：' + inv.label);
    return inv;
  }
  function declineSenpaiInvite() {
    var inv = stats.autoInvite; if (!inv) return null;
    stats.autoInvite = null; save(LS.stats, stats);
    applyInteractionEffects({ mood: -3, trust: -1 }, '婉拒先輩邀请');
    renderInviteCard();
    addLog('INVITE', '婉拒邀请：' + inv.label);
    toast('婉拒了先輩的邀请');
    return inv;
  }
  function maybeRunSenpaiAutonomousAction(now) {
    if (stats.autoInvite && now >= stats.autoInvite.expiresAt) { stats.autoInvite = null; save(LS.stats, stats); renderInviteCard(); addLog('INVITE', '先輩的邀请已过期'); }
    if (typeof stats.autoNextAt !== 'number' || !isFinite(stats.autoNextAt)) { stats.autoNextAt = now + 22000 + Math.random() * 28000; save(LS.stats, stats); return null; }
    if (now < stats.autoNextAt) return null;
    if (!stats.autoInvite && !stats.ongoing && Math.random() < 0.35) { var inv = createSenpaiInvite(); stats.autoNextAt = Date.now() + 40000 + Math.random() * 30000; save(LS.stats, stats); return inv; }
    var rec = runSenpaiAutonomousAction(stats.activity);
    stats.autoNextAt = Date.now() + 28000 + Math.random() * 42000;
    save(LS.stats, stats);
    return rec;
  }
  function updateSenpaiState(userText, isBot) {
    if (isBot) {
      if (stats.sex && stats.sex.active) { sexStep(); return; }
      var bm = Math.random() * 4 - 1.2;
      var bd = (stats.mood > 60 ? 1.5 : 0.3) * (Math.random() * 4 - 1.5);
      stats.mood = clampState(stats.mood + bm);
      stats.desire = clampDesire(stats.desire + bd);
      stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + (Math.random() * 2 - 0.8)));
      stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + (Math.random() * 1.2 - 0.3)));
      if (!(stats.date && stats.date.active) && Date.now() - (Number(stats.activitySetAt) || 0) > 120000 && Math.random() < 0.24) setSenpaiActivity(chooseNextActivity(stats.activity));
      stats.stateAt = Date.now(); save(LS.stats, stats); refreshStats(); return;
    }
    var t = String(userText || ''), beforeDesire = Number(stats.desire) || 0, moodD = 0, desireD = 0, favorD = 0, energyD = 0, trustD = 0, possessD = 0, act = null, hit = false;
    var contact = /摸头|摸摸头|摸一下头|抱抱|抱着|拥抱|抱一下|牵手|牵你|亲亲|亲一下|接吻|キス|贴贴|靠着你|靠肩膀|搂|揉|抚摸|摸/.test(t);
    var sensitiveContact = /胸|乳|屁股|臀|大腿|腿|胯|下面|敏感|那里|私处/.test(t) && /摸|揉|碰|抓|按|抚|贴|亲|舔|捏|戳/.test(t);
    var accidentalContact = contact && !sensitiveContact && Math.random() < 0.10;
    if (contact && !canIntimacy()) desireD += 12;
    if (contact) { possessD += 2; trustD += 1; energyD -= 1; }
    if (/喜欢你|爱你|可爱|漂亮|好看|帅|抱抱|亲亲|想你了|会いたい|好き|かわいい|かっこいい|エロ|色|性感|身材|胸|屁股|腿|接吻|キス/i.test(t)) {
      moodD += 6; desireD += 12; favorD += 2; trustD += 2; possessD += 1; energyD -= 1; hit = true;
      if (/抱抱|亲亲|接吻|キス/.test(t)) { desireD += 4; possessD += 2; }
    }
    if (/红茶|お茶|茶|拉面|ラーメン|饭|好吃|吃饭|おいしい/.test(t)) {
      moodD += 4; desireD += 1; favorD += 1; energyD += 4; trustD += 1; hit = true;
      if (/红茶|お茶|茶/.test(t)) act = '喝红茶'; else act = '吃拉面';
    }
    if (/音游|街机|游戏|ゲーム|服务器|サーバー|3D打印|3D 打印|编程|代码/.test(t)) {
      moodD += 7; desireD -= 2; favorD += 1; energyD -= 3; trustD += 2; hit = true;
      if (/音游|街机|ゲーム/.test(t)) act = '打音游'; else if (/服务器|サーバー|编程|代码/.test(t)) act = '调试服务器'; else act = '3D打印小物件';
    }
    if (/摸头|摸摸头|摸一下头/.test(t)) { moodD += 8; desireD += 4; favorD += 2; trustD += 2; energyD += 1; hit = true; act = '被后辈摸头'; }
    if (/抱抱|拥抱|抱一下/.test(t)) { moodD += 7; desireD += 7; favorD += 2; trustD += 2; possessD += 3; hit = true; act = '与后辈拥抱'; }
    if (/温泉/.test(t)) { moodD += 5; desireD += 6; favorD += 1; energyD += 6; trustD += 1; hit = true; act = '和后辈泡温泉'; }
    if (/胡思乱想|发呆/.test(t)) { desireD += 4; hit = true; act = '胡思乱想'; }
    if (/盯着|看着我/.test(t)) { desireD += 4; favorD += 1; hit = true; act = '盯着后辈'; }
    if (/0721|自慰|自己解决/.test(t)) { desireD += 8; hit = true; act = '0721'; }
    if (/做爱|性交|来一发|干我|上我|抱我上床|エッチして|したい/.test(t)) {
      hit = true;
      if (canIntimacy()) act = '与后辈做爱'; else { act = '胡思乱想'; desireD += 10; moodD += 2; }
    }
    if (/累|难过|伤心|哭|疲れた|つらい|担心|不舒服/.test(t)) { moodD -= 3; desireD -= 3; favorD += 2; trustD += 4; energyD -= 1; hit = true; act = '给后辈泡红茶'; }
    if (/谢谢|感谢|辛苦了|ありがと|关心你|担心你|先輩も|先辈也/.test(t)) { moodD += 4; favorD += 1; trustD += 3; energyD += 2; hit = true; }
    if (/健身|运动|锻炼|跑步|健身房/.test(t)) { moodD += 4; favorD += 1; energyD += 3; trustD += 1; hit = true; act = '健身'; }
    if (/音乐|听歌|唱歌|歌|曲|演奏/.test(t)) { moodD += 4; favorD += 1; trustD += 1; hit = true; act = '听音乐'; }
    if (/晚安|睡觉|休息|早点睡|おやすみ/.test(t)) { moodD += 2; energyD += 4; trustD += 1; hit = true; }
    if (/约定|未来|一直在一起|以后|将来|約束/.test(t)) { moodD += 4; favorD += 1; trustD += 3; possessD += 2; hit = true; }
    if (/对不起|抱歉|我错了|ごめん/.test(t)) { moodD += 3; trustD += 2; favorD += 1; hit = true; }
    if (/笨蛋|讨厌|滚|烦|うざ|バカ|闭嘴|别烦/.test(t)) { moodD -= 8; desireD -= 4; trustD -= 4; energyD -= 2; possessD -= 1; hit = true; }
    if (!hit) { moodD += Math.random() * 2 - 0.6; desireD += Math.random() * 3 - 1; trustD += 0.4; energyD += Math.random() * 1.5 - 0.7; }
    moodD += Math.random() * 4 - 2;
    desireD += Math.random() * 6 - 2.5;
    if (stats.mood < 35) desireD -= 1.5;
    var omChat = outfitMods();
    if (omChat && omChat.__active) { moodD *= omChat.mood; desireD *= omChat.desire; trustD *= omChat.trust; possessD *= omChat.possess; energyD *= omChat.energy; }
    stats.mood = clampState(stats.mood + moodD);
    if ((sensitiveContact || accidentalContact) && !(stats.sex && stats.sex.active)) {
      var spikeV = clampDesire(beforeDesire + 25);
      var settleV = clampDesire(Math.max(beforeDesire + 10, spikeV - 15));
      stats.desire = settleV;
      if (sensitiveContact) { unlockAchievement('touch_intentional'); addLog('LUST', '敏感带接触：性欲 ' + Math.round(beforeDesire) + ' → 峰值 ' + Math.round(spikeV) + ' → 回落 ' + Math.round(settleV)); }
      else { unlockAchievement('touch_accidental'); addLog('LUST', '一般行动中无意触碰敏感带：性欲 ' + Math.round(beforeDesire) + ' → 峰值 ' + Math.round(spikeV) + ' → 回落 ' + Math.round(settleV)); }
      try { toast(sensitiveContact ? '先輩的性欲突然飙升，又回落到比之前更高的位置…' : '不经意碰到了先輩的敏感带，性欲先飙升再回落到更高值…'); } catch (e) {}
    } else {
      stats.desire = clampDesire(stats.desire + desireD);
    }
    if (favorD > 0) addFavor(favorD);
    if (act) setSenpaiActivity(act);
    else if (!stats.activityUntil || Date.now() > stats.activityUntil || Math.random() < 0.25) setSenpaiActivity(chooseNextActivity(stats.activity));
    stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + energyD));
    stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + trustD));
    stats.possess = Math.max(0, Math.min(100, (Number(stats.possess) || 0) + possessD));
    var effParts = [];
    if (moodD) effParts.push('心情 ' + fmtDelta(moodD));
    if (desireD) effParts.push('性欲 ' + fmtDelta(desireD));
    if (favorD) effParts.push('好感 +' + Math.round(favorD));
    if (energyD) effParts.push('精力 ' + fmtDelta(energyD));
    if (trustD) effParts.push('信赖 ' + fmtDelta(trustD));
    if (possessD) effParts.push('占有欲 ' + fmtDelta(possessD));
    if (!effParts.length) effParts.push('心情平稳');
    stats.lastEffects = { source: '聊天', parts: effParts, deltas: { mood: moodD, desire: desireD, favor: favorD, energy: energyD, trust: trustD, possess: possessD }, at: Date.now() };
    stats.stateAt = Date.now();
    save(LS.stats, stats);
    addLog('STATE', '心情 ' + Math.round(stats.mood) + ' ' + moodLabel(stats.mood) + ' · 性欲 ' + Math.round(stats.desire) + ' ' + desireLabel(stats.desire) + ' · 精力 ' + Math.round(stats.energy) + ' · 信赖 ' + Math.round(stats.trust) + ' · 占有欲 ' + Math.round(stats.possess) + ' · ' + activityDisplayName(stats.activity));
    if (stats.desire >= 100 && !canIntimacy() && !(stats.sex && stats.sex.active)) enterLustState();
    else if (stats.lust && (canIntimacy() || (stats.sex && stats.sex.active))) { stats.lust = null; renderLustPanel(); }
    try { syncFromConversation(t, 'user'); } catch (e) {}
    refreshStats();
  }
  function tickSenpaiState() {
    if (!modelConnected()) { try { updateModelGateUI(); } catch (e) {} return; }
    var now = Date.now();
    if (!(stats.sex && stats.sex.active)) { try { maybeRunSenpaiAutonomousAction(now); } catch (e) {} }
    if (stats.ongoing) { try { tickOngoingActivity(now); } catch (e) {} refreshStats(); return; }
    if (stats.lust && !(stats.sex && stats.sex.active) && !canIntimacy()) {
      if (stats.lust.phase === 'blocked' && stats.lust.floorAt && now >= stats.lust.floorAt) { lustFloorClimax(); return; }
      if (stats.lust.phase === 'left' && stats.lust.since && now - stats.lust.since >= 120000) { lustWait(); return; }
    }
    if (stats.sex && stats.sex.active) {
      var sm = Math.min(60, Math.max(0, (now - (Number(stats.stateAt) || now)) / 60000));
      if (sm > 0) { stats.desire = clampDesire(stats.desire + sm * 0.25); stats.stateAt = now; save(LS.stats, stats); refreshStats(); renderSexPanel(); }
      return;
    }
    var last = Number(stats.stateAt) || now, mins = Math.min(240, Math.max(0, (now - last) / 60000));
    if (mins < 0.2) return;
    var def = ACTIVITY_DEFS[stats.activity] || ACTIVITY_DEFS['喝红茶'];
    stats.mood = clampState(stats.mood + (def.mood || 0) * mins + (68 - stats.mood) * Math.min(0.15, mins * 0.006) + (Math.random() * 1.2 - 0.6));
    stats.desire = clampDesire(stats.desire + (def.desire || 0) * mins + (Math.random() * 1.5 - 0.7));
    if (def.favor) addFavor(def.favor * mins);
    var odPassive = outfitDefOf(currentAvatarId());
    if (odPassive && odPassive.perMin) {
      var pmO = odPassive.perMin;
      if (pmO.mood) stats.mood = clampState(stats.mood + pmO.mood * mins);
      if (pmO.desire) stats.desire = clampDesire(stats.desire + pmO.desire * mins);
      if (pmO.trust) stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + pmO.trust * mins));
      if (pmO.possess) stats.possess = Math.max(0, Math.min(100, (Number(stats.possess) || 0) + pmO.possess * mins));
      if (pmO.energy) stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + pmO.energy * mins));
    }
    stats.stateAt = now;
    if (!stats.activityUntil || now >= stats.activityUntil) {
      endSenpaiActivity(stats.activity);
      setSenpaiActivity(chooseNextActivity(stats.activity));
    }
    save(LS.stats, stats);
    addLog('STATE', '无互动 ' + mins.toFixed(1) + ' 分 · ' + activityDisplayName(stats.activity) + ' → 心情 ' + Math.round(stats.mood) + ' · 性欲 ' + Math.round(stats.desire));
    if (stats.desire >= 100 && !canIntimacy() && !(stats.sex && stats.sex.active)) enterLustState();
    refreshStats();
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  /* ============================================================
   *  World ambience: season / weather / time slot (3.3.0)
   * ============================================================ */
  var SEASON_DEFS = [
    { id: 'spring', name: '春', months: [3, 4, 5], base: 16 },
    { id: 'summer', name: '夏', months: [6, 7, 8], base: 28 },
    { id: 'autumn', name: '秋', months: [9, 10, 11], base: 17 },
    { id: 'winter', name: '冬', months: [12, 1, 2], base: 5 }
  ];
  var TIME_SLOT_DEFS = [
    { id: 'dawn', label: '清晨', from: 5, to: 8, delta: -4 },
    { id: 'morning', label: '上午', from: 8, to: 11, delta: -1 },
    { id: 'noon', label: '中午', from: 11, to: 14, delta: 3 },
    { id: 'afternoon', label: '下午', from: 14, to: 17, delta: 2 },
    { id: 'dusk', label: '傍晚', from: 17, to: 19, delta: -1 },
    { id: 'evening', label: '夜晚', from: 19, to: 23, delta: -3 },
    { id: 'midnight', label: '深夜', from: 23, to: 5, delta: -5 }
  ];
  var WEATHER_DEFS = {
    sunny:   { name: '晴', short: '晴', tone: '#ffd400', outdoor: 2, indoor: 0, delta: 3, desc: '阳光很好，适合出门走走', tip: '晴天的公园、河堤和街角都会更热闹，先輩的心情也会跟着变好。' },
    cloudy:  { name: '多云', short: '云', tone: '#b9c2cc', outdoor: 0, indoor: 0, delta: 0, desc: '云层有点厚，光线柔和', tip: '不冷不热的天气，去哪里都合适。' },
    drizzle: { name: '小雨', short: '雨', tone: '#7fb3d5', outdoor: -1, indoor: 1, delta: -2, desc: '细细的小雨，街上行人不多', tip: '小雨里室内地点更舒服，记得别让先輩淋湿。' },
    rain:    { name: '雨', short: '雨', tone: '#5b8fc9', outdoor: -3, indoor: 2, delta: -3, desc: '雨下个不停，适合躲进室内', tip: '雨天去红茶馆、书店、温泉或自宅最合适；户外行程的收获会打折。' },
    storm:   { name: '雷雨', short: '雷', tone: '#8f7bd8', outdoor: -6, indoor: 3, delta: -2, desc: '雷声滚过屋顶，街上几乎没人', tip: '雷雨天别在公园和河堤久留，室内行程加成最高。' },
    snow:    { name: '雪', short: '雪', tone: '#e8f1ff', outdoor: -4, indoor: 1, delta: -4, desc: '雪落得很安静，世界变成白色', tip: '雪天泡温泉或去神社、公园看雪都别有气氛。' },
    fog:     { name: '雾', short: '雾', tone: '#a7b0a8', outdoor: -1, indoor: 1, delta: -1, desc: '雾很浓，远处的路灯只剩光晕', tip: '雾里的神社与公园有种安静的气氛。' },
    wind:    { name: '大风', short: '风', tone: '#9fc7b4', outdoor: -1, indoor: 1, delta: -2, desc: '风很大，落叶沿着街道跑', tip: '风大的日子，室内和红茶馆更惬意。' },
    heat:    { name: '酷暑', short: '暑', tone: '#ff7a45', outdoor: -4, indoor: 2, delta: 7, desc: '热浪扑面，只想找有冷气的地方', tip: '酷暑天避开户外，去书店、咖啡馆或自宅避暑。' },
    cold:    { name: '晴冷', short: '冷', tone: '#a9d6ff', outdoor: -2, indoor: 1, delta: -4, desc: '天很晴，风却很冷', tip: '晴冷的天气适合去温泉暖和一下。' }
  };
  var WEATHER_WEIGHTS = {
    spring: { sunny: 26, cloudy: 22, drizzle: 14, rain: 10, wind: 12, fog: 8, storm: 4, heat: 2, cold: 2 },
    summer: { sunny: 30, cloudy: 16, rain: 14, storm: 16, heat: 14, drizzle: 6, fog: 2, wind: 2 },
    autumn: { sunny: 30, cloudy: 20, drizzle: 8, rain: 8, wind: 12, fog: 12, storm: 4, cold: 6 },
    winter: { sunny: 26, cloudy: 20, snow: 26, rain: 4, wind: 8, fog: 8, cold: 8, storm: 0, drizzle: 0 }
  };
  var MAP_ENV_PALETTES = {
    dawn: { name: '清晨微光', skyTop: '#2f3d68', skyBottom: '#f1a37c', fog: '#d8a38f', hemiSky: '#ffe1c2', hemiGround: '#5a4a5a', dir: '#ffd2a1', dirI: 0.65, hemiI: 0.75, night: 0.35 },
    morning: { name: '上午晴光', skyTop: '#7bb8e8', skyBottom: '#e8f2f8', fog: '#e4edf2', hemiSky: '#ffffff', hemiGround: '#c8aa96', dir: '#fff4e0', dirI: 0.95, hemiI: 0.95, night: 0.0 },
    noon: { name: '正午日光', skyTop: '#4e9bdc', skyBottom: '#d9edf8', fog: '#e6f0f5', hemiSky: '#ffffff', hemiGround: '#d8b8a2', dir: '#fff8e8', dirI: 1.05, hemiI: 1.0, night: 0.0 },
    afternoon: { name: '午后暖阳', skyTop: '#6aa9dc', skyBottom: '#f4dcc0', fog: '#ead7c2', hemiSky: '#fff2dc', hemiGround: '#c49a80', dir: '#ffe2b0', dirI: 0.98, hemiI: 0.95, night: 0.08 },
    dusk: { name: '傍晚暮色', skyTop: '#3d2d62', skyBottom: '#ff8c6e', fog: '#c27a76', hemiSky: '#ffc9a8', hemiGround: '#5c4254', dir: '#ffb184', dirI: 0.60, hemiI: 0.72, night: 0.55 },
    evening: { name: '夜晚灯火', skyTop: '#0b1230', skyBottom: '#26335a', fog: '#1b2440', hemiSky: '#9fb6e8', hemiGround: '#2a2438', dir: '#cdd8ff', dirI: 0.32, hemiI: 0.55, night: 0.88 },
    midnight: { name: '深夜月光', skyTop: '#050818', skyBottom: '#121a38', fog: '#0e1428', hemiSky: '#7f93c8', hemiGround: '#1c1a2c', dir: '#bfd0ff', dirI: 0.26, hemiI: 0.48, night: 1.0 }
  };
  var WEATHER_ENV = {
    sunny: { light: 1.04, fogNear: 26, fogFar: 85, particles: 'none', tint: '#ffe9b0', tintAmt: 0.08 },
    cloudy: { light: 0.88, fogNear: 22, fogFar: 70, particles: 'none', tint: '#c8d0d8', tintAmt: 0.22 },
    drizzle: { light: 0.80, fogNear: 16, fogFar: 52, particles: 'rain', count: 120, speed: 18, opacity: 0.36, tint: '#7fa8c8', tintAmt: 0.30 },
    rain: { light: 0.70, fogNear: 14, fogFar: 44, particles: 'rain', count: 230, speed: 26, opacity: 0.56, tint: '#5f88b8', tintAmt: 0.42 },
    storm: { light: 0.55, fogNear: 10, fogFar: 34, particles: 'rain', count: 340, speed: 34, opacity: 0.66, tint: '#6a5aa8', tintAmt: 0.50 },
    snow: { light: 0.90, fogNear: 12, fogFar: 44, particles: 'snow', count: 220, speed: 2.1, opacity: 0.80, tint: '#e8f1ff', tintAmt: 0.32 },
    fog: { light: 0.78, fogNear: 8, fogFar: 30, particles: 'none', tint: '#a7b0a8', tintAmt: 0.46 },
    wind: { light: 0.92, fogNear: 22, fogFar: 70, particles: 'wind', count: 95, speed: 8, opacity: 0.45, tint: '#9fc7b4', tintAmt: 0.16 },
    heat: { light: 1.03, fogNear: 26, fogFar: 85, particles: 'heat', count: 70, speed: 0.7, opacity: 0.30, tint: '#ffb36a', tintAmt: 0.16 },
    cold: { light: 0.96, fogNear: 26, fogFar: 85, particles: 'none', tint: '#bcdcff', tintAmt: 0.14 }
  };
  function mapHexToRgb(hex) { var h = String(hex || '#ffffff').replace('#', ''); if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; var n = parseInt(h, 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }; }
  function mapMixHex(a, b, t) {
    var x = mapHexToRgb(a), y = mapHexToRgb(b), k = Math.max(0, Math.min(1, Number(t) || 0));
    function h2(v) { return ('0' + Math.round(v).toString(16)).slice(-2); }
    return '#' + h2(x.r + (y.r - x.r) * k) + h2(x.g + (y.g - x.g) * k) + h2(x.b + (y.b - x.b) * k);
  }
  function mapEnvState() {
    var w = weatherFor(), p = MAP_ENV_PALETTES[w.slotId] || MAP_ENV_PALETTES.noon, fx = WEATHER_ENV[w.id] || WEATHER_ENV.cloudy;
    var effNight = Math.min(1, Math.max(0, (Number(p.night) || 0) + (fx.light < 0.9 ? 0.10 : 0)));
    var lamp = Math.min(0.95, Math.max(0, ((Number(p.night) || 0) - 0.22) * 1.25 + (['rain','storm','fog','snow'].indexOf(w.id) >= 0 ? 0.22 : 0)));
    var caption = p.name + ' · ' + (fx.particles === 'rain' ? '雨丝粒子' : fx.particles === 'snow' ? '飘雪粒子' : fx.particles === 'wind' ? '风叶粒子' : fx.particles === 'heat' ? '热气浮尘' : '能见度清晰') + (lamp > 0.35 ? ' · 夜间灯光已点亮' : '');
    return { weather: w.id, weatherName: w.name, slotId: w.slotId, slotLabel: w.slotLabel, paletteName: p.name, palette: p, fx: fx, night: Number(p.night) || 0, effectiveNight: effNight, lampOpacity: lamp, caption: caption, summary: w.slotLabel + ' / ' + w.name + ' · ' + caption };
  }
  function wxHash32(str) {
    var s = String(str || ''), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return (h >>> 0) || 1;
  }
  function seasonOf(month) {
    for (var i = 0; i < SEASON_DEFS.length; i++) if (SEASON_DEFS[i].months.indexOf(month) >= 0) return SEASON_DEFS[i];
    return SEASON_DEFS[0];
  }
  function timeSlotOf(hour) {
    for (var i = 0; i < TIME_SLOT_DEFS.length; i++) {
      var s = TIME_SLOT_DEFS[i];
      var hit = s.from < s.to ? (hour >= s.from && hour < s.to) : (hour >= s.from || hour < s.to);
      if (hit) return s;
    }
    return TIME_SLOT_DEFS[0];
  }
  function weatherFor(when) {
    var d = when ? new Date(when) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
    var dayKey = y + '-' + String(m).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    var season = seasonOf(m), slot = timeSlotOf(d.getHours());
    var override = (stats && typeof stats.weatherOverride === 'string') ? stats.weatherOverride : '';
    var wid = '';
    if (override && WEATHER_DEFS[override]) {
      wid = override;
    } else {
      var weights = WEATHER_WEIGHTS[season.id] || WEATHER_WEIGHTS.spring, ids = Object.keys(weights), total = 0;
      ids.forEach(function (k) { total += Math.max(0, Number(weights[k]) || 0); });
      var roll = (wxHash32(dayKey + '|810') % 10000) / 100 * total / 100;
      var acc = 0;
      for (var i = 0; i < ids.length; i++) { acc += Math.max(0, Number(weights[ids[i]]) || 0); if (roll < acc) { wid = ids[i]; break; } }
      if (!wid) wid = ids[ids.length - 1] || 'sunny';
    }
    var def = WEATHER_DEFS[wid] || WEATHER_DEFS.sunny;
    var temp = season.base + def.delta + slot.delta + ((wxHash32(dayKey + '|t') % 5) - 2);
    return {
      dayKey: dayKey, season: season, seasonId: season.id, seasonName: season.name,
      slot: slot, slotId: slot.id, slotLabel: slot.label,
      id: wid, name: def.name, short: def.short, tone: def.tone, desc: def.desc, tip: def.tip,
      outdoor: def.outdoor, indoor: def.indoor, temp: temp,
      label: season.name + ' · ' + def.name + ' ' + temp + '°C',
      summary: season.name + ' · ' + def.name + ' ' + temp + '°C · ' + slot.label,
      overridden: !!(override && WEATHER_DEFS[override])
    };
  }
  function weatherLocEffect(loc) {
    var w = weatherFor();
    var type = (loc && loc.type) || 'default';
    var indoor = loc ? !!loc.indoor : false;
    var mood = indoor ? w.indoor : w.outdoor;
    var energy = 0, note = '';
    var outdoorTypes = ['park', 'street', 'river', 'alley', 'shrine', 'vending'];
    var isOut = !!loc && (loc.indoor === false || outdoorTypes.indexOf(type) >= 0) && !indoor;
    if (isOut) {
      if (w.id === 'sunny' && /park|river|street/.test(type)) { mood += 1; note = '晴天的户外很舒服'; }
      if (w.id === 'snow' && /park|shrine/.test(type)) { mood += 2; note = '雪里的' + (loc && loc.name || '这里') + '格外安静'; }
      if (w.id === 'fog' && /park|shrine/.test(type)) { mood += 2; note = '雾里的' + (loc && loc.name || '这里') + '有点神秘'; }
      if (w.id === 'wind' && /park|street|river/.test(type)) { mood += 1; note = '风把落叶吹得沙沙响'; }
      if (w.id === 'storm' && /park|river/.test(type)) { mood -= 2; energy -= 1; note = '雷雨里在户外有点勉强'; }
      if (w.id === 'heat' && /park|street|river/.test(type)) { energy -= 1; }
      if (w.id === 'cold' && /park|river|street/.test(type)) { energy -= 1; }
    } else {
      if ((w.id === 'rain' || w.id === 'storm') && /cafe|bookstore|home/.test(type)) { mood += 1; note = '雨天躲在这里正好'; }
      if ((w.id === 'rain' || w.id === 'snow' || w.id === 'cold') && /onsen/.test(type)) { mood += 2; note = '这种天气泡温泉最舒服'; }
      if (w.id === 'heat' && /cafe|bookstore|home/.test(type)) { mood += 1; note = '冷气房里总算凉快了'; }
    }
    return { mood: mood, energy: energy, note: note, weather: w };
  }
  function weatherStopMult(loc) {
    var w = weatherFor();
    var indoor = loc ? !!(loc.indoor || ['cafe', 'bookstore', 'home', 'arcade', 'shop', 'ramen', 'gym', 'school', 'station', 'onsen', 'lovehotel', 'apartment', 'restroom'].indexOf(loc.type) >= 0) : false;
    var m = 1;
    if (!indoor) {
      m = { sunny: 1.3, cloudy: 1.0, drizzle: 0.85, rain: 0.65, storm: 0.4, snow: 0.75, fog: 0.9, wind: 0.9, heat: 0.6, cold: 0.75 }[w.id] || 1;
      if (w.id === 'snow' && loc && /park|shrine/.test(loc.type)) m = 1.1;
      if (w.id === 'fog' && loc && /park|shrine/.test(loc.type)) m = 1.1;
    } else {
      m = { sunny: 1.0, cloudy: 1.0, drizzle: 1.1, rain: 1.2, storm: 1.25, snow: 1.1, fog: 1.0, wind: 1.0, heat: 1.25, cold: 1.15 }[w.id] || 1;
      if ((w.id === 'rain' || w.id === 'snow') && loc && loc.type === 'onsen') m = 1.3;
    }
    return m;
  }
  function weatherBlock() {
    var w = weatherFor();
    return '\n【当前天气与时段（由 810 系统提供，不要念出数值）】\n- ' + w.summary + '（' + w.desc + '）\n- 氛围提示：' + w.tip + '\n';
  }
  function applyWeatherUI() {
    var w = weatherFor();
    var pill = $('#heroWeatherText'); if (pill) pill.textContent = w.seasonName + ' · ' + w.name + ' ' + w.temp + '°C · ' + w.slotLabel;
    var st = $('#stWeather'); if (st) st.textContent = w.summary + ' ｜ ' + w.desc;
    var pline = $('#weatherTip'); if (pline) pline.textContent = w.tip;
    var mw = $('#mapWeather'); if (mw) mw.textContent = '今日天气：' + w.summary + ' — ' + w.tip;
    try { updateMapEnvUI(); } catch (e) {}
    try { if (map3d && map3d.scene) map3dApplyEnvironment(false); } catch (e) {}
    try {
      document.body.setAttribute('data-wx', w.id);
      document.body.setAttribute('data-season', w.seasonId);
      var fx = $('#weatherFx'); if (fx) fx.setAttribute('data-wx', w.id);
    } catch (e) {}
    return w;
  }
  function setWeatherOverride(id) {
    id = String(id || '').trim().toLowerCase();
    if (id && id !== 'auto' && !WEATHER_DEFS[id]) return { ok: false, error: '未知天气：' + id + '（可用：' + Object.keys(WEATHER_DEFS).join(' / ') + ' / auto）' };
    stats.weatherOverride = (!id || id === 'auto') ? '' : id;
    save(LS.stats, stats);
    var w = applyWeatherUI();
    try { renderMapCard(); } catch (e) {}
    addLog('WEATHER', '天气覆盖：' + (stats.weatherOverride || '自动') + ' → ' + w.summary);
    return { ok: true, weather: w };
  }

  /* ============================================================
   *  Relationship stage stories & location stories (2.4.0)
   * ============================================================ */
  var STAGE_STORIES = {
    0: { title: '初识の后辈', text: '先輩记住了你的名字。离那杯红茶还远，但她已经把「后辈」放进了自己的日常。' },
    10: { title: '记得你的口味', text: '先輩开始记得你喜欢的口味，也会在你来之前多泡一杯茶。' },
    20: { title: '会等你来', text: '门口的风铃响起时，先輩会先抬头看一眼——她开始习惯等你了。' },
    25: { title: '只对你笑', text: '同样的笑话，她只在你面前笑得最放松。' },
    40: { title: '想一起回家', text: '回去的路明明只有几站，先輩却故意走得很慢，想和你多待一会儿。' },
    50: { title: '恋爱线 · 10000', text: '好感度到达 10000。恋爱线开放：只要后辈主动表白，先輩就会答应并成为恋人。' },
    58: { title: '百萬の絆 · 100000', text: '好感度到达 100000。若还没有确立恋人关系，就会触发「知音」成就——无法成为恋人，但彼此已经是最懂对方的人。' },
    63: { title: '传说の后辈 · 1919810+', text: '好感度到达 1919810。你们的故事已经成了下北沢流传的传说。' }
  };
  var LOCATION_STORIES = {
    home: '野獃邸的客厅飘着红茶香，服务器风扇在远处低鸣，3D 打印机偶尔亮起一层薄薄的光。',
    arcade: '街机厅的音游机响起节奏，先輩的手指几乎化成残影；她回头朝你笑了一下，示意你站到旁边。',
    park: '公园的夜风把路灯吹得轻轻摇晃，秋千旁只剩下两个人的影子。',
    cafe: '红茶馆里放着慢拍子的爵士，先輩把杯子推到你面前，杯沿还留着她的温度。',
    lovehotel: 'Love Hotel 的房门在身后合上，城市的喧闹被挡在外面，房间里只剩彼此的呼吸声。',
    restroom: '隔音单间里只剩换气扇的低鸣，先輩背对着你，耳根红得明显。',
    onsen: '温泉的白雾升起来，先輩把头发挽到耳后，水面映着两个人的倒影。',
    street: '下北沢的街灯亮起，晚风里混着刚出炉的小吃香气，先輩放慢脚步等你跟上。',
    default: '你们在陌生的街角停下脚步，先輩抬头看了看路牌，又看向你。'
  };
  /* ============================================================
   *  Visual-novel presentation: subtitle speed + map text box (3.6.0)
   * ============================================================ */
  var VN_SPEED_CPS = { slow: 15, normal: 30, fast: 60, instant: 0 };
  var VN_SPEED_LABEL = { slow: '慢', normal: '中', fast: '快', instant: '瞬间' };
  var vnState = { pages: [], index: 0, title: '', source: '', chars: [], shown: 0, typing: false, timer: null, startedAt: 0, pageDone: true };
  function vnSpeedKey() { var s = settings.subtitleSpeed; return VN_SPEED_CPS.hasOwnProperty(s) ? s : 'normal'; }
  function vnCps() { return VN_SPEED_CPS[vnSpeedKey()]; }
  function vnSpeedText() { var k = vnSpeedKey(), c = VN_SPEED_CPS[k]; return VN_SPEED_LABEL[k] + (c ? '（' + c + ' 字/秒）' : '（立即显示）'); }
  function vnUpdateMeta() {
    var k = vnSpeedKey(), m = $('#vnMeta'); if (m) m.textContent = '文字速度：' + vnSpeedText();
    var sel = $('#selSubtitleSpeed'); if (sel && sel.value !== k) sel.value = k;
  }
  function vnClearTimer() { if (vnState.timer) { clearTimeout(vnState.timer); vnState.timer = null; } }
  function vnMarkTyping(on) {
    vnState.typing = !!on;
    var el = $('#vnText'), box = $('#mapTextBox');
    if (el) el.classList.toggle('typing', !!on);
    if (box) box.setAttribute('data-typing', on ? '1' : '0');
  }
  function vnUpdateProgress() {
    var p = $('#vnProgress'); if (!p) return;
    var total = vnState.pages.length, idx = Math.min(total, vnState.index + 1);
    if (!total) { p.textContent = '点击文本框：跳过当前字幕 / 继续下一句'; return; }
    if (vnState.typing) { p.textContent = '逐字显示中 · 点击文本框立即显示整句'; return; }
    if (idx < total) { p.textContent = '第 ' + idx + ' / ' + total + ' 句 · 点击文本框继续'; return; }
    p.textContent = total > 1 ? ('第 ' + total + ' / ' + total + ' 句 · 已显示完毕') : '点击文本框可跳过字幕';
  }
  function vnPaint(n) { var el = $('#vnText'); if (el) el.textContent = vnState.chars.slice(0, Math.max(0, n)).join(''); }
  function vnFinishTyping() {
    vnClearTimer(); vnState.shown = vnState.chars.length; vnPaint(vnState.shown); vnMarkTyping(false); vnState.pageDone = true; vnUpdateProgress();
  }
  function vnTypeCurrent() {
    var pg = vnState.pages[vnState.index]; if (!pg) return;
    vnClearTimer();
    var speaker = $('#vnSpeaker'); if (speaker) speaker.textContent = pg.who || vnState.title || '物語';
    vnState.chars = Array.from(String(pg.text || ''));
    vnState.shown = 0; vnState.pageDone = false; vnState.startedAt = Date.now();
    var cps = vnCps();
    vnPaint(0);
    if (!cps) { vnFinishTyping(); return; }
    vnMarkTyping(true); vnUpdateProgress();
    var tick = function () {
      if (!vnState.typing) return;
      var elapsed = Date.now() - vnState.startedAt;
      var n = Math.min(vnState.chars.length, Math.floor(elapsed * cps / 1000) + 1);
      vnState.shown = n; vnPaint(n);
      if (n >= vnState.chars.length) { vnFinishTyping(); return; }
      vnState.timer = setTimeout(tick, 32);
    };
    vnState.timer = setTimeout(tick, 16);
  }
  function vnShowPages(title, pages, opts) {
    opts = opts || {};
    if (!Array.isArray(pages) || !pages.length) return false;
    vnState.pages = pages.map(function (p) { return { who: String((p && p.who) || title || '物語'), text: String((p && p.text) || '') }; });
    vnState.index = 0; vnState.title = String(title || ''); vnState.source = opts.source || 'story';
    var box = $('#mapTextBox'); if (box) { box.style.display = 'block'; box.setAttribute('data-source', vnState.source); box.setAttribute('data-title', vnState.title); }
    vnTypeCurrent();
    return true;
  }
  function vnNext() {
    if (!vnState.pages.length) return 'empty';
    if (vnState.typing) { vnFinishTyping(); return 'completed'; }
    if (vnState.index < vnState.pages.length - 1) { vnState.index++; vnTypeCurrent(); return 'next'; }
    vnUpdateProgress();
    return 'end';
  }
  function vnPagesFromStory(title, text) {
    var lines = String(text == null ? '' : text).split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) lines = [''];
    return lines.map(function (ln) {
      var m = /^(先輩|先辈|後輩|后辈)[：:]\s*([\s\S]*)$/.exec(ln);
      if (m) { var who = (m[1] === '先辈' || m[1] === '先輩') ? '先輩' : '后辈'; return { who: who, text: m[2] || ln }; }
      return { who: title || '物語', text: ln };
    });
  }
  function vnSayStory(title, text, source) { return vnShowPages(title, vnPagesFromStory(title, text), { source: source || 'story' }); }
  function vnSayDialogue(title, lines) {
    var pages = (lines || []).map(function (l) { return { who: (l && l.who) || title || '对话', text: (l && l.text) || '' }; });
    return vnShowPages(title || '互动对话', pages, { source: 'dialogue' });
  }
  function vnSayAction(title, actionText, lines, story) {
    var pages = [];
    if (story && story.text) {
      vnPagesFromStory(story.title || title || '物語', story.text).forEach(function (p) { pages.push(p); });
    }
    if (actionText) pages.push({ who: '行动', text: String(actionText) });
    (lines || []).forEach(function (l) { pages.push({ who: (l && l.who) || '对话', text: (l && l.text) || '' }); });
    if (!pages.length) return false;
    return vnShowPages(title || '行动', pages, { source: 'action' });
  }
  function vnSayChat(who, jp, zh) {
    var pages = [];
    if (jp) pages.push({ who: who || '先輩', text: String(jp) });
    if (zh && String(zh).trim() && String(zh).trim() !== String(jp || '').trim()) pages.push({ who: (who || '先輩') + ' · 翻译', text: String(zh) });
    if (!pages.length) return false;
    return vnShowPages((who || '先輩') + 'の返事', pages, { source: 'chat' });
  }
  function vnRestoreLatest() {
    var st = (stats.lastStory && stats.lastStory.title) ? stats.lastStory : null;
    var dl = (stats.lastDialogue && Array.isArray(stats.lastDialogue.lines) && stats.lastDialogue.lines.length) ? stats.lastDialogue : null;
    vnUpdateMeta();
    if (!st && !dl) return false;
    if (st && (!dl || (Number(st.at) || 0) >= (Number(dl.at) || 0))) return vnSayStory(st.title, st.text || '', 'story');
    return vnSayDialogue(dl.title || '互动对话', dl.lines);
  }
  function bindVnBox() {
    var box = $('#mapTextBox'); if (!box || box.__vnBound) return;
    box.__vnBound = true;
    box.addEventListener('click', function () { vnNext(); });
    box.addEventListener('keydown', function (ev) { if (ev && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); vnNext(); } });
  }
  function setSubtitleSpeed(v) {
    if (!VN_SPEED_CPS.hasOwnProperty(v)) v = 'normal';
    settings.subtitleSpeed = v; save(LS.set, settings); vnUpdateMeta();
    return v;
  }
  function sceneImageForLocId(locId) {
    try {
      var loc = mapLocById(locId); if (!loc) return null;
      var m = LOCATION_SCENE_MAP[loc.type]; if (!m) return null;
      for (var i = 0; i < GALLERY_DATA.event.length; i++) if (GALLERY_DATA.event[i].id === m.galleryId) return { img: GALLERY_DATA.event[i].img, title: GALLERY_DATA.event[i].name, loc: loc };
    } catch (e) {}
    return null;
  }
  function showStory(title, text, img) {
    var imgSrc = img;
    if (imgSrc === undefined) { try { var sc = currentLocationScene(); imgSrc = sc ? sc.item.img : null; } catch (e) { imgSrc = null; } }
    stats.lastStory = { title: title, text: text, img: imgSrc || '', at: Date.now() };
    save(LS.stats, stats);
    var card = $('#storyCard');
    if (card) {
      card.style.display = 'block';
      var t = $('#storyTitle'); if (t) t.textContent = title;
      var b = $('#storyText'); if (b) b.textContent = text;
      var si = $('#storyImg');
      if (si) { if (imgSrc) { si.src = imgSrc; si.style.display = 'block'; } else { si.style.display = 'none'; si.removeAttribute('src'); } }
    }
    try { vnSayStory(title, text, 'story'); } catch (e) {}
    try { toast('剧情：' + title); } catch (e) {}
    addLog('STORY', title + ' — ' + String(text).slice(0, 60));
  }
  function restoreStory() {
    if (!stats.lastStory || !stats.lastStory.title) return;
    var card = $('#storyCard'); if (!card) return;
    card.style.display = 'block';
    var t = $('#storyTitle'); if (t) t.textContent = stats.lastStory.title;
    var b = $('#storyText'); if (b) b.textContent = stats.lastStory.text || '';
    var si = $('#storyImg'); if (si) { if (stats.lastStory.img) { si.src = stats.lastStory.img; si.style.display = 'block'; } else { si.style.display = 'none'; si.removeAttribute('src'); } }
  }
  var ROUTE_EVENTS = {
    lover: [
      { id: 'lover_intro', title: '从今天起，后辈是我的了', text: '先輩把红茶推到你面前，自己却先别过脸：「……先に言っておくけど、私は独占欲が強いんだ。後輩、覚悟しておいてね。」\n（她嘴上说得轻松，耳根却一直红到脖子。）', favor: 30, mood: 8, desire: 6 },
      { id: 'lover_arcade', title: '音游约会的独占欲', text: '街机厅里，先輩站在你身后看你打音游，时不时伸手替你调整姿势：「後輩の集中力、私に見られてると崩れるタイプ？」\n一局结束，她自然地把你的手牵进自己口袋。', favor: 12, mood: 6, desire: 5 },
      { id: 'lover_jealous', title: '红茶馆的小醋意', text: '邻桌客人多看了你一眼，先輩立刻把椅子挪近，声音不大却刚好让对方听见：「後輩、紅茶が冷める前にこっち見て。」\n然后小声补了一句：「……私だけ見てればいいの。」', favor: 10, mood: 3, desire: 7 },
      { id: 'lover_night', title: '留宿野獃邸', text: '夜深了，先輩把备用钥匙放到你掌心：「今夜は帰さないよ。……サーバールームは寒いから、私の部屋で寝る？」\n她说完先一步上楼，脚步却比平时慢。', favor: 20, mood: 8, desire: 10 }
    ],
    zhiyin: [
      { id: 'zhiyin_intro', title: '不必说出口的默契', text: '先輩没有追问你的心事，只是把耳机分给你一半：「言葉にしなくても分かるよ。……後輩のためなら、私はいつでもここにいる。」\n你们并肩坐着，谁都没有先开口。', favor: 10, mood: 8, desire: 4 },
      { id: 'zhiyin_server', title: '深夜服务器与两杯红茶', text: '机房的指示灯一闪一闪，先輩递来一杯热红茶：「後輩が来ると、サーバーの調子まで良くなる気がする。」\n她敲着键盘，故意把屏幕转过来给你看。', favor: 8, mood: 6, desire: 2 },
      { id: 'zhiyin_stars', title: '公园长椅的知音', text: '公园的长椅上，先輩仰头看星星：「恋人じゃなくても、後輩のことは誰より分かってる自信があるよ。」\n她顿了顿，笑着把外套披到你肩上。', favor: 8, mood: 7, desire: 4 }
    ]
  };
  var ROUTE_REPLIES = [
    { route: 'lover', re: /约会|亲亲|抱抱|吃醋|陪我|留宿|一起睡|做我|想见你/, jp: '……後輩から誘ってくるなんて、今日は逃がさないからね。', zh: '……居然由后辈主动邀请，今天可不会放你走哦。' },
    { route: 'lover', re: /喜欢|爱|恋人|男朋友|女朋友|专属/, jp: '知ってるよ。……でも、後輩の口からもう一回聞きたいな。', zh: '我知道啦。……不过，还想从后辈嘴里再听一次。' },
    { route: 'zhiyin', re: /谈心|懂我|服务器|一起|陪|星星|红茶|难过|心事/, jp: '後輩のことは、言葉にしなくても分かるよ。……ほら、紅茶でも飲む？', zh: '后辈的事，不用说出来我也懂哦。……来，喝杯红茶？' },
    { route: 'zhiyin', re: /喜欢|爱|恋人|表白|交往/, jp: '……その言葉、ちゃんと受け取ったよ。恋人にはなれないけど、私の一番は後輩だから。', zh: '……这句话我好好收下了。虽然成不了恋人，但我的第一位永远是后辈。' }
  ];
  function currentRoute() { if (settings.confessed) return 'lover'; if (stats.zhiyin) return 'zhiyin'; return ''; }
  function routeLabel(route) { var r = route || currentRoute(); return r === 'lover' ? '恋人' : r === 'zhiyin' ? '知音' : '未进入'; }
  function triggerRouteEvent(forcedId) {
    if (!requireModelConnected()) return null;
    var route = currentRoute();
    if (!route) { toast('尚未进入恋人 / 知音路线'); return null; }
    var list = ROUTE_EVENTS[route] || [];
    if (!list.length) return null;
    if (!settings.routeCursor || typeof settings.routeCursor !== 'object') settings.routeCursor = { lover: 0, zhiyin: 0 };
    var ev = null;
    var cursor = Number(settings.routeCursor[route]) || 0;
    if (forcedId) ev = list.filter(function (x) { return x.id === forcedId; })[0] || null;
    if (ev) {
      var foundIdx = list.indexOf(ev);
      settings.routeCursor[route] = (foundIdx + 1) % list.length;
    } else {
      ev = list[cursor % list.length];
      settings.routeCursor[route] = (cursor + 1) % list.length;
    }
    if (!Array.isArray(settings.memories)) settings.memories = [];
    var mem = '【' + routeLabel(route) + '路线】' + ev.title + '：' + String(ev.text).slice(0, 54);
    if (settings.memories.indexOf(mem) < 0) { settings.memories.push(mem); if (settings.memories.length > 30) settings.memories.shift(); }
    save(LS.set, settings);
    stats.mood = Math.max(0, Math.min(100, (Number(stats.mood) || 0) + (ev.mood || 0)));
    stats.desire = Math.max(0, Math.min(200, (Number(stats.desire) || 0) + (ev.desire || 0)));
    if (ev.favor) addFavor(ev.favor);
    save(LS.stats, stats);
    showStory(routeLabel(route) + '路线・' + ev.title, ev.text + '\n\n（心情 +' + ev.mood + ' · 性欲 +' + ev.desire + ' · 好感 +' + ev.favor + '）');
    addLog('ROUTE', routeLabel(route) + '路线事件：' + ev.title);
    try { applyInteractionEffects(route === 'lover' ? { energy: -2, trust: 3, possess: 5 } : { energy: 2, trust: 5, possess: 1 }, routeLabel(route) + '路线・' + ev.title); } catch (e) {}
    refreshStats();
    try { renderRouteState(); hubSyncUI(); } catch (e) {}
    return ev;
  }
  function renderRouteState() {
    var el = $('#routeState'); if (!el) return;
    var route = currentRoute();
    var idx = settings.routeCursor && settings.routeCursor[route] ? settings.routeCursor[route] : 0;
    var total = route ? (ROUTE_EVENTS[route] || []).length : 0;
    if (route === 'lover') el.textContent = '路线：恋人（已告白）· 恋爱喜剧独占欲模式 · 已触发进度 ' + idx + '/' + total + '；可点「触发路线事件」或聊天里 /route';
    else if (route === 'zhiyin') el.textContent = '路线：知音（100000 未知音）· 最懂彼此的知音模式 · 已触发进度 ' + idx + '/' + total + '；可点「触发路线事件」或聊天里 /route';
    else el.textContent = '路线：未进入（好感 10000 可告白进入恋人线；100000 未知音则进入知音线）';
  }
  function buildDaySchedule(date) {
    var d = date ? new Date(date) : new Date();
    var day = d.getDay();
    var arcadeDay = (day === 2 || day === 6);
    var blocks = [
      { from: 0, to: 7, loc: 'home', label: '睡觉 / 服务器待机' },
      { from: 7, to: 10, loc: 'home', label: '泡红茶 / 3D 打印' },
      { from: 10, to: 12, loc: arcadeDay ? 'arcade' : 'park', label: arcadeDay ? '早场音游' : '公园晒太阳' },
      { from: 12, to: 15, loc: 'cafe', label: '红茶馆喝红茶' },
      { from: 15, to: 18, loc: arcadeDay ? 'arcade' : 'home', label: arcadeDay ? '音游对战' : '调试服务器' },
      { from: 18, to: 21, loc: arcadeDay ? 'arcade' : 'street', label: arcadeDay ? '晚间音游' : '下北沢散步' },
      { from: 21, to: 24, loc: 'home', label: '喝红茶 / 打游戏' }
    ];
    blocks.forEach(function (b) { b.arcadeDay = arcadeDay; b.day = day; });
    return blocks;
  }
  function scheduleLocName(id) {
    if (localMap && Array.isArray(localMap.locations)) {
      var hit = localMap.locations.filter(function (l) { return l.id === id; })[0];
      if (hit) return hit.name;
    }
    var names = { home: '野獃邸', arcade: '街机厅', park: '街角公园', cafe: '红茶馆', street: '下北沢の街角', lovehotel: 'Love Hotel', restroom: '公厕单间', onsen: '温泉旅馆' };
    return names[id] || id;
  }
  function scheduleFor(date) {
    var d = date ? new Date(date) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var blocks = buildDaySchedule(d);
    var h = d.getHours() + d.getMinutes() / 60;
    var cur = blocks.filter(function (b) { return h >= b.from && h < b.to; })[0] || blocks[0];
    var idx = blocks.indexOf(cur);
    var nxt = blocks[(idx + 1) % blocks.length];
    var y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return {
      day: y + '-' + m + '-' + day, weekday: d.getDay(), arcadeDay: !!cur.arcadeDay,
      from: cur.from, to: cur.to, label: cur.label, locationId: cur.loc, locationName: scheduleLocName(cur.loc),
      next: nxt ? { from: nxt.from, to: nxt.to, label: nxt.label, locationId: nxt.loc, locationName: scheduleLocName(nxt.loc) } : null,
      slotKey: y + '-' + m + '-' + day + '|' + cur.from + '|' + cur.loc
    };
  }
  function renderScheduleLine() {
    var el = $('#senpaiScheduleLine'); if (!el) return;
    var sc = scheduleFor();
    function pad2(n) { return String(n).padStart(2, '0'); }
    var syncNow = stats.senpaiSync && stats.senpaiSync.until > Date.now();
    var sLoc = syncNow ? (mapLocById(stats.senpaiSync.locId) || mapLocById(stats.senpaiLocId)) : null;
    var line = (syncNow && sLoc) ? ('先輩現在：' + sLoc.name + '（' + (stats.senpaiSync.reasonLabel || '同行') + '） ｜ 日程：') : '';
    line += '先輩现在更可能在：' + sc.locationName + '（' + pad2(sc.from) + ':00-' + pad2(sc.to) + ':00 · ' + sc.label + (sc.arcadeDay ? ' · 音游日' : '') + '）';
    if (sc.next) line += ' ｜ 下一站：' + sc.next.locationName + '（' + pad2(sc.next.from) + ':00-' + pad2(sc.next.to) + ':00）';
    if (currentRoute()) line += ' ｜ ' + routeLabel() + '路线';
    var scw = weatherFor();
    line += ' ｜ 天气：' + scw.name + ' ' + scw.temp + '°C';
    el.textContent = line;
  }
  function triggerScheduleEncounter(opts) {
    if (!requireModelConnected()) return { ok: false, error: 'model not connected' };
    opts = opts || {};
    var sc = scheduleFor(opts.date);
    if (!localMap || !Array.isArray(localMap.locations)) { toast('本地地图尚未建设'); return { ok: false, error: 'map not ready' }; }
    var loc = localMap.locations.filter(function (l) { return l.id === sc.locationId; })[0];
    if (!loc) { toast('先輩现在更可能在「' + sc.locationName + '」，但当前地图里没有这个地点'); return { ok: false, error: 'location missing', locationId: sc.locationId }; }
    var already = settings.lastScheduleEncounter === sc.slotKey;
    var wasThere = localMap.current === loc.id;
    if (!wasThere) {
      if (mapAdjacentIds(localMap.current).indexOf(loc.id) >= 0) mapMoveTo(loc.id);
      else { toast('先輩现在更可能在「' + loc.name + '」；从当前位置沿路径过去偶遇吧'); return { ok: false, moved: false, locationId: loc.id, locationName: loc.name }; }
    }
    if (already && !opts.force) { toast('这个时段已经和先輩偶遇过了'); return { ok: true, already: true, locationId: loc.id, locationName: loc.name }; }
    settings.lastScheduleEncounter = sc.slotKey; save(LS.set, settings);
    var route = currentRoute();
    var title = '偶遇・' + loc.name;
    var text;
    if (route === 'lover') text = '先輩在' + loc.name + '靠窗的位置朝你招手。你刚坐下，她就自然地把红茶推过来：「後輩、今日は一緒に帰ろうね。」\n（恋人路线 · 先輩的心情明显变好了。）';
    else if (route === 'zhiyin') text = '先輩在' + loc.name + '戴着耳机，看见你就把另一边分给你：「ちょうどいいところに来たね。……後輩と一緒だと、静かな場所も退屈しない。」\n（知音路线 · 不用多说什么，彼此都懂。）';
    else text = '先輩抬头看见你，笑着挥了挥手：「後輩、こんなところで何してるの？……まあ、会えたからいいか。」\n（地点日程偶遇 · 当前时段 ' + sc.label + '）';
    addFavor(3);
    stats.mood = Math.max(0, Math.min(100, (Number(stats.mood) || 0) + 4));
    save(LS.stats, stats);
    showStory(title, text);
    addLog('SCHEDULE', '地点日程偶遇：' + loc.name + '（' + sc.label + ' · ' + sc.from + '-' + sc.to + '）');
    try { applyInteractionEffects({ energy: -1, trust: 2, possess: route === 'lover' ? 4 : 1 }, '偶遇・' + loc.name); } catch (e) {}
    refreshStats(); renderScheduleLine();
    return { ok: true, locationId: loc.id, locationName: loc.name, slot: sc.slotKey, route: route, already: false };
  }
  window.YJSP_V32 = {
    createInvite: createSenpaiInvite,
    acceptInvite: acceptSenpaiInvite,
    declineInvite: declineSenpaiInvite,
    pendingInvite: function () { return stats.autoInvite ? JSON.parse(JSON.stringify(stats.autoInvite)) : null; },
    milestone: function () { return stats.lastMilestone || null; },
    achievements: function () { return ACHIEVEMENTS.map(function (a) { return a.id; }); },
    inviteDefs: function () { return INVITE_DEFS.map(function (d) { return d.actionId; }); }
  };
  window.YJSP_V33 = {
    weather: function () { return weatherFor(); },
    weatherAt: function (d) { return weatherFor(d); },
    setWeather: function (id) { return setWeatherOverride(id); },
    weatherLocEffect: weatherLocEffect,
    weatherStopMult: function (loc) { return weatherStopMult(loc); },
    weatherDefs: function () { return Object.keys(WEATHER_DEFS); },
    gifts: function () { return GIFT_CATALOG.map(function (g) { return { id: g.id, name: g.name, price: g.price, tag: g.tag, tagName: GIFT_TAGS[g.tag] || g.tag, love: !!g.love, dislike: !!g.dislike, fx: g.fx }; }); },
    buyGift: buyGift,
    giveGift: giveGift,
    wallet: function () { return { yen: Number(stats.yen) || 0, gifts: JSON.parse(JSON.stringify(stats.gifts || {})), giftStats: JSON.parse(JSON.stringify(stats.giftStats || {})), dailyAllowance: stats.dailyAllowance || null }; },
    refreshDaily: function () { return refreshDaily(true); },
    autoPlan: autoPlanDateStops,
    plan: function () { return (Array.isArray(stats.datePlan) ? stats.datePlan.slice() : []); },
    addStop: addDateStop,
    clearPlan: clearDatePlan,
    autoFillPlan: autoFillDatePlan,
    startDate: startDate,
    endDate: endDate,
    goNext: dateGoNextStop,
    dateState: function () { return stats.date ? JSON.parse(JSON.stringify(stats.date)) : null; },
    lastDateSummary: function () { return stats.lastDateSummary ? JSON.parse(JSON.stringify(stats.lastDateSummary)) : null; },
    achievements: function () { return ACHIEVEMENTS.map(function (a) { return a.id; }); },
    sexGate: function () { return { setting: sexAllowedSetting(), effective: sexAllowedNow(), intimacy: canIntimacy(), packReady: adultPackReady() }; },
    setSexAllowed: setSexAllowed,
    startSex: startSexEvent,
    casualCheck: casualIntimacyCheck,
    adultBlock: adultContentBlock,
    tryLust: function () { try { enterLustState(); } catch (e) {} return stats.lust ? JSON.parse(JSON.stringify(stats.lust)) : null; },
    sexGet: function () { return stats.sex ? JSON.parse(JSON.stringify(stats.sex)) : null; },
    sexLibGet: function () { return JSON.parse(JSON.stringify(sexLib)); },
    sexStep: sexStep, sexFinish: finishSexEvent, sexResetLib: resetSexLibrary, sexRenderLib: renderSexLibrary
  };
  window.YJSP_V34 = {
    syncMapTo: syncMapTo,
    syncSenpaiTo: syncSenpaiTo,
    syncActivityVenue: syncActivityVenue,
    syncActionVenue: syncActionVenue,
    syncSenpaiActivity: syncSenpaiActivity,
    syncFromConversation: syncFromConversation,
    detectPlaceIntent: detectPlaceIntent,
    venueForActivity: function (a) { var v = venueForActivity(a); return v ? { id: v.id, name: v.name, type: v.type } : null; },
    venueForAction: function (id, act) { var v = venueForAction(id, act); return v ? { id: v.id, name: v.name, type: v.type } : null; },
    planVenue: function (types) { var v = pickVenueFor(types); return v ? { id: v.id, name: v.name, type: v.type } : null; },
    placeFromText: function (text, who) { var h = detectPlaceIntent(text, who || 'user'); return h ? { id: h.loc.id, name: h.loc.name, why: h.why, kind: h.kind } : null; },
    resolveLocation: function (arg) { var l = resolveLocationArg(arg); return l ? { id: l.id, name: l.name, type: l.type } : null; },
    clearSenpaiSync: clearSenpaiSync,
    rebuildDefaultMap: rebuildDefaultMapWorld,
    state: function () {
      return {
        current: localMap ? localMap.current : '', currentName: mapCurrent() ? mapCurrent().name : '',
        senpaiLocId: stats.senpaiLocId || '', senpaiName: (mapLocById(stats.senpaiLocId) || {}).name || '',
        senpaiSync: stats.senpaiSync ? JSON.parse(JSON.stringify(stats.senpaiSync)) : null,
        lastMapSync: stats.lastMapSync ? JSON.parse(JSON.stringify(stats.lastMapSync)) : null,
        lastLocationEvent: stats.lastLocationEvent || '', activity: stats.activity || '', activityDisplay: activityDisplayName(stats.activity),
        summary: mapSyncSummary()
      };
    },
    prompt: function () { return chatSystemPrompt(''); },
    mapSummary: mapSyncSummary
  };
  window.YJSP_V35 = {
    outfits: function () { return Object.keys(OUTFIT_DEFS).map(function (k) { var d = OUTFIT_DEFS[k]; return { id: k, name: d.name, typeLabel: d.typeLabel, desc: d.desc, scenes: d.scenes, perMin: d.perMin, switchFx: d.switchFx, mods: d.mods }; }); },
    current: function () { var id = currentAvatarId(), p = outfitPartsOf(id) || {}; return { id: id, name: outfitFullName(id), outfit: p.outfit || '', kind: p.kind || '' }; },
    autoTarget: autoOutfitForContext,
    maybeAuto: maybeAutoOutfit,
    changeAvatar: changeAvatar,
    setAvatar: setAvatar,
    setAuto: setOutfitAuto,
    applyFx: applyOutfitFx,
    mods: outfitMods,
    passive: outfitPassiveText,
    modsText: outfitModsText,
    applyInteractionEffects: applyInteractionEffects,
    lastOutfit: function () { return stats.lastOutfit ? JSON.parse(JSON.stringify(stats.lastOutfit)) : null; },
    expansionSummary: expansionSummary,
    readExpansion: readExpansionPack,
    apkBudgetBytes: APK_BUDGET_BYTES,
    addTerrainOverlay: function (cx, cz, size) {
      var sc = new THREE.Scene();
      var r = map3dAddTerrainOverlay(sc, cx || 0, cz || 0, size || 40);
      var m = sc.children[0];
      return { added: r, vertices: m && m.geometry && m.geometry.attributes.position ? m.geometry.attributes.position.count : 0, colors: m && m.geometry && m.geometry.attributes.color ? m.geometry.attributes.color.count : 0, indices: m && m.geometry && m.geometry.index ? m.geometry.index.count : 0 };
    },
    terrainOverlay: function () { return !!(window.__map3d && window.__map3d.terrainOverlay); },
    state: function () { return { id: currentAvatarId(), name: outfitFullName(currentAvatarId()), auto: settings.outfitAuto !== false, mods: outfitMods(), lastOutfit: stats.lastOutfit || null, fxAt: stats.outfitFxAt || {} }; }
  };
  window.YJSP_VN = {
    speedKey: vnSpeedKey, cps: vnCps, meta: vnSpeedText, setSpeed: setSubtitleSpeed,
    say: function (title, text, source) { return vnSayStory(title, text, source || 'api'); },
    sayStory: vnSayStory, sayDialogue: vnSayDialogue, pagesFromStory: vnPagesFromStory,
    sayAction: vnSayAction, sayChat: vnSayChat,
    next: vnNext, restoreLatest: vnRestoreLatest,
    state: function () {
      return {
        pages: vnState.pages.length, index: vnState.index, typing: vnState.typing, shown: vnState.shown,
        chars: vnState.chars.length, title: vnState.title, source: vnState.source,
        speaker: (vnState.pages[vnState.index] || {}).who || '', pageDone: vnState.pageDone,
        all: vnState.pages.map(function (p) { return { who: p.who, text: p.text }; }),
        text: (typeof document !== 'undefined' && document.querySelector('#vnText')) ? document.querySelector('#vnText').textContent : ''
      };
    }
  };
  window.YJSP_V37 = {
    festivalDefs: function () { return FESTIVAL_DEFS.map(function (f) { return { id: f.id, name: f.name, dates: f.dates.slice(), outfit: f.outfit, giftName: f.giftName }; }); },
    festivalForDate: function (ds) { return festivalForDate(new Date(ds + 'T12:00:00')); },
    current: currentFestival, setTestDate: setFestivalTestDate, brief: festivalBriefText, state: festivalState,
    claimGift: claimFestivalGift, startDate: startFestivalDate, dress: festivalDress, omikuji: festivalOmikuji,
    dateBranches: DATE_BRANCHES, chooseBranch: chooseDateBranch, memories: function () { return (stats.dateMemories || []).slice(); },
    wish: senpaiWishForToday, wishSend: giftWishSend, setWishOverride: function (id) { stats.wishOverride = id || null; save(LS.stats, stats); return id || null; },
    chatContext: chatContextSummary, chatCtxAction: handleChatContextAction, renderChatCtx: renderChatContext, chatRecommend: chatRecommendedActivity,
    homewearFantasy: maybeHomewearFantasy, fantasies: function () { return HOMEWEAR_FANTASIES.map(function (f) { return { id: f.id, fx: f.fx }; }); }, clearFantasyCooldown: function () { stats.homewearFantasyAt = 0; save(LS.stats, stats); }
  };
  window.YJSP_V38 = {
    actions: function () { return INTIMATE_ACTIONS; }, modes: actionModeMap, tier: lustTier, state: lustPlayState,
    onSensitive: lustOnSensitiveTouch, start: lustStart, tick: lustTick, respond: lustRespondContinue, render: renderLustProgression,
    unlocked: function () { try { return lustUnlockedActions(Date.now()).map(function (a) { return a.id; }); } catch (e) { return []; } },
    setDesire: function (v) { stats.desire = clampDesire(Number(v) || 0); save(LS.stats, stats); refreshStats(); return stats.desire; },
    orgasm: lustTryOrgasm, scheduleTick: scheduleLustTick, countdown: startLustCountdown
  };
  window.YJSP_V318 = {
    bandAccents: function () { return Object.assign({}, BAND_ACCENTS); },
    dateScene: function () { var el = $('#dateSceneImg'); return el ? { src: el.getAttribute('src') || '', visible: getComputedStyle(el).display !== 'none' } : null; },
    renderDate: renderDateExtras
  };
  window.YJSP_V319 = {
    scenes: function () { return JSON.parse(JSON.stringify(LOCATION_SCENE_MAP)); },
    accents: function () { return Object.assign({}, MUSIC_LOCATION_ACCENTS); },
    livePhases: function () { return LIVE_PHASES.map(function (p) { return { id: p.id, label: p.label }; }); },
    livePhase: function () { return livePhaseInfo(stats.liveShow); },
    recordDaily: recordDailyListen, vintageDaily: vintageDailyTry,
    theaterPlays: function () { return THEATER_PLAYS.map(function (p) { return { id: p.id, name: p.name, genre: p.genre, accent: p.accent, desc: p.desc, acts: p.acts.map(function (a) { return a.title; }), reward: p.reward }; }); },
    theaterStart: startTheaterShow, theaterNext: advanceTheaterRun,
    theaterState: function () { return stats.theaterRun ? JSON.parse(JSON.stringify(stats.theaterRun)) : null; },
    streetPass: function () { var mc = ensureMusicCollection(), sp = ensureStreetPass(mc); return { date: sp.date, stamps: Object.keys(sp.stamps), count: streetPassCount(mc), claimed: !!sp.claimed }; },
    renderMusic: renderMusicSceneCard
  };
  window.YJSP_V320 = {
    commissions: commissionState, commissionDefs: function () { return JSON.parse(JSON.stringify(COMMISSION_DEFS)); },
    claimCommission: commissionClaim, incrementCommission: commissionIncrement,
    bandLevels: function () { return BAND_LEVELS.map(function (x) { return { level: x.level, fans: x.fans, title: x.title }; }); },
    bandLevel: bandLevelInfo,
    cheerStyles: function () { return LIVE_CHEER_KEYS.map(function (k) { var x = LIVE_CHEER_STYLES[k]; return { id: x.id, label: x.label, desc: x.desc, fx: x.fx, energy: x.energy || 0 }; }); },
    setCheerStyle: setLiveCheerStyle,
    toggleRecordPlay: toggleRecordPreview, recordPlayer: recordPreviewState,
    collectionWall: function () {
      var mc = ensureMusicCollection();
      return { records: Object.keys(mc.records), vintage: Object.keys(mc.vintage), listenLog: (mc.listenLog || []).slice(), vintageMilestones: Object.keys(mc.vintageMilestones || {}), lastTheater: mc.lastTheater || null, lastTicket: mc.lastTicket || null, lastPlayedRecord: mc.lastPlayedRecord || null, bands: MUSIC_BANDS.map(function (b) { return bandLevelInfo(b.id); }) };
    },
    mapMeta: function () {
      var w = defaultMapWorld(), venues = {};
      ['livehouse', 'record', 'vintage', 'theater'].forEach(function (id) {
        var l = w.locations.filter(function (x) { return x.id === id; })[0];
        venues[id] = l ? { sceneId: l.sceneId, musicVenue: l.musicVenue, accent: l.accent, dailyHint: l.dailyHint, modelStyle: l.modelStyle } : null;
      });
      return { dataVersion: w.dataVersion, features: (w.features || []).slice(), venues: venues, locationCount: w.locations.length };
    },
    modelInfo: function (id) {
      var loc = mapLocById(id); if (!loc) return null;
      var g = map3dModel(loc), types = {};
      g.children.forEach(function (ch) { var t = (ch && ch.geometry && ch.geometry.type) || 'group'; types[t] = (types[t] || 0) + 1; });
      return { id: id, type: loc.type, modelStyle: loc.modelStyle || '', children: g.children.length, types: types };
    }
  };
  window.YJSP_V322 = {
    mapWorld: function () { return JSON.parse(JSON.stringify(defaultMapWorld())); },
    mapLayout: function () {
      var w = defaultMapWorld(), xs = w.locations.map(function (l) { return l.x; }), ys = w.locations.map(function (l) { return l.y; }), rots = {};
      w.locations.forEach(function (l) { rots[String(l.rot || 0)] = true; });
      return { dataVersion: w.dataVersion, revision: w.revision, layoutVersion: w.layoutVersion, layout: w.layout, features: w.features.slice(), locationCount: w.locations.length, edgeCount: w.edges.length, xMin: Math.min.apply(null, xs), xMax: Math.max.apply(null, xs), yMin: Math.min.apply(null, ys), yMax: Math.max.apply(null, ys), rotations: Object.keys(rots).length };
    },
    isOldLayout: isOldDefaultMapLayout, upgradeLayout: upgradeDefaultMapLayout
  };
  window.YJSP_V323 = {
    districts: function () { return JSON.parse(JSON.stringify(MAP_DISTRICTS)); },
    locations: function () {
      var w = defaultMapWorld();
      return w.locations.map(function (l) { var d = mapDistrictOf(l); return { id: l.id, name: l.name, subName: d.subName || l.subName || '', displayName: l.name + (d.subName ? '「' + d.subName + '」' : ''), district: l.district, districtName: d.name, districtColor: d.color, districtDesc: d.desc }; });
    },
    exploration: function () { var ex = ensureMapExplored(); return { total: mapExploredTotal(), count: mapExploredCount(), visited: Object.keys(ex), current: localMap ? localMap.current : '', currentDistrict: localMap ? mapDistrictOf(mapCurrent()).name : '' }; },
    nextUnexplored: function () { var l = mapNextUnexplored(); return l ? { id: l.id, name: l.name, district: mapDistrictOf(l).name } : null; },
    exploreNext: exploreNextLocation,
    nearby: function () { var cur = mapCurrent(); if (!cur) return []; return mapAdjacentIds(cur.id).map(function (id) { var l = mapLocById(id); return l ? { id: l.id, name: l.name, district: mapDistrictOf(l).name, distanceM: mapDistanceMeters(cur, l) } : null; }).filter(Boolean).sort(function (a, b) { return a.distanceM - b.distanceM; }); },
    modelChildren: function (id) { var l = (localMap && mapLocById(id)) || defaultMapWorld().locations.filter(function (x) { return x.id === id; })[0]; if (!l) return 0; var g = map3dModel(l); return g.children.length; }
  };
  window.YJSP_V324 = {
    roadClasses: function () { return JSON.parse(JSON.stringify(ROAD_CLASSES)); },
    roads: mapRoadList,
    edgeInfo: mapEdgeRoadInfo,
    route: mapWeightedPath,
    previewRoute: previewMapRoute,
    goRoute: goPreviewedMapRoute,
    routeState: mapRouteState,
    envState: mapEnvState,
    envPalettes: function () { return Object.keys(MAP_ENV_PALETTES).map(function (k) { var p = MAP_ENV_PALETTES[k]; return { id: k, name: p.name, night: p.night }; }); },
    weatherEnv: function () { return JSON.parse(JSON.stringify(WEATHER_ENV)); },
    applyEnv: function (force) { return map3dApplyEnvironment(force !== false); },
    particles: function () { var P = map3d && map3d.particles; return P ? { type: P.type, count: P.count } : null; },
    envSceneInfo: function () { return { hasScene: !!(map3d && map3d.scene), hasSky: !!(map3d && map3d.envSky), hasLights: !!(map3d && map3d.lights), hasLamps: !!(map3d && map3d.envLamps), hasParticles: !!(map3d && map3d.particles), particleType: map3d && map3d.particles ? map3d.particles.type : '', particleCount: map3d && map3d.particles ? map3d.particles.count : 0 }; }
  };
  window.YJSP_V325 = {
    viewState: function () {
      var m2 = map3d.map2d || { scale: 1, ox: 0, oy: 0 };
      return { mode: map3d.mode, theta: map3d.theta, phi: map3d.phi, radius: map3d.radius, target: map3d.target ? { x: map3d.target.x, y: map3d.target.y, z: map3d.target.z } : null, map2d: { scale: m2.scale, ox: m2.ox, oy: m2.oy }, inertia: !!map3d.inertia, inertia2d: !!map3d.inertia2d, dragging: !!map3d.dragging, pointers: Object.keys(map3d.pointers || {}).length, suppressClickUntil: map3d.suppressClickUntil || 0 };
    },
    resetView: function () { map3dResetView(); return window.YJSP_V325.viewState(); },
    pan: function (dx, dy) { map3dPan(dx, dy); return map3d.target ? { x: map3d.target.x, y: map3d.target.y, z: map3d.target.z } : null; },
    zoom2dAt: function (f, x, y) { map2dZoomAt(f, x, y); return window.YJSP_V325.viewState(); },
    clamp2d: function () { map2dClampPan(); return window.YJSP_V325.viewState(); }
  };
  window.YJSP_V326 = {
    modelVersion: 2,
    textureKinds: ['plain', 'brick', 'wood', 'roof', 'plaster', 'stone', 'foliage', 'water', 'sand', 'fabric', 'metal', 'glass', 'dirt', 'neon', 'tile', 'asphalt'],
    atlasInfo: function () { var t = map3dAtlasTexture(); return { width: t.image.width, height: t.image.height, kinds: MAP_ATLAS_KINDS.slice(), cachedTextures: Object.keys(map3dTexCache) }; },
    modelStats: function (id) {
      var l = (localMap && mapLocById(id)) || defaultMapWorld().locations.filter(function (x) { return x.id === id; })[0];
      if (!l) return null;
      var g = map3dModel(l), vertices = 0, triangles = 0, meshes = 0, kinds = {}, mats = {};
      g.traverse(function (o) {
        if (!o.isMesh || !o.geometry) return;
        meshes++; var pa = o.geometry.attributes.position; if (pa) vertices += pa.count;
        var ix = o.geometry.index; triangles += ix ? Math.floor(ix.count / 3) : (pa ? Math.floor(pa.count / 3) : 0);
        var mat = o.material, k = (mat && mat.userData && mat.userData.atlasKind) || 'plain'; kinds[k] = (kinds[k] || 0) + 1;
        if (mat && mat.map) mats.textured = (mats.textured || 0) + 1; else mats.plain = (mats.plain || 0) + 1;
      });
      g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); }); else o.material.dispose(); } });
      return { id: l.id, vertices: vertices, triangles: triangles, meshes: meshes, kinds: Object.keys(kinds), kindCounts: kinds, textured: mats.textured || 0, plain: mats.plain || 0 };
    },
    totalModelStats: function () {
      var out = { vertices: 0, triangles: 0, meshes: 0, textured: 0, plain: 0, kinds: {}, locations: 0 };
      defaultMapWorld().locations.forEach(function (l) { var st = window.YJSP_V326.modelStats(l.id); if (!st) return; out.locations++; out.vertices += st.vertices; out.triangles += st.triangles; out.meshes += st.meshes; out.textured += st.textured; out.plain += st.plain; st.kinds.forEach(function (k) { out.kinds[k] = (out.kinds[k] || 0) + 1; }); });
      return out;
    },
    isOldModel: isOldDefaultModelMap,
    bakedInspect: function (cid) {
      cid = cid || 'g_0_0'; var m = mapBakedLoad(cid); if (!m) return null;
      var mm = m.material || {};
      return { format: m.userData.bakedFormat || '', hasUv: !!(m.geometry && m.geometry.attributes && m.geometry.attributes.uv), mapWidth: mm.map && mm.map.image ? mm.map.image.width : 0, mapHeight: mm.map && mm.map.image ? mm.map.image.height : 0, vertexColors: !!mm.vertexColors, vertices: m.geometry.attributes.position ? m.geometry.attributes.position.count : 0, indexCount: m.geometry.index ? m.geometry.index.count : 0, ranges: m.userData.bakedRanges ? m.userData.bakedRanges.length : 0 };
    }
  };
  window.YJSP_V327 = {
    tabAccents: function () { return Object.assign({}, TAB_ACCENTS); },
    tabContext: function () {
      var box = $('#tabContext');
      return { tab: currentTab, active: box ? box.getAttribute('data-active') : '', accent: box ? box.style.getPropertyValue('--ctx-accent') : '', chips: box ? [].map.call(box.querySelectorAll('.ctx-chip'), function (b) { return { label: b.textContent, active: b.classList.contains('active'), kind: b.getAttribute('data-ctx-kind'), arg: b.getAttribute('data-ctx-arg') }; }) : [] };
    },
    terminal: function () { return { cwd: termCwd, history: termHistory.slice(), lastExit: termLastExit, lastMs: termLastMs, consoleFilter: consoleFilter, consoleSearch: consoleSearch, taskAuto: taskAutoOn(), hubGroup: hubGroupFilter, toolsMode: toolsMode, resTab: currentResTab }; },
    colorTokens: function () {
      var cs = getComputedStyle(document.documentElement), out = {};
      ['--sec-home', '--sec-resources', '--sec-map', '--sec-tools', '--sec-settings', '--ok', '--warn', '--danger', '--info', '--adult'].forEach(function (k) { out[k] = cs.getPropertyValue(k).trim(); });
      return out;
    }
  };
  window.YJSP_V328 = {
    quality: mapQualityState,
    setQuality: function (mode) { var r = setMapQuality(mode); return r && r.ok ? r.state : r; },
    qualityModes: function () { return Object.keys(MAP_QUALITY_PRESETS).map(function (k) { var p = MAP_QUALITY_PRESETS[k]; return { id: p.id, label: p.label, tileGrid: p.tileGrid, particleScale: p.particleScale, lampStep: p.lampStep }; }); },
    pinchFactor: mapPinchRadiusFactor,
    lodPack: function () { var p = mapLodPackInfo(); return p ? { totalTiles: p.totalTiles, worldTilesX: p.worldTilesX, shards: p.shardInfos.length, tileSize: p.tileSize } : null; },
    lodLocate: function (tx, ty) { var p = mapLodPackInfo(); if (!p) return null; var l = mapLodLocateTile(p, tx, ty); return l ? { tx: l.tx, ty: l.ty, shard: l.shardIndex, file: l.file, offset: l.offset, length: l.length, g: l.g } : null; },
    lodBuildTest: function () { var g = mapLodBuildGrid(0, 0, 40); return g.ok ? { ok: true, grid: g.grid, tiles: g.tiles, vertices: g.vertices, triangles: g.triangles, bytesRead: g.bytesRead, readCalls: g.readCalls, cacheHits: g.cacheHits, shards: g.shards, startX: g.startX, startY: g.startY, gridDim: g.gridDim, span: g.span } : { ok: false, error: g.error, grid: g.grid }; },
    lodClearCache: mapLodClearCache,
    lodState: function () { return Object.assign({}, mapLodState); },
    particleScale: mapQualityParticleScale,
    fps: function () { return mapFps; },
    perfText: function () { var e = $('#mapPerfLine'); return e ? e.textContent : ''; }
  };
  window.YJSP_V330 = {
    format: 'yjsp-migration-v1',
    storageKeys: function () { return MIGRATION_STORAGE_KEYS.slice(); },
    summary: function () {
      var s = migrationCollectSelf(), p = migrationCollectPrefs();
      return { selfFiles: s.files.length, selfSkipped: s.skipped.length, prefsKeys: Object.keys(p.values).length, keys: Object.keys(p.values) };
    },
    exportPackage: exportMigrationPackage,
    importPackage: importMigrationPackage,
    importBase64: function (b64) { return importMigrationPackage(b64); },
    importFile: importMigrationFile,
    last: function () { return window.__migrationLast ? JSON.parse(JSON.stringify(window.__migrationLast)) : null; }
  };
  window.YJSP_V321 = {
    scenes: function () { return JSON.parse(JSON.stringify(LOCATION_SCENE_MAP)); },
    sceneCount: function () { return GALLERY_DATA.event.length; },
    locationSceneMeta: function () {
      var w = defaultMapWorld(), out = {};
      ['home', 'cafe', 'park', 'arcade'].forEach(function (t) {
        var l = w.locations.filter(function (x) { return x.type === t; })[0];
        out[t] = l ? (l.sceneId || '') : '';
      });
      return out;
    },
    bandBgm: function () { return Object.assign({}, BAND_BGM_TRACKS); },
    termComplete: termCompleteInput,
    termAnsiWrite: function (text) { termWrite(text, 'out'); return true; }
  };
  window.YJSP_V317 = {
    showStory: showStory, sceneForLoc: sceneImageForLocId,
    toggleBgm: toggleLiveShowBgm, bgmState: function () { return { on: liveShowBgmOn, track: stats.liveShow ? stats.liveShow.bgmTrack || '' : '', hasAudio: !!liveShowAudio }; },
    stopBgm: stopLiveShowBgm, storyImg: function () { var el = $('#storyImg'); return el ? { src: el.getAttribute('src') || '', visible: getComputedStyle(el).display !== 'none' } : null; }
  };
  window.YJSP_V316 = {
    locations: LOCATION_SCENE_MAP, current: function () { var sc = currentLocationScene(); return sc ? { loc: sc.loc.id, idx: sc.idx, id: sc.item.id, img: sc.item.img, name: sc.item.name } : null; },
    renderMapScene: renderMapScene, openScene: openCurrentScene
  };
  window.YJSP_V315 = {
    gallery: function () { return JSON.parse(JSON.stringify(GALLERY_DATA)); },
    eventCount: function () { return GALLERY_DATA.event.length; }
  };
  window.YJSP_V314 = {
    postStream: postJsonStream,
    parseLine: null,
    hasStreamBridge: function () { return !!(Bridge && Bridge.httpPostStream); },
    waiters: function () { return Object.keys(streamWaiters).length; }
  };
  window.YJSP_V312 = {
    lyrics: function () { return JSON.parse(JSON.stringify(MUSIC_LYRICS)); },
    sets: ownedMusicSets, setDefs: function () { return MUSIC_SETS.map(function (x) { return Object.assign({}, x); }); },
    hasSet: hasMusicSet, photo: takeShowPhoto, buySigned: buySignedRecord,
    tickets: function () { var mc = ensureMusicCollection(); return { count: mc.tickets, last: mc.lastTicket ? JSON.parse(JSON.stringify(mc.lastTicket)) : null }; },
    photos: function () { var mc = ensureMusicCollection(); return JSON.parse(JSON.stringify(mc.photos)); },
    fans: function () { var mc = ensureMusicCollection(); return { total: mc.totalFans, bands: JSON.parse(JSON.stringify(mc.bandFans)), seen: Object.keys(mc.seenBands) }; }
  };
  window.YJSP_V311 = {
    bands: function () { return MUSIC_BANDS.map(function (b) { return { id: b.id, name: b.name, genre: b.genre, songs: b.songs.slice() }; }); },
    records: function () { return RECORD_CATALOG.map(function (r) { return Object.assign({}, r); }); },
    vintage: function () { return VINTAGE_CATALOG.map(function (v) { return Object.assign({}, v); }); },
    collection: ensureMusicCollection, startShow: startLiveShow, advanceShow: advanceLiveShow, buy: buyMusicItem,
    state: function () { return stats.liveShow ? JSON.parse(JSON.stringify(stats.liveShow)) : null; },
    weatherSynergy: weatherPlaceSynergy, render: renderMusicSceneCard
  };
  window.YJSP_V310 = {
    nextSteps: suggestNextSteps, runNextStep: runNextStep, renderNextSteps: renderNextSteps,
    askLast: askAboutLastAction, synergy: outfitSceneSynergy, lastAction: function () { return stats.lastActionResult ? JSON.parse(JSON.stringify(stats.lastActionResult)) : null; },
    finishSex: finishSexEvent, completeOngoing: completeOngoingActivity, ongoing: function () { return stats.ongoing; }
  };
  window.YJSP_V39 = {
    health: modelHealthCheck, exportSave: exportSave, importSave: importSave, exportMap: exportMap, importMap: importMap,
    sanitizeSettings: sanitizeSettingsForExport,
    backupNow: createSaveBackup, backups: listSaveBackups, restoreBackup: restoreSaveBackup, autoBackup: autoBackupOnInit, renderBackups: renderSaveBackups
  };
  window.YJSP_V31 = {
    start: startOngoingActivity,
    tick: tickOngoingActivity,
    endEarly: endOngoingActivityEarly,
    ongoing: function () { return stats.ongoing ? JSON.parse(JSON.stringify(stats.ongoing)) : null; },
    advance: function (mins) { var ms = (Number(mins) || 0) * 60000; if (stats.ongoing) { stats.ongoing.startedAt -= ms; stats.ongoing.endsAt -= ms; stats.ongoing.tickAt -= ms; tickOngoingActivity(Date.now()); } return stats.ongoing ? JSON.parse(JSON.stringify(stats.ongoing)) : null; },
    durationFor: durationForAction,
    durations: function () { return JSON.parse(JSON.stringify(ACTION_DURATION_MIN)); }
  };
  window.YJSP_V30 = {
    runAuto: function (activity, opts) { return runSenpaiAutonomousAction(activity, opts); },
    tick: function () { tickSenpaiState(); },
    forceTick: function () { stats.autoNextAt = 0; tickSenpaiState(); return stats.lastAutoAction || null; },
    lastAuto: function () { return stats.lastAutoAction || null; },
    autoLog: function () { return (stats.autoLog || []).slice(); },
    activityKeys: function () { return Object.keys(ACTIVITY_DEFS || {}); },
    autoKeys: function () { return Object.keys(AUTO_ACTIONS); },
    missing: function () { return Object.keys(ACTIVITY_DEFS || {}).filter(function (k) { return !AUTO_ACTIONS[k]; }); }
  };
  window.YJSP_V28 = {
    moveSenpaiTo: function (id, opts) { return map3dMoveSenpaiTo(id, opts); },
    updateSchedulePosition: function (opts) { return updateSenpaiSchedulePosition(opts); },
    findPath: function (a, b) { return mapFindPath(a, b); },
    arrowState: function () { return { move: map3d.senpaiMove ? JSON.parse(JSON.stringify(map3d.senpaiMove)) : null, world: map3d.senpaiWorld, loc: stats.senpaiLocId, hasArrow: !!map3d.senpaiArrow }; },
    ensureExpansion: function (force) { return ensureDefaultExpansion(force); },
    dialogueIds: function () { return Object.keys(ACTIVITY_DIALOGUES || {}); },
    showDialogue: function (id) { return showActivityDialogue(id); }
  };
  window.YJSP_V27 = {
    scheduleFor: function (d) { return scheduleFor(d); },
    scheduleBlocks: function (d) { return buildDaySchedule(d); },
    triggerScheduleEncounter: triggerScheduleEncounter,
    triggerRouteEvent: triggerRouteEvent,
    summarizeMemory: function () { return summarizeRecentChat(); },
    startConfession: function () { return startConfessionScene({ fromChat: false }); }
  };

  function stageStoryText(fs) {
    if (STAGE_STORIES[fs.index]) return STAGE_STORIES[fs.index];
    return { title: '好感阶段 ' + (fs.index + 1) + '/64 · ' + fs.name, text: '先輩对你的好感进入了新阶段「' + fs.name + '」（♡ ' + formatFavor() + '）。' + (fs.next ? '下一阶段「' + fs.nextName + '」需要好感度 ' + formatFavor(fs.next) + '。' : '已经到达最高阶段。') };
  }
  function checkStageStory() {
    var fs = favorStage();
    if (typeof stats.lastStoryStage !== 'number' || stats.lastStoryStage < 0) { stats.lastStoryStage = fs.index; save(LS.stats, stats); return; }
    if (fs.index > stats.lastStoryStage) {
      stats.lastStoryStage = fs.index;
      var ev = stageStoryText(fs);
      showStory(ev.title, ev.text);
      addLog('STORY', '关系阶段突破：' + (fs.index + 1) + '/64 ' + fs.name);
    }
  }
  function triggerLocationStory(type, placeName) {
    if (!stats.locationStories || typeof stats.locationStories !== 'object') stats.locationStories = {};
    if (stats.locationStories[type]) return false;
    stats.locationStories[type] = true;
    var st = LOCATION_STORIES[type] || LOCATION_STORIES.default;
    showStory('地点物語 · ' + placeName, st);
    return true;
  }

  /* ============================================================
   *  Achievements (2.1.4)
   * ============================================================ */
  var ACHIEVEMENTS = [
    { id: 'first_chat', name: '初次交谈', desc: '第一次和先輩说话' },
    { id: 'favor_1000', name: '小有名气', desc: '好感度达到 1000' },
    { id: 'favor_10000', name: '恋人候补', desc: '好感度达到 10000（恋爱线）' },
    { id: 'favor_100000', name: '百萬の絆', desc: '好感度达到 100000' },
    { id: 'favor_1919810', name: '传说の后辈', desc: '好感度达到 1919810' },
    { id: 'confession', name: '两情相悦', desc: '向先輩表白成功，确立恋人关系' },
    { id: 'zhiyin', name: '知音', desc: '100000 仍未成为恋人；无法恋爱但解锁所有能做的事' },
    { id: 'first_date', name: '初次约会', desc: '和先輩开始第一次约会' },
    { id: 'casual_sex', name: '意外缠绵', desc: '约会结束前临时攻陷先輩' },
    { id: 'sex_first', name: '初次结合', desc: '完成一次与后辈做爱' },
    { id: 'sex_orgasm', name: '绝顶', desc: '让先輩高潮' },
    { id: 'squirt', name: '潮吹', desc: '先輩潮吹' },
    { id: 'creampie', name: '内射', desc: '无套或避孕药下被内射' },
    { id: 'lust_overflow', name: '色欲缠身', desc: '性欲达到常规满值后继续上升' },
    { id: 'lust_floor', name: '衣物摩擦', desc: '无法离开后辈身边，就地高潮' },
    { id: 'lust_solo', name: '独自解决', desc: '让先輩自己去 0721' },
    { id: 'lust_caught', name: '抓包成功', desc: '在私密空间抓到 0721 的先輩' },
    { id: 'lust_help', name: '手伝い', desc: '帮先輩完成 0721' },
    { id: 'touch_intentional', name: '有意触碰', desc: '在一般行动中有意触碰先輩的敏感带' },
    { id: 'touch_accidental', name: '无意触碰', desc: '在一般行动中不经意碰到先輩的敏感带' },
    { id: 'location_first', name: '地点行动', desc: '第一次在地点进行专属行动' },
    { id: 'tarot', name: '塔罗初占', desc: '第一次抽塔罗牌' },
    { id: 'trpg', name: '初次跑团', desc: '第一次开始跑团战役' },
    { id: 'worldbook', name: '世界书', desc: '创建第一条世界书条目' },
    { id: 'card_import', name: '人物卡收藏', desc: '导入一张人物卡' },
    { id: 'no_pregnancy', name: '你该不会是在期待先辈怀孕吧？', desc: '因为怀孕了就不能和后辈SOX，先辈不想让自己怀孕，于是先辈就不会怀孕了，欸嘿~', hidden: true },
    { id: 'ongoing_first', name: '持续活动初体验', desc: '第一次开始一项有持续时间的活动' },
    { id: 'ongoing_10', name: '长久陪伴', desc: '累计完成 10 次持续活动' },
    { id: 'ongoing_300', name: '时光收藏家', desc: '持续活动累计达到 300 分钟' },
    { id: 'invite_accept', name: '先輩の誘い', desc: '接受一次先輩主动发起的活动邀请' },
    { id: 'gift_first', name: '送礼初体验', desc: '第一次给先輩送出礼物' },
    { id: 'gift_loved', name: '送到心坎里', desc: '累计送出 3 件先輩喜爱的礼物' },
    { id: 'gift_10', name: '心意满满', desc: '累计送出 10 件礼物' },
    { id: 'date_route', name: '行程达人', desc: '在一次约会中走完 3 站行程' }
  ];
  function unlockAchievement(id) {
    if (!stats.achievements || typeof stats.achievements !== 'object') stats.achievements = {};
    if (stats.achievements[id]) return false;
    var def = null;
    for (var i = 0; i < ACHIEVEMENTS.length; i++) if (ACHIEVEMENTS[i].id === id) def = ACHIEVEMENTS[i];
    if (!def) return false;
    stats.achievements[id] = { name: def.name, desc: def.desc, unlockedAt: Date.now() };
    save(LS.stats, stats);
    addLog('ACHIEVE', (def.hidden ? '解锁隐藏成就：' : '解锁成就：') + def.name);
    try { toast(def.hidden ? '隐藏成就解锁：' + def.name : '成就解锁：' + def.name); } catch (e) {}
    try { renderAchievements(); } catch (e) {}
    return true;
  }
  function renderAchievements() {
    var list = $('#achList'); if (!list) return;
    var got = stats.achievements || {}, count = 0;
    list.innerHTML = '';
    ACHIEVEMENTS.forEach(function (a) {
      var on = !!got[a.id]; if (on) count++;
      var d = document.createElement('div'); d.className = 'ach-item' + (on ? ' got' : '');
      var hiddenLocked = !!a.hidden && !on;
      var mark = document.createElement('span'); mark.className = 'ach-mark'; mark.textContent = on ? '达成' : (hiddenLocked ? '隐藏' : '未达成');
      var g = document.createElement('div'); g.className = 'grow';
      var b = document.createElement('b'); b.textContent = hiddenLocked ? '？？？' : a.name;
      var sm = document.createElement('small'); sm.textContent = hiddenLocked ? '隐藏成就 · 达成特定条件后揭晓' : a.desc;
      g.appendChild(b); g.appendChild(sm); d.appendChild(mark); d.appendChild(g); list.appendChild(d);
    });
    var c = $('#achCount'); if (c) c.textContent = count + ' / ' + ACHIEVEMENTS.length;
  }

  /* ============================================================
   *  Local map (built by terminal SDK, stored cacheDir/maps user cache, loaded each startup)
   * ============================================================ */
  var localMap = null;
  var mapStore = { chunked: false, manifest: null, chunks: {}, loadedOrder: [], maxLoaded: 9 };
  var MAP_TYPE_DEFAULTS = {
    home: { w: 4.2, d: 3.6, h: 2.8, privacy: 'private', indoor: true, crowd: 'none' },
    cafe: { w: 3.4, d: 2.8, h: 2.5, privacy: 'public', indoor: true, crowd: 'moderate' },
    street: { w: 5.5, d: 1.8, h: 0.1, privacy: 'outdoor', indoor: false, crowd: 'moderate' },
    arcade: { w: 3.8, d: 3.2, h: 4.2, privacy: 'public', indoor: true, crowd: 'busy' },
    park: { w: 4.8, d: 4.8, h: 2.6, privacy: 'outdoor', indoor: false, crowd: 'sparse', secluded: true },
    restroom: { w: 2.6, d: 2.3, h: 2.2, privacy: 'private', indoor: true, crowd: 'none', quiet: true },
    onsen: { w: 3.4, d: 3.0, h: 2.3, privacy: 'private', indoor: true, crowd: 'low' },
    lovehotel: { w: 3.6, d: 3.2, h: 3.6, privacy: 'private', indoor: true, crowd: 'none' },
    shrine: { w: 3.4, d: 3.0, h: 2.8, privacy: 'outdoor', indoor: false, crowd: 'sparse' },
    station: { w: 4.4, d: 2.8, h: 3.2, privacy: 'public', indoor: true, crowd: 'busy' },
    shop: { w: 3.2, d: 2.8, h: 2.8, privacy: 'public', indoor: true, crowd: 'moderate' },
    ramen: { w: 3.0, d: 2.6, h: 2.3, privacy: 'public', indoor: true, crowd: 'moderate' },
    bookstore: { w: 3.2, d: 2.8, h: 3.0, privacy: 'public', indoor: true, crowd: 'quiet' },
    gym: { w: 4.2, d: 3.2, h: 3.4, privacy: 'public', indoor: true, crowd: 'moderate' },
    school: { w: 4.6, d: 3.4, h: 3.8, privacy: 'public', indoor: true, crowd: 'moderate' },
    river: { w: 5.4, d: 2.4, h: 0.2, privacy: 'outdoor', indoor: false, crowd: 'sparse', secluded: true },
    alley: { w: 3.0, d: 2.6, h: 2.0, privacy: 'outdoor', indoor: false, crowd: 'none', secluded: true },
    vending: { w: 2.2, d: 1.8, h: 2.0, privacy: 'outdoor', indoor: false, crowd: 'sparse' },
    apartment: { w: 4.0, d: 3.4, h: 4.4, privacy: 'private', indoor: true, crowd: 'low' },
    beach: { w: 6.2, d: 4.6, h: 0.4, privacy: 'outdoor', indoor: false, crowd: 'moderate' },
    forest: { w: 5.6, d: 5.2, h: 3.4, privacy: 'outdoor', indoor: false, crowd: 'sparse', secluded: true },
    mountain: { w: 7.0, d: 6.0, h: 6.5, privacy: 'outdoor', indoor: false, crowd: 'none', secluded: true },
    livehouse: { w: 3.8, d: 3.4, h: 3.2, privacy: 'public', indoor: true, crowd: 'busy' },
    record: { w: 3.0, d: 2.6, h: 2.8, privacy: 'public', indoor: true, crowd: 'moderate' },
    vintage: { w: 3.0, d: 2.6, h: 2.8, privacy: 'public', indoor: true, crowd: 'moderate' },
    theater: { w: 4.2, d: 3.6, h: 3.6, privacy: 'public', indoor: true, crowd: 'moderate' }
  };
  var EXTRA_TYPE_SCENES = { home: { sceneId: 'home' }, cafe: { sceneId: 'cafe' }, park: { sceneId: 'park' }, arcade: { sceneId: 'arcade' } };
  var MUSIC_MAP_META = {
    livehouse: { sceneId: 'livehouse', musicVenue: 'livehouse', accent: '#b48cff', dailyHint: 'Livehouse 四阶段演出与三选一应援', modelStyle: 'livehouse-neon' },
    record: { sceneId: 'record', musicVenue: 'record', accent: '#ffb347', dailyHint: '唱片行今日试听与 LP 播放', modelStyle: 'record-vinyl' },
    vintage: { sceneId: 'vintage', musicVenue: 'vintage', accent: '#ff8c69', dailyHint: '古着屋今日试搭与收藏里程碑', modelStyle: 'vintage-rack' },
    theater: { sceneId: 'theater_stage', musicVenue: 'theater', accent: '#ff6b7f', dailyHint: '小剧场三幕剧目与谢幕票根', modelStyle: 'theater-marquee' }
  };
  var DEFAULT_MAP_LAYOUT = {
    home: [-4.4, 4.2, -6], cafe: [-3.6, 0.2, 4], street: [0.0, 1.6, -3], arcade: [-1.1, 1.9, 6],
    park: [-1.6, -0.9, 0], restroom: [-2.3, -1.8, 10], onsen: [3.2, -3.5, -4], garden: [-3.5, 2.6, 0],
    shop: [-0.8, 3.0, -7], street_1: [-1.8, 1.3, 5], lovehotel: [0.0, -1.8, 8], arcade_2: [1.1, 1.2, -5],
    alley: [-1.1, -2.7, 14], shrine: [-4.6, -1.8, 3], station: [0.3, 0.0, 0], street_2: [1.6, -0.7, -8],
    ramen: [2.2, 2.9, 6], street_3: [-2.9, -0.4, -11], cafe_2: [0.9, 4.8, 8], bookstore: [2.8, 4.4, -5],
    river: [-3.3, -4.1, 0], gym: [-3.0, 1.6, 4], street_4: [3.0, 1.4, -6], park_2: [-1.4, -3.6, 0],
    school: [-2.2, 3.4, 4], shop_2: [1.5, 2.8, -4], street_5: [-0.8, -0.2, 12], station_2: [0.7, -2.7, 5],
    apartment: [-2.7, 4.8, -8], vending: [-3.0, 0.9, 16], street_6: [-3.9, -2.4, -16], ramen_2: [4.3, 3.9, -4],
    library: [3.4, 3.1, 6], park_3: [-1.0, 4.2, 0], shrine_2: [-4.0, -5.1, -4], home_2: [-4.7, 1.6, 5],
    garden_2: [4.6, 1.9, -8], shop_3: [4.9, 0.5, 10], arcade_3: [2.6, -2.4, -7], restroom_2: [1.7, -3.6, 0],
    onsen_2: [-0.1, -4.9, -5], beach: [5.5, -4.4, 4], forest: [-1.7, -5.7, 0], mountain: [-5.5, -5.6, 0],
    livehouse: [2.7, -1.5, 5], record: [3.9, -0.6, -6], vintage: [4.7, -2.2, 8], theater: [2.4, -3.0, -4], street_7: [4.7, -3.5, -9]
  };
  var MAP_DISTRICTS = {
    residential: { id: 'residential', name: '住宅区', short: '住宅区', color: '#d9b477', desc: '野獃邸、公寓、学校与社区花园，安静的生活街区。' },
    station: { id: 'station', name: '站前商业区', short: '站前', color: '#5fe8ff', desc: '下北沢駅、站前广场、街机厅与巴士站，人声与霓虹交汇。' },
    shopping: { id: 'shopping', name: '本通り商店街', short: '商店街', color: '#ffb347', desc: '红茶馆、杂货铺、旧书店与拉面屋，灯笼下的小店连成一片。' },
    music: { id: 'music', name: '音乐街', short: '音乐街', color: '#b48cff', desc: 'Livehouse、唱片行、古着屋与小剧场，下北泽的声音都从这里出发。' },
    riverside: { id: 'riverside', name: '河岸绿地', short: '河岸', color: '#8ff0a0', desc: '河堤步道、河畔公园、街角公园与稻荷小祠，傍晚适合散步。' },
    nature: { id: 'nature', name: '茶沢山麓', short: '山麓', color: '#ff8c69', desc: '茶沢山、下北沢の森、温泉、神社与海滩，城市边缘的自然风景。' }
  };
  var ROAD_CLASSES = {
    main: { id: 'main', name: '主干道', width: 0.95, speed: 1.15, color: '#d8b28e', line: '#fff2df' },
    station: { id: 'station', name: '站前步道', width: 0.85, speed: 1.10, color: '#a9c7d1', line: '#eefaff' },
    shopping: { id: 'shopping', name: '商店街通り', width: 0.72, speed: 1.0, color: '#dbb99a', line: '#fff2df' },
    music: { id: 'music', name: '音乐街通り', width: 0.76, speed: 1.05, color: '#b7a6d9', line: '#f0e9ff' },
    residential: { id: 'residential', name: '住宅区小路', width: 0.56, speed: 0.95, color: '#cdbca8', line: '#f8f0e4' },
    riverside: { id: 'riverside', name: '河岸步道', width: 0.6, speed: 0.9, color: '#a9c9af', line: '#f0fff2' },
    alley: { id: 'alley', name: '后巷小路', width: 0.45, speed: 0.8, color: '#c5b39f', line: '#f5eadd' },
    hill: { id: 'hill', name: '茶沢山道', width: 0.55, speed: 0.75, color: '#b4c49a', line: '#f7fbe9' }
  };
  var MAP_LOCATION_ENRICH = {
    home: { district: 'residential', subName: '野獃邸本馆 · 服务器与 3D 打印房' },
    cafe: { district: 'shopping', subName: '琥珀红茶馆 · 窗边座位' },
    street: { district: 'shopping', subName: '下北沢街角 · 晚风小吃香' },
    arcade: { district: 'station', subName: '霓虹音游机台与抓娃娃机' },
    park: { district: 'riverside', subName: '喷泉广场与夜间长椅' },
    restroom: { district: 'riverside', subName: '公园公厕 · 隔音单间' },
    onsen: { district: 'nature', subName: '白雾木屋 · 包场汤池' },
    garden: { district: 'residential', subName: '四季花坛与社区长椅' },
    shop: { district: 'shopping', subName: '旧书、唱片与小玩意儿' },
    street_1: { district: 'shopping', subName: '本通り · 灯笼商店街' },
    lovehotel: { district: 'station', subName: '私密休息室 · 夜间霓虹' },
    arcade_2: { district: 'station', subName: '音游机台专门店' },
    alley: { district: 'station', subName: '后巷 · 旧木箱与壁灯' },
    shrine: { district: 'nature', subName: '下北沢神社 · 鸟居与绘马架' },
    station: { district: 'station', subName: '下北沢駅 · 小田急线站口' },
    street_2: { district: 'station', subName: '站前广场 · 巴士候车处' },
    ramen: { district: 'shopping', subName: '深夜豚骨拉面屋' },
    street_3: { district: 'riverside', subName: '铃兰通 · 牵手散步小路' },
    cafe_2: { district: 'shopping', subName: '街角手冲咖啡角落' },
    bookstore: { district: 'shopping', subName: '旧书店 · 纸香与旧书堆' },
    river: { district: 'riverside', subName: '河堤步道 · 傍晚河风' },
    gym: { district: 'residential', subName: '健身馆 · 器械与训练区' },
    street_4: { district: 'shopping', subName: '南口商店街 · 小本生意' },
    park_2: { district: 'riverside', subName: '河畔公园 · 草地与长椅' },
    school: { district: 'residential', subName: '下北沢高校 · 放学后的校园' },
    shop_2: { district: 'shopping', subName: '音像店 · CD 与黑胶' },
    street_5: { district: 'station', subName: '东口斑马线 · 车流不多' },
    station_2: { district: 'station', subName: '东口巴士站 · 通往各处' },
    apartment: { district: 'residential', subName: '野獃公寓 · 留宿小窝' },
    vending: { district: 'residential', subName: '夜里亮灯的自动贩卖机' },
    street_6: { district: 'residential', subName: '樱并木 · 春日花道' },
    ramen_2: { district: 'shopping', subName: '味噌拉面本铺' },
    library: { district: 'residential', subName: '社区图书馆 · 安静阅览室' },
    park_3: { district: 'residential', subName: '小公园 · 秋千与长椅' },
    shrine_2: { district: 'riverside', subName: '稻荷小祠 · 巷子深处' },
    home_2: { district: 'residential', subName: '野獃别馆 · 带庭院的别院' },
    garden_2: { district: 'residential', subName: '屋顶花园 · 城市小绿洲' },
    street_7: { district: 'nature', subName: '夕焼け坂 · 看夕阳的坡道' },
    shop_3: { district: 'shopping', subName: '3D 打印小店 · 定制小物' },
    arcade_3: { district: 'station', subName: '复古游戏厅 · 老式街机' },
    restroom_2: { district: 'station', subName: '车站公厕 · 隔音单间' },
    onsen_2: { district: 'nature', subName: '露天温泉 · 星空汤池' },
    beach: { district: 'nature', subName: '海风沙滩 · 浪花与遮阳伞' },
    forest: { district: 'nature', subName: '下北沢の森 · 木漏れ日小径' },
    mountain: { district: 'nature', subName: '茶沢山 · 俯瞰街区与海岸' },
    livehouse: { district: 'music', subName: '下北沢ライブハウス · 地下舞台' },
    record: { district: 'music', subName: '下北沢レコード · 黑胶与试听机' },
    vintage: { district: 'music', subName: '下北沢古着屋 · 旧衣与衣架' },
    theater: { district: 'music', subName: '下北沢小劇場 · 红绒三幕舞台' }
  };
  function mapDistrictOf(loc) {
    var id = typeof loc === 'string' ? loc : (loc && loc.id);
    var en = MAP_LOCATION_ENRICH[id] || (loc && loc.district ? { district: loc.district, subName: loc.subName || '' } : null);
    var d = en && MAP_DISTRICTS[en.district] ? MAP_DISTRICTS[en.district] : null;
    return { id: d ? d.id : '', name: d ? d.name : '未分区', short: d ? d.short : '未分区', color: d ? d.color : '#b9b4a7', desc: d ? d.desc : '', subName: en ? (en.subName || '') : '' };
  }
  function defaultMapWorld() {
    var W = 7, H = 6;
    // [id, name, type, desc]
    var spec = [
      ['home', '野獃邸', 'home', '先輩の住处，有服务器与 3D 打印机房。'],
      ['cafe', '红茶馆', 'cafe', '安静的红茶馆，靠窗的位置能看见街角。'],
      ['street', '下北沢の街角', 'street', '连接各方的小街，晚风里总有小吃的香气。'],
      ['arcade', '街机厅', 'arcade', '先輩常来的音游街机厅，霓虹灯昼夜不灭。'],
      ['park', '街角公园', 'park', '夜里几乎没人的户外绿地，长椅与路灯都在。'],
      ['restroom', '公园公厕・隔音单间', 'restroom', '有隔音单间的公共厕所。'],
      ['onsen', '温泉旅馆', 'onsen', '可包场的温泉，白雾与木屋。'],
      ['garden', '社区花园「花時計」', 'park', '种着四季花草的小花园。'],
      ['shop', '杂货铺「小倉」', 'shop', '卖旧书、唱片与小玩意儿的杂货铺。'],
      ['street_1', '本通り商店街', 'street', '商店街的主干道，两侧挂着灯笼。'],
      ['lovehotel', 'Love Hotel', 'lovehotel', '可进入的私密室内。'],
      ['arcade_2', '音游专门店「RHYTHM」', 'arcade', '以音游机台为主的小店。'],
      ['alley', '后巷', 'alley', '安静无人的后巷，堆着旧木箱。'],
      ['shrine', '下北沢神社', 'shrine', '小神社，鸟居与绘马架。'],
      ['station', '下北沢駅', 'station', '电车与小田急线经过的车站。'],
      ['street_2', '站前广场', 'street', '车站前的广场与巴士站。'],
      ['ramen', '拉面屋', 'ramen', '深夜也营业的拉面屋。'],
      ['street_3', '铃兰通', 'street', '安静的小街，适合牵手散步。'],
      ['cafe_2', '咖啡角落「月灯」', 'cafe', '街角的小咖啡店。'],
      ['bookstore', '旧书店「紙月」', 'bookstore', '堆满旧书的书店，空气里有纸香。'],
      ['river', '河堤步道', 'river', '沿着小河的散步道，傍晚风很舒服。'],
      ['gym', '健身馆「IRON」', 'gym', '先輩偶尔来锻炼的健身馆。'],
      ['street_4', '南口商店街', 'street', '南口的小商店街。'],
      ['park_2', '河畔公园', 'park', '河边的公园，草地很软。'],
      ['school', '下北沢高校', 'school', '两人的学校，放学后很安静。'],
      ['shop_2', '音像店「レコードの灯」', 'shop', '卖 CD 与黑胶的音像店。'],
      ['street_5', '东口斑马线', 'street', '车流不多的路口。'],
      ['station_2', '东口巴士站', 'station', '通往各处的巴士站。'],
      ['apartment', '野獃公寓', 'apartment', '先輩名下的小公寓，偶尔用来留宿。'],
      ['vending', '自动贩卖机角落', 'vending', '夜里亮着灯的自动贩卖机。'],
      ['street_6', '樱并木', 'street', '两侧种着樱树的小路。'],
      ['ramen_2', '味噌拉面本铺', 'ramen', '味噌拉面很出名。'],
      ['library', '社区图书馆「静寂」', 'bookstore', '安静明亮的图书馆。'],
      ['park_3', '小公园「どんぐり」', 'park', '只有秋千和长椅的小公园。'],
      ['shrine_2', '稻荷小祠', 'shrine', '藏在巷子深处的小祠。'],
      ['home_2', '野獃别馆', 'home', '先輩的另一处住所，带庭院。'],
      ['garden_2', '屋顶花园', 'park', '屋顶上的小花园。'],
      ['street_7', '夕焼け坂', 'street', '看夕阳很美的坡道。'],
      ['shop_3', '3D 打印小店「LAYER」', 'shop', '能定制小物件的 3D 打印店。'],
      ['arcade_3', '复古游戏厅「8BIT」', 'arcade', '摆满老式街机的游戏厅。'],
      ['restroom_2', '车站公厕', 'restroom', '车站旁的公厕，也有隔音单间。'],
      ['onsen_2', '露天温泉', 'onsen', '能看见星星的露天温泉。'],
      ['beach', '海滩', 'beach', '能看见海的沙滩，夏天适合穿比基尼；海风、浪花与冰镇汽水都在这里。'],
      ['forest', '下北沢の森', 'forest', '下北沢外缘的小森林，木漏れ日、鸟鸣与落叶小径；适合森林浴与安静地听风。'],
      ['mountain', '茶沢山', 'mountain', '传说曾种满茶树的小山，登上山顶可以俯瞰下北沢的街区与远处海岸。'],
      ['livehouse', '下北沢ライブハウス', 'livehouse', '下北沢是乐队与小剧场的街。地下 Livehouse 有霓虹灯、音箱墙与四阶段舞台演出（入场 → 演出中 → 安可 → 结束）、三选一应援与乐队粉丝等级。'],
      ['record', '下北沢レコード', 'record', '老牌唱片行，黑胶、CD 与独立厂牌堆到天花板；每日可免费试听今日推荐 LP，收藏 LP 可在街区收藏墙播放与回顾。'],
      ['vintage', '下北沢古着屋', 'vintage', '古着屋，旧乐队 T 恤、牛仔与军装外套挤满衣架；每日可免费试搭今日古着，收藏 2/4 与 4/4 触发里程碑奖励。'],
      ['theater', '下北沢小劇場', 'theater', '小剧场街・下北沢的代表性小剧场，木地板舞台、红丝绒座椅与三幕剧目《月夜のセツナ》《下北沢ブルース》《硝子の距離》轮番上演。']
    ];
    var locations = [], edges = [], idGrid = [];
    spec.forEach(function (row, idx) {
      var id = row[0], name = row[1], type = row[2], desc = row[3];
      var def = MAP_TYPE_DEFAULTS[type] || MAP_TYPE_DEFAULTS.shop;
      var col = idx % W, r = Math.floor(idx / W);
      var lp = DEFAULT_MAP_LAYOUT[id] || [col * 1.3, r * 1.3, 0];
      var en = MAP_LOCATION_ENRICH[id] || {};
      var loc = {
        id: id, name: name, type: type, privacy: def.privacy, indoor: def.indoor, crowd: def.crowd,
        secluded: !!def.secluded, quiet: !!def.quiet, enterable: true,
        district: en.district || 'shopping', subName: en.subName || '',
        x: Math.round((lp[0] + 6) * 100) / 100, y: Math.round((lp[1] + 6) * 100) / 100,
        w: def.w, d: def.d, h: def.h, rot: Number(lp[2]) || 0, desc: desc
      };
      if (MUSIC_MAP_META[id]) {
        var mm = MUSIC_MAP_META[id];
        loc.sceneId = mm.sceneId; loc.musicVenue = mm.musicVenue; loc.accent = mm.accent;
        loc.dailyHint = mm.dailyHint; loc.modelStyle = mm.modelStyle;
      } else if (EXTRA_TYPE_SCENES[type]) {
        loc.sceneId = EXTRA_TYPE_SCENES[type].sceneId;
      }
      locations.push(loc);
    });
    var edgeSeen = {};
    function addEdge(a, b) {
      if (!a || !b || a === b) return;
      var k = a < b ? a + '>' + b : b + '>' + a;
      if (edgeSeen[k]) return;
      edgeSeen[k] = true; edges.push([a, b]);
    }
    // 3.22.0 有机布局：按实际距离连接最近邻，形成自然街巷网络
    locations.forEach(function (a) {
      var near = locations.filter(function (l) { return l.id !== a.id; }).map(function (l) {
        var dx = l.x - a.x, dy = l.y - a.y;
        return { id: l.id, d: Math.sqrt(dx * dx + dy * dy) };
      }).sort(function (p, q) { return p.d - q.d; });
      var added = 0;
      for (var i = 0; i < near.length && added < 3; i++) {
        if (near[i].d <= 2.35) { addEdge(a.id, near[i].id); added++; }
      }
    });
    // 特色近道与场景关系连接
    [['home', 'street_1'], ['cafe', 'street_1'], ['street_3', 'river'], ['school', 'park_3'], ['alley', 'shrine'], ['station', 'ramen'], ['park_2', 'gym'], ['river', 'shrine_2'], ['garden_2', 'street_7'], ['beach', 'street_7'], ['beach', 'river'], ['beach', 'onsen_2'], ['forest', 'park_2'], ['forest', 'mountain'], ['mountain', 'onsen_2'], ['livehouse', 'station'], ['livehouse', 'record'], ['livehouse', 'theater'], ['record', 'vintage'], ['vintage', 'street_1'], ['theater', 'station_2']].forEach(function (e) { addEdge(e[0], e[1]); });
    // 保证全图连通：把最近的两个连通分量接起来
    function components() {
      var seen = {}, out = [];
      locations.forEach(function (loc) {
        if (seen[loc.id]) return;
        var q = [loc.id], comp = []; seen[loc.id] = true;
        while (q.length) {
          var id = q.shift(); comp.push(id);
          edges.forEach(function (e) { if (e[0] === id && !seen[e[1]]) { seen[e[1]] = true; q.push(e[1]); } else if (e[1] === id && !seen[e[0]]) { seen[e[0]] = true; q.push(e[0]); } });
        }
        out.push(comp);
      });
      return out;
    }
    var comps = components();
    while (comps.length > 1) {
      var best = null;
      for (var ci = 0; ci < comps.length; ci++) for (var cj = ci + 1; cj < comps.length; cj++) {
        comps[ci].forEach(function (ai) { comps[cj].forEach(function (bj) {
          var a = locations.filter(function (l) { return l.id === ai; })[0], b = locations.filter(function (l) { return l.id === bj; })[0];
          var dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (!best || d < best.d) best = { d: d, a: ai, b: bj };
        }); });
      }
      if (!best) break;
      addEdge(best.a, best.b); comps = components();
    }
    return { version: 1, dataVersion: 4, revision: 4, layoutVersion: 2, layout: 'organic-village-v2', modelVersion: 2, modelDetail: 'GMB2-atlas-v2', features: ['music-district-3.22', 'scene-cards-19', 'venue-meta-v2', '5-class-models', 'extra-scenes-4', 'organic-layout-v2', 'detailed-models-3.26'], name: '下北沢・810 完整街区', updatedAt: Date.now(), current: 'home', locations: locations, edges: edges };
  }
  function mapValid(world) {
    if (!world || typeof world !== 'object' || !Array.isArray(world.locations) || !world.locations.length) return { ok: false, error: 'locations 为空' };
    var ids = {};
    world.locations.forEach(function (l) { if (l && l.id) ids[l.id] = true; });
    if (!world.current || !ids[world.current]) world.current = world.locations[0].id;
    if (!Array.isArray(world.edges)) world.edges = [];
    world.edges = world.edges.filter(function (e) { return Array.isArray(e) && e.length >= 2 && ids[e[0]] && ids[e[1]] && e[0] !== e[1]; });
    return { ok: true, error: '' };
  }
  function mapReadJson(path) {
    try {
      if (!window.YJSP || typeof window.YJSP.mapRead !== 'function') return null;
      var r = JSON.parse(window.YJSP.mapRead(path, 64 * 1024 * 1024) || '{}');
      if (!r.ok || !r.content) return null;
      return JSON.parse(r.content);
    } catch (e) { return null; }
  }
  function mapWriteJson(path, obj) {
    try {
      if (!window.YJSP || typeof window.YJSP.mapWrite !== 'function') return { ok: false, error: 'no bridge' };
      return JSON.parse(window.YJSP.mapWrite(path, typeof obj === 'string' ? obj : JSON.stringify(obj)) || '{}');
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  function mapManifestSave() {
    if (!mapStore.chunked || !mapStore.manifest) return { ok: false, error: 'no manifest' };
    mapStore.manifest.updatedAt = Date.now();
    mapStore.manifest.format = 'chunked'; mapStore.manifest.version = 1;
    var ids = Object.keys(mapStore.manifest.chunks || {});
    mapStore.manifest.totalLocations = ids.reduce(function (a, k) { return a + (Number(mapStore.manifest.chunks[k].count) || 0); }, 0);
    mapStore.manifest.totalBytes = ids.reduce(function (a, k) { return a + (Number(mapStore.manifest.chunks[k].bytes) || 0); }, 0);
    return mapWriteJson('manifest.json', mapStore.manifest);
  }
  function mapChunkFile(id) { var c = mapStore.manifest && mapStore.manifest.chunks ? mapStore.manifest.chunks[id] : null; return (c && c.file) || ('chunks/' + id + '.json'); }
  function mapLoadChunk(id) {
    if (!id || !mapStore.manifest || !mapStore.manifest.chunks[id]) return null;
    if (mapStore.chunks[id]) return mapStore.chunks[id];
    var ch = mapReadJson(mapChunkFile(id));
    if (!ch) return null;
    if (!Array.isArray(ch.locations)) ch.locations = [];
    if (!Array.isArray(ch.edges)) ch.edges = [];
    ch.id = id; mapStore.chunks[id] = ch;
    mapStore.loadedOrder = mapStore.loadedOrder.filter(function (x) { return x !== id; });
    mapStore.loadedOrder.push(id);
    return ch;
  }
  function mapEvictChunks(keepIds) {
    var keep = {}; (keepIds || []).forEach(function (x) { keep[x] = true; });
    var ids = Object.keys(mapStore.chunks).filter(function (id) { return !keep[id]; });
    ids.sort(function (a, b) { return mapStore.loadedOrder.indexOf(a) - mapStore.loadedOrder.indexOf(b); });
    while (Object.keys(mapStore.chunks).length > mapStore.maxLoaded && ids.length) {
      var old = ids.shift();
      delete mapStore.chunks[old];
      mapStore.loadedOrder = mapStore.loadedOrder.filter(function (x) { return x !== old; });
    }
  }
  function mapChunkOf(id) {
    var ids = Object.keys(mapStore.chunks);
    for (var i = 0; i < ids.length; i++) {
      var locs = mapStore.chunks[ids[i]].locations || [];
      for (var j = 0; j < locs.length; j++) if (locs[j].id === id) return ids[i];
    }
    return null;
  }
  function rebuildChunkedView() {
    if (!mapStore.chunked || !mapStore.manifest) return;
    var man = mapStore.manifest, locs = [], edges = [], seen = {};
    Object.keys(mapStore.chunks).forEach(function (cid) {
      var ch = mapStore.chunks[cid]; if (!ch) return;
      (ch.locations || []).forEach(function (l) { if (l && l.id && !seen[l.id]) { seen[l.id] = true; locs.push(l); } });
      (ch.edges || []).forEach(function (e) { edges.push(e); });
    });
    localMap = {
      version: man.version || 1, name: man.name || '分块地图', current: man.current, chunked: true,
      currentChunk: man.currentChunk, chunkCount: Object.keys(man.chunks || {}).length,
      totalLocations: Number(man.totalLocations) || 0, totalBytes: Number(man.totalBytes) || 0,
      locations: locs, edges: edges
    };
  }
  function loadChunkedMap() {
    var man = mapReadJson('manifest.json');
    if (!man || man.format !== 'chunked' || !man.chunks || !man.currentChunk) return false;
    mapStore.chunked = true; mapStore.manifest = man; mapStore.chunks = {}; mapStore.loadedOrder = [];
    var curChunk = man.currentChunk;
    if (!man.chunks[curChunk]) curChunk = Object.keys(man.chunks)[0];
    var meta = man.chunks[curChunk] || {};
    var loadIds = [curChunk].concat((meta.neighbors || []).slice(0, 8));
    loadIds.forEach(mapLoadChunk);
    mapEvictChunks(loadIds);
    rebuildChunkedView();
    if (!localMap || !localMap.locations.length) return false;
    if (!localMap.locations.some(function (l) { return l.id === man.current; })) { man.current = localMap.locations[0].id; man.currentChunk = curChunk; }
    renderMapCard();
    return true;
  }
  function loadLocalMap() {
    try {
      mapStore.chunked = false; mapStore.manifest = null; mapStore.chunks = {}; mapStore.loadedOrder = [];
      if (!window.YJSP || typeof window.YJSP.mapRead !== 'function') { localMap = null; try { renderMapCard(); } catch (e) {} return { ok: false, error: '无地图桥' }; }
      if (loadChunkedMap()) return { ok: true, format: 'chunked', chunks: Object.keys(mapStore.manifest.chunks).length, loadedChunks: Object.keys(mapStore.chunks).length };
      var w = mapReadJson('world.json');
      if (w) {
        var v = mapValid(w);
        if (v.ok) { localMap = w; try { renderMapCard(); } catch (e) {} return { ok: true, format: 'legacy' }; }
        localMap = null; try { renderMapCard(); } catch (e) {} return { ok: false, error: v.error };
      }
      localMap = null; try { renderMapCard(); } catch (e) {} return { ok: false, error: '地图尚未建设' };
    } catch (e) { localMap = null; try { renderMapCard(); } catch (x) {} return { ok: false, error: String(e && e.message || e) }; }
  }
  function saveLocalMap() {
    if (!localMap) return { ok: false, error: 'no map' };
    if (mapStore.chunked && mapStore.manifest) {
      var cid = mapChunkOf(localMap.current) || mapStore.manifest.currentChunk;
      mapStore.manifest.current = localMap.current; mapStore.manifest.currentChunk = cid;
      var r = mapManifestSave();
      return { ok: r.ok !== false, format: 'chunked', currentChunk: cid };
    }
    localMap.updatedAt = Date.now();
    if (!window.YJSP || typeof window.YJSP.mapWrite !== 'function') return { ok: false, error: '无地图桥' };
    try { return JSON.parse(window.YJSP.mapWrite('world.json', JSON.stringify(localMap)) || '{}'); } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  function mapCurrent() {
    if (!localMap || !Array.isArray(localMap.locations)) return null;
    for (var i = 0; i < localMap.locations.length; i++) if (localMap.locations[i].id === localMap.current) return localMap.locations[i];
    return localMap.locations[0] || null;
  }
  function mapAdjacentIds(id) {
    if (!localMap || !Array.isArray(localMap.edges)) return [];
    var out = [];
    localMap.edges.forEach(function (e) { if (e[0] === id) out.push(e[1]); else if (e[1] === id) out.push(e[0]); });
    return out;
  }
  function isPrivatePlace(loc) {
    if (!loc || loc.enterable === false) return false;
    if (loc.indoor) return loc.privacy === 'private' || ['lovehotel', 'restroom', 'onsen', 'home'].indexOf(loc.type) >= 0;
    return loc.privacy === 'outdoor' && (loc.secluded === true || ['sparse', 'empty', 'low', 'none'].indexOf(String(loc.crowd || '')) >= 0 || loc.type === 'park');
  }
  function nearbyLocationIds() {
    if (!localMap) return [];
    var seen = {}, order = [];
    function push(id) { if (id && !seen[id]) { seen[id] = true; order.push(id); } }
    var curId = localMap.current;
    push(curId);
    mapAdjacentIds(curId).forEach(function (id) {
      push(id);
      mapAdjacentIds(id).forEach(push);
    });
    return order;
  }
  function nearbyPrivatePlaces() {
    if (!localMap) return [];
    var out = [];
    nearbyLocationIds().forEach(function (id) {
      var loc = localMap.locations.filter(function (l) { return l.id === id; })[0];
      if (loc && isPrivatePlace(loc) && !out.some(function (x) { return x.id === loc.id; })) out.push(loc);
    });
    return out;
  }
  function pickPrivatePlace(excludeCurrent) {
    var list = nearbyPrivatePlaces();
    if (excludeCurrent && localMap) {
      var others = list.filter(function (l) { return l.id !== localMap.current; });
      if (others.length) list = others;
    }
    var pref = list.filter(function (l) { return l.type === 'restroom' || l.quiet; })[0] || list[0];
    return pref || { id: null, name: '附近的公厕隔音单间' };
  }
  function ensureMapExplored() {
    if (!stats.mapExplored || typeof stats.mapExplored !== 'object') stats.mapExplored = {};
    return stats.mapExplored;
  }
  function mapAllKnownLocations() {
    var out = [], seen = {};
    if (localMap && Array.isArray(localMap.locations)) localMap.locations.forEach(function (l) { if (l && l.id && !seen[l.id]) { seen[l.id] = true; out.push(l); } });
    if (mapStore.chunked && mapStore.manifest) {
      Object.keys(mapStore.manifest.chunks || {}).forEach(function (cid) {
        var ch = mapPeekChunk(cid);
        ((ch && ch.locations) || []).forEach(function (l) { if (l && l.id && !seen[l.id]) { seen[l.id] = true; out.push(l); } });
      });
    }
    return out;
  }
  function mapExploredTotal() {
    return (mapStore.chunked && mapStore.manifest && Number(mapStore.manifest.totalLocations)) || mapAllKnownLocations().length || (localMap && localMap.locations ? localMap.locations.length : 0);
  }
  function mapExploredCount() {
    var ex = ensureMapExplored(), known = {}, n = 0, all = mapAllKnownLocations();
    all.forEach(function (l) { known[l.id] = true; });
    Object.keys(ex).forEach(function (id) { if (!all.length || known[id]) n++; });
    return Math.min(n, mapExploredTotal() || n);
  }
  function markMapVisited(locId) {
    try {
      if (!locId) return false;
      var loc = mapLocById(locId) || ensureMapLocation(locId);
      if (!loc) return false;
      var ex = ensureMapExplored();
      if (ex[loc.id]) return false;
      var d = mapDistrictOf(loc);
      ex[loc.id] = { at: Date.now(), name: loc.name, district: d.id, districtName: d.name, subName: d.subName || loc.subName || '' };
      save(LS.stats, stats);
      addLog('MAP', '发现新地点：' + loc.name + (d.subName ? '「' + d.subName + '」' : '') + ' · ' + d.name + '（已探索 ' + mapExploredCount() + '/' + mapExploredTotal() + '）');
      try { renderMapDistrictLine(); } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  function mapDistanceMeters(a, b) {
    if (!a || !b) return 0;
    var dx = (Number(a.x) || 0) - (Number(b.x) || 0), dy = (Number(a.y) || 0) - (Number(b.y) || 0);
    return Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) * 8));
  }
  function renderMapDistrictLine() {
    var el = $('#mapDistrictLine'); if (!el) return;
    if (!localMap || !Array.isArray(localMap.locations)) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    var cur = mapCurrent(), d = mapDistrictOf(cur), ex = ensureMapExplored();
    var total = mapExploredTotal(), visited = mapExploredCount();
    var adj = mapAdjacentIds(localMap.current).map(function (id) { return mapLocById(id); }).filter(Boolean);
    adj.sort(function (a, b) { return mapDistanceMeters(cur, a) - mapDistanceMeters(cur, b); });
    var near = adj.slice(0, 4).map(function (l) { return l.name + ' ' + mapDistanceMeters(cur, l) + 'm'; }).join(' / ');
    el.textContent = '街区：' + d.name + ' · 当前：' + (cur ? cur.name + (d.subName ? '「' + d.subName + '」' : '') : '—') + ' · 已探索 ' + visited + '/' + total + ' · 相邻 ' + adj.length + ' 处' + (near ? ' · 最近：' + near : '');
    var btn = $('#btnMapExploreNext');
    if (btn) { btn.disabled = visited >= total && total > 0; btn.textContent = visited >= total && total > 0 ? '全地点已探索' : '探索未访问地点'; }
  }
  function mapNextUnexplored() {
    if (!localMap) return null;
    var cur = mapCurrent(); if (!cur) return null;
    var ex = ensureMapExplored(), dist = mapDistanceMap(cur.id);
    var all = mapAllKnownLocations().filter(function (l) { return l && l.id !== cur.id && !ex[l.id]; });
    if (!all.length) return null;
    all.sort(function (a, b) {
      var da = dist[a.id] === undefined ? 999 : dist[a.id], db = dist[b.id] === undefined ? 999 : dist[b.id];
      if (da !== db) return da - db;
      return mapDistanceMeters(cur, a) - mapDistanceMeters(cur, b);
    });
    return all[0];
  }
  function exploreNextLocation() {
    var nxt = mapNextUnexplored();
    if (!nxt) { toast('所有地点都已经探索过了'); return { ok: false, error: 'all_explored' }; }
    var loc = ensureMapLocation(nxt.id) || nxt;
    var res = syncMapTo(loc.id, { source: '探索', label: '探索未访问地点', follow: true, holdMs: 40 * 60000, reasonLabel: '街区探索' });
    if (res && res.ok) {
      toast('探索新地点：' + loc.name + (loc.subName ? '「' + loc.subName + '」' : ''));
      addLog('MAP', '街区探索：前往 ' + loc.name + '（' + mapDistrictOf(loc).name + '）');
    }
    return { ok: !!(res && res.ok), loc: loc, res: res };
  }
  function mapMoveTo(id) {
    if (!localMap) { toast('本地地图尚未建设'); return; }
    if (id !== localMap.current && mapAdjacentIds(localMap.current).indexOf(id) < 0) { toast('那里不在相邻路径上'); return; }
    var prevId = localMap.current;
    localMap.current = id;
    if (mapStore.chunked && mapStore.manifest) { var mcid = mapChunkOf(id); if (mcid) { mapStore.manifest.currentChunk = mcid; localMap.currentChunk = mcid; } }
    saveLocalMap();
    var cur = mapCurrent();
    addLog('MAP', '移动到 ' + (cur ? cur.name : id));
    try {
      if (prevId !== id) {
        var pl = mapLocById(prevId);
        stats.lastMapSync = { from: prevId, to: id, fromName: pl ? pl.name : prevId, toName: cur ? cur.name : id, source: '手动移动', label: cur ? cur.name : id, at: Date.now(), moved: true };
        save(LS.stats, stats);
      }
    } catch (e) {}
    try { followSenpaiOnPlayerMove(id); } catch (e) {}
    var dateHit = false;
    try { dateHit = onDateStopReached(id); } catch (e) {}
    try { maybeAutoOutfit('移动'); } catch (e) {}
    try { markMapVisited(id); } catch (e) {}
    renderMapCard(); if (!dateHit) toast('当前地点：' + (cur ? cur.name : id));
  }
  function renderMapCard() {
    var status = $('#mapStatus'), list = $('#mapLocations'), hint = $('#mapHint'), ds = $('#mapDateState');
    if (!status) return;
    try { applyWeatherUI(); } catch (e) {}
    var msl = $('#mapSyncLine'); if (msl) { try { msl.textContent = '地图同步：' + mapSyncSummary(); } catch (e) {} }
    if (!localMap) {
      status.textContent = '本地地图尚未建设；到终端找先輩用地图 SDK 建设（数据优先存共享存储 /sdcard/Download/DSH-Go/810-map（非 root 可从外部访问；未授权回退私有缓存，先辈可用 map_sdk request_storage 授权））。';
      if (list) list.innerHTML = ''; if (hint) hint.textContent = '未加载'; if (ds) ds.textContent = '当前没有约会（需先建设本地地图）';
      renderMapCanvas(); renderMapActions(); try { renderDatePlanner(); } catch (e) {} try { renderMapCacheState(); } catch (e) {} try { renderScheduleLine(); } catch (e) {}
      return;
    }
    var cur = mapCurrent(), places = nearbyPrivatePlaces(), adj = mapAdjacentIds(localMap.current);
    try { markMapVisited(localMap.current); } catch (e) {}
    try { renderMapDistrictLine(); } catch (e) {}
    try { renderMapRouteOptions(); renderMapRouteLine(); } catch (e) {}
    var bytes = mapStore.chunked ? (Number(mapStore.manifest.totalBytes) || JSON.stringify(localMap).length) : JSON.stringify(localMap).length;
    function fmtBytes(n) { n = Number(n) || 0; if (n >= 1073741824) return (n / 1073741824).toFixed(2) + ' GB'; if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB'; if (n >= 1024) return Math.round(n / 1024) + ' KB'; return n + ' B'; }
    if (hint) {
      if (mapStore.chunked && mapStore.manifest) {
        hint.textContent = '当前：' + (cur ? cur.name : '?') + ' · 分块 ' + Object.keys(mapStore.chunks).length + '/' + Object.keys(mapStore.manifest.chunks).length + ' 区块 · 总 ' + (mapStore.manifest.totalLocations || '?') + ' 地点 · ' + fmtBytes(bytes);
      } else {
        hint.textContent = '当前：' + (cur ? cur.name : '?') + ' · ' + localMap.locations.length + ' 地点 · 约 ' + fmtBytes(bytes);
      }
    }
    status.textContent = '当前地点：' + (cur ? cur.name : '?') + (cur && cur.desc ? ' — ' + cur.desc : '') + '；周围可进入私密地点：' + (places.length ? places.map(function (p) { return p.name; }).join(' / ') : '无') + (mapStore.chunked ? '（分块地图：已加载 ' + Object.keys(mapStore.chunks).length + ' 区块 / 共 ' + Object.keys(mapStore.manifest.chunks).length + ' 区块；当前区块 ' + localMap.currentChunk + '；已载入 ' + localMap.locations.length + ' 地点）' : '（共 ' + localMap.locations.length + ' 地点 / ' + (localMap.edges || []).length + ' 条路径）');
    if (list) {
      list.innerHTML = '';
      var nearIds = [localMap.current].concat(adj);
      var shown = localMap.locations.filter(function (l) { return nearIds.indexOf(l.id) >= 0; });
      if (localMap.locations.length > shown.length) {
        var more = document.createElement('div'); more.className = 'eng-meta'; more.textContent = '仅显示当前位置及相邻地点（共 ' + localMap.locations.length + ' 个；沿路径移动探索）'; list.appendChild(more);
      }
      shown.forEach(function (loc) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'map-loc' + (loc.id === localMap.current ? ' current' : '');
        var tag = loc.indoor ? (loc.privacy === 'private' ? '私密室内' : loc.privacy === 'public' ? '公共室内' : '室内') : (loc.secluded ? '少人户外' : '户外');
        var dd = mapDistrictOf(loc), explored = !!ensureMapExplored()[loc.id];
        b.textContent = loc.name + (dd.subName ? '「' + dd.subName + '」' : '') + ' · ' + tag + (explored ? ' · 已探索' : ' · 未探索');
        if (loc.id !== localMap.current && adj.indexOf(loc.id) < 0) b.classList.add('far');
        b.addEventListener('click', function () { mapMoveTo(loc.id); });
        list.appendChild(b);
      });
    }
    if (ds) {
      if (stats.date && stats.date.active) {
        var chk = casualIntimacyCheck();
        var dstops = Array.isArray(stats.date.stops) ? stats.date.stops : [];
        var dreached = Math.min(dstops.length, Number(stats.date.index) || 0);
        var nextLoc = dstops[dreached] ? mapLocById(dstops[dreached]) : null;
        ds.textContent = '约会中 @ ' + (cur ? cur.name : '?') + (dstops.length ? ' · 行程 ' + dreached + '/' + dstops.length + ' 站' + (nextLoc ? '（下一站：' + nextLoc.name + '）' : '（已全部走完）') : '（自由约会）') + ' · 结束前意外缠绵条件：' + (chk.available ? '全部满足，可攻陷先輩' : chk.reasons.join('；'));
      } else if (stats.lastDateSummary && stats.lastDateSummary.at) {
        var lds = stats.lastDateSummary;
        ds.textContent = '当前没有约会｜上次约会：行程 ' + lds.reached + '/' + (lds.stops ? lds.stops.length : 0) + ' 站（' + (lds.names || '—') + '）' + (lds.done ? ' · 已完成' : ' · 未走完');
      } else ds.textContent = '当前没有约会';
    }
    try { renderDatePlanner(); } catch (e) {}
    renderMapCanvas(); renderMapActions(); try { renderMapCacheState(); } catch (e) {} try { renderScheduleLine(); } catch (e) {}
    try { renderFestivalUI(); renderDateExtras(); renderMusicSceneCard(); renderMapScene(); renderCommissionCard(); renderCollectionWall(); renderMapUpgradeNotice(); } catch (e) {}
  }
  var LOCATION_ACTIONS = {
    home: [
      { id: 'home_tea', label: '一起泡红茶', activity: '喝红茶', mood: 6, desire: 3, favor: 2 },
      { id: 'home_game', label: '联机打游戏', activity: '打音游', mood: 8, desire: 2, favor: 2 },
      { id: 'home_3d', label: '看 3D 打印机', activity: '3D打印小物件', mood: 5, desire: 1, favor: 1 },
      { id: 'home_rest', label: '一起发呆', activity: '胡思乱想', mood: 4, desire: 5, favor: 1, event: 'sensitive' }
    ],
    arcade: [
      { id: 'arcade_rhythm', label: '音游对战', activity: '打音游', mood: 10, desire: 2, favor: 3 },
      { id: 'arcade_claw', label: '抓娃娃', activity: '在街机厅排队', mood: 7, desire: 1, favor: 2 },
      { id: 'arcade_drink', label: '喝汽水聊天', activity: '喝红茶', mood: 5, desire: 2, favor: 1 }
    ],
    park: [
      { id: 'park_walk', label: '夜间散步', activity: '约会', mood: 8, desire: 4, favor: 2 },
      { id: 'park_stars', label: '长椅看星星', activity: '约会', mood: 9, desire: 6, favor: 2, event: 'sensitive' },
      { id: 'park_hug', label: '夜风里拥抱', activity: '与后辈拥抱', mood: 8, desire: 7, favor: 2 }
    ],
    cafe: [
      { id: 'cafe_tea', label: '红茶品鉴', activity: '喝红茶', mood: 7, desire: 2, favor: 2 },
      { id: 'cafe_cake', label: '喂蛋糕', activity: '吃拉面', mood: 6, desire: 3, favor: 2, event: 'sensitive' },
      { id: 'cafe_chat', label: '窗边聊天', activity: '约会', mood: 5, desire: 2, favor: 1 }
    ],
    lovehotel: [
      { id: 'hotel_rest', label: '休息一下', activity: '靠在後辈怀里休息', mood: 6, desire: 6, favor: 2 },
      { id: 'hotel_date', label: '亲密约会', activity: '约会', mood: 8, desire: 10, favor: 3 },
      { id: 'hotel_sex', label: '做爱', activity: '与后辈做爱', mood: 4, desire: 8, favor: 2, event: 'sex' }
    ],
    restroom: [
      { id: 'rest_clean', label: '整理仪容', activity: '整理衣服', mood: 2, desire: 2, favor: 0 },
      { id: 'rest_0721', label: '在隔音单间里…', activity: '0721', mood: 3, desire: 8, favor: 0, event: 'lust' }
    ],
    onsen: [
      { id: 'onsen_soak', label: '泡温泉', activity: '和后辈泡温泉', mood: 8, desire: 8, favor: 2 },
      { id: 'onsen_wash', label: '互相擦背', activity: '和后辈泡温泉', mood: 7, desire: 9, favor: 2, event: 'sensitive' },
      { id: 'onsen_milk', label: '喝温泉牛奶', activity: '喝红茶', mood: 6, desire: 3, favor: 1 }
    ],
    beach: [
      { id: 'beach_walk', label: '海边散步', activity: '晒太阳', mood: 8, desire: 4, favor: 2 },
      { id: 'beach_splash', label: '海水里嬉戏', activity: '晒太阳', mood: 10, desire: 7, favor: 3 },
      { id: 'beach_sun', label: '沙滩垫上休息', activity: '晒太阳', mood: 9, desire: 8, favor: 2, event: 'sensitive' },
      { id: 'beach_photo', label: '给先輩拍照', activity: '晒太阳', mood: 7, desire: 4, favor: 4 }
    ],
    forest: [
      { id: 'forest_walk', label: '林间散步', activity: '森林浴', mood: 8, desire: 2, favor: 2 },
      { id: 'forest_wind', label: '树下听风', activity: '森林浴', mood: 9, desire: 3, trust: 2 },
      { id: 'forest_book', label: '用落叶做书签', activity: '森林浴', mood: 7, favor: 3, trust: 2 }
    ],
    mountain: [
      { id: 'mountain_hike', label: '一起登山', activity: '登山', mood: 9, desire: 3, favor: 3 },
      { id: 'mountain_view', label: '山顶看街景', activity: '登山', mood: 10, favor: 3, trust: 2 },
      { id: 'mountain_shout', label: '对着山谷喊话', activity: '登山', mood: 9, desire: 2 }
    ],
    livehouse: [
      { id: 'live_show', label: '看乐队演出', activity: '听音乐', mood: 10, desire: 3, favor: 3 },
      { id: 'live_stage', label: '一起登台试音', activity: '听音乐', mood: 12, desire: 4, favor: 4 },
      { id: 'live_bar', label: '在吧台喝气泡水', activity: '喝红茶', mood: 6, desire: 2 }
    ],
    record: [
      { id: 'record_browse', label: '淘黑胶唱片', activity: '听音乐', mood: 8, favor: 2 },
      { id: 'record_listen', label: '试听新唱片', activity: '听音乐', mood: 9, desire: 2, favor: 2 }
    ],
    vintage: [
      { id: 'vintage_pick', label: '挑古着外套', activity: '挑礼物', mood: 7, favor: 2 },
      { id: 'vintage_try', label: '试穿乐队 T 恤', activity: '挑礼物', mood: 8, desire: 3, possess: 1 }
    ],
    theater: [
      { id: 'theater_show', label: '看小剧场演出', activity: '看电影', mood: 10, trust: 2, favor: 3 },
      { id: 'theater_backstage', label: '后台探班', activity: '看电影', mood: 8, desire: 4, favor: 3 }
    ],
    street: [
      { id: 'street_walk', label: '逛街', activity: '约会', mood: 6, desire: 2, favor: 2 },
      { id: 'street_snack', label: '买小吃', activity: '吃拉面', mood: 6, desire: 1, favor: 2 },
      { id: 'street_hand', label: '牵手散步', activity: '与后辈牵手', mood: 6, desire: 5, favor: 2 }
    ],
    default: [
      { id: 'def_walk', label: '散步聊天', activity: '约会', mood: 5, desire: 2, favor: 1 },
      { id: 'def_sit', label: '找个地方坐下', activity: '晒太阳', mood: 4, desire: 2, favor: 1 }
    ]
  };
  function currentLocationActions() {
    var loc = mapCurrent();
    var type = loc && loc.type ? loc.type : 'default';
    return LOCATION_ACTIONS[type] || LOCATION_ACTIONS.default;
  }
  function renderMapActions() {
    var box = $('#mapActions'); if (!box) return;
    box.innerHTML = '';
    if (!localMap) return;
    var acts = currentLocationActions(), dating = !!(stats.date && stats.date.active);
    acts.forEach(function (a) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'action-btn' + (a.event === 'sex' ? ' intent' : '');
      b.textContent = a.label + (dating ? ' ×1.5' : '');
      b.setAttribute('data-mode', a.mode || 'instant');
      b.addEventListener('click', function () { doLocationAction(a.id); });
      box.appendChild(b);
    });
  }
  var ACTIVITY_DIALOGUES = {};
  ([
    ['home_tea','一起泡红茶','把泡好的红茶推到先輩面前，自己捧起另一杯','先輩，尝尝这个新买的茶叶。','闻起来好香……她应该会喜欢吧。','双手捧杯凑近闻了闻，眼睛弯起来','……いい香り。後輩と飲むと、もっと美味しいね。','（被后辈照顾的感觉，真好。）'],
    ['home_game','联机打游戏','递过手柄坐在先輩身边','来一局音游？输了要答应我一件事。','其实只是想多靠近一点。','接过手柄，肩膀轻轻撞你一下','いいよ。後輩が負けたら、今日は私の言うこと聞いてもらうからね。','（绝对不会输。）'],
    ['home_3d','看 3D 打印机','凑到 3D 打印机前看喷头','这次打的是什么？','她专注的样子好可爱。','指着正在成型的零件，语气有点得意','後輩専用のスマホスタンド。……まだ内緒だったのに。','（被发现了，有点害羞。）'],
    ['home_rest','一起发呆','靠在沙发边放空','先輩，我们就这样发会儿呆吧。','安静待在一起也不坏。','把毯子往你那边拉了拉','……うん。後輩が隣にいると、落ち着く。','（想再多待一会儿。）'],
    ['arcade_rhythm','音游对战','在音游机前戴上耳机','先輩，来一局？我可不会放水。','赢了的话就能看到她不甘心的表情。','活动了下手腕，站到旁边机台','上等だよ。後輩、覚悟してね。','（今天状态不错。）'],
    ['arcade_claw','抓娃娃','投币抓起娃娃机摇杆','那个先輩同款的玩偶，我试试。','抓到了就送给她。','凑到玻璃前看得认真','あ、それ。……取れたら、私の部屋に飾ろうね。','（其实很想要。）'],
    ['arcade_drink','喝汽水聊天','从自动贩卖机买两瓶汽水','先輩，喝这个解解渴。','气泡会不会让她心情变好。','接过汽水贴上脸颊','冷たくて気持ちいい。……ありがと、後輩。','（甜甜的。）'],
    ['park_walk','夜间散步','和先輩并肩走在夜路上','晚上风很舒服，一起走走？','想和她多待一会儿。','放慢脚步配合你的速度','いいね。夜の公園、後輩と歩くと静かで落ち着くよ。','（不想太早回去。）'],
    ['park_stars','长椅看星星','在长椅上抬头看星星','先輩，你看那边，星星好亮。','她的侧脸比星星还好看。','仰起头，肩膀轻轻靠过来','……ほんと。後輩と見ると、星も近く感じるね。','（靠得有点近。）'],
    ['park_hug','夜风里拥抱','在夜风里张开手臂','先輩，抱一下？','她会拒绝吗……应该不会。','愣了一下，然后迈进你怀里','……もう。風が冷たいから、仕方なくね。','（暖かい。）'],
    ['cafe_tea','红茶品鉴','把茶杯举到鼻尖闻香','先輩，这杯红茶闻起来好高级。','想记住她喜欢的味道。','托着腮看你，嘴角上扬','紅茶はね、後輩と飲む時間が一番の隠し味なんだよ。','（说出口了。）'],
    ['cafe_cake','喂蛋糕','叉起一块蛋糕递过去','先輩，啊——张嘴。','喂食会不会太突然？','脸微微一红，还是凑近咬住','……おいしい。後輩がくれると、甘さが増す気がする。','（有点害羞但很开心。）'],
    ['cafe_chat','窗边聊天','和先輩面对面坐在窗边','今天街角好热闹，我们聊到打烊吧。','只想多听她说说话。','用手撑着下巴安静听你说','いいよ。後輩の話なら、いくらでも聞いてられるから。','（想更了解你。）'],
    ['hotel_rest','休息一下','在房间里坐下松了松肩','先輩，先休息一下吧。','气氛好像有点让人心跳加速。','靠到你身边，头轻轻枕在你肩上','うん。……後輩の匂い、落ち着く。','（稍微依赖一下也没关系吧。）'],
    ['hotel_date','亲密约会','把灯调暗，坐到床边','先輩，今天想和你慢慢过。','想好好看看她。','握住你的手，指尖轻轻扣紧','ゆっくりでいいよ。……後輩のペースに合わせる。','（心拍が速い。）'],
    ['hotel_sex','做爱','靠近先輩，手搭在她腰侧','先輩……可以吗？','她的心跳也很快。','沉默一瞬，然后主动环住你的脖子','……後輩になら。私のこと、ちゃんと見ててね。','（已经停不下来了。）'],
    ['rest_clean','整理仪容','在镜子前整理衣领','衣领这里是不是乱了？','她会不会帮我整理。','伸手替你抚平领口，动作很轻','ほら、これで大丈夫。……後輩、意外と不器用なんだね。','（想再多碰一下。）'],
    ['rest_0721','在隔音单间里…','在隔音单间门口停下脚步','先輩，我、就在外面等你。','要给她留空间。','咬了咬下唇，声音压得很低','……分かった。後輩、そこにいて。……すぐ済ませるから。','（被她在外面守着，更紧张了。）'],
    ['onsen_soak','泡温泉','泡在温泉里，白雾升腾','先輩，水温刚刚好。','雾气里的她有点不真实。','把头发挽起，放松地靠在池边','気持ちいいね。……後輩と入ると、温まるのが早い気がする。','（肩の力が抜ける。）'],
    ['onsen_wash','互相擦背','拿着小木盆走到先輩身后','先輩，我帮你擦背？','会不会太冒失。','背对着你坐直，耳根有点红','……お願い、かな。優しくしてね。','（背中から温かさが伝わってくる。）'],
    ['onsen_milk','喝温泉牛奶','从冰箱里拿出冰牛奶','先輩，泡完澡来一瓶温泉牛奶。','她一定会喜欢。','接过去咕咚喝了一口，满足地叹气','んー、最高。後輩、分かってるね。','（この時間、好きだな。）'],
    ['street_walk','逛街','和先輩并肩逛着街角','先輩，那家店好像很有趣，去看看？','想和她多逛一会儿。','自然地跟到你身旁，目光落在橱窗','いいよ。後輩といると、知ってる街も新鮮に見えるね。','（也有点想逛那家店。）'],
    ['street_snack','买小吃','买了一份热腾腾的小吃','先輩，小心烫，先尝一口。','她会不会喜欢。','吹了吹，小心咬下一口','……おいしい。後輩、次はあっちの店にも行こうね。','（还想一起吃。）'],
    ['street_hand','牵手散步','伸出手停在先輩面前','人有点多，牵着手走吧？','会被她握住吗。','看了看你的手，然后轻轻牵住','……はぐれないでよね。後輩。','（手、温かい。）'],
    ['def_walk','散步聊天','在陌生街角停下脚步','先輩，这里好像可以慢慢逛逛。','和她一起探索也不错。','抬头看了看路牌，又看向你','そうだね。後輩がいるなら、どこでも楽しいよ。','（新しい場所も悪くない。）'],
    ['def_sit','找个地方坐下','找了处安静的地方坐下','先輩，坐一会儿再走吧。','想多留一会儿。','在你身边坐下，轻轻晃了晃腿','うん、少し休憩。……後輩の隣、落ち着く。','（時間が止まればいいのに。）'],
    ['date_start','开始约会','站到先輩面前，伸出手','先輩，今天和我约会吧。','希望今天能顺利。','愣了一下，随即笑着把手放上来','いいよ、後輩。今日は何をしてくれるのかな？','（楽しみだな。）'],
    ['date_end','结束约会','在约定的地点停下脚步','先輩，今天谢谢你，我送你回去。','有点舍不得结束。','轻轻摇头，又握了握你的手','こちらこそ。……後輩、また次の約束もしてくれる？','（まだ一緒にいたい。）'],
    ['pat','摸头','抬起手','轻轻摸了摸先輩的头','她会不会觉得我像在哄小孩？','微微低下头把头顶凑到你掌心','……もう、子ども扱いしないでよ。でも、嫌じゃないかな。','（被后辈摸头，心情会变好。）'],
    ['hand','牵手','伸出手','先輩，把手给我好不好？','掌心有点紧张得出汗','看着你的手，慢慢把自己的手放上来','はい。……後輩の手、意外と大きいね。','（不想放开。）'],
    ['hug','拥抱','张开双臂','先輩，抱一下。','心跳有点快','稍微犹豫了一下，然后靠进你怀里','……あったかい。後輩の匂い、落ち着く。','（想多抱一会儿。）'],
    ['lean','靠肩','往先輩身边靠过去','借我靠一下，就一会儿。','希望她不要躲开','身体微微一僵，随后肩膀放松下来','どうぞ。……重かったら言ってね。','（肩に温かさが残る。）'],
    ['arcade','一起打音游','拿出手机和手柄','先輩，来打一局音游？','想看她认真起来的样子','接过手柄，眼里闪过胜负欲','いいよ。負けたら後輩、何かご馳走してね。','（手加減しないから。）'],
    ['tea','喂红茶','端起茶杯递到先輩嘴边','先輩，喝一口看看。','会不会太甜？','小心地抿了一口，眼睛亮起来','……ちょうどいい甘さ。後輩、ありがとう。','（おいしい。）'],
    ['onsen','泡温泉','在温泉边坐下','先輩，一起泡吧？','雾太大，看不清她的表情','把毛巾搭在头上，慢慢滑进水里','気持ちいいね。……後輩、湯冷めしないでよ。','（距離が近い。）'],
    ['touch_chest','碰胸口（有意）','抬起手','先輩，这里……可以碰吗？','心跳得厉害','身体轻轻一颤，却没有躲开','……っ。後輩、そういうのは急に言わないでよ。','（ドキドキが止まらない。）'],
    ['touch_hip','摸臀（有意）','手轻轻落在腰侧','先輩，腰这里很敏感吗？','小心观察她的反应','呼吸明显乱了一拍，抬手按住你的手腕','……んっ、後輩。そこは、ちょっと効くから。','（体が熱くなる。）'],
    ['touch_thigh','摸大腿（有意）','指尖轻触大腿','先輩，腿绷得好紧。','她的反应比想象中大','微微并拢腿，瞪了你一眼又移开视线','……ばか。そんなところ触ったら、分かってるでしょ。','（変な気持ちになりそう。）'],
    ['touch_crotch','碰腿间（有意）','手停在腿间附近','先輩，这里……要不要我帮忙？','空气好像突然变热了','整张脸一下子红透，抓住你的衣角','……後輩のいじわる。……でも、もう少しだけ。','（恥ずかしいけど、嬉しい。）']
  ]).forEach(function (a) {
    ACTIVITY_DIALOGUES[a[0]] = { id: a[0], title: a[1], ua: a[2], us: a[3], ut: a[4], sa: a[5], ss: a[6], st: a[7] };
  });
  [
    ['movie','一起看电影','把两张电影票举到先輩面前','先輩，一起看这部吧？','她会不会喜欢这个题材。','接过票看了看，眼睛亮起来','……いいね。後輩の隣で見たいな。','（暗い館内で距離が近くなりそう。）'],
    ['cook','一起做饭','系上围裙站到灶台边','先輩，今天一起做饭吧？','希望别把厨房弄乱。','站到旁边，把食材摆好','いいよ。後輩、味見役お願いね。','（一緒に作るご飯はおいしい。）'],
    ['massage','帮先輩揉肩','走到先輩身后，把手放在肩上','先輩，肩膀酸吗？我帮你揉揉。','她会放松下来吗。','身体微微一僵，随后慢慢放松','……そこ、気持ちいい。ありがと、後輩。','（後輩の手、意外と上手。）'],
    ['lap','膝枕','拍了拍自己的腿','先輩，要不要躺下休息？','心跳有点快。','犹豫了一下，还是轻轻躺下','……寝ちゃったら起こしてね。','（後輩の膝、落ち着く。）']
  ].forEach(function (a) {
    ACTIVITY_DIALOGUES[a[0]] = { id: a[0], title: a[1], ua: a[2], us: a[3], ut: a[4], sa: a[5], ss: a[6], st: a[7] };
  });
  [
    ['beach_walk','海边散步','赤脚踩在沙滩上，朝先輩伸出手','先輩，浪花打过来了，小心。','她的比基尼被海风吹得有点晃眼。','拎着鞋小跑两步靠近你','……海、きれいだね。後輩と来られてよかった。','（手を繋ぎたいな。）'],
    ['beach_splash','海水里嬉戏','捧起一捧海水朝先輩脚边泼去','先輩，看招！','她会不会反击。','惊叫一声躲开，又笑着踢起水花','……もう、後輩！びしょびしょになっちゃったでしょ！','（楽しい。）'],
    ['beach_sun','沙滩垫上休息','在沙滩垫上躺下，拉先輩坐到身边','先輩，休息一下吧。','阳光下的她比平时更耀眼。','坐在垫子边缘，把防晒霜递给你','……背中、塗ってくれる？後輩。','（緊張する。）'],
    ['beach_photo','给先輩拍照','举起手机对准先輩','先輩，看这边，笑一个。','想把这一刻留下来。','下意识理了理头发，露出有点害羞的笑','……恥ずかしいけど、後輩のカメラならいいよ。','（きれいに撮ってね。）']
  ].forEach(function (a) {
    ACTIVITY_DIALOGUES[a[0]] = { id: a[0], title: a[1], ua: a[2], us: a[3], ut: a[4], sa: a[5], ss: a[6], st: a[7] };
  });
  [
    ['forest_walk','林间散步','踩着落叶走进林间的小路','先輩，小心树根。','阳光从树叶缝隙里落下来，她的侧脸很好看。','回过头，伸手让你牵住','……森の中、静かでいいね。後輩と歩くと、心まで落ち着くよ。','（手を繋いで歩きたいな。）'],
    ['mountain_hike','一起登山','沿着茶沢山的石阶往上走','先輩，还走得动吗？我拉你。','山顶的风景一定值得。','喘了口气，还是把手放进你掌心','……ふふ、後輩に引っ張ってもらうの、悪くないかも。','（頂上まで一緒に。）'],
    ['live_show','看乐队演出','在下北沢ライブハウス的台下跟着节奏摇晃','先輩，这个乐队好棒！','她随着鼓点轻轻点着脚尖。','凑到你耳边，声音盖过音箱','……下北沢の音、最高でしょ？後輩と来られてよかった。','（この街の音楽が好き。）'],
    ['record_browse','淘黑胶唱片','在唱片行一格格翻着旧黑胶','先輩，这张是不是很难找？','她认真看封面的样子很迷人。','眼睛亮起来，把唱片递给你','……これ、名盤だよ！後輩、一緒に聴こう？','（趣味が合うと嬉しい。）'],
    ['vintage_try','试穿乐队 T 恤','从古着衣架里抽出一件旧巡演 T 恤','先輩，这件好像很合你。','古着的布料上有岁月的味道。','比了比肩线，笑着看向你','……ちょっと大きいけど、後輩とお揃いならいいよ。','（二人で着たいな。）'],
    ['theater_show','看小剧场演出','坐在小剧场的红丝绒座椅上等待开演','先輩，下北沢の小劇場、初めて来た。','舞台的灯光慢慢暗下来。','把节目单折好，轻声说','……小さい劇場なのに、すごく引き込まれるね。後輩、また来よう。','（この街らしい時間。）']
  ].forEach(function (a) {
    ACTIVITY_DIALOGUES[a[0]] = { id: a[0], title: a[1], ua: a[2], us: a[3], ut: a[4], sa: a[5], ss: a[6], st: a[7] };
  });
  function renderActivityDialogueLines(title, lines) {
    var card = $('#activityDialogueCard'), tb = $('#activityDialogueTitle'), body = $('#activityDialogueBody');
    if (!card || !body) return;
    card.style.display = 'block';
    if (tb) tb.textContent = title || '互动对话';
    body.innerHTML = '';
    (lines || []).forEach(function (l) {
      var d = document.createElement('div'); d.className = 'dlg-line ' + (l.who === '先輩' ? 'senpai' : 'user');
      var who = document.createElement('b'); who.className = 'dlg-who'; who.textContent = l.who + '：';
      var tx = document.createElement('span'); tx.className = 'dlg-text'; tx.textContent = l.text;
      d.appendChild(who); d.appendChild(tx); body.appendChild(d);
    });
    try { vnSayDialogue(title || '互动对话', lines || []); } catch (e) {}
  }
  function showActivityDialogue(actionId, label) {
    var d = ACTIVITY_DIALOGUES[actionId] || ACTIVITY_DIALOGUES.def_walk;
    if (!d) return null;
    function trimParen(x) { return String(x || '').replace(/^（+/, '').replace(/）+$/, ''); }
    var lines = [
      { who: '后辈', text: '【' + d.ua + '】' + d.us + '（' + trimParen(d.ut) + '）' },
      { who: '先輩', text: '【' + d.sa + '】' + d.ss + '（' + trimParen(d.st) + '）' }
    ];
    var title = (label || d.title) + ' · 互动对话';
    stats.lastDialogue = { id: actionId, title: title, lines: lines, at: Date.now() };
    save(LS.stats, stats);
    renderActivityDialogueLines(title, lines);
    addLog('DIALOGUE', '互动对话：' + (label || d.title));
    return stats.lastDialogue;
  }
  function restoreActivityDialogue() {
    if (stats.lastDialogue && Array.isArray(stats.lastDialogue.lines) && stats.lastDialogue.lines.length) renderActivityDialogueLines(stats.lastDialogue.title, stats.lastDialogue.lines);
  }
  function doLocationAction(id) {
    if (!requireModelConnected()) return;
    var acts = currentLocationActions(), a = null;
    for (var i = 0; i < acts.length; i++) if (acts[i].id === id) a = acts[i];
    if (!a) return;
    if (activeCard().id !== 'senpai') { toast('只有先輩本体可以进行地点行动'); return; }
    if (stats.sex && stats.sex.active) { toast('做爱中，请在下方事件面板互动'); return; }
    var cur = mapCurrent(), placeName = cur ? cur.name : '地点';
    var dating = !!(stats.date && stats.date.active);
    var mult = dating ? 1.5 : 1;
    var beforeDesire = Number(stats.desire) || 0;
    try { if (cur) syncSenpaiTo(cur.id, { source: '地点行动·' + placeName, label: a.label, follow: true, holdMs: 45 * 60000, reasonLabel: placeName }); } catch (e) {}
    var wxEff = weatherLocEffect(cur), wx = wxEff.weather;
    function finish(resultText) {
      var wxSuffix = '（' + wx.name + '：' + (wxEff.note || wx.desc) + '，心情 ' + fmtDelta(wxEff.mood || 0) + '）';
      resultText = String(resultText || '') + wxSuffix;
      if (cur && cur.type === 'beach' && /_bikini$/.test(currentAvatarId())) {
        resultText += '（海滩比基尼契合：好感 +2 · 性欲 +2）';
        stats.desire = clampDesire((Number(stats.desire) || 0) + 2); addFavor(2);
      }
      try {
        var synLT = applySynergy(outfitSceneSynergy(cur && cur.type, a.id));
        if (synLT) resultText += synLT;
        var wxSyn = weatherPlaceSynergy(cur && cur.type);
        if (wxSyn) { var wxSynTxt = applyWeatherSynergy(wxSyn); if (wxSynTxt) resultText += wxSynTxt; }
        if (a.event === 'sensitive') { try { lustOnSensitiveTouch('location'); } catch (e) {} }
        if (a.id === 'live_show' && !(stats.liveShow && stats.liveShow.active)) { try { startLiveShow(); } catch (e) {} }
        setLastActionResult('location', a.id, placeName + ' · ' + a.label, resultText, { locId: cur && cur.id });
      } catch (e) {}
      stats.lastLocationEvent = placeName + ' · ' + a.label;
      stats.stateAt = Date.now();
      var storyAtBefore = stats.lastStory ? Number(stats.lastStory.at) || 0 : 0;
      try { triggerLocationStory((cur && cur.type) || 'default', placeName); } catch (e) {}
      var newStory = (stats.lastStory && (Number(stats.lastStory.at) || 0) !== storyAtBefore) ? stats.lastStory : null;
      save(LS.stats, stats);
      unlockAchievement('location_first');
      addLog('MAP', '地点行动 ' + placeName + ' · ' + a.label);
      var info = $('#mapEventInfo'); if (info) info.textContent = resultText;
      var lex = { energy: (-1) + (wxEff.energy || 0), trust: 1, possess: 0 };
      if (/home_tea|cafe_tea|cafe_chat|onsen_milk|street_snack/.test(a.id)) lex.energy += 3;
      if (/^home_|^cafe_|^park_/.test(a.id)) lex.trust += 2;
      if (/^hotel_/.test(a.id)) { lex.possess += 4; lex.trust += 1; lex.energy -= 2; }
      if (a.id === 'hotel_sex') { lex.energy -= 6; lex.possess += 6; }
      if (/^onsen/.test(a.id)) lex.energy += 7;
      if (/^arcade/.test(a.id)) lex.energy -= 3;
      if (/^street/.test(a.id)) lex.trust += 1;
      try { applyInteractionEffects(lex, a.label); } catch (e) {}
      // 即刻行动：立即结算，不创建持续活动（无 durationMin / endsAt / perMin / 倒计时 / 完成结算）；仅做一次性的先輩位置、换装与幻想联动
      try {
        if (localMap && cur) syncSenpaiTo(cur.id, { source: '地点行动·' + placeName + ' · ' + a.label, label: placeName + ' · ' + a.label, follow: true, holdMs: 45 * 60000, reasonLabel: a.activity || a.label });
        maybeAutoOutfit('地点行动');
        if (/胡思乱想/.test(String(a.activity || ''))) { try { maybeHomewearFantasy('activity'); } catch (e) {} }
      } catch (e) {}
      try { showActivityDialogue(a.id, a.label); } catch (e) {}
      try { vnSayAction(placeName + ' · ' + a.label, resultText, (stats.lastDialogue && stats.lastDialogue.lines) || [], newStory); } catch (e) {}
      if (stats.desire >= 100 && !canIntimacy() && !(stats.sex && stats.sex.active)) enterLustState();
      refreshStats(); renderMapCard(); renderLustPanel();
      toast(placeName + ' · ' + a.label + '：' + resultText.slice(0, 30));
    }
    stats.mood = clampState((Number(stats.mood) || 0) + (a.mood || 0) * mult * outfitModFor('mood') + (wxEff.mood || 0));
    if (a.favor) addFavor(a.favor * mult);
    if (a.event === 'sex') {
      if (canIntimacy()) {
        finish('与先輩在 ' + placeName + ' 做爱——粉色主题已开启。');
        startSexEvent({ casual: false, placeName: placeName });
        return;
      }
      var chk = casualIntimacyCheck();
      if (dating && chk.available) {
        finish('约会结束前在 ' + placeName + ' 临时攻陷了先輩（意外缠绵）。');
        startSexEvent({ casual: true, placeName: placeName });
        unlockAchievement('casual_sex');
        return;
      }
      stats.desire = clampDesire(beforeDesire + (a.desire || 6) + 6);
      finish('先輩还在克制阶段（需恋人 / 知音，或约会结束前的意外缠绵条件）；性欲升到 ' + Math.round(stats.desire) + '%。');
      return;
    }
    if (a.event === 'sensitive') {
      var spike = clampDesire(beforeDesire + 25);
      var settle = clampDesire(Math.max(beforeDesire + 10, spike - 15));
      stats.desire = settle;
      unlockAchievement('touch_accidental');
      addLog('LUST', '地点行动(' + a.label + ')敏感接触：性欲 ' + Math.round(beforeDesire) + ' → 峰值 ' + Math.round(spike) + ' → 回落 ' + Math.round(settle));
      if (a.activity) setSenpaiActivity(a.activity);
      finish(a.label + '时碰到了先輩的敏感带：性欲先飙升再回落到 ' + Math.round(settle) + '%（比之前更高）。');
      return;
    }
    if (a.event === 'lust') {
      if (a.activity) setSenpaiActivity(a.activity);
      stats.desire = clampDesire(Math.max(beforeDesire + (a.desire || 0) * mult, 100));
      finish('先輩在 ' + placeName + ' 的隔音单间里进入色欲缠身状态…');
      enterLustState();
      return;
    }
    stats.desire = clampDesire(beforeDesire + (a.desire || 0) * mult * outfitModFor('desire') + (canIntimacy() ? 0 : 6));
    if (a.activity) setSenpaiActivity(a.activity);
    var special = '';
    if (a.id === 'record_listen') { var rr = collectRecordAudition(); special = rr.ok ? rr.text : '（今日试听已完成，明天再来）'; }
    else if (a.id === 'vintage_try') { var vv = collectVintageTryOn(); special = vv.ok ? vv.text : '（今日试搭已完成，明天再来）'; }
    else if (a.id === 'theater_show') {
      var tr = beginTheaterRun(null, { silent: true });
      if (tr.ok) special = '小剧场剧目《' + tr.play.name + '》开演（第 1/' + tr.run.actCount + ' 幕「' + tr.play.acts[0].title + '」· 票根 ' + tr.run.ticketNo + '）';
      else if (tr.error === 'active' && tr.run) special = '当前剧目《' + tr.run.playName + '》正在上演（第 ' + ((Number(tr.run.act) || 0) + 1) + '/' + (tr.run.actCount || 3) + ' 幕）';
    }
    finish(a.label + (special ? '：' + special : '') + '：心情 ' + Math.round(stats.mood) + '，性欲 ' + Math.round(stats.desire) + '%' + (dating ? '（约会加成 ×1.5）' : '') + (canIntimacy() ? '' : '（伦理克制让性欲升得更多）'));
  }
  var map3d = {
    renderer: null, scene: null, camera: null, canvas: null, pickables: [], shownIds: [], beacon: null, ring: null,
    mode: 'none', theta: 0.85, phi: 0.95, radius: 16, target: null, pointer: { down: false, x: 0, y: 0, moved: 0 },
    loopStarted: false, lastTime: 0, visibleCount: 0, labelCount: 0, failed3d: false, baseRadius: 16,
    autoRotate: false, pointers: {}, pinch: null, lostTimer: null, bakedMeshes: 0,
    inertia: null, inertia2d: null, map2d: { scale: 1, ox: 0, oy: 0 }, dragging: false, gestureHadPinch: false, suppressClickUntil: 0, last2dTapAt: 0,
    senpaiArrow: null, senpaiLabel: null, senpaiMove: null, senpaiWorld: null
  };
  window.__map3d = map3d;
  var MAP_ATLAS_KINDS = ['plain', 'brick', 'wood', 'roof', 'plaster', 'stone', 'foliage', 'water', 'sand', 'fabric', 'metal', 'glass', 'dirt', 'neon', 'tile', 'asphalt'];
  var map3dTexCache = {}, map3dAtlasCache = null;
  function map3dDrawKind(c, kind) {
    var S = 64;
    c.width = S; c.height = S;
    var x = c.getContext('2d');
    function dot(px, py, r, col) { x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill(); }
    if (kind === 'plain') { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, S, S); }
    else if (kind === 'brick') {
      x.fillStyle = '#2196d9'; x.fillStyle = '#e3e3e3'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#b4b4b4'; x.lineWidth = 2;
      for (var by = 0; by <= S; by += 16) { x.beginPath(); x.moveTo(0, by); x.lineTo(S, by); x.stroke(); }
      for (var r0 = 0; r0 < 4; r0++) for (var bx = (r0 % 2) * 16; bx <= S; bx += 32) { x.beginPath(); x.moveTo(bx, r0 * 16); x.lineTo(bx, r0 * 16 + 16); x.stroke(); }
    } else if (kind === 'wood') {
      x.fillStyle = '#e6e6e6'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#bdbdbd'; x.lineWidth = 2;
      for (var wx = 0; wx <= S; wx += 16) { x.beginPath(); x.moveTo(wx, 0); x.lineTo(wx, S); x.stroke(); }
      x.strokeStyle = '#d2d2d2'; x.lineWidth = 1;
      for (var wi = 0; wi < 14; wi++) { var wxx = (wi * 13) % S; x.beginPath(); x.moveTo(wxx, 0); x.bezierCurveTo(wxx + 3, 20, wxx - 2, 42, wxx + 2, S); x.stroke(); }
    } else if (kind === 'roof') {
      x.fillStyle = '#dcdcdc'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#aaaaaa'; x.lineWidth = 2;
      for (var ry = 0; ry <= S; ry += 14) {
        x.beginPath(); x.moveTo(0, ry); x.lineTo(S, ry); x.stroke();
        for (var rx = ((ry / 14) % 2) * 10; rx <= S; rx += 20) { x.beginPath(); x.arc(rx, ry, 10, 0, Math.PI); x.stroke(); }
      }
    } else if (kind === 'plaster') {
      x.fillStyle = '#f1f1f1'; x.fillRect(0, 0, S, S);
      for (var pi = 0; pi < 95; pi++) { var pxx = (pi * 37 + 11) % S, pyy = (pi * 53 + 7) % S; x.fillStyle = pi % 3 ? '#e6e6e6' : '#f8f8f8'; x.fillRect(pxx, pyy, 1.5, 1.5); }
    } else if (kind === 'stone') {
      x.fillStyle = '#e0e0e0'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#b2b2b2'; x.lineWidth = 2;
      for (var sr = 0; sr < 4; sr++) {
        var sy = sr * 16, off = (sr % 2) * 12;
        x.beginPath(); x.moveTo(0, sy); x.lineTo(S, sy); x.stroke();
        for (var sx = off; sx < S; sx += 24) { x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx, sy + 16); x.stroke(); }
      }
      x.strokeStyle = '#c9c9c9'; x.lineWidth = 1;
      for (var si = 0; si < 7; si++) { var sx2 = (si * 23 + 8) % S, sy2 = (si * 31 + 5) % S; x.strokeRect(sx2, sy2, 9, 6); }
    } else if (kind === 'foliage') {
      x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, S, S);
      for (var fi = 0; fi < 120; fi++) { var fx = (fi * 17 + 3) % S, fy = (fi * 29 + 9) % S; dot(fx, fy, 2 + (fi % 3), fi % 3 === 0 ? '#f2f2f2' : (fi % 3 === 1 ? '#c4c4c4' : '#e2e2e2')); }
    } else if (kind === 'water') {
      x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#b6b6b6'; x.lineWidth = 2;
      for (var wy = 8; wy < S; wy += 14) { x.beginPath(); for (var wvx = 0; wvx <= S; wvx += 4) { var wvy = wy + Math.sin((wvx + wy) / 7) * 3; if (wvx === 0) x.moveTo(wvx, wvy); else x.lineTo(wvx, wvy); } x.stroke(); }
    } else if (kind === 'sand') {
      x.fillStyle = '#efefef'; x.fillRect(0, 0, S, S);
      for (var sdi = 0; sdi < 160; sdi++) { x.fillStyle = sdi % 3 ? '#dcdcdc' : '#fbfbfb'; x.fillRect((sdi * 41) % S, (sdi * 19 + 3) % S, 1.4, 1.4); }
    } else if (kind === 'fabric') {
      x.fillStyle = '#efefef'; x.fillRect(0, 0, S, S);
      for (var fbx = 0; fbx < S; fbx += 12) { x.fillStyle = '#d0d0d0'; x.fillRect(fbx, 0, 6, S); }
      x.strokeStyle = '#e0e0e0'; x.lineWidth = 1;
      for (var fby = 0; fby < S; fby += 8) { x.beginPath(); x.moveTo(0, fby); x.lineTo(S, fby); x.stroke(); }
    } else if (kind === 'metal') {
      x.fillStyle = '#dddddd'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#c0c0c0'; x.lineWidth = 1;
      for (var mxi = 0; mxi < S; mxi += 4) { x.beginPath(); x.moveTo(mxi, 0); x.lineTo(mxi, S); x.stroke(); }
      for (var mri = 0; mri < 5; mri++) { dot(8 + (mri % 3) * 22, 12 + Math.floor(mri / 3) * 38, 2.2, '#a6a6a6'); dot(18 + (mri % 2) * 24, 42 - (mri % 2) * 26, 2.2, '#f4f4f4'); }
      x.strokeStyle = '#b0b0b0'; x.lineWidth = 2; x.strokeRect(1, 1, S - 2, S - 2);
    } else if (kind === 'glass') {
      x.fillStyle = '#eeeeee'; x.fillRect(0, 0, S, S);
      x.fillStyle = '#d6d6d6'; x.beginPath(); x.moveTo(0, 26); x.lineTo(26, 0); x.lineTo(42, 0); x.lineTo(0, 42); x.fill();
      x.fillStyle = '#fafafa'; x.beginPath(); x.moveTo(30, 64); x.lineTo(64, 30); x.lineTo(64, 44); x.lineTo(44, 64); x.fill();
      x.strokeStyle = '#b4b4b4'; x.lineWidth = 2; x.strokeRect(1, 1, S - 2, S - 2); x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.moveTo(0, S / 2); x.lineTo(S, S / 2); x.stroke();
    } else if (kind === 'dirt') {
      x.fillStyle = '#dddddd'; x.fillRect(0, 0, S, S);
      for (var di = 0; di < 110; di++) { dot((di * 37 + 7) % S, (di * 47 + 3) % S, 1 + (di % 3), di % 2 ? '#bdbdbd' : '#efefef'); }
    } else if (kind === 'neon') {
      x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#cdcdcd'; x.lineWidth = 1;
      for (var ni = 0; ni <= S; ni += 8) { x.beginPath(); x.moveTo(ni, 0); x.lineTo(ni, S); x.moveTo(0, ni); x.lineTo(S, ni); x.stroke(); }
      for (var nk = 0; nk < 18; nk++) dot((nk * 23 + 5) % S, (nk * 31 + 7) % S, 1.8, '#ffffff');
    } else if (kind === 'tile') {
      x.fillStyle = '#e9e9e9'; x.fillRect(0, 0, S, S);
      for (var ty = 0; ty < 4; ty++) for (var tx = 0; tx < 4; tx++) { if ((tx + ty) % 2 === 0) { x.fillStyle = '#d8d8d8'; x.fillRect(tx * 16, ty * 16, 16, 16); } }
      x.strokeStyle = '#c4c4c4'; x.lineWidth = 1; x.strokeRect(0, 0, S, S);
    } else {
      x.fillStyle = '#d9d9d9'; x.fillRect(0, 0, S, S);
      for (var ai = 0; ai < 150; ai++) { x.fillStyle = ai % 3 === 0 ? '#c4c4c4' : (ai % 3 === 1 ? '#ececec' : '#d2d2d2'); x.fillRect((ai * 43 + 5) % S, (ai * 59 + 9) % S, 1.5, 1.5); }
      x.strokeStyle = '#c6c6c6'; x.lineWidth = 1; x.beginPath(); x.moveTo(6, 12); x.lineTo(22, 20); x.lineTo(28, 36); x.lineTo(46, 44); x.stroke();
    }
  }
  function map3dKindTexture(kind) {
    kind = MAP_ATLAS_KINDS.indexOf(kind) >= 0 ? kind : 'plain';
    if (kind === 'plain') return null;
    if (map3dTexCache[kind]) return map3dTexCache[kind];
    var c = document.createElement('canvas'); map3dDrawKind(c, kind);
    var tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
    map3dTexCache[kind] = tex; return tex;
  }
  function map3dAtlasTexture() {
    if (map3dAtlasCache) return map3dAtlasCache;
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var x = c.getContext('2d'), tile;
    MAP_ATLAS_KINDS.forEach(function (kind, i) {
      tile = document.createElement('canvas'); map3dDrawKind(tile, kind);
      x.drawImage(tile, (i % 4) * 64, Math.floor(i / 4) * 64);
    });
    var tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
    map3dAtlasCache = tex; return tex;
  }
  function map3dAutoKind(color, emissive) {
    if (emissive) return 'plain';
    var hex = 0xffffff;
    if (typeof color === 'number') hex = color;
    else if (color && typeof color.getHex === 'function') hex = color.getHex();
    else if (color && typeof color === 'object' && color.r != null) hex = (Math.round(color.r * 255) << 16) | (Math.round(color.g * 255) << 8) | Math.round(color.b * 255);
    var r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (g > r * 1.16 && g > b * 1.12) return 'foliage';
    if (b > r * 1.22 && b > g * 1.05) return 'water';
    if (r > 185 && g > 155 && b < 165 && r > b * 1.3) return 'sand';
    if (r > 125 && g > 55 && g < 145 && b < 115 && r > g * 1.18) return 'roof';
    if (r > 85 && r < 195 && g > 50 && g < 150 && b < 125 && r > g * 1.1 && g >= b * 0.88) return 'wood';
    if (mx - mn < 22 && r < 105) return 'metal';
    if (r > 195 && g > 175 && b > 125) return 'plaster';
    if (mx - mn < 34 && r >= 105) return 'stone';
    if (b > r * 1.15) return 'brick';
    return 'plaster';
  }
  function map3dScaleUV(geom, su, sv) {
    try {
      var uv = geom && geom.attributes && geom.attributes.uv; if (!uv) return;
      var a = uv.array, k = 0;
      for (var i = 0; i < uv.count; i++) { a[i * 2] *= su; a[i * 2 + 1] *= sv; }
      uv.needsUpdate = true;
    } catch (e) {}
  }
  function map3dMat(color, emissive, opacity, kind) {
    var k = kind || map3dAutoKind(color, emissive), tex = map3dKindTexture(k);
    var m;
    if (emissive) m = new THREE.MeshBasicMaterial({ color: color });
    else m = new THREE.MeshLambertMaterial({ color: color, transparent: opacity != null, opacity: opacity != null ? opacity : 1 });
    if (tex) m.map = tex;
    m.userData = m.userData || {}; m.userData.atlasKind = k;
    return m;
  }
  function map3dBox(parent, w, h, d, color, x, y, z, emissive, kind) {
    var geo = new THREE.BoxGeometry(w, h, d), k = kind || map3dAutoKind(color, emissive);
    map3dScaleUV(geo, Math.max(1, Math.round(Math.max(w, d) * 0.55)), Math.max(1, Math.round(h * 0.55)));
    var m = new THREE.Mesh(geo, map3dMat(color, emissive, null, k));
    m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m;
  }
  function map3dCyl(parent, r1, r2, h, color, x, y, z, seg, emissive, kind) {
    var cs = seg || 16, big = Math.max(Math.abs(r1 || 0), Math.abs(r2 || 0));
    if (big < 0.12) cs = Math.min(cs, 8); else if (cs < 12) cs = Math.max(10, Math.round(cs * 1.4)); else if (cs <= 32) cs += 4;
    var geo = new THREE.CylinderGeometry(r1, r2, h, cs, 1), k = kind || map3dAutoKind(color, emissive);
    map3dScaleUV(geo, Math.max(1, Math.round(big * 3.2)), Math.max(1, Math.round(h * 0.7)));
    var m = new THREE.Mesh(geo, map3dMat(color, emissive, null, k));
    m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m;
  }
  function map3dSphere(parent, r, color, x, y, z, emissive, kind) {
    var geo = new THREE.SphereGeometry(r, r >= 0.5 ? 18 : 12, r >= 0.5 ? 14 : 8), k = kind || map3dAutoKind(color, emissive);
    map3dScaleUV(geo, Math.max(1, Math.round(r * 2.6)), Math.max(1, Math.round(r * 1.8)));
    var m = new THREE.Mesh(geo, map3dMat(color, emissive, null, k));
    m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m;
  }
  function map3dChamferBox(parent, w, h, d, color, x, y, z, kind, bevel) {
    var r = Math.max(0.025, Math.min(0.16, bevel != null ? bevel : Math.min(w, h, d) * 0.09));
    var bt = r * 0.55, hw = w / 2 - r, hh = h / 2 - r, sh = new THREE.Shape();
    sh.moveTo(-hw, -h / 2); sh.lineTo(hw, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
    sh.lineTo(w / 2, hh); sh.quadraticCurveTo(w / 2, h / 2, hw, h / 2); sh.lineTo(-hw, h / 2);
    sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh); sh.lineTo(-w / 2, -hh); sh.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);
    var depth = Math.max(0.02, d - bt * 2);
    var geo = new THREE.ExtrudeGeometry(sh, { depth: depth, steps: 1, bevelEnabled: true, bevelSegments: 2, bevelSize: bt, bevelThickness: bt, curveSegments: 4 });
    geo.translate(0, 0, -depth / 2);
    var k = kind || map3dAutoKind(color, false); map3dScaleUV(geo, Math.max(1, Math.round(w * 0.5)), Math.max(1, Math.round(h * 0.5)));
    var m = new THREE.Mesh(geo, map3dMat(color, false, null, k));
    m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m;
  }
  function map3dPitchedRoof(parent, w, d, rh, color, x, y, z, kind) {
    var grp = new THREE.Group(), half = Math.max(0.4, w / 2), slope = Math.sqrt(half * half + rh * rh), ang = Math.atan2(rh, half);
    [-1, 1].forEach(function (sx) {
      var geo = new THREE.BoxGeometry(slope + 0.12, 0.13, d + 0.32, 3, 1, 1);
      map3dScaleUV(geo, 2.4, Math.max(1, Math.round(d * 0.9)));
      var panel = new THREE.Mesh(geo, map3dMat(color, false, null, kind || 'roof'));
      panel.position.set(sx * half / 2, rh / 2, 0); panel.rotation.z = -sx * ang; grp.add(panel);
    });
    var ridgeGeo = new THREE.CylinderGeometry(0.09, 0.09, d + 0.42, 12); ridgeGeo.rotateX(Math.PI / 2);
    var ridge = new THREE.Mesh(ridgeGeo, map3dMat(0x8a3f2c, false, null, 'roof')); ridge.position.set(0, rh + 0.1, 0); grp.add(ridge);
    [-1, 1].forEach(function (sz) { map3dBox(grp, w * 0.96, 0.1, 0.12, 0x7a3a2a, 0, 0.08, sz * (d / 2 + 0.14), false, 'wood'); });
    grp.position.set(x || 0, y || 0, z || 0); parent.add(grp); return grp;
  }
  function map3dTree(parent, x, z, s, c1, c2) {
    s = s || 1;
    map3dCyl(parent, 0.11 * s, 0.16 * s, 1.35 * s, 0x5f4530, x, 0.67 * s, z, 10, false, 'wood');
    map3dSphere(parent, 0.62 * s, c1 || 0x3f7a4a, x, 1.75 * s, z, false, 'foliage');
    map3dSphere(parent, 0.44 * s, c2 || 0x4f8f59, x + 0.42 * s, 1.45 * s, z + 0.16 * s, false, 'foliage');
    map3dSphere(parent, 0.4 * s, c1 || 0x3f7a4a, x - 0.36 * s, 1.5 * s, z - 0.2 * s, false, 'foliage');
    map3dSphere(parent, 0.34 * s, c2 || 0x4f8f59, x + 0.08 * s, 2.2 * s, z - 0.08 * s, false, 'foliage');
  }
  function map3dLampPost(parent, x, z, h, color, glow) {
    h = h || 1.7;
    map3dChamferBox(parent, 0.26, 0.16, 0.26, 0x5a5650, x, 0.08, z, 'stone', 0.04);
    map3dCyl(parent, 0.055, 0.075, h, color || 0x4a4842, x, h / 2 + 0.1, z, 12, false, 'metal');
    map3dSphere(parent, 0.14, glow || 0xffd88a, x, h + 0.18, z, true);
    map3dCyl(parent, 0.17, 0.1, 0.1, 0x3a3834, x, h + 0.34, z, 12, false, 'metal');
  }
  function map3dWindows(parent, rows, cols, bw, bh, color, y0, zFront, gapX, gapY, wsize) {
    var ws = wsize || 0.42, wh = ws * 0.95;
    var sx = gapX || (bw / (cols + 0.6)), sy = gapY || (bh / (rows + 0.6));
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var wx = -bw / 2 + (c + 0.5) * (bw / cols);
        var wy = y0 + (r + 0.5) * sy;
        map3dBox(parent, ws, wh, 0.08, color, wx, wy, (zFront || 0) + 0.02, true);
      }
    }
  }
  function map3dBuildingDetail(g, loc, type, w, d, h) {
    var fz = d / 2;
    map3dChamferBox(g, w + 0.2, 0.16, d + 0.2, 0x6b5848, 0, h + 0.02, 0, 'stone', 0.05);
    var skipWin = ['livehouse', 'record', 'vintage', 'theater', 'arcade'];
    if (skipWin.indexOf(type) < 0) {
      var rows = h >= 3.05 ? 2 : 1, cols = Math.max(2, Math.min(3, Math.floor(w / 0.9)));
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var wx = -w / 2 + (c + 0.5) * (w / cols), wy = 1.38 + r * 0.94;
        if (wy > h - 0.28) continue;
        map3dBox(g, 0.74, 0.84, 0.08, 0x3a3430, wx, wy, fz + 0.015, false, 'wood');
        map3dBox(g, 0.58, 0.68, 0.06, 0xffe08a, wx, wy, fz + 0.055, true);
        map3dBox(g, 0.82, 0.07, 0.14, 0x9a8a78, wx, wy - 0.45, fz + 0.05, false, 'stone');
        map3dBox(g, 0.04, 0.68, 0.04, 0x3a3430, wx, wy, fz + 0.09, false, 'wood');
      }
    }
    [-1, 1].forEach(function (sx) {
      var px = sx * (w / 2 - 0.25), pz = fz + 0.36;
      map3dCyl(g, 0.14, 0.18, 0.3, 0x9a6a4a, px, 0.17, pz, 12, false, 'wood');
      map3dSphere(g, 0.24, 0x4f8f59, px, 0.52, pz, false, 'foliage');
      map3dSphere(g, 0.16, 0x6aa85f, px + 0.12, 0.68, pz + 0.06, false, 'foliage');
    });
    map3dChamferBox(g, 0.58, 0.42, 0.34, 0xd2d0c8, w / 2 + 0.24, 0.48, -d * 0.18, 'metal', 0.05);
    var fan = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 14), map3dMat(0x3a3a40, false, null, 'metal'));
    fan.rotation.z = Math.PI / 2; fan.position.set(w / 2 + 0.43, 0.48, -d * 0.18); g.add(fan);
    map3dCyl(g, 0.04, 0.04, h * 0.68, 0x6a6a70, w / 2 + 0.05, h * 0.42, -d * 0.31, 8, false, 'metal');
    map3dLampPost(g, -w / 2 - 0.32, fz + 0.56, 1.35, 0x4a4842, 0xffd88a);
  }
  function map3dModelDetail326(g, loc, type, w, d, h) {
    var id = String(loc.id || ''), fz = d / 2, i, x, z;
    var buildingTypes = ['home', 'apartment', 'school', 'library', 'gym', 'cafe', 'shop', 'bookstore', 'ramen', 'arcade', 'station', 'lovehotel', 'restroom', 'onsen', 'livehouse', 'record', 'vintage', 'theater'];
    if (buildingTypes.indexOf(type) >= 0) map3dBuildingDetail(g, loc, type, w, d, h);
    if (id === 'school') {
      map3dChamferBox(g, 0.92, 1.0, 0.66, 0xe6d8c2, w * 0.28, h + 0.52, fz * 0.08, 'plaster', 0.06);
      var clk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24), map3dMat(0xfff4de, false, null, 'plaster'));
      clk.rotation.x = Math.PI / 2; clk.position.set(w * 0.28, h + 0.74, fz * 0.08 + 0.38); g.add(clk);
      map3dBox(g, 0.05, 0.2, 0.03, 0x303030, w * 0.28, h + 0.78, fz * 0.08 + 0.44); map3dBox(g, 0.15, 0.05, 0.03, 0x303030, w * 0.28 + 0.05, h + 0.74, fz * 0.08 + 0.44);
      map3dCyl(g, 0.045, 0.045, 2.7, 0x8a7a6a, -w * 0.42, 1.35, -d * 0.34, 12, false, 'metal');
      map3dBox(g, 0.86, 0.44, 0.05, 0xb84a4a, -w * 0.42 + 0.43, 2.36, -d * 0.34, false, 'fabric');
      for (i = 0; i < 3; i++) map3dChamferBox(g, 2.3 - i * 0.45, 0.12, 0.55, 0xcbbca8, 0, 0.08 + i * 0.11, fz + 0.52 + i * 0.16, 'stone', 0.03);
    } else if (id === 'library') {
      [-1, 1].forEach(function (sx) { [-0.24, 0.24].forEach(function (u) { var cx = sx * w * 0.32 + u * w * 0.42; map3dCyl(g, 0.13, 0.15, 2.05, 0xe2d6c4, cx, 1.08, fz + 0.48, 16, false, 'stone'); map3dChamferBox(g, 0.42, 0.14, 0.42, 0xd8cbb8, cx, 2.16, fz + 0.48, 'stone', 0.04); map3dChamferBox(g, 0.42, 0.12, 0.42, 0xd8cbb8, cx, 0.08, fz + 0.48, 'stone', 0.04); }); });
      map3dChamferBox(g, w * 0.82, 0.22, 0.42, 0xd8cbb8, 0, 2.32, fz + 0.38, 'stone', 0.04);
      for (i = 0; i < 3; i++) map3dChamferBox(g, w * 0.7 - i * 0.35, 0.11, 0.46, 0xcfc0aa, 0, 0.08 + i * 0.1, fz + 0.72 + i * 0.20, 'stone', 0.03);
    } else if (id === 'gym') {
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.12, 2.3, 0.12, 0x4a4e58, sx * w * 0.36, 1.28, fz + 0.3, false, 'metal'); });
      map3dBox(g, w * 0.74, 0.16, 0.14, 0x4a4e58, 0, 2.42, fz + 0.3, false, 'metal');
      map3dBox(g, w * 0.58, 1.75, 0.06, 0x9fd8e8, 0, 1.30, fz + 0.08, false, 'glass');
      var plate = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.11, 12, 28), map3dMat(0x3a3a42, false, null, 'metal'));
      plate.position.set(w * 0.34, h + 0.48, fz + 0.1); g.add(plate);
    } else if (id === 'cafe' || id === 'cafe_2') {
      for (i = 0; i < 6; i++) map3dBox(g, w * 0.12, 0.1, 0.62 + (i % 2) * 0.05, i % 2 ? 0xf2ead8 : 0xb85a4a, -w * 0.34 + i * w * 0.136, 2.12, fz + 0.34, false, 'fabric').rotation.x = 0.16;
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.04, 0.04, 2.0, 0x6a5a4a, sx * w * 0.34, 1.0, fz + 0.64, 10, false, 'metal'); });
      [-1, 1].forEach(function (sx) {
        var tx = sx * (w * 0.34), tz = fz + 0.86;
        map3dCyl(g, 0.42, 0.42, 0.07, 0xeadbc2, tx, 0.55, tz, 20, false, 'wood');
        map3dCyl(g, 0.045, 0.05, 0.52, 0x6a5a4a, tx, 0.27, tz, 10, false, 'metal');
        [-1, 1].forEach(function (u) { map3dBox(g, 0.28, 0.06, 0.28, 0xb08a66, tx + u * 0.42, 0.32, tz, false, 'wood'); map3dBox(g, 0.28, 0.34, 0.06, 0xb08a66, tx + u * 0.42, 0.52, tz - 0.12, false, 'wood'); });
      });
    } else if (id === 'bookstore' || id === 'shop' || id === 'shop_2' || id === 'shop_3') {
      for (i = 0; i < 5; i++) map3dBox(g, 0.16, 0.26 + (i % 2) * 0.1, 0.2, [0x9a4a4a, 0x4a6a8a, 0x6a8a4a, 0xc8a04a][i % 4], -w * 0.34 + i * 0.23, 0.72, fz + 0.48, false, 'plain');
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.1, 1.7, 0.1, 0x7a5a3a, sx * w * 0.32, 0.85, fz + 0.7, false, 'wood'); });
      map3dBox(g, w * 0.7, 0.08, 0.5, 0x8a6a4a, 0, 1.72, fz + 0.54, false, 'wood').rotation.x = 0.12;
    } else if (id === 'ramen' || id === 'ramen_2') {
      for (i = -1; i <= 1; i++) { map3dCyl(g, 0.17, 0.17, 0.5, 0x9a3a32, i * 0.48, 0.25, fz + 0.72, 14, false, 'fabric'); map3dCyl(g, 0.22, 0.22, 0.06, 0x6a4a32, i * 0.48, 0.53, fz + 0.72, 16, false, 'wood'); }
      map3dChamferBox(g, w * 0.62, 0.12, 0.32, 0x8a5a3a, 0, 1.0, fz + 0.6, 'wood', 0.03);
      for (i = 0; i < 3; i++) { var st = new THREE.Mesh(new THREE.SphereGeometry(0.24 - i * 0.04, 14, 10), map3dMat(0xffffff, false, 0.18 - i * 0.04, 'plain')); st.position.set(i * 0.24 - 0.24, 1.28 + i * 0.22, fz + 0.2); g.add(st); }
    } else if (id === 'arcade' || id === 'arcade_2' || id === 'arcade_3') {
      var arch = new THREE.Mesh(new THREE.TorusGeometry(w * 0.32, 0.06, 10, 30, Math.PI), map3dMat(0xff4fa3, true));
      arch.position.set(0, 2.55, fz + 0.36); g.add(arch);
      var arch2 = new THREE.Mesh(new THREE.TorusGeometry(w * 0.26, 0.045, 8, 26, Math.PI), map3dMat(0x5fe8ff, true));
      arch2.position.set(0, 2.55, fz + 0.42); g.add(arch2);
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.12, 1.9, 0.12, 0x3a3450, sx * w * 0.32, 1.55, fz + 0.36, false, 'metal'); });
      if (id === 'arcade_3') { for (i = -1; i <= 1; i++) { map3dBox(g, 0.66, 0.95, 0.34, 0x28243a, i * 0.78, 0.62, fz + 0.52, false, 'metal'); map3dBox(g, 0.5, 0.36, 0.04, 0x8ff2ff, i * 0.78, 0.82, fz + 0.7, true); } }
    } else if (id === 'station' || id === 'station_2') {
      map3dPitchedRoof(g, w * 0.96, d * 0.72, 0.55, 0x6a7a8a, 0, 2.72, fz * 0.18, 'metal');
      [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { map3dCyl(g, 0.07, 0.07, 2.6, 0x4a525c, sx * w * 0.4, 1.3, fz * 0.18 + sz * d * 0.24, 10, false, 'metal'); }); });
      [-1, 1].forEach(function (sz) { map3dBox(g, w * 1.05, 0.1, 0.12, 0x3a3e46, 0, 0.07, sz * d * 0.48 + fz + 0.5, false, 'metal'); map3dBox(g, w * 0.98, 0.05, 0.08, 0x6a6e76, 0, 0.12, sz * d * 0.48 + fz + 0.42, false, 'metal'); });
      map3dChamferBox(g, w * 0.64, 0.14, d * 0.52, 0xc8c2b8, 0, 0.18, fz * 0.18, 'stone', 0.04);
    } else if (id === 'shrine' || id === 'shrine_2') {
      [-1, 1].forEach(function (sx) {
        var lx = sx * (w * 0.36), lz = fz + 0.58;
        map3dChamferBox(g, 0.34, 0.18, 0.34, 0x8a8880, lx, 0.09, lz, 'stone', 0.04);
        map3dCyl(g, 0.09, 0.12, 0.62, 0x9a9890, lx, 0.46, lz, 12, false, 'stone');
        map3dBox(g, 0.3, 0.28, 0.3, 0xffd88a, lx, 0.86, lz, true);
        var lr = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 8), map3dMat(0x8a8880, false, null, 'stone')); lr.position.set(lx, 1.08, lz); g.add(lr);
      });
      [0, 1].forEach(function (r) { [-1, 1].forEach(function (sx) { map3dBox(g, 0.06, 0.76, 0.06, 0x7a5a3a, sx * 0.5, 0.45, fz + 0.48 + r * 0.2, false, 'wood'); }); map3dBox(g, 1.16, 0.05, 0.06, 0x7a5a3a, 0, 0.62, fz + 0.48 + r * 0.2, false, 'wood'); });
      for (i = -1; i <= 1; i++) map3dBox(g, 0.2, 0.24, 0.04, 0xf0e6d2, i * 0.3, 0.76, fz + 0.48, false, 'wood');
      var rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 12), map3dMat(0xd8c08a, false, null, 'fabric'));
      rope.rotation.z = Math.PI / 2; rope.position.set(0, 1.36, fz + 0.64); g.add(rope);
      for (i = -1; i <= 1; i++) map3dBox(g, 0.08, 0.28, 0.02, 0xffffff, i * 0.32, 1.2, fz + 0.62, false, 'plain');
      for (i = 0; i < 3; i++) map3dChamferBox(g, 1.4 - i * 0.18, 0.1, 0.42, 0x9a9890, 0, 0.07 + i * 0.09, fz + 0.78 + i * 0.14, 'stone', 0.03);
    } else if (id === 'river' || id === 'park_2') {
      var bridge = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 10, 28, Math.PI), map3dMat(0xa88a6a, false, null, 'wood'));
      bridge.position.set(-w * 0.18, 0.15, fz + 0.42); g.add(bridge);
      map3dChamferBox(g, 2.3, 0.12, 0.42, 0xb09472, -w * 0.18, 0.24, fz + 0.42, 'wood', 0.03);
      var wg = new THREE.PlaneGeometry(w * 0.94, d * 0.54, 12, 8); map3dScaleUV(wg, 3, 2);
      var water = new THREE.Mesh(wg, map3dMat(0x5fa8c4, false, null, 'water')); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.04, d * 0.16); g.add(water);
      map3dTree(g, w * 0.36, fz + 0.7, 1.05, 0x447f52, 0x5a9a62); map3dTree(g, -w * 0.4, -d * 0.3, 0.9, 0x3f7a4a, 0x4f8f59);
      for (i = 0; i < 5; i++) { map3dCyl(g, 0.03, 0.04, 0.62 + (i % 2) * 0.3, 0x6a8a4a, -w * 0.44 + i * 0.36, 0.35, fz + 0.82, 8, false, 'foliage'); }
    } else if (id === 'park' || id === 'park_3' || id === 'garden' || id === 'garden_2') {
      map3dTree(g, w * 0.36, -d * 0.26, 1.0, 0x3f7a4a, 0x4f8f59); map3dTree(g, -w * 0.38, -d * 0.22, 0.85, 0x4a8a55, 0x5fa868);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.12, 10, 30), map3dMat(0xc9bca8, false, null, 'stone')); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.22, fz + 0.32); g.add(ring);
      map3dCyl(g, 0.64, 0.64, 0.08, 0x6fc4e0, 0, 0.27, fz + 0.32, 24, false, 'water');
      map3dCyl(g, 0.07, 0.09, 0.9, 0xd0c4b0, 0, 0.7, fz + 0.32, 12, false, 'stone');
      map3dSphere(g, 0.16, 0x9fe0f0, 0, 1.22, fz + 0.32, true);
      for (i = 0; i < 4; i++) { map3dBox(g, 0.16, 0.12, 0.16, [0xff7aa8, 0xffd86a, 0x9be08a, 0xb79cff][i], -1.4 + i * 0.9, 0.18, fz + 0.82, false, 'foliage'); }
    } else if (id === 'onsen' || id === 'onsen_2') {
      var rim = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.18, 12, 30), map3dMat(0x8a8880, false, null, 'stone')); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.22, fz + 0.5); g.add(rim);
      map3dCyl(g, 1.16, 1.16, 0.1, 0x6fc4d8, 0, 0.26, fz + 0.5, 24, false, 'water');
      for (i = 0; i < 7; i++) {
        var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + (i % 3) * 0.05), map3dMat(i % 2 ? 0x8e8a82 : 0x7c7870, false, null, 'stone'));
        rock.position.set(Math.cos(i * 0.9) * 1.48, 0.28, fz + 0.5 + Math.sin(i * 0.9) * 1.15); rock.rotation.set(i, i * 0.7, i * 0.3); g.add(rock);
      }
      for (i = 0; i < 3; i++) { var sm = new THREE.Mesh(new THREE.SphereGeometry(0.28 - i * 0.05, 14, 10), map3dMat(0xffffff, false, 0.16, 'plain')); sm.position.set(-0.3 + i * 0.3, 0.82 + i * 0.26, fz + 0.42); g.add(sm); }
    } else if (id === 'beach') {
      for (i = 0; i < 3; i++) { var wave = new THREE.Mesh(new THREE.TorusGeometry(1.5 + i * 0.42, 0.07, 8, 26, Math.PI), map3dMat(0x8fd4e8, false, null, 'water')); wave.position.set(-0.6, 0.12 + i * 0.04, 2.4 + i * 0.28); g.add(wave); }
      map3dCyl(g, 0.12, 0.18, 2.2, 0x8a6a4a, -2.4, 1.1, -1.4, 12, false, 'wood');
      for (i = 0; i < 5; i++) {
        var leaf = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.45, 10), map3dMat(i % 2 ? 0x4f9f62 : 0x3f8a55, false, null, 'foliage'));
        leaf.position.set(-2.4 + Math.cos(i * 1.26) * 0.5, 2.25, -1.4 + Math.sin(i * 1.26) * 0.5); leaf.rotation.z = Math.PI / 2.4; leaf.rotation.y = i * 1.26; g.add(leaf);
      }
      var umb = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.4, 20), map3dMat(0x7ad0ff, false, null, 'fabric')); umb.position.set(0.8, 2.1, 0.6); g.add(umb);
      for (i = 0; i < 4; i++) map3dSphere(g, 0.09 + (i % 2) * 0.03, [0xffe0c8, 0xffffff, 0xffc8d8, 0xf8e6b0][i], 1.3 + i * 0.34, 0.14, fz + 0.42 + (i % 2) * 0.18, false, 'plain');
    } else if (id === 'forest') {
      [[-2.1, -1.4, 1.1], [2.0, -1.2, 0.95], [-1.9, 1.2, 0.85], [1.8, 1.5, 1.05], [0.4, -1.8, 0.9]].forEach(function (p) { map3dTree(g, p[0], p[1], p[2], 0x3f7a4a, 0x569a60); });
      for (i = 0; i < 5; i++) {
        var rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + (i % 3) * 0.06), map3dMat(0x7f827a, false, null, 'stone'));
        rk.position.set(-1.8 + i * 0.85, 0.18, fz + 0.5 + (i % 2) * 0.5); rk.rotation.set(i, i * 0.8, i * 0.4); g.add(rk);
      }
      for (i = 0; i < 4; i++) { map3dCyl(g, 0.05, 0.05, 0.28, 0xf0e6d2, -1.2 + i * 0.55, 0.15, fz + 0.2 + (i % 2) * 0.3, 10, false, 'plain'); map3dSphere(g, 0.13, 0xc85a4a, -1.2 + i * 0.55, 0.38, fz + 0.2 + (i % 2) * 0.3, false, 'plain'); }
    } else if (id === 'mountain') {
      for (i = 0; i < 4; i++) {
        var rk2 = new THREE.Mesh(new THREE.ConeGeometry(1.0 + (i % 2) * 0.35, 1.9 + (i % 3) * 0.4, 14), map3dMat(i % 2 ? 0x637562 : 0x71826b, false, null, 'foliage'));
        rk2.position.set([-2.1, 2.1, -1.5, 1.5][i], 0.7 + (i % 2) * 0.25, [-1.1, -1.4, 1.4, 1.7][i]); g.add(rk2);
        map3dSphere(g, 0.75 + (i % 2) * 0.3, 0x4f8f59, [-1.8, 1.8, -1.3, 1.2][i], 0.55 + (i % 2) * 0.15, [-1.6, -1.2, 1.8, 1.6][i], false, 'foliage');
      }
      for (i = 0; i < 5; i++) map3dBox(g, 0.55, 0.1, 0.34, 0xc7b08a, 0.6 + i * 0.28, 0.16 + i * 0.32, 1.6 - i * 0.4, false, 'stone').rotation.y = 0.42;
    } else if (id === 'livehouse') {
      [-1, 1].forEach(function (sx) {
        map3dCyl(g, 0.27, 0.27, 0.16, 0x14141c, sx * w * 0.32, 0.34, fz + 0.86, 16, false, 'metal');
        map3dSphere(g, 0.18, 0xff7ad9, sx * w * 0.32, 0.34, fz + 0.96, true);
      });
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.06, 0.06, 1.9, 0x8a8a92, sx * w * 0.4, 2.7, fz + 0.1, 10, false, 'metal'); });
      map3dCyl(g, 0.055, 0.055, w * 0.86, 0x8a8a92, 0, 3.62, fz + 0.1, 10, false, 'metal').rotation.z = Math.PI / 2;
      for (i = -1; i <= 1; i++) map3dSphere(g, 0.14, [0xff4fa3, 0xffd36e, 0x5fe8ff][i + 1], i * w * 0.27, 3.44, fz + 0.25, true);
    } else if (id === 'record') {
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.72, 0.58, 0.56, 0x6a523c, sx * w * 0.3, 0.33, fz + 0.52, false, 'wood'); });
      for (i = 0; i < 4; i++) {
        var disc = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 22), map3dMat(0x16141c, false, null, 'metal'));
        disc.position.set(-w * 0.3 + (i % 2) * 0.44, 0.84 + Math.floor(i / 2) * 0.06, fz + 0.5); g.add(disc);
        map3dCyl(g, 0.07, 0.07, 0.02, [0xffd36e, 0xff6b7f, 0x7ad0ff, 0xb48cff][i], disc.position.x, 0.84 + Math.floor(i / 2) * 0.06, fz + 0.5, 12, true);
      }
      var sign = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 24), map3dMat(0x141018, false, null, 'neon')); sign.rotation.x = Math.PI / 2; sign.position.set(0, h + 0.48, fz + 0.1); g.add(sign);
    } else if (id === 'vintage') {
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.1, 1.6, 0.1, 0x7a6a58, sx * w * 0.34, 0.82, fz + 0.64, false, 'metal'); });
      var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, w * 0.68, 12), map3dMat(0x8a8a92, false, null, 'metal')); rod.rotation.z = Math.PI / 2; rod.position.set(0, 1.62, fz + 0.64); g.add(rod);
      ['0xcf7a84', '0x5a7aa8', '0x8a9a5a', '0xd8b36a'].forEach(function (col, idx) {
        var cnum = Number(String(col).replace('0x', '0x'));
        map3dBox(g, 0.38, 0.66, 0.16, cnum, -w * 0.23 + idx * w * 0.15, 1.25, fz + 0.64, false, 'fabric');
      });
    } else if (id === 'theater') {
      for (i = -1; i <= 1; i++) map3dBox(g, 0.4, 0.62, 0.06, [0xff6b7f, 0xffb347, 0x7ad0ff][i + 1], i * w * 0.26, 1.85, fz + 0.16, true);
      [-1, 1].forEach(function (sx) { for (i = 0; i < 3; i++) { var swag = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 12), map3dMat(0x8a2f3a, false, null, 'fabric')); swag.rotation.z = Math.PI / 2 + sx * 0.3; swag.position.set(sx * (w * 0.24 + i * w * 0.14), 2.72 - i * 0.05, fz + 0.34); g.add(swag); } });
    } else if (id === 'onsen' || id === 'onsen_2') {
      // extra wooden fence at back
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.12, 1.05, 0.12, 0x7a5a3a, sx * w * 0.42, 0.52, -d * 0.36, false, 'wood'); });
      map3dBox(g, w * 0.88, 0.1, 0.1, 0x7a5a3a, 0, 0.92, -d * 0.36, false, 'wood');
    }
    if (id === 'home_2') {
      map3dTree(g, w * 0.32, fz + 0.8, 0.95, 0x3f7a4a, 0x4f8f59); map3dChamferBox(g, 1.4, 0.5, 0.12, 0x9a8a77, 0, 0.28, fz + 0.46, 'stone', 0.04);
    } else if (id === 'apartment') {
      for (i = 0; i < 2; i++) { [-1, 1].forEach(function (sx) { map3dChamferBox(g, w * 0.3, 0.1, 0.52, 0x8a7a6a, sx * w * 0.28, 1.25 + i * 0.95, fz + 0.22, 'stone', 0.03); }); }
      map3dCyl(g, 0.32, 0.32, 0.75, 0xa8a8a8, -w * 0.22, h + 0.5, -d * 0.2, 16, false, 'metal'); map3dCyl(g, 0.36, 0.36, 0.08, 0x6a6a70, -w * 0.22, h + 0.9, -d * 0.2, 16, false, 'metal');
    }
  }
  function map3dModel(loc) {
    var g = new THREE.Group();
    var type = String(loc.type || loc.model || 'default').toLowerCase();
    var custom = loc.color ? Number(loc.color) : null;
    var w = Number(loc.w) || 3, d = Number(loc.d) || 3, h = Number(loc.h) || 0;
    if (type === 'home' || type === 'house') {
      var bw = w || 3.2, bd = d || 3, bh = h || 2.3;
      map3dBox(g, bw, bh, bd, custom || 0xf3e3c8, 0, bh / 2, 0);
      map3dPitchedRoof(g, bw + 0.5, bd + 0.4, 1.18, custom || 0xa34a32, 0, bh + 0.02, 0, 'roof');
      map3dChamferBox(g, 0.42, bh * 0.55, 0.42, 0x8a4a3a, bw * 0.28, bh + 1.0, -bd * 0.18, 'brick', 0.05);
      map3dBox(g, 0.7, 1.25, 0.12, 0x6b3f2a, 0, 0.62, bd / 2 + 0.02);
      map3dBox(g, 0.72, 0.72, 0.1, 0xffe08a, -bw * 0.28, bh * 0.62, bd / 2 + 0.03, true);
      map3dBox(g, 0.72, 0.72, 0.1, 0xffe08a, bw * 0.28, bh * 0.62, bd / 2 + 0.03, true);
      map3dBox(g, 0.38, 1.1, 0.38, 0x8b5a44, bw * 0.28, bh + 0.95, -bd * 0.18);
    } else if (type === 'arcade' || type === 'shop') {
      var aw = w || 3.2, ad = d || 2.8, ah = h || 3.4;
      map3dBox(g, aw, ah, ad, custom || 0x3f3b6b, 0, ah / 2, 0);
      map3dBox(g, aw + 0.2, 0.22, ad + 0.2, 0x2c294d, 0, ah + 0.1, 0);
      map3dBox(g, aw * 0.6, 0.5, 0.16, 0xff4fa3, 0, ah + 0.5, ad / 2 - 0.15, true);
      map3dBox(g, 0.18, ah * 0.55, 0.18, 0x5fe8ff, -aw / 2 + 0.15, ah * 0.5, ad / 2 + 0.02, true);
      map3dBox(g, 0.18, ah * 0.55, 0.18, 0x5fe8ff, aw / 2 - 0.15, ah * 0.5, ad / 2 + 0.02, true);
      map3dBox(g, 1.1, 1.5, 0.1, 0x16142a, 0, 0.78, ad / 2 + 0.03);
      map3dBox(g, 0.65, 0.65, 0.1, 0xffd36e, -aw * 0.3, ah * 0.62, ad / 2 + 0.04, true);
      map3dBox(g, 0.65, 0.65, 0.1, 0xffd36e, aw * 0.3, ah * 0.62, ad / 2 + 0.04, true);
    } else if (type === 'beach') {
      map3dBox(g, w || 6.2, 0.12, d || 4.6, custom || 0xe8d39a, 0, 0.06, 0);
      map3dCyl(g, 3.0, 3.0, 0.2, 0x4d9fc4, -0.6, 0.05, 1.9, 28);
      map3dCyl(g, 3.2, 3.2, 0.06, 0xf4e6c0, -0.6, 0.16, 1.9, 28);
      map3dCyl(g, 0.06, 0.06, 2.0, 0x8a5a3a, 1.7, 1.0, -0.6, 8);
      map3dCyl(g, 1.15, 1.15, 0.22, 0xff6a5a, 1.7, 2.05, -0.6, 16);
      map3dBox(g, 1.5, 0.12, 0.55, 0x4fc3d9, -1.4, 0.32, 0.8);
      map3dSphere(g, 0.26, 0xffffff, -2.1, 0.3, -0.8);
      map3dSphere(g, 0.2, 0xffd400, -2.1, 0.62, -0.8);
    } else if (type === 'forest') {
      map3dCyl(g, 2.6, 2.6, 0.12, custom || 0x4f7f52, 0, 0.06, 0, 24);
      [[-1.3, -0.6, 1.0], [1.1, -1.0, 0.85], [-0.4, 1.1, 1.15], [1.4, 0.9, 0.9], [0.1, -0.1, 1.3], [-1.5, 1.0, 0.75]].forEach(function (p, i) {
        map3dCyl(g, 0.12, 0.17, 1.35 + (i % 2) * 0.2, 0x6b4a32, p[0], 0.7, p[1], 8);
        map3dSphere(g, p[2], i % 2 ? 0x3f7a4a : 0x4f8f59, p[0], 1.9 + (i % 3) * 0.18, p[1]);
      });
      map3dBox(g, 0.5, 0.16, 1.5, 0xb08a62, 0.4, 0.12, 0.6);
    } else if (type === 'mountain') {
      var mPeak = new THREE.Mesh(new THREE.ConeGeometry(3.0, 5.4, 20), map3dMat(custom || 0x6b7f6a, false, null, 'foliage')); mPeak.position.set(0, 2.7, 0); g.add(mPeak);
      var mSnow = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.4, 20), map3dMat(0xeef3f6, false, null, 'plain')); mSnow.position.set(0, 4.75, 0); g.add(mSnow);
      [[-2.2, 0.9, 1.1], [2.0, 0.7, 0.9], [-1.9, -1.4, 0.95]].forEach(function (p, i) { map3dCyl(g, 0.1, 0.13, 0.9, 0x5d4633, p[0], 0.45, p[1], 6); map3dSphere(g, p[2], 0x3f7a4a, p[0], 1.25, p[1]); });
      map3dBox(g, 0.7, 0.16, 1.7, 0xc7b08a, 0.9, 0.1, 1.7);
    } else if (type === 'livehouse' || type === 'theater' || type === 'record' || type === 'vintage') {
      var lw2 = w || 3.6, ld2 = d || 3.2, lh2 = h || 3.2, fz = ld2 / 2 + 0.06;
      var baseColor = type === 'livehouse' ? 0x2b2a4a : type === 'theater' ? 0x6b2f3a : type === 'vintage' ? 0x7a5a45 : 0x4d5a6a;
      map3dBox(g, lw2, lh2, ld2, custom || baseColor, 0, lh2 / 2, 0);
      map3dBox(g, lw2 + 0.28, 0.2, ld2 + 0.28, 0x1e1e2c, 0, lh2 + 0.1, 0);
      map3dBox(g, lw2 * 0.36, 1.25, 0.08, 0x161217, 0, 0.65, fz);
      if (type === 'livehouse') {
        [-1, 1].forEach(function (sx) {
          map3dCyl(g, 0.22, 0.22, 0.22, 0x15151d, sx * lw2 * 0.3, 0.34, fz + 0.34, 12);
          map3dCyl(g, 0.14, 0.14, 0.3, 0xff7ad9, sx * lw2 * 0.3, 0.36, fz + 0.62, 12, true);
          map3dBox(g, 0.09, 1.7, 0.09, 0x5fe8ff, sx * lw2 * 0.46, lh2 * 0.58, fz + 0.12, true);
          map3dBox(g, lw2 * 0.12, 0.52, 0.8, 0xff4fa3, sx * lw2 * 0.34, lh2 + 0.38, fz + 0.1, true);
        });
        map3dBox(g, lw2 * 0.64, 0.34, 0.14, 0x2a2044, 0, lh2 + 0.36, fz + 0.04);
        map3dBox(g, lw2 * 0.92, 0.16, 0.42, 0x44325f, 0, 1.58, fz + 0.16);
        map3dBox(g, lw2 * 0.22, 0.9, 0.07, 0xffe0f1, -lw2 * 0.32, 0.82, fz, true);
        map3dBox(g, lw2 * 0.22, 0.9, 0.07, 0xd8f6ff, lw2 * 0.32, 0.82, fz, true);
      } else if (type === 'record') {
        for (var ai = 0; ai < 5; ai++) map3dBox(g, lw2 / 5, 0.18, 0.42, ai % 2 ? 0xffd36e : 0x5c4634, -lw2 * 0.4 + ai * (lw2 / 5), 1.64, fz + 0.18);
        map3dBox(g, lw2 * 0.78, 0.16, 0.42, 0x3b2c21, 0, 1.42, fz + 0.12);
        map3dBox(g, lw2 * 0.22, 0.88, 0.07, 0xffe3b0, -lw2 * 0.32, 0.82, fz, true);
        map3dBox(g, lw2 * 0.22, 0.88, 0.07, 0xffd2a0, lw2 * 0.32, 0.82, fz, true);
        var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 24), map3dMat(0x141018)); disc.rotation.x = Math.PI / 2; disc.position.set(0, lh2 * 0.68, fz + 0.05); g.add(disc);
        var discCore = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 18), map3dMat(0xffb347, true)); discCore.rotation.x = Math.PI / 2; discCore.position.set(0, lh2 * 0.68, fz + 0.07); g.add(discCore);
        [-1, 1].forEach(function (sx) {
          map3dBox(g, 0.28, 0.28, 0.06, sx < 0 ? 0xe85a7d : 0x6d9ff2, sx * lw2 * 0.31, lh2 * 0.86, fz + 0.03, true);
          map3dBox(g, 0.28, 0.28, 0.06, sx < 0 ? 0x5fc9a8 : 0xe9c75c, sx * lw2 * 0.42, lh2 * 0.86, fz + 0.03, true);
        });
        map3dBox(g, lw2 * 0.84, 0.34, 0.16, 0xffb347, 0, lh2 + 0.38, fz + 0.04, true);
      } else if (type === 'vintage') {
        for (var vi = 0; vi < 5; vi++) map3dBox(g, lw2 / 5, 0.2, 0.44, vi % 2 ? 0xe8d7b8 : 0x8b4b54, -lw2 * 0.4 + vi * (lw2 / 5), 1.66, fz + 0.18);
        map3dBox(g, lw2 * 0.22, 0.88, 0.07, 0xffe2b8, -lw2 * 0.32, 0.82, fz, true);
        map3dBox(g, lw2 * 0.18, 0.95, 0.07, 0xb9d2ef, lw2 * 0.34, 0.82, fz, true);
        map3dBox(g, 1.25, 0.06, 0.06, 0x9a7b5d, 0, 1.16, fz + 0.42);
        map3dBox(g, 0.06, 1.1, 0.06, 0x6b4a34, -0.6, 0.58, fz + 0.42);
        map3dBox(g, 0.06, 1.1, 0.06, 0x6b4a34, 0.6, 0.58, fz + 0.42);
        [-0.4, -0.15, 0.12, 0.37].forEach(function (x, i) {
          var cw = [0x6f8fbf, 0xcf5f70, 0x8b7a62, 0x3d3a45][i % 4];
          map3dBox(g, 0.19, 0.42, 0.05, cw, x, 0.87, fz + 0.42);
        });
        map3dBox(g, lw2 * 0.84, 0.32, 0.16, 0xff8c69, 0, lh2 + 0.38, fz + 0.04, true);
      } else {
        map3dBox(g, lw2 * 0.42, 0.52, 0.1, 0x4b121b, 0, lh2 * 0.66, fz + 0.04);
        map3dBox(g, lw2 * 0.78, 0.15, 0.6, 0x8a2331, 0, 1.58, fz + 0.24);
        for (var bi = 0; bi < 7; bi++) map3dSphere(g, 0.065, 0xffd36e, -lw2 * 0.36 + bi * (lw2 * 0.12), 1.58, fz + 0.56, true);
        [-1, 1].forEach(function (sx) {
          map3dBox(g, 0.13, 1.42, 0.13, 0x7a1a26, sx * lw2 * 0.43, 1.05, fz + 0.12);
          map3dBox(g, lw2 * 0.16, 0.62, 0.06, 0xffd8a8, sx * lw2 * 0.32, 1.02, fz + 0.03, true);
          map3dBox(g, lw2 * 0.19, 0.42, 0.06, 0xe8c7c7, sx * lw2 * 0.32, 1.36, fz + 0.035, true);
        });
        map3dBox(g, lw2 * 0.84, 0.34, 0.16, 0xff6b7f, 0, lh2 + 0.38, fz + 0.04, true);
        [-0.28, 0, 0.28].forEach(function (x) { map3dSphere(g, 0.12, 0xffd36e, x, lh2 - 0.05, fz + 0.14, true); });
      }
    } else if (type === 'park' || type === 'garden') {
      map3dCyl(g, 2.3, 2.3, 0.12, custom || 0x6fa86f, 0, 0.06, 0, 24);
      [[-1.1, 1.0], [0.9, -0.4], [1.3, 1.1]].forEach(function (p, idx) {
        map3dCyl(g, 0.12, 0.16, 1.2 + idx * 0.2, 0x7a5438, p[0], 0.75 + idx * 0.1, p[1], 8);
        map3dSphere(g, 0.72 + idx * 0.08, 0x4f8f59, p[0], 1.75 + idx * 0.2, p[1]);
      });
      map3dBox(g, 1.25, 0.16, 0.42, 0x9c6b45, 0, 0.2, 0.45);
      map3dBox(g, 0.1, 1.1, 0.1, 0x5c5047, 1.8, 0.55, -0.8);
      map3dSphere(g, 0.2, 0xffe08a, 1.8, 1.22, -0.8, true);
    } else if (type === 'cafe' || type === 'restaurant') {
      var cw = w || 2.9, cd = d || 2.4, ch = h || 2.2;
      map3dBox(g, cw, ch, cd, custom || 0xc98a5b, 0, ch / 2, 0);
      map3dBox(g, cw + 0.35, 0.18, cd * 0.62, 0xd95858, 0, ch + 0.16, cd * 0.16);
      map3dBox(g, cw * 0.78, 0.66, 0.1, 0xffe7b0, 0, ch * 0.62, cd / 2 + 0.03, true);
      map3dBox(g, 0.75, 1.35, 0.12, 0x6b3f2a, -cw * 0.28, 0.68, cd / 2 + 0.04);
      map3dBox(g, 0.65, 0.42, 0.1, 0x6b3f2a, cw * 0.25, ch + 0.46, cd * 0.16, true);
    } else if (type === 'lovehotel' || type === 'hotel') {
      var lw = w || 3.2, ld = d || 2.9, lh = h || 3.2;
      map3dBox(g, lw, lh, ld, custom || 0xd06b95, 0, lh / 2, 0);
      map3dBox(g, lw + 0.15, 0.2, ld + 0.15, 0x9d3c68, 0, lh + 0.1, 0);
      var heart1 = map3dSphere(g, 0.32, 0xff7db3, -0.25, lh + 0.65, ld / 2 - 0.15, true);
      var heart2 = map3dSphere(g, 0.32, 0xff7db3, 0.25, lh + 0.65, ld / 2 - 0.15, true);
      var heart3 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.55, 16), map3dMat(0xff7db3, true));
      heart3.rotation.x = Math.PI; heart3.position.set(0, lh + 0.42, ld / 2 - 0.15); g.add(heart3);
      map3dBox(g, 0.8, 1.5, 0.1, 0x4a2038, 0, 0.78, ld / 2 + 0.03);
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.55, 0.6, 0.1, 0xffb6d4, sx * lw * 0.3, lh * 0.64, ld / 2 + 0.04, true); });
    } else if (type === 'restroom' || type === 'wc') {
      map3dBox(g, w || 2.4, h || 2.05, d || 2.1, custom || 0x9ab8b3, 0, (h || 2.05) / 2, 0);
      map3dBox(g, (w || 2.4) + 0.2, 0.16, (d || 2.1) + 0.2, 0x5f7d78, 0, (h || 2.05) + 0.08, 0);
      map3dBox(g, 0.65, 1.35, 0.1, 0x43615d, 0, 0.68, (d || 2.1) / 2 + 0.03);
      map3dCyl(g, 0.22, 0.22, 0.06, 0x2f7d90, 0, (h || 2.05) + 0.35, (d || 2.1) / 2 - 0.2, 12, true).rotation.x = Math.PI / 2;
    } else if (type === 'onsen' || type === 'bath') {
      map3dBox(g, w || 2.8, h || 1.9, d || 2.4, custom || 0x9b6f4a, 0, (h || 1.9) / 2, -0.2);
      map3dBox(g, (w || 2.8) + 0.2, 0.18, (d || 2.4) * 0.7, 0x5e4b3d, 0, (h || 1.9) + 0.1, -0.2);
      map3dCyl(g, 1.35, 1.35, 0.35, 0x7cc7d8, 0, 0.18, 1.8, 24);
      map3dCyl(g, 1.45, 1.45, 0.14, 0x8f8173, 0, 0.06, 1.8, 24);
      map3dSphere(g, 0.35, 0xffffff, -0.5, 1.15, 1.8).material.transparent = true, map3dSphere(g, 0.35, 0xffffff, -0.5, 1.15, 1.8).material.opacity = 0.28;
      map3dBox(g, 0.9, 1.4, 0.1, 0x4a2d1f, 0, 0.7, (d || 2.4) / 2 - 0.2 + 0.02);
    } else if (type === 'shrine') {
      map3dCyl(g, 0.16, 0.16, 2.5, 0xc23a36, -1.1, 1.25, 0, 10); map3dCyl(g, 0.16, 0.16, 2.5, 0xc23a36, 1.1, 1.25, 0, 10);
      map3dBox(g, 3.0, 0.2, 0.28, 0xc23a36, 0, 2.6, 0); map3dBox(g, 2.5, 0.16, 0.24, 0xc23a36, 0, 2.15, 0);
      map3dBox(g, 1.3, 1.2, 1.1, 0xe6d3b3, 0, 0.6, -1.0);
      var sr = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.7, 4), map3dMat(0x6b4a3a)); sr.rotation.y = Math.PI / 4; sr.position.set(0, 1.55, -1.0); g.add(sr);
    } else if (type === 'street' || type === 'road') {
      map3dBox(g, w || 5.5, 0.1, d || 1.8, custom || 0x7a726b, 0, 0.05, 0);
      map3dBox(g, 0.9, 0.12, 0.18, 0xf3e3c8, -1.5, 0.11, 0, true);
      map3dBox(g, 0.9, 0.12, 0.18, 0xf3e3c8, 0, 0.11, 0, true);
      map3dBox(g, 0.9, 0.12, 0.18, 0xf3e3c8, 1.5, 0.11, 0, true);
      map3dBox(g, 0.1, 1.7, 0.1, 0x4c4642, -2.3, 0.85, 0.9);
      map3dSphere(g, 0.2, 0xffe08a, -2.3, 1.8, 0.9, true);
    } else if (type === 'tower') {
      map3dBox(g, w || 2.6, h || 5, d || 2.6, custom || 0x6d7fa3, 0, (h || 5) / 2, 0);
      map3dBox(g, (w || 2.6) * 0.65, 0.5, (d || 2.6) * 0.65, 0x4b5a7a, 0, (h || 5) + 0.25, 0);
      for (var fy = 1; fy < 4; fy++) for (var fx = -1; fx <= 1; fx++) map3dBox(g, 0.42, 0.5, 0.08, 0xffe08a, fx * 0.75, fy * 1.05, (d || 2.6) / 2 + 0.05, true);
    } else if (type === 'station') {
      var sw = w || 4.4, sd = d || 2.8, sh = h || 3.2;
      map3dBox(g, sw, sh, sd, custom || 0x8fa3b8, 0, sh / 2, 0);
      map3dBox(g, sw + 0.5, 0.22, sd + 0.5, 0x4d6075, 0, sh + 0.12, 0);
      map3dWindows(g, 2, 6, sw * 0.85, sh * 0.5, 0xffe7a8, 0.55, sd / 2 + 0.02);
      map3dBox(g, 2.4, 0.38, 0.16, 0x2a7f9e, 0, sh * 0.78, sd / 2 + 0.1, true);
      map3dBox(g, sw * 0.7, 0.16, 0.16, 0x58d7ff, 0, sh * 0.62, sd / 2 + 0.12, true);
      map3dBox(g, 0.16, sh, 0.16, 0x4d6075, -sw * 0.34, sh / 2, sd / 2 + 0.45);
      map3dBox(g, 0.16, sh, 0.16, 0x4d6075, sw * 0.34, sh / 2, sd / 2 + 0.45);
      map3dBox(g, sw * 0.8, 0.14, 0.14, 0x4d6075, 0, sh * 0.92, sd / 2 + 0.45);
    } else if (type === 'shop') {
      var pw = w || 3.2, pd = d || 2.6, ph = h || 2.7;
      map3dBox(g, pw, ph, pd, custom || 0xd7b08a, 0, ph / 2, 0);
      map3dBox(g, pw + 0.2, 0.22, pd + 0.2, 0x7a573c, 0, ph + 0.12, 0);
      map3dBox(g, pw * 0.82, 0.12, 1.0, 0x9c5a4a, 0, ph * 0.72, pd / 2 + 0.5);
      for (var si = -1; si <= 1; si += 2) map3dBox(g, 0.12, ph * 0.72, 0.12, 0x6b4a36, si * pw * 0.38, ph * 0.36, pd / 2 + 0.98);
      map3dBox(g, pw * 0.62, 1.25, 0.1, 0xbfe8ff, 0, 0.82, pd / 2 + 0.04, true);
      map3dBox(g, 0.65, 1.45, 0.1, 0x5b3a28, -pw * 0.32, 0.74, pd / 2 + 0.05);
      map3dWindows(g, 2, 4, pw * 0.9, ph * 0.42, 0xffe7a8, ph + 0.35, pd / 2 + 0.02, null, null, 0.38);
      map3dBox(g, 0.9, 0.34, 0.12, 0xffd76a, 0, ph * 0.92, pd / 2 + 0.1, true);
    } else if (type === 'ramen') {
      var rw = w || 3.0, rd = d || 2.6, rh = h || 2.3;
      map3dBox(g, rw, rh, rd, custom || 0xb55e43, 0, rh / 2, 0);
      map3dBox(g, rw + 0.25, 0.2, rd + 0.25, 0x5d3326, 0, rh + 0.1, 0);
      map3dBox(g, rw * 0.88, 0.2, rd * 0.72, 0xd9c7a7, 0, rh + 0.35, rd * 0.1);
      for (var ri = -2; ri <= 2; ri++) map3dBox(g, 0.22, 0.26, 0.22, 0xf4eee0, ri * rw * 0.17, rh * 0.64, rd / 2 + 0.2, true);
      map3dBox(g, rw * 0.55, 1.1, 0.1, 0xffe0a0, 0, 0.7, rd / 2 + 0.06, true);
      for (var rj = -1; rj <= 1; rj += 2) map3dBox(g, 0.5, 0.14, 0.5, 0x7a4b35, rj * rw * 0.3, 0.32, rd / 2 + 0.55);
      map3dBox(g, 1.5, 0.12, 0.5, 0x7a4b35, 0, 0.38, rd / 2 + 0.55);
    } else if (type === 'bookstore') {
      var kw = w || 3.2, kd = d || 2.8, kh = h || 3.0;
      map3dBox(g, kw, kh, kd, custom || 0x8a6f5a, 0, kh / 2, 0);
      map3dBox(g, kw + 0.15, 0.18, kd + 0.15, 0x4e3a2d, 0, kh + 0.09, 0);
      map3dWindows(g, 3, 4, kw * 0.86, kh * 0.72, 0xffe7b0, 0.5, kd / 2 + 0.02);
      map3dBox(g, 0.78, 1.35, 0.1, 0x5a3e2c, 0, 0.7, kd / 2 + 0.05);
      map3dBox(g, 1.2, 0.5, 0.12, 0x3b6b4a, 0, kh * 0.78, kd / 2 + 0.08, true);
      for (var bi = -1; bi <= 1; bi++) map3dBox(g, 0.36, 0.52, 0.36, 0x6e4c38, bi * kw * 0.28, 0.28, kd / 2 + 0.38);
    } else if (type === 'gym') {
      var gw = w || 4.2, gd = d || 3.2, gh = h || 3.4;
      map3dBox(g, gw, gh, gd, custom || 0x5d6b7e, 0, gh / 2, 0);
      map3dBox(g, gw + 0.3, 0.26, gd + 0.3, 0x37414e, 0, gh + 0.13, 0);
      map3dWindows(g, 2, 5, gw * 0.82, gh * 0.38, 0xa8e6ff, gh * 0.55, gd / 2 + 0.02, null, null, 0.55);
      map3dBox(g, gw * 0.52, 1.45, 0.1, 0x9fd8e8, 0, 0.76, gd / 2 + 0.04, true);
      map3dBox(g, 1.6, 0.3, 0.16, 0xff5a5a, 0, gh * 0.82, gd / 2 + 0.1, true);
      for (var gi = -1; gi <= 1; gi++) map3dBox(g, 0.45, 0.45, 0.45, 0x2f3944, gi * gw * 0.3, gh + 0.42, -gd * 0.15);
      map3dCyl(g, 0.1, 0.1, 1.1, 0xcccccc, gw * 0.36, 0.55, gd / 2 + 0.6, 8);
      map3dBox(g, 0.7, 0.12, 0.12, 0xcccccc, gw * 0.36, 1.05, gd / 2 + 0.6);
    } else if (type === 'school') {
      var hw = w || 4.6, hd = d || 3.4, hh = h || 3.8;
      map3dBox(g, hw, hh, hd, custom || 0xe2d7c2, 0, hh / 2, 0);
      map3dBox(g, hw + 0.4, 0.24, hd + 0.4, 0x7a6650, 0, hh + 0.12, 0);
      map3dWindows(g, 3, 6, hw * 0.9, hh * 0.78, 0xfff0b8, 0.42, hd / 2 + 0.02, null, null, 0.42);
      map3dBox(g, 1.1, 1.6, 0.1, 0x6b4a35, 0, 0.82, hd / 2 + 0.05);
      map3dBox(g, 2.2, 0.32, 0.16, 0x3f6e9c, 0, hh * 0.86, hd / 2 + 0.08, true);
      map3dCyl(g, 0.09, 0.09, 2.7, 0xdddddd, -hw * 0.42, hh + 1.35, hd / 2 + 0.7, 8);
      map3dBox(g, 0.75, 0.45, 0.06, 0xff5a5a, -hw * 0.42 + 0.38, hh + 2.35, hd / 2 + 0.7, true);
      map3dBox(g, hw * 0.45, 0.14, 0.6, 0x9a8b74, 0, 0.45, hd / 2 + 0.5);
    } else if (type === 'river') {
      var rvw = w || 5.4, rvd = d || 2.4;
      map3dBox(g, rvw, 0.08, rvd, custom || 0x6ab7d8, 0, 0.05, 0);
      for (var wi = 0; wi < 5; wi++) map3dBox(g, rvw * 0.14, 0.05, rvd * 0.12, 0xd9f4ff, -rvw * 0.38 + wi * rvw * 0.19, 0.11, (wi % 2 ? 0.45 : -0.4), true);
      map3dBox(g, rvw, 0.16, 0.34, 0x9b8a74, 0, 0.16, rvd / 2 + 0.15);
      map3dBox(g, rvw, 0.16, 0.34, 0x9b8a74, 0, 0.16, -rvd / 2 - 0.15);
      for (var wi2 = -2; wi2 <= 2; wi2++) { map3dCyl(g, 0.08, 0.08, 1.5, 0x5b4a3c, wi2 * rvw * 0.2, 0.75, -rvd / 2 - 0.42, 8); map3dSphere(g, 0.17, 0xffe08a, wi2 * rvw * 0.2, 1.58, -rvd / 2 - 0.42, true); }
      map3dBox(g, 0.9, 0.18, 0.46, 0x9a6a45, 1.4, 0.36, rvd / 2 + 0.42);
      map3dBox(g, 0.9, 0.18, 0.46, 0x9a6a45, -1.4, 0.36, rvd / 2 + 0.42);
    } else if (type === 'alley') {
      var aw2 = w || 3.0, ad2 = d || 2.6, ah2 = h || 2.0;
      map3dBox(g, aw2, ah2, ad2, custom || 0x5e5560, 0, ah2 / 2, 0);
      map3dBox(g, aw2 * 0.9, 0.12, ad2 * 0.9, 0x3e3742, 0, ah2 + 0.06, 0);
      map3dBox(g, 0.9, 0.8, 0.8, 0x8b6a4d, -aw2 * 0.2, 0.42, ad2 / 2 + 0.25);
      map3dBox(g, 0.7, 0.6, 0.7, 0x9b7755, aw2 * 0.26, 0.32, ad2 / 2 + 0.1);
      map3dCyl(g, 0.08, 0.08, 2.2, 0x38424d, aw2 * 0.36, 1.1, ad2 / 2 + 0.5, 8);
      map3dSphere(g, 0.18, 0xffcf6e, aw2 * 0.36, 2.25, ad2 / 2 + 0.5, true);
      map3dBox(g, 0.8, 0.36, 0.1, 0xd96b6b, -aw2 * 0.28, 1.6, ad2 / 2 + 0.04, true);
    } else if (type === 'vending') {
      var vw = w || 2.2, vd = d || 1.8, vh = h || 2.0;
      map3dBox(g, vw * 0.78, vh, vd * 0.7, custom || 0xd94b4b, -vw * 0.18, vh / 2, 0);
      map3dBox(g, vw * 0.72, 0.55, 0.08, 0xcff3ff, -vw * 0.18, vh * 0.68, vd * 0.35 + 0.04, true);
      for (var vi = -2; vi <= 2; vi++) map3dBox(g, 0.14, 0.28, 0.08, 0xffe08a, -vw * 0.18 + vi * vw * 0.12, vh * 0.42, vd * 0.35 + 0.04, true);
      map3dBox(g, vw * 0.62, 0.42, 0.08, 0x2c2c30, -vw * 0.18, vh * 0.14, vd * 0.35 + 0.04);
      map3dBox(g, vw * 0.9, 0.18, vd * 0.8, 0x555b66, 0, vh + 0.09, 0);
      map3dBox(g, 0.65, 0.8, 0.55, 0x4a6b8a, vw * 0.36, 0.4, 0.2);
    } else if (type === 'apartment') {
      var apw = w || 4.0, apd = d || 3.4, aph = h || 4.4;
      map3dBox(g, apw, aph, apd, custom || 0xd9c7b8, 0, aph / 2, 0);
      map3dBox(g, apw + 0.3, 0.22, apd + 0.3, 0x6f5b4f, 0, aph + 0.11, 0);
      map3dWindows(g, 4, 5, apw * 0.88, aph * 0.82, 0xffe7b0, 0.45, apd / 2 + 0.02, null, null, 0.46);
      for (var fl = 1; fl <= 3; fl++) {
        map3dBox(g, apw * 0.86, 0.1, 0.6, 0x9b8474, 0, fl * (aph / 4) + 0.18, apd / 2 + 0.32);
        map3dBox(g, apw * 0.86, 0.42, 0.08, 0x7a6457, 0, fl * (aph / 4) + 0.42, apd / 2 + 0.6);
      }
      map3dBox(g, 0.95, 1.55, 0.1, 0x5b3a28, 0, 0.8, apd / 2 + 0.06);
      map3dBox(g, 0.9, 0.4, 0.9, 0x8a7a6a, -apw * 0.25, aph + 0.35, -apd * 0.15);
      map3dCyl(g, 0.08, 0.08, 1.2, 0x888888, apw * 0.3, aph + 0.72, -apd * 0.1, 8);
    } else {
      var dw = w || 2.8, dd = d || 2.6, dh = h || 2.2;
      map3dBox(g, dw, dh, dd, custom || 0xb88b6a, 0, dh / 2, 0);
      var dr = new THREE.Mesh(new THREE.ConeGeometry(Math.max(dw, dd) * 0.78, 1.0, 4), map3dMat(0x8c5a3e)); dr.rotation.y = Math.PI / 4; dr.position.y = dh + 0.5; g.add(dr);
      map3dBox(g, 0.55, 1.0, 0.1, 0x5b3a28, 0, 0.5, dd / 2 + 0.03);
    }
    // 统一细节层：窗格 / 屋顶设备 / 花坛 / 路灯等，让默认地图更精细，也让 AOT 烘焙体积更充实
    var allTypes = ['home', 'cafe', 'arcade', 'lovehotel', 'restroom', 'onsen', 'shrine', 'street', 'park', 'garden'];
    if (allTypes.indexOf(type) >= 0) {
      var dw2 = Number(loc.w) || 3, dd2 = Number(loc.d) || 3, dh2 = Number(loc.h) || 2.3;
      if (type === 'home' || type === 'cafe' || type === 'lovehotel' || type === 'restroom') {
        for (var fx = -1; fx <= 1; fx++) map3dBox(g, 0.22, 0.22, 0.22, type === 'lovehotel' ? 0xff9dc4 : 0x7a6a5c, fx * dw2 * 0.34, dh2 + 0.95 + (fx === 0 ? 0.18 : 0), -dd2 * 0.22, true);
        map3dBox(g, dw2 * 0.72, 0.16, 0.34, 0x8b7a6a, 0, 0.1, dd2 / 2 + 0.45);
        map3dCyl(g, 0.1, 0.1, 1.1, 0x5b5148, dw2 / 2 + 0.35, 0.55, dd2 / 2 + 0.1, 8);
        map3dSphere(g, 0.2, 0xffe08a, dw2 / 2 + 0.35, 1.15, dd2 / 2 + 0.1, true);
      } else if (type === 'arcade' || type === 'shrine') {
        for (var si2 = -1; si2 <= 1; si2 += 2) { map3dCyl(g, 0.1, 0.1, 1.5, 0x4a3b35, si2 * dw2 * 0.36, 0.75, dd2 / 2 + 0.45, 8); map3dSphere(g, 0.22, type === 'arcade' ? 0xff4fa3 : 0xffb347, si2 * dw2 * 0.36, 1.6, dd2 / 2 + 0.45, true); }
        map3dBox(g, dw2 * 0.9, 0.12, 0.4, 0x40342f, 0, 0.08, dd2 / 2 + 0.45);
      } else if (type === 'park' || type === 'garden') {
        for (var pi2 = 0; pi2 < 7; pi2++) {
          var ang = pi2 * 0.9, rad = 1.4 + (pi2 % 3) * 0.35;
          map3dCyl(g, 0.06, 0.06, 0.75, 0x7a5a3a, Math.cos(ang) * rad, 0.38, Math.sin(ang) * rad, 6);
          map3dSphere(g, 0.16 + (pi2 % 2) * 0.05, [0xff7aa8, 0xffd86a, 0x9be08a, 0xb79cff][pi2 % 4], Math.cos(ang) * rad, 0.82, Math.sin(ang) * rad, true);
        }
        map3dBox(g, 2.2, 0.12, 0.5, 0xb08a66, -0.7, 0.22, 1.45);
        map3dBox(g, 2.2, 0.45, 0.1, 0xa47c59, -0.7, 0.5, 1.72);
      } else if (type === 'street') {
        for (var sx2 = -2; sx2 <= 2; sx2++) map3dBox(g, 0.34, 0.06, 0.9, 0xe7dcc9, sx2 * 1.05, 0.1, -0.45, true);
        for (var bx2 = -1; bx2 <= 1; bx2 += 2) {
          map3dBox(g, 0.12, 1.8, 0.12, 0x4a423c, bx2 * (dw2 / 2 - 0.3), 0.9, -dd2 / 2 - 0.35);
          map3dSphere(g, 0.2, 0xffe08a, bx2 * (dw2 / 2 - 0.3), 1.92, -dd2 / 2 - 0.35, true);
          map3dBox(g, 0.9, 0.14, 0.45, 0x9b7a58, bx2 * (dw2 / 2 - 1.4), 0.34, dd2 / 2 + 0.4);
        }
      } else if (type === 'onsen') {
        for (var oi = 0; oi < 6; oi++) map3dSphere(g, 0.18, 0x8e8a82, Math.cos(oi * 1.1) * 1.55, 0.22, 1.8 + Math.sin(oi * 1.1) * 1.1);
        for (var oi2 = -1; oi2 <= 1; oi2 += 2) { map3dCyl(g, 0.09, 0.09, 1.6, 0x5f4a38, oi2 * 1.4, 0.8, 2.8, 8); map3dSphere(g, 0.2, 0xffcf7a, oi2 * 1.4, 1.7, 2.8, true); }
      }
    }
    /* 3.23.0 per-location detail layer: refined props, signs, lamps, furniture & greenery */
    var id = String(loc.id || ''), fz3 = (Number(loc.d) || 3) / 2 + 0.72;
    if (id === 'home') {
      map3dBox(g, 0.7, 0.35, 0.5, 0x8a4a35, -w * 0.28, 0.42, fz3); map3dCyl(g, 0.09, 0.09, 1.3, 0x7a6a5c, w * 0.38, 0.65, fz3); map3dSphere(g, 0.16, 0xffd27a, w * 0.38, 1.35, fz3, true);
    } else if (id === 'home_2') {
      map3dCyl(g, 0.85, 0.85, 0.12, 0x5f9fc4, -w * 0.25, 0.08, fz3 + 0.7, 20); map3dSphere(g, 0.3, 0x8fd3a8, w * 0.32, 0.35, fz3 + 0.5); map3dCyl(g, 0.07, 0.07, 1.2, 0x8a5a3a, w * 0.32, 0.6, fz3 + 0.5, 8); map3dBox(g, w * 0.75, 0.35, 0.12, 0x9a8a77, 0, 0.3, fz3 + 0.42);
    } else if (id === 'apartment') {
      [-1, 1].forEach(function (sx) { map3dBox(g, w * 0.28, 0.12, 0.4, 0x8a7a6a, sx * w * 0.28, h * 0.62, fz3 + 0.18); map3dBox(g, w * 0.28, 0.12, 0.4, 0x8a7a6a, sx * w * 0.28, h * 0.3, fz3 + 0.18); map3dCyl(g, 0.06, 0.06, 0.35, 0x6a5a4a, sx * w * 0.28, h * 0.68, fz3 + 0.36, 6); });
      map3dBox(g, 0.9, 0.6, 0.9, 0x9a8a78, -w * 0.22, h + 0.55, -d * 0.2);
    } else if (id === 'school') {
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.18, 0.18, 2.0, 0x8a7a68, sx * w * 0.34, 1.0, fz3 + 0.4, 10); map3dBox(g, 0.5, 0.12, 0.12, 0x6a5a4a, sx * w * 0.34, 1.95, fz3 + 0.4); });
      var clk = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 18), map3dMat(0xfff4de)); clk.rotation.x = Math.PI / 2; clk.position.set(0, h * 0.78, d / 2 + 0.08); g.add(clk);
      map3dCyl(g, 0.05, 0.05, 2.6, 0x8a7a6a, -w * 0.42, 1.3, -d * 0.35, 8); map3dBox(g, 0.8, 0.42, 0.05, 0xb44a4a, -w * 0.42 + 0.4, 2.25, -d * 0.35);
      map3dBox(g, 2.2, 0.14, 0.5, 0xcfc0a8, 0, 0.12, fz3 + 0.2);
    } else if (id === 'library') {
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.16, 0.16, 2.2, 0xd8cbb8, sx * w * 0.28, 1.1, fz3 + 0.4, 10); map3dBox(g, 0.46, 0.12, 0.46, 0xd8cbb8, sx * w * 0.28, 2.25, fz3 + 0.4); });
      map3dBox(g, w * 0.72, 0.12, 0.55, 0xcbbba6, 0, 0.12, fz3 + 0.55); map3dBox(g, w * 0.5, 0.12, 0.12, 0xdfd2bd, 0, h + 0.5, d / 2 + 0.1, true);
    } else if (id === 'gym') {
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.3, 0.3, 0.16, 0x3a3a42, sx * 0.22, 0.5, fz3 + 0.35, 12); map3dCyl(g, 0.3, 0.3, 0.16, 0x3a3a42, sx * 0.22, 0.5, fz3 - 0.3, 12); map3dBox(g, 0.16, 0.08, 0.65, 0xffd400, sx * 0.22, 0.5, fz3 + 0.03, true); });
      map3dBox(g, w * 0.6, 0.2, 0.3, 0x4a4a55, 0, 0.12, fz3 + 0.1);
    } else if (id === 'cafe' || id === 'cafe_2') {
      map3dCyl(g, 0.42, 0.42, 0.08, 0xf0e2c8, -w * 0.34, 0.55, fz3 + 0.52, 16); map3dCyl(g, 0.05, 0.05, 0.9, 0x7a5a3a, -w * 0.34, 0.45, fz3 + 0.52, 8);
      map3dBox(g, 0.42, 0.68, 0.08, 0x4a3a2a, w * 0.34, 0.48, fz3 + 0.32); map3dSphere(g, 0.1, 0xff8a7a, w * 0.26, 0.85, fz3 + 0.25);
      map3dBox(g, w * 0.68, 0.3, 0.18, 0x8a5a3a, 0, 0.32, fz3 + 0.4);
    } else if (id === 'bookstore') {
      map3dBox(g, 0.72, 0.5, 0.52, 0x8a6a4a, -w * 0.3, 0.3, fz3 + 0.45); map3dBox(g, 0.68, 0.12, 0.48, 0xd9c49a, -w * 0.3, 0.61, fz3 + 0.45);
      for (var bki = 0; bki < 4; bki++) map3dBox(g, 0.18, 0.28 + (bki % 2) * 0.1, 0.26, [0x9a4a4a, 0x4a6a8a, 0x6a8a4a, 0xc8a04a][bki], -w * 0.28 + bki * 0.24, 0.72, fz3 + 0.45);
      map3dSphere(g, 0.14, 0xffd27a, w * 0.34, 1.25, fz3 + 0.3, true);
    } else if (id === 'shop' || id === 'shop_2' || id === 'shop_3') {
      map3dBox(g, w * 0.6, 0.16, 0.42, id === 'shop_3' ? 0x5fe8ff : 0xd9b36a, 0, 2.0, fz3 + 0.26);
      if (id === 'shop_2') { [-0.3, 0, 0.3].forEach(function (x) { map3dCyl(g, 0.24, 0.24, 0.05, 0x141018, x, 0.75, fz3 + 0.38, 16); map3dCyl(g, 0.09, 0.09, 0.06, 0xffb347, x, 0.75, fz3 + 0.39, 12); }); }
      else if (id === 'shop_3') { map3dBox(g, 0.55, 0.55, 0.5, 0x22222a, -w * 0.3, 0.48, fz3 + 0.42); map3dBox(g, 0.34, 0.24, 0.34, 0x5fe8ff, -w * 0.3, 0.78, fz3 + 0.42, true); map3dBox(g, 0.46, 0.4, 0.4, 0x9a7a5a, w * 0.32, 0.35, fz3 + 0.4); }
      else { map3dBox(g, 0.52, 0.42, 0.45, 0x9a7a5a, -w * 0.32, 0.35, fz3 + 0.4); map3dBox(g, 0.4, 0.32, 0.4, 0x7a6a5a, w * 0.3, 0.3, fz3 + 0.36); }
    } else if (id === 'ramen' || id === 'ramen_2') {
      for (var nri = -1; nri <= 1; nri++) map3dBox(g, 0.38, 0.62, 0.04, 0x8f2733, nri * 0.46, 1.45, fz3 + 0.18);
      map3dSphere(g, 0.19, 0xff5a4a, -w * 0.36, 1.55, fz3 + 0.26, true); map3dSphere(g, 0.19, 0xffd36e, w * 0.36, 1.55, fz3 + 0.26, true);
      [0, 1, 2].forEach(function (i) { var st = new THREE.Mesh(new THREE.CylinderGeometry(0.22 - i * 0.04, 0.28 - i * 0.04, 0.055, 12), new THREE.MeshBasicMaterial({ color: 0xf4f0e4, transparent: true, opacity: 0.28 - i * 0.06 })); st.position.set(0, 1.0 + i * 0.18, fz3 + 0.2); g.add(st); });
    } else if (id === 'arcade' || id === 'arcade_2' || id === 'arcade_3') {
      map3dBox(g, 1.25, 0.08, 0.68, id === 'arcade_3' ? 0x4a3a6a : 0x24203a, 0, 0.12, fz3 + 0.62);
      for (var ai2 = 0; ai2 < 4; ai2++) map3dBox(g, 0.24, 0.05, 0.24, [0x5fe8ff, 0xff4fa3, 0xffd400, 0xb48cff][(ai2 + (id === 'arcade_2' ? 1 : 0)) % 4], -0.42 + ai2 * 0.28, 0.18, fz3 + 0.62, true);
      if (id === 'arcade_3') [-1, 1].forEach(function (sx) { map3dBox(g, 0.22, 1.4, 0.2, 0x24203a, sx * w * 0.3, 0.78, fz3 + 0.25); map3dBox(g, 0.19, 0.3, 0.05, 0x8ff2ff, sx * w * 0.3, 1.15, fz3 + 0.36, true); });
    } else if (id === 'station' || id === 'station_2') {
      var stclk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), map3dMat(0xfff4de)); stclk.rotation.x = Math.PI / 2; stclk.position.set(0, h * 0.72, d / 2 + 0.08); g.add(stclk);
      map3dBox(g, w * 0.7, 0.12, 0.55, 0x5a6a7a, 0, 2.6, fz3 + 0.32); map3dBox(g, 0.16, 2.4, 0.16, 0x4a5a6a, -w * 0.32, 1.2, fz3 + 0.32);
      if (id === 'station_2') { map3dCyl(g, 0.08, 0.08, 1.7, 0x8a7a6a, w * 0.36, 0.85, fz3 + 0.42, 8); map3dBox(g, 0.55, 0.4, 0.08, 0xffd400, w * 0.36, 1.55, fz3 + 0.42, true); map3dBox(g, 1.2, 0.12, 0.4, 0x9a8a78, 0, 0.42, fz3 + 0.62); }
      else { map3dBox(g, w * 0.5, 0.72, 0.55, 0xd8d2c8, 0, 0.56, fz3 + 0.28); map3dBox(g, w * 0.42, 0.16, 0.36, 0x3c6e9a, 0, 1.02, fz3 + 0.28); }
    } else if (id === 'shrine' || id === 'shrine_2') {
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.1, 0.12, 1.5, 0xb33a2f, sx * 0.62, 0.75, fz3 + 0.62, 8); });
      map3dBox(g, 1.7, 0.14, 0.16, 0xb33a2f, 0, 1.5, fz3 + 0.62); map3dBox(g, 1.35, 0.1, 0.12, 0xb33a2f, 0, 1.2, fz3 + 0.62);
      map3dBox(g, 0.55, 0.3, 0.36, 0x6a4a32, 0, 0.34, fz3 + 0.28); map3dBox(g, 0.4, 0.08, 0.26, 0xffd36e, 0, 0.52, fz3 + 0.28, true);
      if (id === 'shrine_2') [-1, 1].forEach(function (sx) { map3dSphere(g, 0.15, 0xe8e2d6, sx * 0.62, 0.85, fz3 + 0.38); });
    } else if (id === 'river' || id === 'park_2') {
      [-1, 1].forEach(function (sx) { map3dBox(g, 1.2, 0.12, 0.3, 0x8a6a4a, sx * 0.9, 0.36, fz3 + 0.42); map3dBox(g, 0.12, 0.55, 0.12, 0x6a4a32, sx * 0.9 - 0.45, 0.18, fz3 + 0.42); map3dBox(g, 0.12, 0.55, 0.12, 0x6a4a32, sx * 0.9 + 0.45, 0.18, fz3 + 0.42); });
      for (var ri = 0; ri < 5; ri++) map3dCyl(g, 0.035, 0.04, 0.72 + (ri % 2) * 0.25, 0x6a8a4a, -1.2 + ri * 0.58, 0.42, fz3 + 0.72, 5);
    } else if (id === 'park' || id === 'park_3' || id === 'garden' || id === 'garden_2') {
      if (id === 'park') { map3dCyl(g, 0.75, 0.85, 0.28, 0xc9bca8, 0, 0.2, fz3 + 0.25, 18); map3dCyl(g, 0.58, 0.58, 0.06, 0x6fc4e0, 0, 0.36, fz3 + 0.25, 18); map3dCyl(g, 0.06, 0.06, 0.8, 0xc9bca8, 0, 0.65, fz3 + 0.25, 8); }
      else if (id === 'park_3') { [-1, 1].forEach(function (sx) { map3dCyl(g, 0.05, 0.05, 1.35, 0x7a5a3a, sx * 0.55, 0.68, fz3 + 0.5, 6); }); map3dBox(g, 1.1, 0.08, 0.1, 0x7a5a3a, 0, 1.35, fz3 + 0.5); [-0.28, 0.28].forEach(function (x) { map3dBox(g, 0.04, 0.65, 0.04, 0x8a7a68, x, 0.95, fz3 + 0.5); map3dBox(g, 0.26, 0.06, 0.16, 0x6a5a4a, x, 0.62, fz3 + 0.5); }); }
      else if (id === 'garden_2') { [-1, 1].forEach(function (sx) { map3dBox(g, w * 0.42, 0.32, 0.18, 0x9a7a5a, sx * w * 0.26, 0.3, fz3); [-0.5, 0, 0.5].forEach(function (x) { map3dSphere(g, 0.14, 0x72b87a, x, 0.55, fz3); }); }); }
    } else if (id === 'street_1' || id === 'street_4' || id === 'street_6' || id === 'street_7') {
      if (id === 'street_6') { [-1, 1].forEach(function (sx) { map3dCyl(g, 0.14, 0.18, 1.9, 0x6a4a32, sx * (w * 0.38), 0.95, fz3 + 0.45, 8); map3dSphere(g, 0.62, 0xf2a3bf, sx * (w * 0.38), 2.1, fz3 + 0.45); map3dSphere(g, 0.38, 0xf7c5d8, sx * (w * 0.38) + 0.3, 2.35, fz3 + 0.35); }); }
      else if (id === 'street_7') { map3dBox(g, 0.9, 0.22, 0.12, 0xb33a2f, w * 0.28, 2.1, fz3 + 0.18, true); map3dCyl(g, 0.07, 0.07, 1.9, 0x6a4a32, w * 0.38, 0.95, fz3 + 0.18, 6); }
      else { for (var li = -2; li <= 2; li++) map3dSphere(g, 0.13, 0xff5a4a, li * w * 0.18, 2.25, fz3 + 0.25, true); map3dBox(g, w * 0.86, 0.05, 0.02, 0x7a6a58, 0, 2.25, fz3 + 0.25); }
    } else if (id === 'street_2' || id === 'street_3' || id === 'street_5') {
      if (id === 'street_5') { [-1, 1].forEach(function (sx) { map3dCyl(g, 0.07, 0.07, 1.8, 0x4a4a50, sx * (w * 0.38), 0.9, fz3 + 0.3, 6); map3dBox(g, 0.26, 0.62, 0.16, 0x22222a, sx * (w * 0.38), 1.65, fz3 + 0.3); map3dSphere(g, 0.08, sx < 0 ? 0xff4a4a : 0x5fe8a0, sx * (w * 0.38), 1.82, fz3 + 0.38, true); }); }
      else if (id === 'street_2') { map3dCyl(g, 0.07, 0.07, 1.6, 0x8a7a68, w * 0.32, 0.8, fz3 + 0.5, 8); map3dBox(g, 0.55, 0.36, 0.08, 0x4a8ac4, w * 0.32, 1.55, fz3 + 0.5, true); map3dBox(g, 1.0, 0.12, 0.38, 0x9a8a78, -w * 0.24, 0.42, fz3 + 0.52); }
      else { for (var fl = -1; fl <= 1; fl++) { map3dBox(g, 0.55, 0.28, 0.36, 0x8a6a4a, fl * 0.75, 0.28, fz3 + 0.45); [-0.16, 0.16].forEach(function (x) { map3dSphere(g, 0.12, [0xff7aa8, 0xffd86a, 0xb79cff][(fl + 1) % 3], fl * 0.75 + x, 0.54, fz3 + 0.45, true); }); } }
    } else if (id === 'alley') {
      map3dBox(g, 0.12, 1.9, 0.12, 0x4a4a52, -w * 0.36, 0.95, -d * 0.3); map3dBox(g, 0.12, 1.6, 0.12, 0x5a5a62, w * 0.32, 0.8, -d * 0.24);
      [-0.32, 0.02, 0.36].forEach(function (x, i) { map3dBox(g, 0.48, 0.4 + (i % 2) * 0.12, 0.42, 0x8a6a4a, x, 0.35, fz3 + 0.42); });
      map3dSphere(g, 0.15, 0xffd27a, w * 0.36, 2.05, fz3 + 0.12, true); map3dBox(g, 0.06, 0.06, 0.3, 0x4a423c, w * 0.32, 2.05, fz3 + 0.02);
      var pdl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 18), new THREE.MeshBasicMaterial({ color: 0x7aa8c4, transparent: true, opacity: 0.28 })); pdl.position.set(-0.1, 0.08, fz3 + 0.2); g.add(pdl);
    } else if (id === 'vending') {
      map3dBox(g, 0.8, 1.45, 0.5, 0xd8dce2, -w * 0.28, 0.78, fz3 + 0.2); map3dBox(g, 0.66, 0.62, 0.05, 0xfff4d0, -w * 0.28, 1.05, fz3 + 0.47, true);
      for (var vi2 = 0; vi2 < 4; vi2++) map3dBox(g, 0.1, 0.13, 0.04, [0xff5a5a, 0x5fe8a0, 0xffd400, 0x5fa8ff][vi2], -w * 0.28 - 0.24 + vi2 * 0.16, 0.8, fz3 + 0.49, true);
      map3dBox(g, 0.42, 0.64, 0.42, 0x4a7aa8, w * 0.28, 0.34, fz3 + 0.3);
    } else if (id === 'onsen_2') {
      for (var oi3 = 0; oi3 < 9; oi3++) map3dSphere(g, 0.2 + (oi3 % 2) * 0.05, 0x8a8880, Math.cos(oi3 * 0.8) * 1.9, 0.24, 2.0 + Math.sin(oi3 * 0.8) * 1.3);
      [-1, 1].forEach(function (sx) { map3dBox(g, 0.14, 1.05, 0.14, 0x7a5a3a, sx * 2.0, 0.55, 3.0); map3dBox(g, 1.9, 0.12, 0.14, 0x7a5a3a, sx * 1.5, 0.88, 3.0); });
      [0, 1, 2].forEach(function (i) { var sm = new THREE.Mesh(new THREE.SphereGeometry(0.3 - i * 0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 })); sm.position.set(-0.4 + i * 0.4, 0.8 + i * 0.28, 2.2); g.add(sm); });
    } else if (id === 'beach') {
      map3dCyl(g, 0.06, 0.06, 1.7, 0x8a5a3a, -2.2, 0.85, -0.9, 8); map3dCyl(g, 0.95, 0.95, 0.18, 0x7ad0ff, -2.2, 1.75, -0.9, 16);
      map3dBox(g, 1.5, 0.12, 0.55, 0xffd86a, 0.9, 0.3, 1.35); map3dSphere(g, 0.18, 0xff4a4a, -0.1, 0.28, 0.2); map3dSphere(g, 0.18, 0xffffff, 0.16, 0.28, 0.1); map3dSphere(g, 0.18, 0x5fa8ff, 0.03, 0.28, 0.32);
      map3dBox(g, 0.26, 1.25, 0.08, 0x5fe8ff, 2.35, 0.72, 0.25);
    } else if (id === 'forest') {
      map3dBox(g, 0.95, 0.28, 0.34, 0x7a5a3a, 0.9, 0.2, fz3 + 0.35); [-0.6, 0.6].forEach(function (x) { map3dCyl(g, 0.05, 0.05, 0.45, 0xf4e7d0, x, 0.28, fz3 + 0.25, 6); map3dSphere(g, 0.13, 0xe86a6a, x, 0.56, fz3 + 0.25); }); map3dSphere(g, 0.32, 0x8a8a8a, -1.1, 0.22, fz3 + 0.45);
    } else if (id === 'mountain') {
      map3dBox(g, 1.8, 0.14, 1.0, 0x9a7a5a, 0.4, 1.35, 0.9); [-0.45, 0.85].forEach(function (x) { map3dBox(g, 0.08, 0.9, 0.08, 0x6a4a32, x, 0.85, 0.9); }); map3dSphere(g, 0.22, 0xffd36e, 1.2, 1.85, 0.9, true);
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.06, 0.06, 1.1, 0x6a4a32, sx * 2.0, 0.6, 1.6, 6); map3dSphere(g, 0.16, 0xffd36e, sx * 2.0, 1.2, 1.6, true); });
    } else if (id === 'livehouse') {
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.05, 0.05, 1.1, 0x8a8a92, sx * 0.9, 0.55, fz3 + 0.85, 6); }); map3dBox(g, 2.1, 0.05, 0.05, 0x8a8a92, 0, 1.05, fz3 + 0.85);
      map3dBox(g, 0.55, 0.95, 0.16, 0x3a2a5a, w * 0.36, h * 0.82, fz3 + 0.04); map3dSphere(g, 0.13, 0xff4fa3, w * 0.36, h * 0.9, fz3 + 0.14, true); map3dBox(g, 0.08, 0.65, 0.08, 0xff4fa3, w * 0.36, h * 0.82, fz3 + 0.14, true);
    } else if (id === 'record') {
      [-0.55, 0.0, 0.55].forEach(function (x) { map3dBox(g, 0.46, 0.7, 0.46, 0x5a4a3a, x, 0.36, fz3 + 0.38); map3dBox(g, 0.34, 0.3, 0.04, 0xe85a7d, x, 0.55, fz3 + 0.63, true); });
      map3dCyl(g, 0.38, 0.38, 0.05, 0x141018, -w * 0.36, h * 0.45, fz3 + 0.18, 16);
    } else if (id === 'vintage') {
      map3dBox(g, 0.32, 0.55, 0.3, 0x8a6a4a, -w * 0.34, 0.28, fz3 + 0.45); map3dSphere(g, 0.26, 0xd8b8a0, -w * 0.34, 0.85, fz3 + 0.45);
      map3dBox(g, 0.5, 0.68, 0.3, 0x4a5a7a, -w * 0.34, 1.15, fz3 + 0.45); map3dBox(g, 0.38, 0.5, 0.28, 0xcf7a84, w * 0.28, 0.28, fz3 + 0.45); map3dBox(g, 0.5, 0.16, 0.3, 0x8a6a4a, w * 0.28, 0.58, fz3 + 0.45);
    } else if (id === 'theater') {
      [-1, 1].forEach(function (sx) { map3dCyl(g, 0.08, 0.08, 1.25, 0xc9a04a, sx * (w * 0.43), 0.62, fz3 + 0.28, 8); map3dSphere(g, 0.15, 0xffd36e, sx * (w * 0.43), 1.32, fz3 + 0.28, true); });
      map3dBox(g, w * 0.72, 0.1, 0.06, 0xb33a4a, 0, 1.02, fz3 + 0.28); [0, 1, 2].forEach(function (i) { map3dBox(g, 0.34, 0.46, 0.06, [0xff6b7f, 0xffb347, 0x7ad0ff][i], -w * 0.24 + i * w * 0.24, 1.95, fz3 + 0.05, true); });
    } else if (id === 'lovehotel') {
      [-0.22, 0.22].forEach(function (x, i) { map3dSphere(g, 0.15, 0xff4fa3, x - 0.08, 2.1, fz3 + 0.2, true); map3dSphere(g, 0.15, 0xff4fa3, x + 0.08, 2.1, fz3 + 0.2, true); map3dCyl(g, 0.15, 0.15, 0.08, 0xff4fa3, x, 2.0, fz3 + 0.2, 10); });
      map3dBox(g, 0.9, 0.14, 0.58, 0x4a3a4a, 0, 1.7, fz3 + 0.3);
    } else if (id === 'restroom' || id === 'restroom_2') {
      map3dBox(g, 0.16, 0.16, 0.16, 0x9fd3a8, -w * 0.3, 1.7, fz3 + 0.05, true); map3dBox(g, 0.16, 0.16, 0.16, 0x7ad0ff, w * 0.3, 1.7, fz3 + 0.05, true);
      map3dBox(g, 0.7, 0.16, 0.38, 0x8a8a92, 0, 0.12, fz3 + 0.35);
    }
    try { map3dModelDetail326(g, loc, type, w, d, h); } catch (e) {}
    // optional 3D sculpture: loc.model3d color etc preserved for custom SDK data
    return g;
  }
  function map3dLabel(text, highlight) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 64;
    var x = c.getContext('2d');
    x.fillStyle = highlight ? 'rgba(194,58,112,0.92)' : 'rgba(74,50,39,0.82)';
    x.beginPath(); if (x.roundRect) x.roundRect(6, 10, 244, 44, 12); else x.rect(6, 10, 244, 44); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 24px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(text || '').slice(0, 10), 128, 33);
    var tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(2.4, 0.6, 1); sp.renderOrder = 10; return sp;
  }
  function map3dDispose() {
    if (!map3d.scene) return;
    map3d.scene.traverse(function (o) {
      if (o.userData && o.userData.bakedKeep) return;
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        var ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
      }
    });
    map3d.scene = null; map3d.pickables = []; map3d.beacon = null; map3d.ring = null; map3d.senpaiArrow = null; map3d.senpaiLabel = null;
    map3d.lights = null; map3d.envSky = null; map3d.envStars = null; map3d.envSun = null; map3d.envMoon = null; map3d.envLamps = null; map3d.weatherGroup = null; map3d.particles = null; map3d.routeGroup = null; map3d.scenePos = null; map3d.envCenter = null;
    map3d.lodStreamMesh = null; try { mapLodToken++; mapLodState.loading = false; mapLodState.ready = false; } catch (e) {}
  }
  function mapLocWorldPos(id) {
    if (!localMap || !Array.isArray(localMap.locations)) return null;
    for (var i = 0; i < localMap.locations.length; i++) {
      var l = localMap.locations[i];
      if (l.id === id) return { id: l.id, name: l.name, x: (Number(l.x) || 0) * 5, z: (Number(l.y) || 0) * 5 };
    }
    return null;
  }
  function mapFindPath(fromId, toId) {
    if (!localMap || !fromId || !toId) return null;
    if (fromId === toId) return [fromId];
    var adj = {};
    (localMap.edges || []).forEach(function (e) {
      if (!adj[e[0]]) adj[e[0]] = []; if (!adj[e[1]]) adj[e[1]] = [];
      adj[e[0]].push(e[1]); adj[e[1]].push(e[0]);
    });
    var q = [fromId], prev = {}, seen = {}; seen[fromId] = true;
    while (q.length) {
      var cur = q.shift();
      var ns = adj[cur] || [];
      for (var i = 0; i < ns.length; i++) {
        var n = ns[i]; if (seen[n]) continue;
        seen[n] = true; prev[n] = cur;
        if (n === toId) { var path = [toId]; var x = toId; while (prev[x] !== undefined) { x = prev[x]; path.unshift(x); } return path; }
        q.push(n);
      }
    }
    return null;
  }
  function map3dPlaceSenpaiArrow(x, z, heading) {
    if (!map3d.senpaiArrow) return;
    map3d.senpaiArrow.position.set(x, 0.12, z);
    if (typeof heading === 'number' && isFinite(heading)) map3d.senpaiArrow.rotation.y = heading;
    if (map3d.senpaiLabel) map3d.senpaiLabel.position.set(x, 2.75, z);
  }
  function map3dCreateSenpaiArrow(scene) {
    if (!window.THREE) return;
    var group = new THREE.Group();
    var cone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.45, 4), map3dMat(0xffd400, true));
    cone.rotation.x = Math.PI / 2; cone.position.y = 0.55; group.add(cone);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 8, 24), map3dMat(0xff5a8a, true));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; group.add(ring);
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.25, 10), map3dMat(0xffe680, true));
    base.position.y = 0.15; group.add(base);
    scene.add(group);
    map3d.senpaiArrow = group;
    var lb = map3dLabel('先輩 ↓', true);
    lb.scale.set(2.4, 0.62, 1); lb.position.set(0, 2.75, 0);
    scene.add(lb); map3d.senpaiLabel = lb;
    var w = map3d.senpaiWorld;
    if (!w) {
      var targetId = stats.senpaiLocId || (localMap && localMap.current) || 'home';
      var p = mapLocWorldPos(targetId) || (localMap && localMap.current ? mapLocWorldPos(localMap.current) : null);
      if (p) { w = { x: p.x, z: p.z }; map3d.senpaiWorld = w; if (!stats.senpaiLocId) { stats.senpaiLocId = targetId; save(LS.stats, stats); } }
    }
    if (w) map3dPlaceSenpaiArrow(w.x, w.z, group.rotation.y);
  }
  function map3dUpdateSenpaiMove(dt) {
    var mv = map3d.senpaiMove; if (!mv || !mv.active) return;
    var remain = (mv.speed || 5.5) * dt;
    while (remain > 0 && mv.segIndex < mv.waypoints.length - 1) {
      var a = mv.waypoints[mv.segIndex], b = mv.waypoints[mv.segIndex + 1];
      var dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 0.001;
      var left = len - (mv.segDist || 0);
      if (remain < left) { mv.segDist = (mv.segDist || 0) + remain; remain = 0; }
      else { remain -= left; mv.segIndex++; mv.segDist = 0; }
    }
    mv.traveled = (mv.traveled || 0) + (mv.speed || 5.5) * dt;
    var i = Math.max(0, Math.min(mv.segIndex, mv.waypoints.length - 2));
    var wa = mv.waypoints[i], wb = mv.waypoints[i + 1] || wa;
    var ddx = wb.x - wa.x, ddz = wb.z - wa.z, slen = Math.hypot(ddx, ddz) || 0.001;
    var t = Math.min(1, (mv.segDist || 0) / slen);
    var x = wa.x + ddx * t, z = wa.z + ddz * t;
    map3d.senpaiWorld = { x: x, z: z };
    if (map3d.senpaiArrow) {
      map3dPlaceSenpaiArrow(x, z, Math.atan2(ddx, ddz));
      map3d.senpaiArrow.visible = true;
    }
    if (mv.segIndex >= mv.waypoints.length - 1) {
      var last = mv.waypoints[mv.waypoints.length - 1];
      map3d.senpaiWorld = { x: last.x, z: last.z };
      stats.senpaiLocId = mv.targetId; save(LS.stats, stats);
      mv.active = false;
      addLog('MAP3D', '先輩移动到「' + (mv.targetName || mv.targetId) + '」· 路径 ' + (mv.path || []).join(' → '));
      try { renderScheduleLine(); } catch (e) {}
    }
  }
  function map3dMoveSenpaiTo(targetId, opts) {
    opts = opts || {};
    if (!localMap) return { ok: false, error: 'map not ready' };
    var to = mapLocWorldPos(targetId); if (!to) return { ok: false, error: 'target not loaded: ' + targetId };
    var fromId = stats.senpaiLocId;
    var from = fromId ? mapLocWorldPos(fromId) : null;
    if (!from) { fromId = localMap.current || targetId; from = mapLocWorldPos(fromId) || to; }
    var curW = map3d.senpaiWorld || { x: from.x, z: from.z };
    var pathIds = mapFindPath(fromId, targetId) || [fromId, targetId];
    var waypoints = [];
    if (Math.hypot(curW.x - (mapLocWorldPos(fromId) ? mapLocWorldPos(fromId).x : curW.x), curW.z - (mapLocWorldPos(fromId) ? mapLocWorldPos(fromId).z : curW.z)) > 0.4) waypoints.push({ x: curW.x, z: curW.z, id: '__pos' });
    pathIds.forEach(function (id) { var p = mapLocWorldPos(id); if (p) waypoints.push({ x: p.x, z: p.z, id: id }); });
    if (!waypoints.length) return { ok: false, error: 'no waypoints' };
    if (waypoints.length === 1) { map3d.senpaiWorld = { x: to.x, z: to.z }; stats.senpaiLocId = targetId; save(LS.stats, stats); map3dPlaceSenpaiArrow(to.x, to.z); return { ok: true, atTarget: true, targetId: targetId, path: pathIds }; }
    map3d.senpaiMove = { active: true, path: pathIds, waypoints: waypoints, segIndex: 0, segDist: 0, speed: Number(opts.speed) || 6.0, targetId: targetId, targetName: to.name, startedAt: Date.now(), traveled: 0 };
    stats.senpaiLocId = fromId; save(LS.stats, stats);
    map3dPlaceSenpaiArrow(curW.x, curW.z);
    addLog('MAP3D', '先輩开始移动：' + (mapLocWorldPos(fromId) ? mapLocWorldPos(fromId).name : fromId) + ' → ' + to.name + '（' + pathIds.join(' → ') + '）');
    return { ok: true, fromId: fromId, targetId: targetId, targetName: to.name, path: pathIds, waypoints: waypoints.length };
  }
  function updateSenpaiSchedulePosition(opts) {
    opts = opts || {};
    if (!localMap) return { ok: false, error: 'map not ready' };
    var sync = stats.senpaiSync;
    if (sync && sync.until && Date.now() < sync.until) {
      if (map3d.senpaiMove && map3d.senpaiMove.active) map3d.senpaiMove.active = false;
      if (stats.senpaiLocId !== sync.locId) { stats.senpaiLocId = sync.locId; save(LS.stats, stats); }
      var sp = mapLocWorldPos(sync.locId);
      if (sp) { map3d.senpaiWorld = { x: sp.x, z: sp.z }; map3dPlaceSenpaiArrow(sp.x, sp.z, 0); }
      return { ok: true, atTarget: true, locationId: sync.locId, synced: true, source: sync.source, loaded: !!sp };
    } else if (sync) { stats.senpaiSync = null; save(LS.stats, stats); }
    var sc = scheduleFor();
    if (!mapLocWorldPos(sc.locationId)) return { ok: false, error: 'schedule location not loaded: ' + sc.locationId, locationId: sc.locationId };
    var cur = stats.senpaiLocId;
    if (!cur || !mapLocWorldPos(cur)) {
      stats.senpaiLocId = sc.locationId; var p = mapLocWorldPos(sc.locationId); map3d.senpaiWorld = { x: p.x, z: p.z }; save(LS.stats, stats);
      map3dPlaceSenpaiArrow(p.x, p.z);
      return { ok: true, atTarget: true, locationId: sc.locationId };
    }
    if (cur === sc.locationId) return { ok: true, atTarget: true, locationId: sc.locationId };
    return map3dMoveSenpaiTo(sc.locationId, { speed: opts.speed || 6.0 });
  }
  function map3dAddTerrainOverlay(scene, cx, cz, size) {
    if (!window.THREE) return 0;
    var ei = readExpansionPack(), pv = ei.preview;
    if (!pv || !pv.size || !pv.heights || pv.heights.length < 64) return 0;
    try {
      var n = pv.size, hs = pv.heights, bm = pv.biomeMap || [];
      var palette = [0x3f6f9a, 0xd9c48a, 0x6fa85a, 0x3f7a4a, 0x8c8a6a, 0x8b8b8b, 0xf2f4f8, 0x547d4e];
      var sz = Math.max(30, Number(size) || 30) * 1.02, step = sz / (n - 1), x0 = cx - sz / 2, z0 = cz - sz / 2;
      var sea = Number(pv.seaLevel) || 35, amp = Math.max(1.0, Math.min(2.2, sz * 0.04));
      var pos = [], col = [], idx = [];
      for (var j = 0; j < n; j++) {
        for (var i = 0; i < n; i++) {
          var k = j * n + i, hv = Number(hs[k]) || 0, bio = bm.length ? (Number(bm[k]) || 0) : 2;
          var y = 0.05 + (hv / 255) * amp; if (hv <= sea) y = 0.04;
          pos.push(x0 + i * step, y, z0 + j * step);
          var c = palette[bio % palette.length], r = ((c >> 16) & 255) / 255, g = ((c >> 8) & 255) / 255, b = (c & 255) / 255;
          if (hv <= sea) { r *= 0.65; g *= 0.78; b *= 1.05; }
          col.push(r, g, b);
        }
      }
      for (var jj = 0; jj < n - 1; jj++) for (var ii = 0; ii < n - 1; ii++) { var a = jj * n + ii, b2 = a + 1, c2 = a + n, d2 = c2 + 1; idx.push(a, c2, b2, b2, c2, d2); }
      var geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      geom.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
      geom.setIndex(idx); geom.computeVertexNormals();
      var mesh = new THREE.Mesh(geom, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
      mesh.userData.terrainOverlay = true; scene.add(mesh); map3d.terrainOverlay = mesh;
      return 1;
    } catch (e) { return 0; }
  }
  function map3dBuildScene() {
    map3dDispose();
    map3d.renderErrors = 0;
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7e9df);
    scene.fog = new THREE.Fog(0xf7e9df, 24, 80);
    map3d.scene = scene;
    var hemi = new THREE.HemisphereLight(0xffffff, 0xd8b8a8, 0.95); scene.add(hemi);
    var dl = new THREE.DirectionalLight(0xfff1e0, 0.9); dl.position.set(8, 16, 6); scene.add(dl);
    map3d.lights = { hemi: hemi, dir: dl };
    if (!localMap) { map3d.visibleCount = 0; return; }
    var all = localMap.locations || [];
    var nearIds = nearbyLocationIds();
    var show = all.length <= 100 ? all : all.filter(function (l) { return nearIds.indexOf(l.id) >= 0; });
    if (!show.length) show = all.slice(0, 40);
    var pos = {}, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, span = 12;
    show.forEach(function (l) {
      var px = (Number(l.x) || 0) * 5, pz = (Number(l.y) || 0) * 5;
      pos[l.id] = { x: px, z: pz };
      minX = Math.min(minX, px); maxX = Math.max(maxX, px); minZ = Math.min(minZ, pz); maxZ = Math.max(maxZ, pz);
    });
    var cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    map3d.scenePos = pos; map3d.envCenter = { x: cx, z: cz };
    span = Math.max(14, (maxX - minX) + 12, (maxZ - minZ) + 12);
    var groundSize = Math.max(30, span + 14);
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(groundSize, groundSize), map3dMat(0xf2e3d5));
    ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -0.02, cz); scene.add(ground);
    map3d.terrainOverlay = null;
    try { map3dAddTerrainOverlay(scene, cx, cz, groundSize); } catch (e) {}
    try { map3dStartLodStream(scene, cx, cz, groundSize); } catch (e) {}
    var grid = new THREE.GridHelper(groundSize, 20, 0xd6bca9, 0xe5d2c4);
    grid.position.set(cx, 0, cz); scene.add(grid);
    // 3.23.0 district ground zones & textured road ribbons
    try {
      var dz = {};
      localMap.locations.forEach(function (l) { var p = pos[l.id]; if (!p) return; var d = mapDistrictOf(l); if (!dz[d.id]) dz[d.id] = { x: 0, z: 0, n: 0, pts: [], color: d.color }; dz[d.id].x += p.x; dz[d.id].z += p.z; dz[d.id].n++; dz[d.id].pts.push(p); });
      Object.keys(dz).forEach(function (k) {
        var g = dz[k]; if (!g.n || g.n < 2) return; var ax = g.x / g.n, az = g.z / g.n, rad = 4;
        g.pts.forEach(function (p) { rad = Math.max(rad, Math.sqrt((p.x - ax) * (p.x - ax) + (p.z - az) * (p.z - az)) + 3.2); });
        var mat = new THREE.MeshLambertMaterial({ color: parseInt(String(g.color || '#c9a58b').slice(1), 16), transparent: true, opacity: 0.14 });
        var disc = new THREE.Mesh(new THREE.CircleGeometry(rad, 30), mat); disc.rotation.x = -Math.PI / 2; disc.position.set(ax, 0.012, az); scene.add(disc);
      });
    } catch (e) {}
    (localMap.edges || []).forEach(function (e) {
      var a = pos[e[0]], b = pos[e[1]]; if (!a || !b) return;
      var dx2 = b.x - a.x, dz2 = b.z - a.z, len = Math.sqrt(dx2 * dx2 + dz2 * dz2); if (len < 0.05) return;
      var ri = mapEdgeRoadInfo(e[0], e[1]), cl = ROAD_CLASSES[ri.cls] || ROAD_CLASSES.shopping;
      var roadMat = new THREE.MeshLambertMaterial({ color: ri.colorHex || 0xc9a58b });
      var road = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, ri.width || 0.56), roadMat);
      road.position.set((a.x + b.x) / 2, 0.06, (a.z + b.z) / 2); road.rotation.y = -Math.atan2(dz2, dx2); scene.add(road);
      var center = new THREE.Mesh(new THREE.BoxGeometry(len * 0.86, 0.02, Math.max(0.035, (ri.width || 0.56) * 0.08)), map3dMat(0xf6ebe0));
      center.position.set((a.x + b.x) / 2, 0.095, (a.z + b.z) / 2); center.rotation.y = road.rotation.y; scene.add(center);
    });
    // buildings / markers
    map3d.pickables = []; map3d.shownIds = []; map3d.labelCount = 0; map3d.bakedMeshes = 0;
    var adj = mapAdjacentIds(localMap.current);
    var bakedChunks = {};
    if (mapStore.chunked && mapStore.manifest) {
      Object.keys(mapStore.chunks).forEach(function (cid) {
        var bmeta = mapStore.manifest.chunks[cid];
        if (bmeta && bmeta.bakedFile) {
          var bm = mapBakedLoad(cid);
          if (bm) { scene.add(bm); map3d.pickables.push(bm); bakedChunks[cid] = true; map3d.bakedMeshes++; }
        }
      });
    }
    show.forEach(function (loc) {
      var p = pos[loc.id]; if (!p) return;
      var lcid = mapStore.chunked ? mapChunkOf(loc.id) : null;
      if (!(lcid && bakedChunks[lcid])) {
        var g = map3dModel(loc);
        g.position.set(p.x, 0, p.z);
        g.rotation.y = ((Number(loc.rot) || 0) * Math.PI) / 180;
        g.userData.locId = loc.id;
        scene.add(g);
        g.traverse(function (o) { if (o.isMesh) { o.userData.locId = loc.id; map3d.pickables.push(o); } });
      }
      map3d.shownIds.push(loc.id);
      if (loc.id === localMap.current || adj.indexOf(loc.id) >= 0 || all.length <= 12) {
        var lb = map3dLabel(String(loc.name || '').replace(/「.*」$/, ''), loc.id === localMap.current);
        lb.position.set(p.x, 4.8 + (Number(loc.h) || 2.5), p.z);
        scene.add(lb); map3d.labelCount++;
      }
    });
    var cur = mapCurrent(), cp = (cur && pos[cur.id]) ? pos[cur.id] : { x: cx, z: cz };
    if (cur && pos[cur.id]) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 10, 32), map3dMat(0xd8588f, true));
      ring.rotation.x = Math.PI / 2; ring.position.set(cp.x, 0.12, cp.z); scene.add(ring); map3d.ring = ring;
      var beacon = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 12), map3dMat(0xd8588f, true));
      beacon.rotation.x = Math.PI; beacon.position.set(cp.x, 4.3, cp.z); scene.add(beacon); map3d.beacon = beacon;
    }
    map3dCreateSenpaiArrow(scene);
    map3d.target = new THREE.Vector3(cp.x, 0.9, cp.z);
    map3d.visibleCount = show.length;
    if (!map3d.camera) map3d.camera = new THREE.PerspectiveCamera(45, 1.5, 0.1, 300);
    map3d.baseRadius = Math.max(9, Math.min(26, span * 0.55 + 5));
    map3d.radius = map3d.baseRadius;
    map3d.theta = 0.85; map3d.phi = 0.92;
    try { map3dApplyRouteHighlight(); } catch (e) {}
    try { map3dApplyEnvironment(true); } catch (e) {}
  }
  function map3dApplyRouteHighlight() {
    try {
      if (!map3d.scene || !window.THREE) return;
      if (map3d.routeGroup) {
        map3d.scene.remove(map3d.routeGroup);
        map3d.routeGroup.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        map3d.routeGroup = null;
      }
      if (!mapRoutePreview || !mapRoutePreview.ok || !Array.isArray(mapRoutePreview.edges)) return;
      var grp = new THREE.Group(); grp.userData.routeHighlight = true;
      mapRoutePreview.edges.forEach(function (re) {
        var a = mapLocWorldPos(re.from), b = mapLocWorldPos(re.to); if (!a || !b) return;
        var dx = b.x - a.x, dz = b.z - a.z, len = Math.sqrt(dx * dx + dz * dz); if (len < 0.05) return;
        var road = re.road || { width: 0.7 };
        var ribbon = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, Math.max(0.34, (road.width || 0.7) * 0.72)), map3dMat(0x00e5ff, true));
        ribbon.position.set((a.x + b.x) / 2, 0.16, (a.z + b.z) / 2); ribbon.rotation.y = -Math.atan2(dz, dx); grp.add(ribbon);
        var core = new THREE.Mesh(new THREE.BoxGeometry(len * 0.94, 0.03, 0.07), map3dMat(0xffffff, true));
        core.position.set((a.x + b.x) / 2, 0.2, (a.z + b.z) / 2); core.rotation.y = ribbon.rotation.y; grp.add(core);
      });
      map3d.scene.add(grp); map3d.routeGroup = grp;
    } catch (e) {}
  }
  function map3dLoop(now) {
    requestAnimationFrame(map3dLoop);
    if (!map3d.renderer || map3d.mode !== '3d' || !map3d.scene || !map3d.camera) return;
    if (typeof currentTab !== 'undefined' && currentTab !== 'map') return;
    var dt = Math.min(0.06, Math.max(0, (now - (map3d.lastTime || now)) / 1000)); map3d.lastTime = now;
    mapFpsFrames++;
    if (!mapFpsLast) mapFpsLast = now;
    if (now - mapFpsLast >= 1000) {
      mapFps = Math.round(mapFpsFrames * 1000 / Math.max(1, now - mapFpsLast)); mapFpsFrames = 0; mapFpsLast = now;
      try { updateMapPerfLine(); } catch (e) {}
      if (mapQualityMode === 'auto') {
        if (mapFps > 0 && mapFps < 20) mapAutoLowStreak++; else mapAutoLowStreak = 0;
        if (mapAutoLowStreak >= 3 && mapQualityEffective !== 'low' && now - mapLastAutoDown > 10000) {
          mapAutoLowStreak = 0; mapLastAutoDown = now; mapQualityAutoTier = mapQualityEffective === 'high' ? 'medium' : 'low'; mapQualityEffective = mapQualityAutoTier;
          try { addLog('MAP3D', '自动画质降级：当前 FPS ' + mapFps + ' → ' + mapQualityEffective); } catch (e) {}
          setTimeout(function () { try { if (map3d.scene && map3d.mode === '3d') { map3dBuildScene(); map3d.lastTime = 0; } } catch (e) {} }, 30);
        }
      }
    }
    try { map3dUpdateWeatherParticles(dt); } catch (e) {}
    map3dUpdateSenpaiMove(dt);
    try { map3dApplyInertia(dt); } catch (e) {}
    if (map3d.autoRotate && !map3d.inertia && Object.keys(map3d.pointers || {}).length === 0) map3d.theta += dt * 0.22;
    if (map3d.beacon) { map3d.beacon.position.y = 4.2 + Math.sin(now / 420) * 0.25; map3d.beacon.rotation.y += dt * 1.4; }
    if (map3d.ring) map3d.ring.rotation.z += dt * 0.5;
    var t = map3d.target || new THREE.Vector3();
    var r = map3d.radius, th = map3d.theta, ph = map3d.phi;
    map3d.camera.position.set(t.x + r * Math.sin(ph) * Math.sin(th), t.y + r * Math.cos(ph), t.z + r * Math.sin(ph) * Math.cos(th));
    map3d.camera.lookAt(t);
    var cv = map3d.canvas, w = Math.max(200, (cv && cv.clientWidth) || 330), h = 220;
    if (map3d.camera.aspect !== w / h) { map3d.camera.aspect = w / h; map3d.camera.updateProjectionMatrix(); }
    try { map3d.renderer.render(map3d.scene, map3d.camera); }
    catch (e) {
      map3d.renderErrors = (map3d.renderErrors || 0) + 1;
      if (map3d.renderErrors >= 2) { try { addLog('MAP3D', 'WebGL 渲染异常，已回退 2D：' + String(e && e.message || e)); } catch (x) {} try { map3dSwitchFallback(); } catch (x) {} }
    }
  }
  function updateMapEnvUI() {
    var el = $('#mapEnvLine'); if (!el) return;
    if (!localMap) { el.textContent = '3D 环境：本地地图尚未加载'; return; }
    el.textContent = '3D 环境：' + mapEnvState().summary;
  }
  function map3dApplyEnvironment(force) {
    try {
      if (!map3d.scene || !window.THREE) { try { updateMapEnvUI(); } catch (e) {} return null; }
      var env = mapEnvState(), w = weatherFor(), p = env.palette, fx = env.fx, scene = map3d.scene;
      var skyTop = mapMixHex(p.skyTop, fx.tint, fx.tintAmt * 0.55), skyBot = mapMixHex(p.skyBottom, fx.tint, fx.tintAmt * 0.42), fogCol = mapMixHex(p.fog, fx.tint, fx.tintAmt * 0.5);
      scene.background = new THREE.Color(fogCol);
      scene.fog = new THREE.Fog(fogCol, fx.fogNear, fx.fogFar);
      if (map3d.lights) {
        var hemi = map3d.lights.hemi, dl = map3d.lights.dir;
        hemi.color.set(p.hemiSky); hemi.groundColor.set(p.hemiGround); hemi.intensity = p.hemiI * fx.light;
        dl.color.set(p.dir); dl.intensity = p.dirI * fx.light;
        var ang = ({ dawn: 0.14, morning: 0.30, noon: 0.48, afternoon: 0.62, dusk: 0.80, evening: 1.05, midnight: 1.30 }[w.slotId] || 0.48) * Math.PI;
        dl.position.set(Math.cos(ang) * 16, 10 + Math.sin(ang) * 14, 6);
      }
      if (!map3d.envSky) {
        var sc = document.createElement('canvas'); sc.width = 8; sc.height = 128;
        var st = new THREE.CanvasTexture(sc); st.minFilter = THREE.LinearFilter;
        var sky = new THREE.Mesh(new THREE.SphereGeometry(78, 24, 12), new THREE.MeshBasicMaterial({ map: st, side: THREE.BackSide, fog: false, depthWrite: false }));
        sky.userData.envKeep = true; scene.add(sky); map3d.envSky = sky;
      }
      try {
        var cvs = map3d.envSky.material.map.image, cx2 = cvs.getContext('2d'), gr = cx2.createLinearGradient(0, 0, 0, cvs.height);
        gr.addColorStop(0, skyTop); gr.addColorStop(0.62, skyBot); gr.addColorStop(1, fogCol);
        cx2.fillStyle = gr; cx2.fillRect(0, 0, cvs.width, cvs.height); map3d.envSky.material.map.needsUpdate = true;
      } catch (e) {}
      var ctr = map3d.envCenter || { x: 0, z: 0 };
      if (!map3d.envStars) {
        var sp = [], N = 130;
        for (var i = 0; i < N; i++) {
          var phi = Math.acos(1 - (i + 0.5) / N), th = i * 2.39996;
          sp.push(Math.sin(phi) * Math.cos(th) * 70, Math.abs(Math.cos(phi)) * 62 + 8, Math.sin(phi) * Math.sin(th) * 70);
        }
        var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
        var stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.75, transparent: true, opacity: 0, depthWrite: false, fog: false }));
        stars.position.set(ctr.x, 0, ctr.z); stars.userData.envKeep = true; scene.add(stars); map3d.envStars = stars;
      }
      var starOp = Math.max(0, env.effectiveNight - 0.32) * 1.35;
      map3d.envStars.material.opacity = starOp; map3d.envStars.visible = starOp > 0.04;
      if (!map3d.envSun) {
        var sun = new THREE.Mesh(new THREE.SphereGeometry(3.1, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.9, fog: false }));
        sun.userData.envKeep = true; scene.add(sun); map3d.envSun = sun;
      }
      if (!map3d.envMoon) {
        var moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 10), new THREE.MeshBasicMaterial({ color: 0xe4ebff, transparent: true, opacity: 0.9, fog: false }));
        moon.userData.envKeep = true; scene.add(moon); map3d.envMoon = moon;
      }
      var sa = ({ dawn: 0.14, morning: 0.30, noon: 0.48, afternoon: 0.62, dusk: 0.80, evening: 1.05, midnight: 1.30 }[w.slotId] || 0.48) * Math.PI;
      map3d.envSun.position.set(ctr.x + Math.cos(sa) * 48, 12 + Math.sin(sa) * 40, ctr.z - 36);
      map3d.envSun.material.opacity = Math.max(0, 0.95 - env.effectiveNight * 1.15); map3d.envSun.visible = map3d.envSun.material.opacity > 0.05;
      map3d.envMoon.position.set(ctr.x - Math.cos(sa) * 46, 18 + Math.sin((1.0 - Math.min(1, sa / Math.PI)) * Math.PI) * 34, ctr.z - 38);
      map3d.envMoon.material.opacity = Math.max(0, (env.effectiveNight - 0.22) * 1.3); map3d.envMoon.visible = map3d.envMoon.material.opacity > 0.05;
      if (!map3d.envLamps && map3d.scenePos && localMap) {
        var lgrp = new THREE.Group(), lmat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0 }), lgeo = new THREE.SphereGeometry(0.16, 8, 6);
        var lampStep = mapQualityPreset().lampStep || 1;
        localMap.locations.forEach(function (l, idx) {
          if (lampStep > 1 && idx % lampStep !== 0) return;
          var q = map3d.scenePos[l.id]; if (!q) return;
          var m = new THREE.Mesh(lgeo, lmat); m.position.set(q.x + 0.42, 2.6 + (Number(l.h) || 2.6) * 0.28, q.z + 0.55); lgrp.add(m);
        });
        lgrp.userData.envKeep = true; scene.add(lgrp); map3d.envLamps = lgrp; map3d.envLampMat = lmat;
      }
      if (map3d.envLamps && map3d.envLampMat) { map3d.envLampMat.opacity = env.lampOpacity; map3d.envLamps.visible = env.lampOpacity > 0.05; }
      var key = env.weather + '|' + (env.fx.particles || 'none') + '|' + (env.fx.count || 0);
      if (force || map3d.envParticleKey !== key || !map3d.weatherGroup) { map3d.envParticleKey = key; map3dBuildWeatherParticles(env); }
      try { updateMapEnvUI(); } catch (e) {}
      return env;
    } catch (e) { return null; }
  }
  function map3dBuildWeatherParticles(env) {
    try {
      var scene = map3d.scene; if (!scene) return;
      if (map3d.weatherGroup) {
        scene.remove(map3d.weatherGroup);
        map3d.weatherGroup.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        map3d.weatherGroup = null; map3d.particles = null;
      }
      var type = env.fx && env.fx.particles;
      if (!type || type === 'none') { map3d.particles = null; return; }
      var c = map3d.envCenter || { x: 0, z: 0 }, R = 24, H = 17, count = Math.max(8, Math.round((env.fx.count || 120) * mapQualityParticleScale())), grp = new THREE.Group();
      grp.userData.envKeep = true;
      if (type === 'rain') {
        var base = new Float32Array(count * 3), arr = new Float32Array(count * 6), spd = new Float32Array(count);
        for (var i = 0; i < count; i++) { base[i * 3] = c.x + (Math.random() - 0.5) * R * 2; base[i * 3 + 1] = Math.random() * H; base[i * 3 + 2] = c.z + (Math.random() - 0.5) * R * 2; spd[i] = (env.fx.speed || 24) * (0.75 + Math.random() * 0.5); }
        var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        var mat = new THREE.LineBasicMaterial({ color: 0xaad8ff, transparent: true, opacity: env.fx.opacity || 0.5 });
        var lines = new THREE.LineSegments(geo, mat); grp.add(lines);
        map3d.particles = { type: 'rain', base: base, arr: arr, spd: spd, count: count, geo: geo, center: c, height: H, radius: R, group: grp, slant: 0.14 };
      } else {
        var b2 = new Float32Array(count * 3), a2 = new Float32Array(count * 3);
        for (var j = 0; j < count; j++) { b2[j * 3] = c.x + (Math.random() - 0.5) * R * 2; b2[j * 3 + 1] = Math.random() * H; b2[j * 3 + 2] = c.z + (Math.random() - 0.5) * R * 2; a2[j * 3] = b2[j * 3]; a2[j * 3 + 1] = b2[j * 3 + 1]; a2[j * 3 + 2] = b2[j * 3 + 2]; }
        var g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(a2, 3));
        var col = type === 'snow' ? 0xffffff : type === 'wind' ? 0xd9b36a : 0xffd27a;
        var sz = type === 'snow' ? 0.24 : type === 'wind' ? 0.16 : 0.10;
        var pmat = new THREE.PointsMaterial({ color: col, size: sz, transparent: true, opacity: env.fx.opacity || 0.4, depthWrite: false });
        var pts = new THREE.Points(g2, pmat); grp.add(pts);
        map3d.particles = { type: type, base: b2, arr: a2, count: count, geo: g2, center: c, height: H, radius: R, speed: env.fx.speed || 2, group: grp, time: 0 };
      }
      scene.add(grp); map3d.weatherGroup = grp; map3dUpdateWeatherParticles(0);
    } catch (e) {}
  }
  function map3dUpdateWeatherParticles(dt) {
    var P = map3d.particles; if (!P || !P.geo) return;
    var arr = P.arr, base = P.base, c = P.center, R = P.radius || 24, H = P.height || 17, i;
    dt = Math.min(0.1, Math.max(0, Number(dt) || 0));
    if (P.type === 'rain') {
      for (i = 0; i < P.count; i++) {
        var y = base[i * 3 + 1] - P.spd[i] * dt; if (y < 0) y += H; base[i * 3 + 1] = y;
        var x = base[i * 3], z = base[i * 3 + 2];
        arr[i * 6] = x; arr[i * 6 + 1] = y; arr[i * 6 + 2] = z;
        arr[i * 6 + 3] = x + P.slant; arr[i * 6 + 4] = y - 0.85; arr[i * 6 + 5] = z;
      }
    } else if (P.type === 'snow') {
      P.time += dt;
      for (i = 0; i < P.count; i++) {
        var yy = base[i * 3 + 1] - P.speed * dt * (0.65 + (i % 5) * 0.12); if (yy < 0) yy += H; base[i * 3 + 1] = yy;
        arr[i * 3] = base[i * 3] + Math.sin(P.time * 0.9 + i * 1.7) * 0.42; arr[i * 3 + 1] = yy; arr[i * 3 + 2] = base[i * 3 + 2] + Math.cos(P.time * 0.6 + i) * 0.24;
      }
    } else if (P.type === 'wind') {
      P.time += dt;
      for (i = 0; i < P.count; i++) {
        var xx = base[i * 3] + P.speed * dt * (0.7 + (i % 3) * 0.25); if (xx > c.x + R) xx -= R * 2; base[i * 3] = xx;
        arr[i * 3] = xx; arr[i * 3 + 1] = base[i * 3 + 1] + Math.sin(P.time * 2.2 + i) * 0.35; arr[i * 3 + 2] = base[i * 3 + 2] + Math.cos(P.time * 1.7 + i) * 0.2;
      }
    } else if (P.type === 'heat') {
      P.time += dt;
      for (i = 0; i < P.count; i++) {
        var hy = base[i * 3 + 1] + P.speed * dt * (0.5 + (i % 4) * 0.2); if (hy > H) hy = 0; base[i * 3 + 1] = hy;
        arr[i * 3] = base[i * 3] + Math.sin(P.time * 1.2 + i) * 0.25; arr[i * 3 + 1] = hy; arr[i * 3 + 2] = base[i * 3 + 2] + Math.cos(P.time + i) * 0.2;
      }
    }
    try { P.geo.attributes.position.needsUpdate = true; } catch (e) {}
  }
  function map3dPick(ev) {
    if (!map3d.renderer || !map3d.camera) return;
    if (map3d.scene) map3d.scene.updateMatrixWorld(true);
    map3d.camera.updateMatrixWorld(true);
    map3d.camera.matrixWorldInverse.copy(map3d.camera.matrixWorld).invert();
    var cv = map3d.canvas, rect = cv.getBoundingClientRect();
    var mouse = new THREE.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    if (!map3d.raycaster) map3d.raycaster = new THREE.Raycaster();
    map3d.raycaster.setFromCamera(mouse, map3d.camera);
    var hits = map3d.raycaster.intersectObjects(map3d.pickables, false);
    if (hits && hits.length) {
      var hit = hits[0], id = hit.object.userData.locId;
      if (!id && hit.object.userData.bakedRanges) {
        var faceIdx = (hit.faceIndex || 0) * 3, ranges = hit.object.userData.bakedRanges;
        for (var ri = 0; ri < ranges.length; ri++) {
          if (faceIdx >= ranges[ri].start && faceIdx < ranges[ri].start + ranges[ri].count) { id = ranges[ri].id; break; }
        }
      }
      if (id) { addLog('MAP3D', '点击地点 ' + id); mapMoveTo(id); }
    }
  }
  function renderMapFallback2D(cv) {
    if (cv && cv.__yjspWebGL && cv.parentNode) {
      var fresh = document.createElement('canvas'); fresh.id = 'mapCanvas'; fresh.height = 220;
      cv.parentNode.replaceChild(fresh, cv); map3d.canvas = fresh; map3d.renderer = null; bindMap3DControls();
      return renderMapFallback2D(fresh);
    }
    map3d.failed3d = true; map3d.mode = '2d-fallback';
    try { if (map3d.renderer && map3d.renderer.dispose) map3d.renderer.dispose(); } catch (e) {}
    map3d.renderer = null;
    window.__map3dInfo = { mode: '2d-fallback', ready: false };
    var w = cv.clientWidth || 330, h = cv.clientHeight || 220, dpr = window.devicePixelRatio || 1;
    var tw = Math.round(w * dpr), th = Math.round(h * dpr);
    if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }
    var ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var env = mapEnvState(), bg = mapMixHex(env.palette.fog, env.fx.tint, env.fx.tintAmt * 0.45), dark = env.effectiveNight > 0.52;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (!localMap) { ctx.fillStyle = dark ? '#f0e8dc' : '#8a6b58'; ctx.font = '12px sans-serif'; ctx.fillText('本地地图尚未建设', w / 2, h / 2); return; }
    var all = localMap.locations || [], show = all.slice(0, 50), minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    show.forEach(function (l) { var x = Number(l.x) || 0, y = Number(l.y) || 0; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    var pad = 24, spanX = Math.max(0.001, maxX - minX), spanY = Math.max(0.001, maxY - minY), base = {}, pos = {};
    var st = map3d.map2d || (map3d.map2d = { scale: 1, ox: 0, oy: 0 });
    var cx = w / 2, cy = h / 2, zoom = Math.max(1, Number(st.scale) || 1);
    show.forEach(function (l) { base[l.id] = { x: pad + ((Number(l.x) || 0) - minX) / spanX * (w - pad * 2), y: h - pad - ((Number(l.y) || 0) - minY) / spanY * (h - pad * 2) }; });
    show.forEach(function (l) { var q = base[l.id]; pos[l.id] = { x: cx + (q.x - cx) * zoom + st.ox, y: cy + (q.y - cy) * zoom + st.oy }; });
    (localMap.edges || []).forEach(function (e) {
      var a = pos[e[0]], b = pos[e[1]]; if (!a || !b) return;
      var ri = mapEdgeRoadInfo(e[0], e[1]);
      ctx.strokeStyle = ri.color || '#d8bfae'; ctx.lineWidth = Math.max(1.5, (ri.width || 0.56) * 4 * Math.min(1.6, zoom));
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    if (mapRoutePreview && mapRoutePreview.ok && Array.isArray(mapRoutePreview.edges)) {
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 4;
      mapRoutePreview.edges.forEach(function (re) { var a = pos[re.from], b = pos[re.to]; if (!a || !b) return; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    }
    window.__mapCanvasHits = [];
    var adj = mapAdjacentIds(localMap.current), showAllLabels = zoom >= 1.45;
    show.forEach(function (l) {
      var p = pos[l.id]; if (p.x < -30 || p.x > w + 30 || p.y < -30 || p.y > h + 30) return;
      ctx.beginPath(); ctx.arc(p.x, p.y, l.id === localMap.current ? 6.5 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = l.id === localMap.current ? '#ff5a9a' : (l.id === localMap.current || adj.indexOf(l.id) >= 0 ? '#e2c59f' : '#9b7a63'); ctx.fill();
      if (l.id === localMap.current) { ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
      if (showAllLabels || l.id === localMap.current || adj.indexOf(l.id) >= 0) {
        ctx.fillStyle = dark ? '#f6efe4' : '#4a2633'; ctx.font = (l.id === localMap.current ? 'bold ' : '') + '10px sans-serif';
        ctx.fillText(String(l.name || '').replace(/「.*」$/, '').slice(0, 8), p.x, p.y - 12);
      }
      window.__mapCanvasHits.push({ id: l.id, x: p.x, y: p.y, r: 14 });
    });
  }
  function renderMapCanvas() {
    var cv = $('#mapCanvas'); if (!cv) return;
    if (!window.THREE || map3d.failed3d) { renderMapFallback2D(cv); return; }
    var w = Math.max(220, cv.clientWidth || 330), h = 220;
    try {
      if (!map3d.renderer) {
        map3d.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, preserveDrawingBuffer: true });
        map3d.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      }
      map3d.canvas = cv; cv.__yjspWebGL = true;
      map3d.renderer.setSize(w, h, false);
    } catch (e) {
      map3d.renderer = null; renderMapFallback2D(cv); return;
    }
    map3d.mode = '3d'; map3d.labelCount = 0;
    map3dBuildScene();
    if (!map3d.loopStarted) { map3d.loopStarted = true; requestAnimationFrame(map3dLoop); }
    map3d.lastTime = 0;
    if (map3d.scene && map3d.camera) {
      var t = map3d.target || new THREE.Vector3();
      var r = map3d.radius, th = map3d.theta, ph = map3d.phi;
      map3d.camera.aspect = w / h; map3d.camera.updateProjectionMatrix();
      map3d.camera.position.set(t.x + r * Math.sin(ph) * Math.sin(th), t.y + r * Math.cos(ph), t.z + r * Math.sin(ph) * Math.cos(th));
      map3d.camera.lookAt(t);
      if (map3d.scene) map3d.scene.updateMatrixWorld(true);
      map3d.camera.updateMatrixWorld(true);
      map3d.camera.matrixWorldInverse.copy(map3d.camera.matrixWorld).invert();
      try { map3d.renderer.render(map3d.scene, map3d.camera); }
      catch (e) {
        map3d.renderErrors = (map3d.renderErrors || 0) + 1;
        try { addLog('MAP3D', 'WebGL 渲染异常：' + String(e && e.message || e)); } catch (x) {}
        if (map3d.renderErrors >= 2) { try { map3dSwitchFallback(); } catch (x) {} }
      }
    }
    window.__map3dInfo = { mode: '3d', ready: true, shown: map3d.visibleCount, pickables: map3d.pickables.length, locations: localMap ? localMap.locations.length : 0, labels: map3d.labelCount, bakedChunks: map3d.bakedMeshes || 0, canvas: [w, h] };
  }
  function map3dResetView() {
    var cur = mapCurrent();
    map3d.target = new THREE.Vector3(cur ? (Number(cur.x) || 0) * 5 : 0, 0.9, cur ? (Number(cur.y) || 0) * 5 : 0);
    map3d.theta = 0.85; map3d.phi = 0.92; map3d.radius = map3d.baseRadius || 16;
    map3d.inertia = null; map3d.inertia2d = null; map3d.pointers = {}; map3d.pinch = null; map3d.dragging = false; map3d.gestureHadPinch = false;
    map3d.map2d = { scale: 1, ox: 0, oy: 0 };
    try { var cv = map3d.canvas || $('#mapCanvas'); if (cv) cv.classList.remove('map-dragging'); } catch (e) {}
    addLog('MAP3D', '重置 3D 视角');
  }
  function map3dPan(dx, dy) {
    var t = map3d.target; if (!t) return;
    var cv = map3d.canvas, vh = Math.max(160, (cv && cv.clientHeight) || 220);
    var k = map3d.radius * 0.00376 * (220 / vh);
    var c = Math.cos(map3d.theta), s = Math.sin(map3d.theta);
    t.x -= (dx * c + dy * s) * k;
    t.z += (dx * s - dy * c) * k;
  }
  function map3dApplyInertia(dt) {
    var it = map3d.inertia; if (!it || map3d.mode !== '3d' || !dt) return;
    var dec = Math.exp(-dt * 4.6);
    if (it.theta) { map3d.theta += it.theta * dt; it.theta *= dec; if (Math.abs(it.theta) < 0.02) it.theta = 0; }
    if (it.phi) { map3d.phi = Math.max(0.18, Math.min(1.48, map3d.phi + it.phi * dt)); it.phi *= dec; if (Math.abs(it.phi) < 0.02) it.phi = 0; }
    if (it.panX || it.panY) {
      map3dPan(it.panX * dt, it.panY * dt);
      it.panX *= dec; it.panY *= dec;
      if (Math.abs(it.panX) < 2) it.panX = 0; if (Math.abs(it.panY) < 2) it.panY = 0;
    }
    if (!it.theta && !it.phi && !it.panX && !it.panY) map3d.inertia = null;
  }
  function map3dSwitchFallback() {
    var cv = map3d.canvas || $('#mapCanvas'); if (!cv || !cv.parentNode) return;
    var fresh = document.createElement('canvas'); fresh.id = 'mapCanvas'; fresh.height = 220;
    cv.parentNode.replaceChild(fresh, cv);
    map3d.canvas = fresh; map3d.renderer = null; map3d.failed3d = true; map3d.mode = '2d-fallback';
    map3d.scene = null; map3d.pickables = [];
    bindMap3DControls();
    renderMapFallback2D(fresh);
    addLog('MAP3D', 'WebGL 上下文异常，已切换到 2D 备用地图');
  }
  function map2dClampPan() {
    var st = map3d.map2d || (map3d.map2d = { scale: 1, ox: 0, oy: 0 });
    var cv = map3d.canvas || $('#mapCanvas');
    var w = Math.max(220, (cv && cv.clientWidth) || 330), h = Math.max(140, (cv && cv.clientHeight) || 220);
    var mx = w * (0.35 + st.scale * 0.45), my = h * (0.35 + st.scale * 0.45);
    st.ox = Math.max(-mx, Math.min(mx, st.ox)); st.oy = Math.max(-my, Math.min(my, st.oy));
  }
  function map2dZoomAt(factor, sx, sy) {
    var st = map3d.map2d || (map3d.map2d = { scale: 1, ox: 0, oy: 0 });
    var cv = map3d.canvas || $('#mapCanvas');
    var w = Math.max(220, (cv && cv.clientWidth) || 330), h = Math.max(140, (cv && cv.clientHeight) || 220);
    var cx = w / 2, cy = h / 2;
    var nz = Math.max(1, Math.min(4, st.scale * (Number(factor) || 1)));
    if (Math.abs(nz - st.scale) < 0.0001) return;
    var bx = (sx - cx - st.ox) / st.scale + cx, by = (sy - cy - st.oy) / st.scale + cy;
    st.ox = sx - cx - (bx - cx) * nz; st.oy = sy - cy - (by - cy) * nz; st.scale = nz;
    map2dClampPan();
  }
  function map2dPick(ev) {
    var cv = map3d.canvas || $('#mapCanvas'); if (!cv) return;
    var r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    var hits = window.__mapCanvasHits || [];
    for (var i = 0; i < hits.length; i++) {
      var dx = x - hits[i].x, dy = y - hits[i].y;
      if (dx * dx + dy * dy <= hits[i].r * hits[i].r) { mapMoveTo(hits[i].id); return; }
    }
  }
  function map2dSetInertia(vx, vy) {
    if (Math.abs(vx) < 0.03 && Math.abs(vy) < 0.03) return;
    map3d.inertia2d = { vx: Math.max(-1800, Math.min(1800, vx * 1000)), vy: Math.max(-1800, Math.min(1800, vy * 1000)), last: performance.now() };
    requestAnimationFrame(map2dInertiaStep);
  }
  function map2dInertiaStep(now) {
    var it = map3d.inertia2d; if (!it) return;
    var cv = map3d.canvas || $('#mapCanvas');
    if (!cv || map3d.mode !== '2d-fallback') { map3d.inertia2d = null; return; }
    var dt = Math.min(0.05, Math.max(0, (now - (it.last || now)) / 1000)); it.last = now;
    if (dt > 0) {
      var st = map3d.map2d || (map3d.map2d = { scale: 1, ox: 0, oy: 0 });
      st.ox += it.vx * dt; st.oy += it.vy * dt; map2dClampPan(); renderMapFallback2D(cv);
    }
    var dec = Math.exp(-dt * 5.2); it.vx *= dec; it.vy *= dec;
    if (Math.abs(it.vx) < 15 && Math.abs(it.vy) < 15) { map3d.inertia2d = null; return; }
    requestAnimationFrame(map2dInertiaStep);
  }
  function bindMap3DControls() {
    var cv = $('#mapCanvas'); if (!cv) return;
    cv.style.touchAction = 'none'; cv.style.userSelect = 'none'; cv.style.webkitUserSelect = 'none';
    map3d.canvas = cv;
    if (cv.__m3dBound) { map3d.pointers = {}; map3d.pinch = null; return; }
    cv.__m3dBound = true;
    map3d.pointers = {}; map3d.pinch = null; map3d.inertia = null; map3d.inertia2d = null; map3d.dragging = false; map3d.gestureHadPinch = false;
    function countPts() { return Object.keys(map3d.pointers).length; }
    function ptsList() { return Object.keys(map3d.pointers).map(function (k) { return map3d.pointers[k]; }); }
    function nowMs(ev) { return (ev && ev.timeStamp) ? ev.timeStamp : performance.now(); }
    function cvSize() { return { w: Math.max(220, cv.clientWidth || 330), h: Math.max(150, cv.clientHeight || 220) }; }
    function twoGeo() {
      var ps = ptsList(); if (ps.length < 2) return null;
      var a = ps[0], b = ps[1];
      return { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    }
    function endDragVisual() { map3d.dragging = false; try { cv.classList.remove('map-dragging'); } catch (e) {} }
    cv.addEventListener('webglcontextlost', function (ev) {
      ev.preventDefault();
      addLog('MAP3D', 'WebGL 上下文丢失，等待恢复…');
      if (map3d.lostTimer) clearTimeout(map3d.lostTimer);
      map3d.lostTimer = setTimeout(function () { if (map3d.mode === '3d' && map3d.renderer && map3d.renderer.getContext && map3d.renderer.getContext().isContextLost()) map3dSwitchFallback(); }, 2500);
    });
    cv.addEventListener('webglcontextrestored', function () {
      if (map3d.lostTimer) { clearTimeout(map3d.lostTimer); map3d.lostTimer = null; }
      addLog('MAP3D', 'WebGL 上下文已恢复');
    });
    cv.addEventListener('contextmenu', function (ev) { if (map3d.mode === '3d') ev.preventDefault(); });
    cv.addEventListener('pointerdown', function (ev) {
      if (map3d.mode !== '3d' && map3d.mode !== '2d-fallback') return;
      if (ev.pointerType === 'mouse' && ev.button === 1) return;
      map3d.inertia = null; map3d.inertia2d = null;
      map3d.pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY, startX: ev.clientX, startY: ev.clientY, button: ev.button || 0, shift: !!ev.shiftKey, moved: 0, t0: Date.now(), lastT: nowMs(ev), vx: 0, vy: 0, pointerType: ev.pointerType || 'mouse' };
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      if (countPts() === 1) {
        map3d.gestureHadPinch = false; map3d.pinch = null; map3d.dragging = true; try { cv.classList.add('map-dragging'); } catch (e) {}
      } else if (countPts() >= 2) {
        map3d.gestureHadPinch = true; map3d.inertia = null; map3d.inertia2d = null; map3d.pinch = twoGeo(); map3d.dragging = true; try { cv.classList.add('map-dragging'); } catch (e) {}
      }
    });
    cv.addEventListener('pointermove', function (ev) {
      if (map3d.mode !== '3d' && map3d.mode !== '2d-fallback') return;
      var p = map3d.pointers[ev.pointerId]; if (!p) return;
      if (ev.cancelable) ev.preventDefault();
      var dx = ev.clientX - p.x, dy = ev.clientY - p.y; if (!dx && !dy) return;
      var t = nowMs(ev), dtm = Math.max(4, Math.min(80, t - p.lastT));
      p.x = ev.clientX; p.y = ev.clientY; p.moved += Math.hypot(dx, dy);
      p.vx = p.vx * 0.62 + (dx / dtm) * 0.38; p.vy = p.vy * 0.62 + (dy / dtm) * 0.38; p.lastT = t;
      if (map3d.mode === '2d-fallback') {
        var st = map3d.map2d || (map3d.map2d = { scale: 1, ox: 0, oy: 0 });
        if (countPts() >= 2) {
          var geo = twoGeo(); if (!geo) return;
          if (map3d.pinch) {
            var ratio = Math.max(0.8, Math.min(1.25, geo.dist / Math.max(1, map3d.pinch.dist)));
            map2dZoomAt(ratio, geo.mx, geo.my);
            st.ox += geo.mx - map3d.pinch.mx; st.oy += geo.my - map3d.pinch.my; map2dClampPan();
          }
          map3d.pinch = geo;
        } else { st.ox += dx; st.oy += dy; map2dClampPan(); }
        try { renderMapFallback2D(cv); } catch (e) {}
        return;
      }
      if (map3d.mode !== '3d') return;
      if (countPts() >= 2) {
        var g3 = twoGeo(); if (!g3) return;
        if (!map3d.pinch) { map3d.pinch = g3; return; }
        var prev = map3d.pinch;
        var r3 = Math.max(0.78, Math.min(1.28, g3.dist / Math.max(1, prev.dist)));
        map3d.radius = Math.max(5, Math.min(55, map3d.radius * mapPinchRadiusFactor(r3)));
        map3dPan(g3.mx - prev.mx, g3.my - prev.my);
        map3d.pinch = g3;
        return;
      }
      var sz = cvSize();
      if (p.button === 2 || p.shift) map3dPan(dx, dy);
      else {
        map3d.theta -= dx / Math.max(220, sz.w) * 2.8;
        map3d.phi = Math.max(0.18, Math.min(1.48, map3d.phi - dy / Math.max(150, sz.h) * 1.8));
      }
    });
    function release(ev) {
      if (map3d.mode !== '3d' && map3d.mode !== '2d-fallback') return;
      var p = map3d.pointers[ev.pointerId]; if (!p) return;
      var remaining = countPts() - 1, wasPinch = map3d.gestureHadPinch;
      delete map3d.pointers[ev.pointerId]; map3d.pinch = null;
      if (remaining === 1) {
        var rem = ptsList()[0];
        if (rem) { rem.moved = Math.max(rem.moved, 20); rem.vx = 0; rem.vy = 0; rem.lastT = nowMs(ev); }
        return;
      }
      if (remaining > 0) return;
      endDragVisual();
      var moved = p.moved, dt = Date.now() - p.t0, isUp = ev.type === 'pointerup';
      if (isUp && map3d.mode === '2d-fallback') {
        if (!wasPinch && moved < 9 && dt < 600) { map3d.last2dTapAt = Date.now(); map3d.suppressClickUntil = Date.now() + 450; map2dPick(ev); }
        else if (!wasPinch && moved >= 9) map2dSetInertia(p.vx, p.vy);
      } else if (isUp && map3d.mode === '3d') {
        if (!wasPinch && moved < 9 && dt < 600) map3dPick(ev);
        else if (!wasPinch && moved >= 9) {
          var sz = cvSize(), isPan = p.button === 2 || p.shift;
          if (isPan) map3d.inertia = { mode: '3d', panX: Math.max(-1500, Math.min(1500, p.vx * 1000)), panY: Math.max(-1500, Math.min(1500, p.vy * 1000)), theta: 0, phi: 0 };
          else {
            var tv = -(p.vx * 1000) / Math.max(220, sz.w) * 2.8, pv = -(p.vy * 1000) / Math.max(150, sz.h) * 1.8;
            map3d.inertia = { mode: '3d', theta: Math.max(-4.5, Math.min(4.5, tv)), phi: Math.max(-2.5, Math.min(2.5, pv)), panX: 0, panY: 0 };
          }
        }
      }
      map3d.gestureHadPinch = false;
    }
    cv.addEventListener('pointerup', release);
    cv.addEventListener('pointercancel', release);
    cv.addEventListener('lostpointercapture', release);
    cv.addEventListener('wheel', function (ev) {
      if (map3d.mode !== '3d' && map3d.mode !== '2d-fallback') return;
      ev.preventDefault();
      var dy = ev.deltaY * (ev.deltaMode === 1 ? 16 : 1);
      if (map3d.mode === '2d-fallback') {
        var r = cv.getBoundingClientRect();
        map2dZoomAt(Math.exp(-dy * 0.0015), ev.clientX - r.left, ev.clientY - r.top);
        try { renderMapFallback2D(cv); } catch (e) {}
      } else {
        map3d.radius = Math.max(5, Math.min(55, map3d.radius * Math.exp(Math.max(-140, Math.min(140, dy)) * 0.0013)));
      }
    }, { passive: false });
    cv.addEventListener('click', function (ev) {
      if (map3d.mode === '3d') return;
      if (Date.now() < (map3d.suppressClickUntil || 0) || Date.now() - (map3d.last2dTapAt || 0) < 600) return;
      map2dPick(ev);
    });
  }

  var mapBakedCache = {};
  function mapB64ToBuffer(b64) {
    var bin = atob(b64), len = bin.length, u8 = new Uint8Array(len);
    for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
    return u8.buffer;
  }
  function mapBufferToB64(buf) {
    var u8 = new Uint8Array(buf), s = '', CH = 0x8000;
    for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(s);
  }
  function mapBakedParse(buffer) {
    var dv = new DataView(buffer), u8 = new Uint8Array(buffer);
    if (u8[0] !== 0x47 || u8[1] !== 0x4D || u8[2] !== 0x42 || u8[3] !== 0x31) throw new Error('bad GMB magic');
    var version = dv.getUint16(4, true), locCount = dv.getUint16(6, true), V = dv.getUint32(8, true), I = dv.getUint32(12, true), R = dv.getUint32(16, true);
    var off = 20, dec = window.TextDecoder ? new TextDecoder() : null, ranges = [];
    for (var i = 0; i < R; i++) {
      var idLen = dv.getUint16(off, true); off += 2;
      var idb = new Uint8Array(buffer, off, idLen); off += idLen;
      var id = dec ? dec.decode(idb) : String.fromCharCode.apply(null, idb);
      var start = dv.getUint32(off, true); off += 4;
      var count = dv.getUint32(off, true); off += 4;
      ranges.push({ id: id, start: start, count: count });
    }
    off = (off + 3) & ~3;
    var positions = new Float32Array(buffer, off, V * 3); off += V * 3 * 4;
    var normals = new Float32Array(buffer, off, V * 3); off += V * 3 * 4;
    var colors = new Float32Array(buffer, off, V * 3); off += V * 3 * 4;
    var uvs = null;
    if (version >= 2) { uvs = new Float32Array(buffer, off, V * 2); off += V * 2 * 4; }
    var idx32 = new Uint32Array(buffer, off, I);
    var indices = idx32;
    if (V <= 65535) { indices = new Uint16Array(I); indices.set(idx32); }
    return { version: version, locCount: locCount, ranges: ranges, positions: positions, normals: normals, colors: colors, uvs: uvs, indices: indices, vertices: V, indexCount: I };
  }
  function mapBakeBuildChunk(chunkId) {
    if (!window.THREE) return { ok: false, error: 'THREE 未加载' };
    var chunk = (mapStore.chunks && mapStore.chunks[chunkId]) || (mapStore.manifest && mapStore.manifest.chunks[chunkId] ? mapReadJson(mapChunkFile(chunkId)) : null);
    if (!chunk || !Array.isArray(chunk.locations)) return { ok: false, error: '区块不存在：' + chunkId };
    var positions = [], normals = [], colors = [], uvs = [], indices = [], ranges = [];
    var tmpColor = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3();
    chunk.locations.forEach(function (loc) {
      var start = indices.length;
      var g = map3dModel(loc);
      g.position.set((Number(loc.x) || 0) * 5, 0, (Number(loc.y) || 0) * 5);
      g.rotation.y = ((Number(loc.rot) || 0) * Math.PI) / 180;
      g.updateMatrixWorld(true);
      g.traverse(function (o) {
        if (!o.isMesh || !o.geometry) return;
        var geom = o.geometry, pa = geom.attributes.position; if (!pa) return;
        if (!geom.attributes.normal) geom.computeVertexNormals();
        var na = geom.attributes.normal;
        if (o.material && o.material.color) tmpColor.copy(o.material.color); else tmpColor.setHex(0xffffff);
        var atlasKind = (o.material && o.material.userData && o.material.userData.atlasKind) || map3dAutoKind(o.material && o.material.color ? o.material.color : 0xffffff, !!(o.material && o.material.isMeshBasicMaterial));
        var tile = MAP_ATLAS_KINDS.indexOf(atlasKind); if (tile < 0) tile = 0;
        var atx = tile % 4, aty = Math.floor(tile / 4), ua = geom.attributes.uv;
        var mw = o.matrixWorld, nm = new THREE.Matrix3().getNormalMatrix(mw);
        var base = positions.length / 3;
        for (var i = 0; i < pa.count; i++) {
          v.fromBufferAttribute(pa, i).applyMatrix4(mw); positions.push(v.x, v.y, v.z);
          if (na) { n.fromBufferAttribute(na, i).applyMatrix3(nm); if (n.lengthSq() > 0) n.normalize(); normals.push(n.x, n.y, n.z); } else normals.push(0, 1, 0);
          colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
          var uu = ua ? ua.getX(i) : 0.5, vv = ua ? ua.getY(i) : 0.5;
          var fu = uu - Math.floor(uu), fv = vv - Math.floor(vv);
          var au = (atx + 0.02 + fu * 0.96) / 4;
          var av = 1 - (aty + 1 - (0.02 + fv * 0.96)) / 4;
          uvs.push(au, av);
        }
        if (geom.index) { var ix = geom.index; for (var j = 0; j < ix.count; j++) indices.push(base + ix.getX(j)); }
        else { for (var k = 0; k < pa.count; k++) indices.push(base + k); }
      });
      ranges.push({ id: String(loc.id), start: start, count: indices.length - start });
      g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); }); else o.material.dispose(); } });
    });
    var V = positions.length / 3, I = indices.length, R = ranges.length;
    var enc = new TextEncoder(), parts = [], metaLen = 0;
    ranges.forEach(function (r) { var idb = enc.encode(r.id); metaLen += 2 + idb.length + 8; parts.push({ idb: idb, r: r }); });
    var dataOff = (20 + metaLen + 3) & ~3;
    var totalBytes = dataOff + V * 3 * 4 * 3 + V * 2 * 4 + I * 4;
    var ab = new ArrayBuffer(totalBytes), dv = new DataView(ab), u8 = new Uint8Array(ab);
    u8[0] = 0x47; u8[1] = 0x4D; u8[2] = 0x42; u8[3] = 0x31; // GMB1 magic, version 2 payload with UV
    dv.setUint16(4, 2, true); dv.setUint16(6, Math.min(R, 65535), true); dv.setUint32(8, V, true); dv.setUint32(12, I, true); dv.setUint32(16, R, true);
    var off = 20;
    parts.forEach(function (p) {
      dv.setUint16(off, p.idb.length, true); off += 2; u8.set(p.idb, off); off += p.idb.length;
      dv.setUint32(off, p.r.start, true); off += 4; dv.setUint32(off, p.r.count, true); off += 4;
    });
    var fo = dataOff;
    new Float32Array(ab, fo, V * 3).set(positions); fo += V * 3 * 4;
    new Float32Array(ab, fo, V * 3).set(normals); fo += V * 3 * 4;
    new Float32Array(ab, fo, V * 3).set(colors); fo += V * 3 * 4;
    new Float32Array(ab, fo, V * 2).set(uvs); fo += V * 2 * 4;
    new Uint32Array(ab, fo, I).set(indices);
    return { ok: true, chunkId: chunkId, buffer: ab, bytes: totalBytes, vertices: V, indices: I, ranges: R, locations: chunk.locations.length, format: 'GMB2', atlasKinds: MAP_ATLAS_KINDS.length };
  }
  function mapBakedRelease(chunkId) {
    var old = mapBakedCache[chunkId];
    if (old) { try { if (old.geometry) old.geometry.dispose(); if (old.material) old.material.dispose(); } catch (e) {} }
    delete mapBakedCache[chunkId];
  }
  function mapBakedLoad(chunkId) {
    if (Object.prototype.hasOwnProperty.call(mapBakedCache, chunkId)) return mapBakedCache[chunkId];
    var meta = mapStore.manifest && mapStore.manifest.chunks ? mapStore.manifest.chunks[chunkId] : null;
    if (!meta || !meta.bakedFile) return null;
    if (!window.YJSP || typeof window.YJSP.mapReadBase64 !== 'function') { mapBakedCache[chunkId] = null; return null; }
    try {
      var rr = JSON.parse(window.YJSP.mapReadBase64(meta.bakedFile, 64 * 1024 * 1024) || '{}');
      if (!rr.ok || !rr.base64) { mapBakedCache[chunkId] = null; return null; }
      var data = mapBakedParse(mapB64ToBuffer(rr.base64));
      var geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
      geom.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
      geom.setAttribute('color', new THREE.BufferAttribute(data.colors, 3));
      if (data.uvs) geom.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2));
      geom.setIndex(new THREE.BufferAttribute(data.indices, 1));
      geom.computeBoundingSphere();
      var matOpts = { vertexColors: true }; if (data.uvs) matOpts.map = map3dAtlasTexture();
      var mat = new THREE.MeshLambertMaterial(matOpts);
      var mesh = new THREE.Mesh(geom, mat);
      mesh.userData.bakedRanges = data.ranges; mesh.userData.bakedChunk = chunkId; mesh.userData.bakedKeep = true; mesh.userData.bakedFormat = 'GMB' + data.version;
      mapBakedCache[chunkId] = mesh;
      return mesh;
    } catch (e) { mapBakedCache[chunkId] = null; return null; }
  }
  function mapBakeWriteChunk(chunkId) {
    if (!mapStore.chunked || !mapStore.manifest) return { ok: false, error: '仅分块地图支持 AOT 烘焙（先 build_chunks / manifest_write）' };
    if (!chunkId || !mapStore.manifest.chunks[chunkId]) return { ok: false, error: 'manifest 中无此区块：' + chunkId };
    var built = mapBakeBuildChunk(chunkId); if (!built.ok) return built;
    if (!window.YJSP || typeof window.YJSP.mapWriteBase64 !== 'function') return { ok: false, error: '原生桥缺少 mapWriteBase64' };
    var wr = JSON.parse(window.YJSP.mapWriteBase64('baked/' + chunkId + '.gmb', mapBufferToB64(built.buffer)) || '{}');
    if (wr.ok === false) return { ok: false, error: wr.error || '二进制写入失败' };
    var meta = mapStore.manifest.chunks[chunkId];
    meta.bakedFile = 'baked/' + chunkId + '.gmb'; meta.bakedBytes = built.bytes;
    mapManifestSave();
    mapBakedRelease(chunkId);
    map3d.bakedMeshes = 0;
    return { ok: true, chunkId: chunkId, bakedFile: meta.bakedFile, bytes: built.bytes, vertices: built.vertices, indices: built.indices, ranges: built.ranges, locations: built.locations, format: built.format, atlasKinds: built.atlasKinds };
  }
  function mapBakedInvalidate(chunkId) {
    mapBakedRelease(chunkId);
    if (mapStore.manifest && mapStore.manifest.chunks && mapStore.manifest.chunks[chunkId]) {
      delete mapStore.manifest.chunks[chunkId].bakedFile;
      delete mapStore.manifest.chunks[chunkId].bakedBytes;
    }
  }

  function mapFmtBytes(n) {
    n = Number(n) || 0;
    if (n >= 1073741824) return (n / 1073741824).toFixed(2) + ' GB';
    if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }
  function renderMapCacheState() {
    var el = $('#mapCacheState'); if (!el) return;
    var parts = [], shared = false;
    try {
      if (window.YJSP && typeof window.YJSP.storageStatus === 'function') {
        var ss = JSON.parse(window.YJSP.storageStatus() || '{}');
        shared = !!ss.shared;
        parts.push(shared ? '共享存储：' + ss.root + '（非 root 可从外部访问）' : '共享存储未授权：当前暂用私有目录 ' + (ss.root || 'cacheDir/maps') + '（点击「授权共享存储」）');
      }
    } catch (e) {}
    try {
      if (window.YJSP && typeof window.YJSP.mapStat === 'function') {
        var r = JSON.parse(window.YJSP.mapStat() || '{}');
        if (r.ok) parts.push('地图目录：' + r.path + ' · ' + (r.files || 0) + ' 个文件 · ' + mapFmtBytes(r.bytes));
      }
    } catch (e) {}
    try {
      var dst = (window.YJSP && typeof window.YJSP.dataStat === 'function') ? JSON.parse(window.YJSP.dataStat() || '{}') : {};
      var adReady = adultPackReady();
      parts.push('成人内容包：' + (adReady ? '已编译 ' + ADULT_PACK.scenes.length + ' 场景' : '未编译（完成首次引导后启用）') + (dst.ok ? ' · 810-data ' + mapFmtBytes(dst.bytes || 0) : ''));
    } catch (e) {}
    try {
      var ei = expansionSummary();
      if (ei) parts.push('真实地形 LOD 扩展包：' + mapFmtBytes(ei.bytes) + ' · ' + ei.tiles + ' 瓦片 · ' + ei.shards + ' 分片 · 指纹 ' + (ei.fingerprint || '—') + (ei.previewSize ? ' · 预览 ' + ei.previewSize + '×' + ei.previewSize : '') + '（与 APK 包体 ≤ 810 MB 分开计算）');
      else parts.push('真实地形 LOD 扩展包：未生成（需 1 GB ～ 4 GB，与 APK 包体 ≤ 810 MB 分开计算）');
    } catch (e) {}
    var grantBtn = $('#btnMapStorageGrant');
    if (grantBtn) { grantBtn.style.display = shared ? 'none' : ''; }
    if (mapStore.chunked && mapStore.manifest) {
      var ids = Object.keys(mapStore.manifest.chunks || {});
      var baked = ids.filter(function (id) { return !!mapStore.manifest.chunks[id].bakedFile; }).length;
      var bakedBytes = ids.reduce(function (a, id) { return a + (Number(mapStore.manifest.chunks[id].bakedBytes) || 0); }, 0);
      parts.push('分块：已加载 ' + Object.keys(mapStore.chunks).length + '/' + ids.length + ' 区块');
      parts.push('AOT 烘焙：' + baked + '/' + ids.length + ' 区块（' + mapFmtBytes(bakedBytes) + '）');
      parts.push('总地图：' + (mapStore.manifest.totalLocations || '?') + ' 地点 · ' + mapFmtBytes(mapStore.manifest.totalBytes || 0));
    } else if (localMap) {
      parts.push('格式：单文件 world.json（可通过 build_chunks 切分）');
    } else parts.push('地图尚未建设');
    el.textContent = parts.join(' · ');
  }

  function mapSdkHelp() {
    return '810 Map SDK（本地地图优先存共享存储 /sdcard/Download/DSH-Go/810-map，非 root 可从外部访问与修改；未授权时回退私有 cacheDir/maps，可用 request_storage 打开授权页；不随包；支持 legacy world.json 与 GB 级分块 manifest.json + chunks/*.json；每次启动自动加载）\n' +
      '基础 op：help / template / info / read / validate / set_world / add_location / add_edge / remove_location / set_current / save / reload / reset / bake_chunk / bake_loaded / request_storage / construct_now / compile_status / expansion_info / rebuild_default_map\n' +
      '分块 op（GB 级）：manifest_read / manifest_write / chunk_read / chunk_write / build_chunks / cache_info\n' +
      '分块结构：manifest.json {format:"chunked", name, current, currentChunk, chunks:{id:{file, neighbors:[], count, bytes, bounds}}}；chunks/<id>.json 为 {id, locations:[...], edges:[...]}。启动只读当前区块 + 最多 8 个相邻区块（缓存上限 9 块），所以总地图可到 GB 级而不会整包进内存；单块建议 1–4 MB，manifest 读取上限 64 MB。\n' +
      'build_chunks：{op:"build_chunks", gridSize:4, name?, world?} 把 legacy world 按 (x,y)/gridSize 切分为 chunks/*.json 并生成 manifest；也可用 chunk_write 逐个写入巨型地图。\n' +
      '地图世界与地点支持自定义扩展字段（add_location 保留未知字段）；3D 字段：x,y 地面坐标；w,d,h 占地/高度，rot 角度，color 颜色，model 可覆盖 type 的模型（home/arcade/park/cafe/lovehotel/restroom/onsen/street/shrine/tower/default）。\n' +
      'add_location 参数：{op:"add_location", location:{id,name,type,privacy,indoor,crowd,secluded,quiet,enterable,desc,x,y,w,d,h,rot,color,model}}；分块模式可加 chunk 指定区块。\n' +
      '版本更新策略：首次安装的本地编译引导只在首次安装运行；APK 更新不重新触发引导，而是由终端执行即刻施工（{op:"construct_now", forceAdult?, forceBake?}，或自动在版本号变化时运行）：补齐/重编译缺失成人内容包、无图才新建默认地图、legacy 转分块、缺烘焙才 AOT，写入 810-data/construct-log.json 并记录到日志。终端按钮（开始编译活动 / 终端即刻施工）走后台异步扩展包生成（startDefaultExpansion 进度回调，不冻结界面）；map_sdk construct_now 保持同步返回。\n' +
      'AOT 烘焙（降低运行时动态建模压力）：{op:"bake_chunk", id?} 把区块模型合并为 GMB2 二进制几何（baked/<id>.gmb，含顶点色 + UV 图集材质，1 区块 1 个 Mesh / 1 次绘制调用，含按面片范围反查 locId 用于点选，兼容读取旧 GMB1）；{op:"bake_loaded"} 烘焙当前已加载区块。烘焙后 manifest.chunks[id] 记录 bakedFile/bakedBytes，运行时直接加载二进制网格，不再逐个程序化建模；修改区块会自动失效旧烘焙。\n' +
      '由终端「野獸邸」调用 map_sdk 工具建设；810 启动时自动 loadLocalMap()。';
  }
  function mapChunkedCurrentChunk() { return mapStore.manifest ? mapStore.manifest.currentChunk : ''; }
  function mapChunkTouchLoad(id) {
    var ch = mapStore.chunks[id] || mapLoadChunk(id);
    if (!ch) return null;
    var meta = mapStore.manifest.chunks[id] || {};
    var keep = [id].concat((meta.neighbors || []).slice(0, 8));
    mapEvictChunks(keep);
    return ch;
  }
  function mapSdkHandle(args) {
    args = args || {};
    var op = String(args.op || 'help').toLowerCase();
    if (op === 'help') return mapSdkHelp();
    if (op === 'rebuild_default_map') { return JSON.stringify(rebuildDefaultMapWorld()); }
    if (op === 'expansion_info') {
      var ei = readExpansionPack();
      if (!ei.pack) return JSON.stringify({ ok: false, error: '真实地形 LOD 扩展包尚未生成（需要 1 GB ～ 4 GB）' });
      var ep = ei.pack, epv = ei.preview, ehs = epv ? epv.heights : [], emin = 255, emax = 0;
      ehs.forEach(function (v) { var n = Number(v) || 0; if (n < emin) emin = n; if (n > emax) emax = n; });
      return JSON.stringify({ ok: true, format: ep.format, kind: ep.kind, bytes: ep.bytes, shards: ep.shards, tiles: ep.tiles, seed: ep.seed, worldTilesX: ep.worldTilesX, worldRows: ep.worldRows, heightMin: ep.heightMin, heightMax: ep.heightMax, fingerprint: ep.fingerprint, biomes: ep.biomes, shardsMeta: ep.shardsMeta ? ep.shardsMeta.length : 0, preview: epv ? { size: epv.size, seaLevel: epv.seaLevel, heightsMin: emin, heightsMax: emax, samples: ehs.length } : null });
    }
    if (op === 'template') {
      mapStore.chunked = false; mapStore.manifest = null; mapStore.chunks = {}; mapStore.loadedOrder = []; mapBakedCache = {};
      try { if (window.YJSP && typeof window.YJSP.mapDelete === 'function') window.YJSP.mapDelete('manifest.json'); } catch (e) {}
      localMap = defaultMapWorld();
      var sv = saveLocalMap(); renderMapCard();
      return JSON.stringify({ ok: sv.ok !== false, format: 'legacy', locations: localMap.locations.length, saved: sv, note: '默认本地地图已保存到地图目录 world.json（共享存储优先）' });
    }
    if (op === 'info') {
      if (!localMap) return JSON.stringify({ ok: false, error: '地图尚未建设' });
      if (mapStore.chunked && mapStore.manifest) {
        var man = mapStore.manifest;
        return JSON.stringify({ ok: true, format: 'chunked', name: man.name, current: man.current, currentChunk: man.currentChunk,
          chunks: Object.keys(man.chunks || {}).length, loadedChunks: Object.keys(mapStore.chunks).length, loadedIds: Object.keys(mapStore.chunks),
          totalLocations: Number(man.totalLocations) || 0, totalBytes: Number(man.totalBytes) || 0,
          bakedChunks: Object.keys(man.chunks || {}).filter(function (id) { return !!man.chunks[id].bakedFile; }).length,
          totalBakedBytes: Object.keys(man.chunks || {}).reduce(function (a, id) { return a + (Number(man.chunks[id].bakedBytes) || 0); }, 0),
          loadedLocations: localMap.locations.length, loadedBytes: JSON.stringify(localMap).length });
      }
      var rawStr = JSON.stringify(localMap);
      return JSON.stringify({ ok: true, format: 'legacy', name: localMap.name, current: localMap.current, locations: localMap.locations.length, edges: (localMap.edges || []).length, bytes: rawStr.length, version: localMap.version || 1 });
    }
    if (op === 'read') {
      if (mapStore.chunked && mapStore.manifest) return JSON.stringify({ format: 'chunked', manifest: mapStore.manifest, loadedChunks: mapStore.chunks }).slice(0, 20000);
      var rr = (window.YJSP && window.YJSP.mapRead) ? JSON.parse(window.YJSP.mapRead('world.json', 64 * 1024 * 1024) || '{}') : { ok: false, error: 'no bridge' };
      return JSON.stringify(rr).slice(0, 20000);
    }
    if (op === 'validate') {
      if (mapStore.chunked && mapStore.manifest) {
        var bad = [];
        Object.keys(mapStore.manifest.chunks || {}).forEach(function (id) { var c = mapStore.manifest.chunks[id]; if (!c || typeof c !== 'object') bad.push(id); });
        return JSON.stringify({ ok: bad.length === 0, format: 'chunked', chunks: Object.keys(mapStore.manifest.chunks || {}).length, bad: bad.slice(0, 10) });
      }
      return JSON.stringify(mapValid(localMap));
    }
    if (op === 'set_world') {
      var w = args.world; if (typeof w === 'string') { try { w = JSON.parse(w); } catch (e) { return 'ERROR: bad world json'; } }
      var v = mapValid(w); if (!v.ok) return 'ERROR: ' + v.error;
      mapStore.chunked = false; mapStore.manifest = null; mapStore.chunks = {}; mapStore.loadedOrder = [];
      try { if (window.YJSP && typeof window.YJSP.mapDelete === 'function') window.YJSP.mapDelete('manifest.json'); } catch (e) {}
      localMap = w; var s2 = saveLocalMap(); renderMapCard();
      return JSON.stringify({ ok: s2.ok !== false, saved: s2, format: 'legacy', locations: w.locations.length });
    }
    if (op === 'compile_status') {
      var p = getCompilePending();
      return JSON.stringify({ ok: true, pending: !!p, message: p ? '需要进行新的编译活动' : '当前没有待处理的编译活动', detail: p || null, version: APP_VERSION });
    }
    if (op === 'construct_now') {
      var cr = runImmediateConstruction({ reason: 'terminal', from: args.from || '', forceAdult: !!args.forceAdult, forceBake: !!args.forceBake, silent: true });
      return JSON.stringify(cr);
    }
    if (op === 'request_storage') {
      if (!window.YJSP || typeof window.YJSP.requestMapStorage !== 'function') return JSON.stringify({ ok: false, error: '原生桥无 requestMapStorage' });
      var rs = {}; try { rs = JSON.parse(window.YJSP.requestMapStorage() || '{}'); } catch (e) { rs = { ok: false, error: String(e && e.message || e) }; }
      return JSON.stringify(rs);
    }
    if (op === 'cache_info') {
      var cst = {};
      try { if (window.YJSP && typeof window.YJSP.mapStat === 'function') cst = JSON.parse(window.YJSP.mapStat() || '{}'); } catch (e) {}
      var cman = mapStore.chunked ? mapStore.manifest : null;
      var cids = cman ? Object.keys(cman.chunks || {}) : [];
      var sst = {};
      try { if (window.YJSP && typeof window.YJSP.storageStatus === 'function') sst = JSON.parse(window.YJSP.storageStatus() || '{}'); } catch (e) {}
      return JSON.stringify({ ok: true, root: cst.path || sst.root || 'cacheDir/maps', sharedStorage: !!sst.shared, sharedRoot: sst.sharedRoot || '', storageManager: !!sst.manager, files: cst.files || 0, bytes: cst.bytes || 0,
        format: mapStore.chunked ? 'chunked' : (localMap ? 'legacy' : 'none'), loadedChunks: Object.keys(mapStore.chunks).length,
        manifestChunks: cids.length, totalLocations: cman ? (cman.totalLocations || 0) : (localMap ? localMap.locations.length : 0),
        totalBytes: cman ? (cman.totalBytes || 0) : (localMap ? JSON.stringify(localMap).length : 0),
        bakedChunks: cids.filter(function (id) { return !!cman.chunks[id].bakedFile; }).length,
        bakedBytes: cids.reduce(function (a, id) { return a + (Number(cman.chunks[id].bakedBytes) || 0); }, 0) });
    }
    if (op === 'manifest_read') {
      var mr = mapReadJson('manifest.json');
      return JSON.stringify(mr || {}).slice(0, 20000);
    }
    if (op === 'manifest_write') {
      var mw = args.manifest; if (typeof mw === 'string') { try { mw = JSON.parse(mw); } catch (e) { return 'ERROR: bad manifest json'; } }
      if (!mw || mw.format !== 'chunked' || !mw.chunks || !mw.currentChunk) return 'ERROR: manifest 需含 format:"chunked", chunks, currentChunk';
      var wmw = mapWriteJson('manifest.json', mw); if (wmw.ok === false) return 'ERROR: ' + (wmw.error || 'write failed');
      mapStore.chunked = true; mapStore.manifest = mw; mapStore.chunks = {}; mapStore.loadedOrder = []; mapBakedCache = {};
      var lres = loadLocalMap();
      return JSON.stringify({ ok: true, written: wmw, load: lres, chunks: Object.keys(mw.chunks).length });
    }
    if (op === 'chunk_read') {
      var crid = args.id || args.chunkId; if (!crid) return 'ERROR: 需要 id';
      var path = (mapStore.chunked && mapStore.manifest && mapStore.manifest.chunks[crid] && mapStore.manifest.chunks[crid].file) || args.file || ('chunks/' + crid + '.json');
      var cr = mapReadJson(path); if (!cr) return 'ERROR: chunk not found: ' + path;
      return JSON.stringify(cr).slice(0, args.limit ? Number(args.limit) : 20000);
    }
    if (op === 'chunk_write') {
      var cid = String(args.id || args.chunkId || ''); if (!cid) return 'ERROR: 需要 id';
      if (!mapStore.chunked || !mapStore.manifest) {
        mapStore.chunked = true;
        mapStore.manifest = { version: 1, format: 'chunked', name: args.name || '分块地图', current: '', currentChunk: cid, chunks: {} };
        mapStore.chunks = {}; mapStore.loadedOrder = [];
      }
      var locs = Array.isArray(args.locations) ? args.locations : [];
      var ed = Array.isArray(args.edges) ? args.edges : [];
      var chunk = { id: cid, locations: locs, edges: ed };
      var raw = JSON.stringify(chunk);
      var file = args.file || ('chunks/' + cid + '.json');
      var wc = mapWriteJson(file, chunk); if (wc.ok === false) return 'ERROR: ' + (wc.error || 'write failed');
      var meta = { file: file, neighbors: Array.isArray(args.neighbors) ? args.neighbors : [], bounds: args.bounds || null, count: locs.length, bytes: raw.length };
      if (mapStore.manifest && mapStore.manifest.chunks && mapStore.manifest.chunks[cid]) mapBakedInvalidate(cid); else mapBakedRelease(cid);
      if (args.meta && typeof args.meta === 'object') Object.keys(args.meta).forEach(function (k) { if (!(k in meta)) meta[k] = args.meta[k]; });
      mapStore.manifest.chunks[cid] = meta;
      if (!mapStore.manifest.current && locs.length) { mapStore.manifest.current = locs[0].id; mapStore.manifest.currentChunk = cid; }
      if (!mapStore.manifest.currentChunk) mapStore.manifest.currentChunk = cid;
      mapManifestSave();
      if (cid === mapStore.manifest.currentChunk) { mapChunkTouchLoad(cid); rebuildChunkedView(); renderMapCard(); }
      return JSON.stringify({ ok: true, id: cid, locations: locs.length, bytes: raw.length, chunks: Object.keys(mapStore.manifest.chunks).length, totalBytes: mapStore.manifest.totalBytes });
    }
    if (op === 'build_chunks') {
      var world = args.world; if (typeof world === 'string') { try { world = JSON.parse(world); } catch (e) { return 'ERROR: bad world json'; } }
      if (!world) { if (mapStore.chunked) return 'ERROR: 当前已是分块地图；请提供 legacy world 或先 set_world'; world = localMap; }
      if (!world || !Array.isArray(world.locations)) return 'ERROR: 没有可切分的世界数据';
      var grid = Math.max(1, Number(args.gridSize) || 4);
      var name = String(args.name || world.name || '分块地图');
      var groups = {}, order = [], locChunk = {};
      world.locations.forEach(function (loc) {
        if (!loc || !loc.id) return;
        var gx = Math.floor((Number(loc.x) || 0) / grid), gz = Math.floor((Number(loc.y) || 0) / grid);
        var id = 'g_' + gx + '_' + gz; locChunk[loc.id] = id;
        if (!groups[id]) { groups[id] = { locations: [], edges: [] }; order.push(id); }
        groups[id].locations.push(loc);
      });
      var neighborSets = {};
      function addNeighbor(a, b) { if (!a || !b || a === b) return; if (!neighborSets[a]) neighborSets[a] = {}; neighborSets[a][b] = true; if (!neighborSets[b]) neighborSets[b] = {}; neighborSets[b][a] = true; }
      (world.edges || []).forEach(function (e) {
        if (!Array.isArray(e) || e.length < 2) return;
        var ca = locChunk[e[0]], cb = locChunk[e[1]];
        var owner = ca || cb; if (!owner) return;
        if (!groups[owner]) return;
        groups[owner].edges.push(e);
        if (ca && cb && ca !== cb) addNeighbor(ca, cb);
      });
      var manifest = { version: 1, format: 'chunked', name: name, current: world.current || (world.locations[0] && world.locations[0].id) || '', currentChunk: '', chunks: {}, gridSize: grid, createdAt: Date.now(), totalLocations: 0, totalBytes: 0 };
      var totalBytes = 0;
      order.forEach(function (id) {
        var g = groups[id];
        var chunk = { id: id, locations: g.locations, edges: g.edges };
        var raw2 = JSON.stringify(chunk);
        mapWriteJson('chunks/' + id + '.json', chunk);
        manifest.chunks[id] = { file: 'chunks/' + id + '.json', neighbors: Object.keys(neighborSets[id] || {}), count: g.locations.length, bytes: raw2.length, bounds: null };
        totalBytes += raw2.length;
      });
      var curCid = locChunk[manifest.current] || order[0];
      manifest.currentChunk = curCid;
      manifest.totalLocations = world.locations.length; manifest.totalBytes = totalBytes;
      mapWriteJson('manifest.json', manifest);
      try { if (window.YJSP && typeof window.YJSP.mapDelete === 'function') window.YJSP.mapDelete('world.json'); } catch (e) {}
      mapStore.chunked = true; mapStore.manifest = manifest; mapStore.chunks = {}; mapStore.loadedOrder = []; mapBakedCache = {};
      mapChunkTouchLoad(curCid);
      (manifest.chunks[curCid].neighbors || []).slice(0, 8).forEach(mapChunkTouchLoad);
      rebuildChunkedView(); renderMapCard();
      return JSON.stringify({ ok: true, format: 'chunked', chunks: order.length, locations: world.locations.length, totalBytes: totalBytes, currentChunk: curCid, loadedChunks: Object.keys(mapStore.chunks).length, note: '已按 grid ' + grid + ' 切成 chunks；旧 world.json 已移除，仅加载当前区块与相邻区块' });
    }
    if (op === 'add_location') {
      var loc = args.location || args;
      if (!loc || !loc.id || !loc.name) return 'ERROR: location 需含 id 与 name';
      if (mapStore.chunked && mapStore.manifest) {
        var acid = args.chunk || mapStore.manifest.currentChunk;
        var ach = mapChunkTouchLoad(acid); if (!ach) return 'ERROR: chunk 不存在: ' + acid;
        if (localMap && localMap.locations.some(function (x) { return x.id === loc.id; })) return 'ERROR: id 已存在';
        var aentry = { id: String(loc.id), name: String(loc.name), type: String(loc.type || 'shop'), privacy: String(loc.privacy || 'public'), indoor: loc.indoor !== false, crowd: String(loc.crowd || 'moderate'), secluded: !!loc.secluded, quiet: !!loc.quiet, enterable: loc.enterable !== false, desc: String(loc.desc || ''), x: Number(loc.x) || 0, y: Number(loc.y) || 0 };
        Object.keys(loc).forEach(function (k) { if (!(k in aentry)) aentry[k] = loc[k]; });
        ach.locations.push(aentry);
        var araw = JSON.stringify(ach); mapWriteJson(mapChunkFile(acid), ach);
        mapStore.manifest.chunks[acid].count = ach.locations.length; mapStore.manifest.chunks[acid].bytes = araw.length; mapBakedInvalidate(acid);
        mapManifestSave(); rebuildChunkedView(); renderMapCard();
        return '已添加地点 ' + loc.name + ' 到区块 ' + acid + '；当前已载入地点数 ' + localMap.locations.length;
      }
      if (!localMap) localMap = defaultMapWorld();
      if (localMap.locations.some(function (x) { return x.id === loc.id; })) return 'ERROR: id 已存在';
      var entry = { id: String(loc.id), name: String(loc.name), type: String(loc.type || 'shop'), privacy: String(loc.privacy || 'public'), indoor: loc.indoor !== false, crowd: String(loc.crowd || 'moderate'), secluded: !!loc.secluded, quiet: !!loc.quiet, enterable: loc.enterable !== false, desc: String(loc.desc || ''), x: Number(loc.x) || 0, y: Number(loc.y) || 0 };
      Object.keys(loc).forEach(function (k) { if (!(k in entry)) entry[k] = loc[k]; });
      localMap.locations.push(entry);
      saveLocalMap(); renderMapCard();
      return '已添加地点 ' + loc.name + '；当前地点数 ' + localMap.locations.length;
    }
    if (op === 'add_edge') {
      if (!localMap) return 'ERROR: 尚无地图';
      var a = args.a || args.from, b = args.b || args.to; if (!a || !b) return 'ERROR: 需要 a 与 b';
      var ids = localMap.locations.map(function (x) { return x.id; });
      if (ids.indexOf(a) < 0 || ids.indexOf(b) < 0) return 'ERROR: 地点 id 不存在';
      if (mapStore.chunked && mapStore.manifest) {
        var ecid = args.chunk || mapStore.manifest.currentChunk;
        var ech = mapChunkTouchLoad(ecid); if (!ech) return 'ERROR: chunk 不存在';
        var dupc = (ech.edges || []).some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); });
        if (!dupc) ech.edges.push([a, b]);
        var eraw = JSON.stringify(ech); mapWriteJson(mapChunkFile(ecid), ech);
        mapStore.manifest.chunks[ecid].bytes = eraw.length; mapBakedInvalidate(ecid); mapManifestSave(); rebuildChunkedView(); renderMapCard();
        return '已连接 ' + a + ' ↔ ' + b + '（区块 ' + ecid + '）';
      }
      var dup = localMap.edges.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); });
      if (!dup) localMap.edges.push([a, b]);
      saveLocalMap(); renderMapCard(); return '已连接 ' + a + ' ↔ ' + b;
    }
    if (op === 'remove_location') {
      if (!localMap) return 'ERROR: 尚无地图';
      var rid = args.id; if (!rid) return 'ERROR: 需要 id';
      if (mapStore.chunked && mapStore.manifest) {
        var rcid = mapChunkOf(rid); if (!rcid) return 'ERROR: 未在当前已加载区块找到该地点（可用 chunk 参数先载入）';
        var rch = mapStore.chunks[rcid];
        rch.locations = rch.locations.filter(function (x) { return x.id !== rid; });
        rch.edges = rch.edges.filter(function (e) { return e[0] !== rid && e[1] !== rid; });
        var rraw = JSON.stringify(rch); mapWriteJson(mapChunkFile(rcid), rch);
        mapStore.manifest.chunks[rcid].count = rch.locations.length; mapStore.manifest.chunks[rcid].bytes = rraw.length; mapBakedInvalidate(rcid);
        if (mapStore.manifest.current === rid) mapStore.manifest.current = rch.locations[0] ? rch.locations[0].id : '';
        mapManifestSave(); rebuildChunkedView(); renderMapCard(); return '已从区块 ' + rcid + ' 删除地点 ' + rid;
      }
      localMap.locations = localMap.locations.filter(function (x) { return x.id !== rid; });
      localMap.edges = localMap.edges.filter(function (e) { return e[0] !== rid && e[1] !== rid; });
      if (localMap.current === rid) localMap.current = localMap.locations[0] ? localMap.locations[0].id : '';
      saveLocalMap(); renderMapCard(); return '已删除地点 ' + rid;
    }
    if (op === 'set_current') {
      if (!localMap) return 'ERROR: 尚无地图';
      if (!args.id) return 'ERROR: 需要 id';
      if (mapStore.chunked && mapStore.manifest) {
        var tcid = args.chunk || mapChunkOf(args.id);
        if (!tcid) return 'ERROR: 地点不在已加载区块；请提供 chunk 参数（只加载附近区块）';
        var tch = mapChunkTouchLoad(tcid); if (!tch) return 'ERROR: chunk 读取失败';
        (mapStore.manifest.chunks[tcid].neighbors || []).slice(0, 8).forEach(mapChunkTouchLoad);
        if (!tch.locations.some(function (x) { return x.id === args.id; })) return 'ERROR: 区块 ' + tcid + ' 中没有该地点';
        mapStore.manifest.current = args.id; mapStore.manifest.currentChunk = tcid; mapManifestSave();
        rebuildChunkedView(); renderMapCard(); return '当前地点设为 ' + args.id + '（区块 ' + tcid + '）';
      }
      if (!localMap.locations.some(function (x) { return x.id === args.id; })) return 'ERROR: 地点不存在';
      localMap.current = args.id; saveLocalMap(); renderMapCard(); return '当前地点设为 ' + args.id;
    }
    if (op === 'bake_chunk') {
      var bcid = args.id || args.chunk || mapChunkedCurrentChunk();
      var br = mapBakeWriteChunk(bcid);
      if (br.ok) { renderMapCard(); }
      return JSON.stringify(br);
    }
    if (op === 'bake_loaded') {
      if (!mapStore.chunked || !mapStore.manifest) return JSON.stringify({ ok: false, error: '仅分块地图支持 AOT 烘焙' });
      var ids = Object.keys(mapStore.chunks), results = [], totalBytes = 0;
      ids.forEach(function (id) { var r = mapBakeWriteChunk(id); results.push(r); if (r.ok) totalBytes += r.bytes; });
      renderMapCard();
      return JSON.stringify({ ok: results.every(function (r) { return r.ok; }), baked: results.filter(function (r) { return r.ok; }).length, totalBytes: totalBytes, results: results });
    }
    if (op === 'save') { var s3 = saveLocalMap(); renderMapCard(); return JSON.stringify(s3); }
    if (op === 'reload') { var lr = loadLocalMap(); return JSON.stringify(lr); }
    if (op === 'reset') {
      mapStore.chunked = false; mapStore.manifest = null; mapStore.chunks = {}; mapStore.loadedOrder = [];
      if (window.YJSP && typeof window.YJSP.mapReset === 'function') window.YJSP.mapReset();
      localMap = null; renderMapCard(); return '本地地图已清空';
    }
    return 'ERROR: unknown op ' + op + '；可用 help';
  }
  window.YJSP_MAP_SDK = {
    help: mapSdkHelp, handle: mapSdkHandle, load: loadLocalMap, save: saveLocalMap, render: renderMapCard,
    template: function () { return mapSdkHandle({ op: 'template' }); },
    getWorld: function () { return localMap ? JSON.parse(JSON.stringify(localMap)) : null; },
    getManifest: function () { return mapStore.manifest ? JSON.parse(JSON.stringify(mapStore.manifest)) : null; },
    getStore: function () { return { chunked: mapStore.chunked, loadedChunks: Object.keys(mapStore.chunks), manifestChunks: mapStore.manifest ? Object.keys(mapStore.manifest.chunks || {}).length : 0, bakedLoaded: Object.keys(mapBakedCache).filter(function (k) { return !!mapBakedCache[k]; }) }; },
    bakeChunk: mapBakeWriteChunk, getBakedCache: function () { return mapBakedCache; }
  };
  window.__yjspReloadMap = function () { return loadLocalMap(); };

  /* ============================================================
   *  Date & "意外缠绵" (2.1.4)
   * ============================================================ */
  function isLateNightNow() { var h = new Date().getHours(); return h >= 19 || h < 1; }
  function casualIntimacyCheck() {
    var reasons = [];
    if (!sexAllowedSetting()) reasons.push('当前设置：不可以色色！');
    else if (!adultPackReady()) reasons.push('成人内容包尚未本地编译');
    if (!isLateNightNow()) reasons.push('时间不在 19:00–01:00');
    if (!localMap) reasons.push('本地地图尚未建设');
    var places = localMap ? nearbyPrivatePlaces() : [];
    if (!places.length) reasons.push('周围没有少人户外或可进入的私密室内');
    if ((Number(stats.mood) || 0) < 80) reasons.push('先輩心情不够好（需≥80）');
    if ((Number(stats.desire) || 0) < 80) reasons.push('先輩性欲不够强（需≥80）');
    if (stats.sex && stats.sex.active) reasons.push('已经在做爱中');
    return { available: reasons.length === 0, reasons: reasons, places: places };
  }
  /* ============================================================
   *  Map sync engine: chat / activities / dates <-> map (3.4.0)
   * ============================================================ */
  var PLACE_ALIASES = {
    home: ['自宅', '家里', '回家', '我家', '宅邸'],
    apartment: ['公寓'],
    cafe: ['咖啡馆', '咖啡厅', '咖啡店', '喫茶店', 'カフェ'],
    street: ['街角', '街道', '街上', '街头', '商店街', '商业街'],
    arcade: ['街机厅', '街机店', '游戏厅', '游艺厅', '游戏中心', 'ゲーセン', 'ゲームセンター'],
    park: ['公园', '花园', '公園', '绿地'],
    restroom: ['公厕', '厕所', '隔音单间'],
    onsen: ['温泉'],
    lovehotel: ['Love Hotel', 'love hotel', 'lovehotel', '情人旅馆', '开房', '酒店'],
    shop: ['商店', '商业街', '购物', '小店'],
    alley: ['后巷'],
    shrine: ['神社', '鸟居', '小祠'],
    station: ['车站', '巴士站', '站前'],
    ramen: ['拉面', '拉面店', 'ラーメン屋'],
    bookstore: ['书店', '图书馆', '本屋', '書店', '旧书'],
    gym: ['健身馆', '健身房', 'gym'],
    school: ['学校', '高校'],
    river: ['河堤', '河边', '河畔', '川沿い'],
    vending: ['自动贩卖机', '贩卖机'],
    beach: ['海滩', '海边', '沙滩', '海辺'],
    forest: ['森林', '树林', '森', '森林浴'],
    mountain: ['山', '山顶', '茶沢山', '登山'],
    livehouse: ['Livehouse', 'livehouse', 'ライブハウス', '乐队演出', '演出', '乐队'],
    record: ['唱片店', '唱片行', 'レコード', '黑胶'],
    vintage: ['古着屋', '古着店', '古着'],
    theater: ['小剧场', '剧场', '劇場', '舞台']
  };
  var ACTION_VENUE = {
    pat: '@current', hand: '@current', hug: '@current', lean: '@current',
    arcade: ['arcade'], tea: ['cafe', 'home'], onsen: ['onsen'],
    touch_chest: '@current', touch_hip: '@current', touch_thigh: '@current', touch_crotch: '@current',
    movie: '@current', cook: ['home', 'apartment'], massage: '@current', lap: '@current'
  };
  var ACTIVITY_VENUE = {
    '喝红茶': ['cafe', 'home'], '打音游': ['arcade'], '健身': ['gym'], '调试服务器': ['home'], '3D打印小物件': ['home'],
    '吃拉面': ['ramen'], '晒太阳': ['park', 'river'], '看手机': null, '整理房间': ['home'], '听音乐': ['home'],
    '在街机厅排队': ['arcade'], '给后辈挑礼物': ['shop'], '胡思乱想': null, '盯着后辈': '@current',
    '0721': ['restroom', 'lovehotel'], '被后辈摸头': '@current', '与后辈牵手': '@current', '靠着后辈': '@current',
    '被后辈触碰': '@current', '与后辈拥抱': '@current', '和后辈泡温泉': ['onsen'], '与后辈做爱': '@current',
    '约会': '@current', '送后辈回家': ['home'], '靠在後辈怀里休息': '@current', '看电影': '@current',
    '一起做饭': ['home', 'apartment'], '被后辈揉肩': '@current', '膝枕': '@current'
  };
  function escapeRegExpSafe(s) { return String(s == null ? '' : s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function rebuildDefaultMapWorld() {
    try {
      var man = mapReadJson('manifest.json');
      if (man && man.chunks) {
        Object.keys(man.chunks).forEach(function (cid) {
          try { if (window.YJSP && window.YJSP.mapDelete) { window.YJSP.mapDelete(mapChunkFile(cid)); if (man.chunks[cid].bakedFile) window.YJSP.mapDelete(man.chunks[cid].bakedFile); } } catch (e) {}
        });
      }
      try { if (window.YJSP && window.YJSP.mapDelete) { window.YJSP.mapDelete('manifest.json'); window.YJSP.mapDelete('world.json'); } } catch (e) {}
      mapStore.chunked = false; mapStore.manifest = null; mapStore.chunks = {}; mapStore.loadedOrder = []; mapBakedCache = {};
      var t = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'template' }) || '{}');
      if (t.ok === false) return { ok: false, error: t.error || 'template failed' };
      var b = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'build_chunks', gridSize: 40, name: '810 默认下北沢 3D' }) || '{}');
      if (!b.ok) return { ok: false, error: b.error || 'build_chunks failed' };
      try {
        if (mapStore.manifest) {
          mapStore.manifest.layoutVersion = 2; mapStore.manifest.layout = 'organic-village-v2'; mapStore.manifest.dataVersion = 4;
          mapStore.manifest.modelVersion = 2; mapStore.manifest.modelDetail = 'GMB2-atlas-v2';
          mapManifestSave();
        }
      } catch (e) {}
      var bk = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'bake_loaded' }) || '{}');
      if (bk.ok === false) return { ok: false, error: bk.error || 'bake_loaded failed' };
      try { clearSenpaiSync(); stats.senpaiLocId = localMap && localMap.current ? localMap.current : 'home'; save(LS.stats, stats); } catch (e) {}
      addLog('MAP', '重建默认地图：' + (b.locations || 42) + ' 地点 / ' + (b.chunks || 1) + ' 区块 / 烘焙 ' + (bk.baked || 0));
      try { renderMapCard(); } catch (e) {}
      return { ok: true, locations: b.locations || 42, chunks: b.chunks || 1, baked: bk.baked || 0, modelVersion: 2, format: 'GMB2' };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  function isOldDefaultMapLayout() {
    try {
      if (!mapStore.chunked || !mapStore.manifest || !localMap) return false;
      var man = mapStore.manifest, nm = String(man.name || '');
      if (nm.indexOf('默认') < 0 && nm.indexOf('810') < 0) return false;
      return Number(man.layoutVersion || (localMap && localMap.layoutVersion) || 0) < 2;
    } catch (e) { return false; }
  }
  function isOldDefaultModelMap() {
    try {
      if (!mapStore.chunked || !mapStore.manifest || !localMap) return false;
      var man = mapStore.manifest, nm = String(man.name || '');
      if (nm.indexOf('默认') < 0 && nm.indexOf('810') < 0) return false;
      return Number(man.modelVersion || (localMap && localMap.modelVersion) || 0) < 2;
    } catch (e) { return false; }
  }
  function renderMapUpgradeNotice() {
    try {
      var box = $('#mapUpgradeNote'); if (!box) return;
      var oldLayout = isOldDefaultMapLayout(), oldModel = isOldDefaultModelMap();
      if (!oldLayout && !oldModel) { box.style.display = 'none'; return; }
      box.style.display = 'block';
      var tx = $('#mapUpgradeText'), cur = (mapStore.manifest && Number(mapStore.manifest.totalLocations)) || (localMap && localMap.locations ? localMap.locations.length : 0);
      if (tx) {
        if (oldLayout) tx.textContent = '当前地图是旧版规则网格布局（' + cur + ' 地点）。默认地图已改为更紧凑的自然街巷布局，并在 3.26.0 升级为高面数精细建模与 GMB2 材质图集烘焙。点击下方按钮重建默认地图，会保留你当前所在地点。';
        else tx.textContent = '当前默认地图仍是旧版建模（面数较低、旧材质，' + cur + ' 地点）。3.26.0 已升级为高面数精细建模 + GMB2 材质图集烘焙（16 种程序化材质）。点击下方按钮重建默认地图，会保留你当前所在地点。';
      }
      var b = $('#btnMapUpgradeLayout'); if (b) b.textContent = oldLayout ? '升级为自然街区布局（49 地点）' : '重建为精细建模地图（49 地点）';
    } catch (e) {}
  }
  function upgradeDefaultMapLayout() {
    var prevCurrent = localMap ? localMap.current : '';
    var prevSenpai = stats.senpaiLocId || '';
    var res = rebuildDefaultMapWorld();
    if (res && res.ok) {
      try {
        if (prevCurrent && mapLocById(prevCurrent)) {
          localMap.current = prevCurrent;
          if (prevSenpai && mapLocById(prevSenpai)) stats.senpaiLocId = prevSenpai;
          saveLocalMap(); save(LS.stats, stats);
        }
      } catch (e) {}
      toast('地图已升级为自然街区布局');
      addLog('MAP', '旧地图布局升级为 organic-village-v2 · ' + res.locations + ' 地点');
      try { renderMapCard(); } catch (e) {}
    }
    return res;
  }
  function mapSyncSummary() {
    if (!localMap) return '地图尚未建设';
    var cur = mapCurrent(), sen = mapLocById(stats.senpaiLocId);
    var sync = stats.senpaiSync, now = Date.now();
    var senTxt = sen ? sen.name : (stats.senpaiLocId || '未知');
    if (sync && sync.until > now) senTxt += '（' + (sync.reasonLabel || '同行') + '）';
    else senTxt += '（' + activityDisplayName(stats.activity) + '）';
    var s = '当前地点：' + (cur ? cur.name : '?') + ' ｜ 先輩：' + senTxt;
    if (stats.lastMapSync && stats.lastMapSync.at) {
      var lm = stats.lastMapSync;
      s += ' ｜ 最近同步：' + (lm.source || '同步') + (lm.label ? '「' + lm.label + '」' : '') + ' → ' + (lm.toName || '');
    }
    return s;
  }
  function mapPeekChunk(cid) {
    if (!mapStore.manifest || !mapStore.manifest.chunks || !mapStore.manifest.chunks[cid]) return null;
    if (mapStore.chunks[cid]) return mapStore.chunks[cid];
    var ch = mapReadJson(mapChunkFile(cid));
    if (!ch) return null;
    if (!Array.isArray(ch.locations)) ch.locations = [];
    if (!Array.isArray(ch.edges)) ch.edges = [];
    ch.id = cid;
    return ch;
  }
  function ensureMapLocation(id) {
    var loc = mapLocById(id); if (loc) return loc;
    if (!mapStore.chunked || !mapStore.manifest) return null;
    var cids = Object.keys(mapStore.manifest.chunks || {});
    for (var i = 0; i < cids.length; i++) {
      var ch = mapPeekChunk(cids[i]);
      if (ch && Array.isArray(ch.locations) && ch.locations.some(function (l) { return l && l.id === id; })) {
        mapChunkTouchLoad(cids[i]);
        (mapStore.manifest.chunks[cids[i]].neighbors || []).slice(0, 8).forEach(mapChunkTouchLoad);
        rebuildChunkedView();
        return mapLocById(id);
      }
    }
    return null;
  }
  function locationsOfType(type) {
    var out = [], seen = {};
    if (!localMap) return out;
    localMap.locations.forEach(function (l) { if (l && l.type === type && !seen[l.id]) { seen[l.id] = true; out.push(l); } });
    if (!out.length && mapStore.chunked && mapStore.manifest) {
      Object.keys(mapStore.manifest.chunks || {}).forEach(function (cid) {
        var ch = mapPeekChunk(cid);
        ((ch && ch.locations) || []).forEach(function (l) { if (l && l.type === type && !seen[l.id]) { seen[l.id] = true; out.push(l); } });
      });
    }
    return out;
  }
  function pickVenueFor(types) {
    if (!localMap) return null;
    if (!types) return null;
    if (typeof types === 'string') types = [types];
    if (!types.length) return null;
    if (types[0] === '@current') return mapCurrent();
    var cur = mapCurrent();
    for (var i = 0; i < types.length; i++) {
      var tp = types[i];
      if (!tp) continue;
      if (tp === '@current') return cur;
      for (var j = 0; j < localMap.locations.length; j++) if (localMap.locations[j].id === tp) return localMap.locations[j];
      if (cur && cur.type === tp) return cur;
      var cands = locationsOfType(tp);
      if (cands.length) {
        var dist = mapDistanceMap(localMap.current);
        cands.sort(function (a, b) { var da = dist[a.id], db = dist[b.id]; return (da === undefined ? 999 : da) - (db === undefined ? 999 : db); });
        var chosen = cands[0];
        return ensureMapLocation(chosen.id) || chosen;
      }
    }
    return null;
  }
  function venueForActivity(activity) {
    var map;
    if (Object.prototype.hasOwnProperty.call(ACTIVITY_VENUE, activity)) map = ACTIVITY_VENUE[activity];
    else {
      if (/温泉/.test(activity)) map = ['onsen'];
      else if (/音游|街机/.test(activity)) map = ['arcade'];
      else if (/拉面/.test(activity)) map = ['ramen'];
      else if (/红茶|茶/.test(activity)) map = ['cafe', 'home'];
      else if (/健身/.test(activity)) map = ['gym'];
      else if (/散步|晒太阳|看星/.test(activity)) map = ['park', 'river'];
      else if (/书/.test(activity)) map = ['bookstore'];
      else if (/神社/.test(activity)) map = ['shrine'];
      else map = null;
    }
    if (!map) return null;
    return pickVenueFor(map);
  }
  function venueForAction(actionId, activity) {
    var map = ACTION_VENUE[actionId];
    if (!map && activity) map = ACTIVITY_VENUE[activity];
    if (!map) return null;
    return pickVenueFor(map);
  }
  function clearSenpaiSync() {
    if (stats.senpaiSync) { stats.senpaiSync = null; save(LS.stats, stats); }
  }
  function syncSenpaiTo(locId, opts) {
    opts = opts || {};
    if (!localMap) return { ok: false, error: 'no map' };
    var loc = ensureMapLocation(locId); if (!loc) return { ok: false, error: 'location missing: ' + locId };
    var prev = stats.senpaiLocId, now = Date.now();
    var hold = Number(opts.holdMs) > 0 ? Number(opts.holdMs) : 30 * 60000;
    if (map3d.senpaiMove && map3d.senpaiMove.active) map3d.senpaiMove.active = false;
    stats.senpaiLocId = loc.id;
    stats.senpaiSync = { locId: loc.id, at: now, until: now + hold, follow: !!opts.follow, source: opts.source || '活动', label: opts.label || '', reasonLabel: opts.reasonLabel || '' };
    save(LS.stats, stats);
    try {
      var p = mapLocWorldPos(loc.id);
      if (p) { map3d.senpaiWorld = { x: p.x, z: p.z }; map3dPlaceSenpaiArrow(p.x, p.z, 0); }
    } catch (e) {}
    if (prev !== loc.id) addLog('SYNC', '先輩位置同步：' + ((mapLocById(prev) || {}).name || prev || '?') + ' → ' + loc.name + '（' + (opts.source || '活动') + (opts.label ? '：' + opts.label : '') + '）');
    try { refreshStats(); } catch (e) {}
    return { ok: true, loc: loc, prev: prev, moved: prev !== loc.id, sync: stats.senpaiSync };
  }
  function syncMapTo(locId, opts) {
    opts = opts || {};
    if (!localMap) return { ok: false, error: 'no map' };
    var loc = ensureMapLocation(locId); if (!loc) return { ok: false, error: 'location missing: ' + locId };
    try { markMapVisited(loc.id); } catch (e) {}
    var fromId = localMap.current, fromLoc = mapLocById(fromId);
    var moved = fromId !== loc.id;
    if (moved) {
      localMap.current = loc.id;
      if (mapStore.chunked && mapStore.manifest) { var cid = mapChunkOf(loc.id); if (cid) { mapStore.manifest.currentChunk = cid; localMap.currentChunk = cid; } }
      saveLocalMap();
      addLog('MAP', '移动到 ' + loc.name + '（' + (opts.source || '同步') + (opts.label ? '：' + opts.label : '') + '）');
    }
    var hold = Number(opts.holdMs) > 0 ? Number(opts.holdMs) : 30 * 60000;
    var sr = null;
    if (opts.senpai !== false) sr = syncSenpaiTo(loc.id, { source: opts.source || '地图同步', label: opts.label || '', follow: opts.follow !== false, holdMs: hold, reasonLabel: opts.reasonLabel || opts.label || '' });
    stats.lastMapSync = { from: fromId, to: loc.id, fromName: fromLoc ? fromLoc.name : (fromId || ''), toName: loc.name, source: opts.source || '同步', label: opts.label || '', at: Date.now(), moved: moved };
    stats.lastLocationEvent = loc.name + ' · ' + (opts.source || '同步') + (opts.label ? '：' + opts.label : '');
    save(LS.stats, stats);
    try { maybeAutoOutfit(opts.source || '地图同步'); } catch (e) {}
    if (moved) { try { onDateStopReached(loc.id); } catch (e) {} }
    try { renderMapCard(); } catch (e) {}
    try { refreshStats(); } catch (e) {}
    addLog('SYNC', '地图同步：' + (moved ? ((fromLoc ? fromLoc.name : fromId) + ' → ') : '保持在 ') + loc.name + '（' + (opts.source || '同步') + (opts.label ? '：' + opts.label : '') + '）');
    return { ok: true, moved: moved, loc: loc, from: fromId, senpai: sr };
  }
  function syncActivityVenue(activity, opts) {
    opts = opts || {}; if (!localMap) return null;
    var venue = venueForActivity(activity); if (!venue) return null;
    var label = opts.label || activity;
    if (venue.id === localMap.current) return syncSenpaiTo(venue.id, { source: opts.source || ('活动·' + label), label: label, follow: true, holdMs: opts.holdMs, reasonLabel: activity });
    return syncMapTo(venue.id, { source: opts.source || ('活动·' + label), label: label, follow: opts.follow !== false, holdMs: opts.holdMs, reasonLabel: activity });
  }
  function syncActionVenue(actionId, activity, opts) {
    opts = opts || {}; if (!localMap) return null;
    var map = ACTION_VENUE[actionId];
    if (!map && activity) map = ACTIVITY_VENUE[activity];
    if (!map) return null;
    var venue = pickVenueFor(map); if (!venue) return null;
    var label = opts.label || activity || actionId;
    var isCur = map === '@current' || (Array.isArray(map) && map[0] === '@current') || venue.id === localMap.current;
    if (isCur) return syncSenpaiTo(venue.id, { source: opts.source || ('活动·' + label), label: label, follow: true, holdMs: opts.holdMs, reasonLabel: activity || label });
    return syncMapTo(venue.id, { source: opts.source || ('活动·' + label), label: label, follow: opts.follow !== false, holdMs: opts.holdMs, reasonLabel: activity || label });
  }
  function syncSenpaiActivity(activity, opts) {
    opts = opts || {}; if (!localMap) return null;
    var venue = venueForActivity(activity);
    if (!venue) {
      if (stats.senpaiSync && String(stats.senpaiSync.source || '').indexOf('先輩活动') === 0) clearSenpaiSync();
      return null;
    }
    var hold = Math.max(12 * 60000, ((Number(stats.activityUntil) || Date.now()) - Date.now()) + 5 * 60000);
    var follow = venue.id === localMap.current || !!opts.follow;
    return syncSenpaiTo(venue.id, { source: opts.source || ('先輩活动·' + activityDisplayName(activity)), label: activity, holdMs: hold, follow: follow, reasonLabel: activity });
  }
  function followSenpaiOnPlayerMove(id) {
    if (!localMap) return null;
    var now = Date.now(), dating = !!(stats.date && stats.date.active), sync = stats.senpaiSync;
    var active = !!(sync && sync.until && now < sync.until);
    if (dating) return syncSenpaiTo(id, { source: '约会同行', label: '约会', follow: true, holdMs: 95 * 60000, reasonLabel: '约会' });
    if (active && sync.follow) return syncSenpaiTo(id, { source: sync.source || '同行', label: sync.label || '', follow: true, holdMs: Math.max(5 * 60000, sync.until - now), reasonLabel: sync.reasonLabel || '' });
    return null;
  }
  function placeKeywordCandidates() {
    var out = [], seenLoc = {};
    function addLoc(l) {
      if (!l || !l.id || seenLoc[l.id]) return;
      seenLoc[l.id] = true;
      var kws = [l.name].concat(PLACE_ALIASES[l.type] || []).concat(PLACE_ALIASES[l.id] || []);
      kws.forEach(function (kw) { kw = String(kw || '').trim(); if (kw && kw.length >= 2) out.push({ kw: kw, loc: l }); });
    }
    (localMap && localMap.locations || []).forEach(addLoc);
    if (mapStore.chunked && mapStore.manifest) {
      Object.keys(mapStore.manifest.chunks || {}).forEach(function (cid) {
        var ch = mapPeekChunk(cid);
        ((ch && ch.locations) || []).forEach(addLoc);
      });
    }
    out.sort(function (a, b) { return b.kw.length - a.kw.length; });
    return out;
  }
  function detectPlaceIntent(text, who) {
    var t = String(text || '').trim();
    if (!t || !localMap) return null;
    var cands = placeKeywordCandidates();
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i], kw = c.kw, idx = t.indexOf(kw);
      if (idx < 0) continue;
      var esc = escapeRegExpSafe(kw);
      if (who === 'bot') {
        var re1 = new RegExp('(我在|我去|我回|我到|先輩は|先輩も|先輩が|待在)[^。！？\\n]{0,6}' + esc);
        var re2 = new RegExp(esc + '[^。！？\\n]{0,5}(にいる|に着|にいた|に居る|にいます|に帰る)');
        if (re1.test(t) || re2.test(t)) return { loc: c.loc, why: kw, kind: 'place', who: 'bot' };
        continue;
      }
      var before = t.slice(Math.max(0, idx - 10), idx);
      var goBefore = /(去|到|回|来|前往|走到|走向|走去|出发|来去|陪我|带你|带你去)[^。！？\n]{0,6}$/.test(before);
      var atBefore = /(我在|就在|现在在|正在|待在|待着|到了|来到|回到)[^。！？\n]{0,6}$/.test(before);
      if (goBefore || atBefore) return { loc: c.loc, why: kw, kind: 'place', who: 'user' };
    }
    if (who !== 'user') return null;
    var proposal = /(去|一起|陪我|陪你|想|要|来|吧|走起|安排|约)/.test(t);
    if (!proposal) return null;
    var acts = [
      { types: ['onsen'], re: /泡温泉|温泉/ },
      { types: ['arcade'], re: /打音游|音游|街机/ },
      { types: ['ramen'], re: /吃拉面|拉面/ },
      { types: ['cafe'], re: /喝红茶|红茶|喝茶/ },
      { types: ['park'], re: /散步|看星星|公园|看雪/ },
      { types: ['gym'], re: /健身|锻炼/ },
      { types: ['bookstore'], re: /书店|看书|图书馆/ },
      { types: ['shrine'], re: /神社|参拜|初诣|抽签/ },
      { types: ['river'], re: /河堤|河边/ },
      { types: ['street'], re: /逛街|压马路/ }
    ];
    for (var j = 0; j < acts.length; j++) {
      var mm = t.match(acts[j].re);
      if (mm) {
        var venue = pickVenueFor(acts[j].types);
        if (venue) return { loc: venue, why: mm[0], kind: 'activity', who: 'user' };
      }
    }
    return null;
  }
  function syncFromConversation(text, who) {
    if (!localMap) return null;
    var hit = detectPlaceIntent(text, who || 'user');
    if (!hit) return null;
    if (who === 'bot') {
      var r = syncSenpaiTo(hit.loc.id, { source: '对话·先輩', label: hit.why, holdMs: 20 * 60000, follow: hit.loc.id === localMap.current, reasonLabel: hit.why });
      if (r && r.ok) addLog('SYNC', '先輩在对话中提到「' + hit.why + '」→ 先輩位置同步到 ' + r.loc.name);
      return r;
    }
    var res = syncMapTo(hit.loc.id, { source: hit.kind === 'activity' ? '对话·活动' : '对话', label: hit.why, follow: true, holdMs: 40 * 60000, reasonLabel: hit.kind === 'activity' ? hit.why : '同行' });
    if (res && res.ok) {
      try { toast('地图同步：' + res.loc.name + '（' + hit.why + '）'); } catch (e) {}
    }
    return res;
  }
  function resolveLocationArg(arg) {
    var a = String(arg || '').trim(); if (!a || !localMap) return null;
    var direct = mapLocById(a) || ensureMapLocation(a); if (direct) return direct;
    var al = a.toLowerCase(), cands = placeKeywordCandidates(), best = null;
    cands.forEach(function (c) {
      var k = c.kw.toLowerCase();
      if (a.indexOf(c.kw) >= 0 || k.indexOf(al) >= 0) { if (!best || c.kw.length > best.kw.length) best = c; }
    });
    if (best) return ensureMapLocation(best.loc.id) || best.loc;
    var locs = localMap.locations.slice();
    for (var i = 0; i < locs.length; i++) if (String(locs[i].type || '').toLowerCase() === al) return locs[i];
    return null;
  }

  /* ---- date itinerary planner (3.3.0) ---- */
  function mapLocById(id) {
    if (!localMap || !Array.isArray(localMap.locations)) return null;
    for (var i = 0; i < localMap.locations.length; i++) if (localMap.locations[i].id === id) return localMap.locations[i];
    return null;
  }
  function dateStopTypeLabel(type) {
    var m = { home: '自宅', cafe: '咖啡馆', street: '街道', arcade: '街机厅', park: '公园', restroom: '公厕', onsen: '温泉', shop: '商店', lovehotel: '旅馆', alley: '后巷', shrine: '神社', station: '车站', ramen: '拉面', bookstore: '书店', gym: '健身馆', school: '学校', river: '河堤', vending: '贩卖机', apartment: '公寓' };
    return m[type] || '地点';
  }
  function mapDistanceMap(fromId) {
    var dist = {}, q = [fromId]; dist[fromId] = 0;
    while (q.length) {
      var cur = q.shift(), ns = mapAdjacentIds(cur);
      for (var i = 0; i < ns.length; i++) if (dist[ns[i]] === undefined) { dist[ns[i]] = dist[cur] + 1; q.push(ns[i]); }
    }
    return dist;
  }
  var mapRoutePreview = null;
  function mapEdgeRoadInfo(aId, bId) {
    var la = mapLocById(aId) || ensureMapLocation(aId), lb = mapLocById(bId) || ensureMapLocation(bId);
    var da = mapDistrictOf(la).id, db = mapDistrictOf(lb).id, cls = 'shopping', name = '商店街小巷';
    if (aId === 'street_1' || bId === 'street_1') { cls = 'main'; name = '本通り商店街'; }
    else if ((da === 'music' && db !== 'music' && (aId === 'station' || bId === 'station')) || (db === 'music' && da !== 'music' && (aId === 'station' || bId === 'station'))) { cls = 'music'; name = '音乐街入口坡道'; }
    else if (da === 'music' && db === 'music') { cls = 'music'; name = '音乐街通り'; }
    else if (da === 'station' || db === 'station' || aId === 'street_2' || bId === 'street_2') { cls = 'station'; name = '站前广场步道'; }
    else if (aId === 'alley' || bId === 'alley') { cls = 'alley'; name = '后巷小路'; }
    else if (da === 'riverside' || db === 'riverside') { cls = 'riverside'; name = '河岸步道'; }
    else if (da === 'nature' || db === 'nature') {
      cls = 'hill';
      if (aId === 'forest' || bId === 'forest') name = '森林小径';
      else if (aId === 'mountain' || bId === 'mountain') name = '茶沢山道';
      else name = '山麓步道';
    }
    else if (da === 'residential' || db === 'residential') { cls = 'residential'; name = '住宅区小路'; }
    var def = ROAD_CLASSES[cls] || ROAD_CLASSES.shopping;
    return { id: aId + '>' + bId, from: aId, to: bId, cls: cls, clsName: def.name, name: name, width: def.width, speed: def.speed, color: def.color, line: def.line, colorHex: parseInt(def.color.slice(1), 16) };
  }
  function mapRoadList() {
    if (!localMap || !Array.isArray(localMap.edges)) return [];
    return localMap.edges.map(function (e) { return mapEdgeRoadInfo(e[0], e[1]); });
  }
  function mapWeatherWalkFactor(w) {
    var m = { sunny: 1.05, cloudy: 1.0, drizzle: 0.92, rain: 0.84, storm: 0.70, snow: 0.76, fog: 0.86, wind: 0.92, heat: 0.86, cold: 0.90 };
    return m[(w && w.id) || 'cloudy'] || 1;
  }
  function mapTimeWalkFactor(slotId) {
    var m = { dawn: 0.95, morning: 1.02, noon: 1.0, afternoon: 1.01, dusk: 0.96, evening: 0.90, midnight: 0.86 };
    return m[slotId || 'noon'] || 1;
  }
  function mapWeightedPath(fromId, toId) {
    if (!localMap || !Array.isArray(localMap.locations)) return { ok: false, error: 'no_map' };
    fromId = fromId || localMap.current; toId = toId || fromId;
    var from = ensureMapLocation(fromId); var to = ensureMapLocation(toId);
    if (!from || !to) return { ok: false, error: 'location_missing' };
    var w = weatherFor(), wf = mapWeatherWalkFactor(w), tf = mapTimeWalkFactor(w.slotId);
    var adj = {};
    (localMap.edges || []).forEach(function (e) {
      if (!e || e.length < 2) return;
      if (!adj[e[0]]) adj[e[0]] = []; if (!adj[e[1]]) adj[e[1]] = [];
      adj[e[0]].push(e[1]); adj[e[1]].push(e[0]);
    });
    var dist = {}, prev = {}, prevRoad = {}, done = {}, seq = [];
    dist[fromId] = 0; seq.push(fromId);
    while (seq.length) {
      var bi = 0; for (var i = 1; i < seq.length; i++) if ((dist[seq[i]] || 1e9) < (dist[seq[bi]] || 1e9)) bi = i;
      var u = seq.splice(bi, 1)[0]; if (done[u]) continue; done[u] = true;
      if (u === toId) break;
      (adj[u] || []).forEach(function (v) {
        if (done[v]) return;
        var road = mapEdgeRoadInfo(u, v), lu = mapLocById(u), lv = mapLocById(v);
        var lenM = mapDistanceMeters(lu, lv), sec = lenM / Math.max(0.1, road.speed * wf * tf);
        var nd = (dist[u] || 0) + sec;
        if (dist[v] === undefined || nd < dist[v]) { dist[v] = nd; prev[v] = u; prevRoad[v] = road; if (seq.indexOf(v) < 0) seq.push(v); }
      });
    }
    if (dist[toId] === undefined) return { ok: false, error: 'no_path' };
    var path = [toId], x = toId, edges = [], totalM = 0, totalSec = 0, roads = [], roadSeen = {};
    while (prev[x] !== undefined) {
      var p = prev[x], rd = prevRoad[x], lp = mapLocById(p), lx = mapLocById(x);
      path.unshift(p); var lm = mapDistanceMeters(lp, lx); totalM += lm; totalSec += lm / Math.max(0.1, rd.speed * wf * tf);
      edges.unshift({ from: p, to: x, road: rd });
      var rn = rd.clsName + '「' + rd.name + '」';
      if (!roadSeen[rd.name]) { roadSeen[rd.name] = true; roads.push(rd.name); }
      x = p;
    }
    return { ok: true, from: fromId, to: toId, fromName: from.name, toName: to.name, path: path, edges: edges, distanceM: totalM, etaSec: Math.max(1, Math.round(totalSec)), roads: roads, weather: w.id, weatherName: w.name, slotId: w.slotId, slotLabel: w.slotLabel, walkFactor: wf, timeFactor: tf };
  }
  function renderMapRouteOptions() {
    var sel = $('#mapRouteTarget'); if (!sel || !localMap) return;
    var curId = localMap.current, old = sel.value;
    var list = mapAllKnownLocations().filter(function (l) { return l && l.id !== curId; });
    list.sort(function (a, b) { var da = mapDistrictOf(a), db = mapDistrictOf(b); if (da.name !== db.name) return da.name < db.name ? -1 : 1; return String(a.name).localeCompare(String(b.name)); });
    sel.innerHTML = '';
    list.forEach(function (l) {
      var o = document.createElement('option'); o.value = l.id;
      var d = mapDistrictOf(l);
      o.textContent = d.short + ' · ' + l.name + (d.subName ? '「' + d.subName + '」' : '');
      sel.appendChild(o);
    });
    var ids = list.map(function (l) { return l.id; });
    if (old && ids.indexOf(old) >= 0) sel.value = old;
    else if (mapRoutePreview && mapRoutePreview.to && ids.indexOf(mapRoutePreview.to) >= 0) sel.value = mapRoutePreview.to;
    else if (ids.length) sel.value = ids[0];
  }
  function renderMapRouteLine() {
    var el = $('#mapRouteLine'); if (!el) return;
    if (!localMap) { el.textContent = '路线预览：地图尚未加载'; return; }
    if (mapRoutePreview && mapRoutePreview.ok && mapRoutePreview.from === localMap.current) {
      var r = mapRoutePreview;
      el.textContent = '路线：' + r.fromName + ' → ' + r.toName + ' · ' + (r.path.length - 1) + ' 段 · ' + Math.round(r.distanceM) + 'm · 约 ' + r.etaSec + ' 秒（' + Math.max(1, Math.ceil(r.etaSec / 60)) + ' 分）· 道路：' + r.roads.join(' / ') + ' · ' + r.weatherName + ' / ' + r.slotLabel + '（步行修正 ×' + (r.walkFactor * r.timeFactor).toFixed(2) + '）';
    } else el.textContent = '路线预览：选择目的地后点「路线预览」查看带权最短路径（受道路等级、天气与时段影响）';
  }
  function previewMapRoute(targetId) {
    if (!localMap) return { ok: false, error: 'no_map' };
    var sel = $('#mapRouteTarget');
    var to = targetId || (sel && sel.value) || '';
    if (!to) return { ok: false, error: 'no_target' };
    if (to === localMap.current) { mapRoutePreview = null; renderMapRouteLine(); renderMapCanvas(); map3dApplyRouteHighlight(); return { ok: false, error: 'same_location' }; }
    var res = mapWeightedPath(localMap.current, to);
    mapRoutePreview = res.ok ? res : null;
    renderMapRouteLine(); try { renderMapCanvas(); } catch (e) {} try { map3dApplyRouteHighlight(); } catch (e) {}
    if (res.ok) { addLog('MAP', '路线预览：' + res.fromName + ' → ' + res.toName + ' · ' + Math.round(res.distanceM) + 'm · 约 ' + res.etaSec + ' 秒 · ' + res.roads.join(' / ')); toast('路线：' + Math.round(res.distanceM) + 'm · 约 ' + res.etaSec + ' 秒'); }
    else toast('未找到可走路线');
    return res;
  }
  function goPreviewedMapRoute() {
    if (!localMap) return { ok: false, error: 'no_map' };
    var sel = $('#mapRouteTarget'), to = sel && sel.value;
    if (!to) return { ok: false, error: 'no_target' };
    if (!mapRoutePreview || !mapRoutePreview.ok || mapRoutePreview.from !== localMap.current || mapRoutePreview.to !== to) {
      var pr = previewMapRoute(to); if (!pr || !pr.ok) return pr || { ok: false, error: 'no_route' };
    }
    var rp = mapRoutePreview;
    var res = syncMapTo(rp.to, { source: '道路', label: '沿路线前往', follow: true, holdMs: 40 * 60000, reasonLabel: '街区路线' });
    if (res && res.ok) {
      addLog('MAP', '沿路线前往 ' + rp.toName + '：' + Math.round(rp.distanceM) + 'm · 约 ' + rp.etaSec + ' 秒 · ' + rp.roads.join(' / '));
      mapRoutePreview = null;
      var ml = $('#mapRouteLine'); if (ml) ml.textContent = '已到达 ' + res.loc.name + '（经由 ' + rp.roads.join(' / ') + ' · ' + Math.round(rp.distanceM) + 'm）';
      try { renderMapCanvas(); map3dApplyRouteHighlight(); } catch (e) {}
    }
    return { ok: !!(res && res.ok), route: rp, res: res };
  }
  function mapRouteState() { return mapRoutePreview ? JSON.parse(JSON.stringify(mapRoutePreview)) : null; }
  function autoPlanDateStops() {
    if (!localMap || !Array.isArray(localMap.locations) || !localMap.current) return [];
    var dist = mapDistanceMap(localMap.current);
    var pref = ['cafe', 'park', 'arcade', 'ramen', 'bookstore', 'shop', 'onsen', 'shrine', 'street', 'gym', 'river', 'station'];
    var skip = ['restroom', 'lovehotel', 'home', 'apartment'];
    var cands = localMap.locations.filter(function (l) {
      return l && l.id !== localMap.current && l.enterable !== false && dist[l.id] !== undefined && skip.indexOf(l.type) < 0;
    });
    cands.sort(function (a, b) {
      var pa = pref.indexOf(a.type), pb = pref.indexOf(b.type);
      if (pa < 0) pa = 99; if (pb < 0) pb = 99;
      return (dist[a.id] - dist[b.id]) || (pa - pb);
    });
    var out = [], used = {};
    cands.forEach(function (l) { if (out.length < 3 && !used[l.type]) { out.push(l.id); used[l.type] = true; } });
    if (out.length < 3) cands.forEach(function (l) { if (out.length < 3 && out.indexOf(l.id) < 0) out.push(l.id); });
    if (out.length < 2) {
      localMap.locations.forEach(function (l) {
        if (l && out.length < 3 && l.id !== localMap.current && l.enterable !== false && l.type !== 'restroom' && out.indexOf(l.id) < 0) out.push(l.id);
      });
    }
    return out;
  }
  function ensureDatePlan() {
    if (!localMap) return [];
    ensureGiftState();
    if (stats.date && stats.date.active) return Array.isArray(stats.date.stops) ? stats.date.stops : [];
    stats.datePlan = (Array.isArray(stats.datePlan) ? stats.datePlan : []).filter(function (id) { return !!mapLocById(id); });
    if (!stats.datePlan.length && !stats.datePlanTouched) {
      var auto = autoPlanDateStops();
      if (auto.length) { stats.datePlan = auto; save(LS.stats, stats); }
    }
    if (stats.datePlan.length > 4) stats.datePlan = stats.datePlan.slice(0, 4);
    return stats.datePlan;
  }
  function addDateStop(id) {
    if (stats.date && stats.date.active) { toast('约会进行中，行程已经确定'); return; }
    ensureGiftState();
    if (!mapLocById(id)) { toast('地图里没有这个地点'); return; }
    if (stats.datePlan.indexOf(id) >= 0) { toast('行程里已经有这个地点了'); return; }
    if (stats.datePlan.length >= 4) { toast('行程最多 4 站'); return; }
    stats.datePlan.push(id); stats.datePlanTouched = true; save(LS.stats, stats);
    addLog('DATE', '行程添加：' + (mapLocById(id) || {}).name);
    renderMapCard();
  }
  function removeDateStop(index) {
    if (stats.date && stats.date.active) return;
    ensureGiftState();
    var removed = stats.datePlan.splice(index, 1)[0];
    stats.datePlanTouched = true; save(LS.stats, stats);
    if (removed) addLog('DATE', '行程移除：' + ((mapLocById(removed) || {}).name || removed));
    renderMapCard();
  }
  function clearDatePlan() {
    if (stats.date && stats.date.active) { toast('约会进行中，行程已经确定'); return; }
    stats.datePlan = []; stats.datePlanTouched = true; save(LS.stats, stats);
    addLog('DATE', '清空约会行程'); renderMapCard();
  }
  function autoFillDatePlan() {
    if (stats.date && stats.date.active) { toast('约会进行中，行程已经确定'); return; }
    var auto = autoPlanDateStops();
    if (auto.length < 2) { toast('地图上可规划的地点不足，先沿路探索或添加地点'); return; }
    stats.datePlan = auto; stats.datePlanTouched = false; save(LS.stats, stats);
    addLog('DATE', '自动规划约会行程：' + auto.map(function (id) { var l = mapLocById(id); return l ? l.name : id; }).join(' → '));
    renderMapCard(); toast('已自动规划 ' + auto.length + ' 站行程');
  }
  function renderDatePlanner() {
    var hint = $('#datePlanHint'), stopsBox = $('#datePlanStops'), edit = $('#datePlanEdit'), actions = $('#datePlanActions'), itin = $('#dateItinerary'), goRow = $('#dateGoRow'), goBtn = $('#btnDateGoNext'), sel = $('#dateStopSel');
    if (!hint && !stopsBox) return;
    if (!localMap) {
      if (hint) hint.textContent = '先建设地图';
      if (stopsBox) stopsBox.innerHTML = '';
      if (edit) edit.style.display = 'none';
      if (actions) actions.style.display = 'none';
      if (itin) itin.textContent = '本地地图尚未建设：建设后即可规划 2–4 站约会行程。';
      if (goRow) goRow.style.display = 'none';
      return;
    }
    var dating = !!(stats.date && stats.date.active);
    var stops = dating ? (Array.isArray(stats.date.stops) ? stats.date.stops : []) : ensureDatePlan();
    var reached = dating ? Math.min(stops.length, Number(stats.date.index) || 0) : 0;
    if (edit) edit.style.display = dating ? 'none' : 'flex';
    if (actions) actions.style.display = dating ? 'none' : 'flex';
    if (hint) hint.textContent = dating ? ('行程 ' + reached + ' / ' + stops.length + ' 站' + (stats.date.itineraryDone ? ' · 已完成' : '')) : (stops.length + ' / 4 站 · 至少 2 站');
    if (stopsBox) {
      stopsBox.innerHTML = '';
      if (!stops.length) {
        var em = document.createElement('span'); em.className = 'eng-meta';
        em.textContent = dating ? '这次约会没有设置行程（自由约会）' : '还没有规划行程：选地点添加，或点「自动规划」';
        stopsBox.appendChild(em);
      }
      stops.forEach(function (id, i) {
        var loc = mapLocById(id) || { name: id, type: 'default' };
        var chip = document.createElement('span');
        chip.className = 'date-stop' + (dating ? (i < reached ? ' done' : i === reached ? ' next' : '') : '');
        var label = document.createElement('b'); label.textContent = (i + 1) + '. ' + (loc.name || id); chip.appendChild(label);
        if (dating) {
          var st = document.createElement('em'); st.textContent = i < reached ? '已到达' : (i === reached ? '下一站' : '待前往'); chip.appendChild(st);
        } else {
          var x = document.createElement('button'); x.type = 'button'; x.className = 'date-stop-x'; x.setAttribute('aria-label', '移除 ' + (loc.name || id)); x.textContent = '×';
          x.addEventListener('click', function () { removeDateStop(i); });
          chip.appendChild(x);
        }
        stopsBox.appendChild(chip);
      });
    }
    if (itin) {
      if (!dating) {
        itin.textContent = stops.length >= 2
          ? '行程顺序：' + stops.map(function (id, i) { var l = mapLocById(id); return (i + 1) + '. ' + (l ? l.name : id); }).join(' → ') + '。点「开始约会」后依次走到每一站，全部走完可获额外奖励（好感 +120 · 零花钱 +400）。'
          : '至少选择 2 站才能开始约会；可点「自动规划」生成推荐路线。';
      } else if (stats.date.itineraryDone) {
        itin.textContent = '全部 ' + stops.length + ' 站已完成：' + stops.map(function (id) { var l = mapLocById(id); return l ? l.name : id; }).join(' → ') + '。可以继续自由约会，或点「结束约会」收尾。';
      } else {
        var nextId = stops[reached];
        var nloc = nextId ? mapLocById(nextId) : null;
        var w = weatherFor();
        if (nextId) itin.textContent = '下一站：' + (nloc ? nloc.name : nextId) + '（第 ' + (reached + 1) + ' / ' + stops.length + ' 站）。当前天气：' + w.summary + '；' + (nloc && (nloc.indoor || ['cafe','bookstore','home','arcade','shop','ramen','gym','school','station','onsen','lovehotel','apartment','restroom'].indexOf(nloc.type) >= 0) ? '室内' : '户外') + '行程天气加成 ×' + weatherStopMult(nloc || {}).toFixed(2) + '。点「前往下一站」沿最短路径走一步，也可以直接在地图上移动。';
        else itin.textContent = '';
      }
    }
    if (goRow) {
      var next = dating && !stats.date.itineraryDone ? stops[reached] : '';
      goRow.style.display = next ? 'block' : 'none';
      if (next && goBtn) {
        var nl = mapLocById(next), path = mapFindPath(localMap.current, next);
        var steps = path ? Math.max(0, path.length - 1) : 0;
        goBtn.textContent = steps > 0 ? ('前往下一站：' + (nl ? nl.name : next) + '（' + steps + ' 步）') : ('到达 ' + (nl ? nl.name : next));
        goBtn.disabled = steps < 1;
      }
    }
    if (sel) {
      var prev = sel.value;
      sel.innerHTML = '';
      localMap.locations.forEach(function (l) {
        if (!l || !l.id) return;
        var o = document.createElement('option'); o.value = l.id; o.textContent = l.name + ' · ' + dateStopTypeLabel(l.type); sel.appendChild(o);
      });
      if (prev && mapLocById(prev)) sel.value = prev;
      else {
        var pick = localMap.locations.filter(function (l) { return stops.indexOf(l.id) < 0 && l.id !== localMap.current; })[0] || localMap.locations[0];
        if (pick) sel.value = pick.id;
      }
    }
  }
  function onDateStopReached(id) {
    var d = stats.date; if (!d || !d.active) return false;
    var stops = Array.isArray(d.stops) ? d.stops : [];
    var idx = Number(d.index) || 0;
    if (idx >= stops.length || stops[idx] !== id) return false;
    var loc = mapLocById(id) || { id: id, name: id, type: 'default' };
    var w = weatherFor();
    var indoor = !!(loc.indoor || ['cafe', 'bookstore', 'home', 'arcade', 'shop', 'ramen', 'gym', 'school', 'station', 'onsen', 'lovehotel', 'apartment', 'restroom'].indexOf(loc.type) >= 0);
    var mult = weatherStopMult(loc);
    var favor = Math.max(4, Math.round(30 * mult));
    var mood = Math.max(1, Math.round(5 * (0.6 + mult * 0.5)));
    d.index = idx + 1;
    d.branchFor = idx;
    if (!Array.isArray(d.visited)) d.visited = [];
    d.visited.push(id);
    addFavor(favor);
    try { checkStageStory(); } catch (e) {}
    stats.mood = clampState((Number(stats.mood) || 0) + mood);
    stats.trust = Math.min(100, (Number(stats.trust) || 0) + 2);
    stats.possess = Math.min(100, (Number(stats.possess) || 0) + 1);
    stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + (indoor ? 2 : -2)));
    stats.yen = (Number(stats.yen) || 0) + 120;
    var wxNote = '';
    if (!indoor && (w.id === 'rain' || w.id === 'snow' || w.id === 'storm' || w.id === 'heat' || w.id === 'cold')) wxNote = '（' + w.name + '天的户外，行程收获打了折）';
    else if (indoor && (w.id === 'rain' || w.id === 'storm' || w.id === 'heat' || w.id === 'snow')) wxNote = '（' + w.name + '天躲进室内，反而更有气氛）';
    else if (!indoor && w.id === 'sunny') wxNote = '（阳光正好）';
    var title = '约会行程 ' + d.index + '/' + stops.length + ' · ' + loc.name;
    var text = '你们在' + loc.name + '停下脚步。先輩看了看四周，又看向你：「……ここ、後輩と来たかったんだ。連れてきてくれてありがとう。」\n（' + (loc.desc || '') + '）' + wxNote + '\n（到达奖励：好感 +' + favor + ' · 心情 +' + mood + ' · 信赖 +2 · 占有欲 +1 · 零花钱 +120）';
    stats.lastLocationEvent = loc.name + ' · 约会行程';
    if (d.index >= stops.length) {
      completeDateItinerary(loc, text, stops);
    } else {
      showStory(title, text);
      addLog('DATE', '到达约会行程 ' + d.index + '/' + stops.length + '：' + loc.name + '（天气 ' + w.name + '，好感 +' + favor + ' · 零花钱 +120）');
      toast('到达第 ' + d.index + ' 站：' + loc.name + '（好感 +' + favor + '）');
    }
    save(LS.stats, stats);
    refreshStats();
    return true;
  }
  function completeDateItinerary(loc, lastText, stops) {
    var d = stats.date;
    d.itineraryDone = true; d.doneAt = Date.now();
    addFavor(120);
    try { checkStageStory(); } catch (e) {}
    stats.mood = clampState((Number(stats.mood) || 0) + 10);
    stats.trust = Math.min(100, (Number(stats.trust) || 0) + 5);
    stats.possess = Math.min(100, (Number(stats.possess) || 0) + 3);
    stats.yen = (Number(stats.yen) || 0) + 400;
    var names = (stops || []).map(function (id) { var l = mapLocById(id); return l ? l.name : id; }).join(' → ');
    stats.lastDateSummary = { at: Date.now(), stops: (stops || []).slice(), reached: (stops || []).length, done: true, names: names, active: true };
    if (!Array.isArray(settings.memories)) settings.memories = [];
    var mem = '和先輩完成了一次 ' + (stops || []).length + ' 站约会行程：' + names;
    if (settings.memories.indexOf(mem) < 0) { settings.memories.push(mem); if (settings.memories.length > 30) settings.memories.shift(); save(LS.set, settings); }
    unlockAchievement('date_route');
    var finalText = lastText + '\n\n全部 ' + (stops || []).length + ' 站走完：' + names + '。先輩在最后一站回头看着你笑：「……今日は本当に楽しかった。また今度も、後輩の計画を聞かせてね。」\n（行程完成奖励：好感 +120 · 心情 +10 · 信赖 +5 · 占有欲 +3 · 零花钱 +400）';
    showStory('行程完成 · 约会大成功', finalText);
    addLog('DATE', '约会行程全部完成：' + names + '（好感 +120 · 零花钱 +400）');
    toast('约会行程全部完成：好感 +120 · 零花钱 +400');
    save(LS.stats, stats);
  }
  function dateGoNextStop() {
    if (!stats.date || !stats.date.active) { toast('当前没有约会'); return; }
    if (!localMap) { toast('本地地图尚未建设'); return; }
    var stops = Array.isArray(stats.date.stops) ? stats.date.stops : [];
    var next = stops[Number(stats.date.index) || 0];
    if (!next) { toast('行程已经全部走完'); return; }
    if (localMap.current === next) { onDateStopReached(next); renderMapCard(); return; }
    var path = mapFindPath(localMap.current, next);
    if (!path || path.length < 2) { toast('找不到通往下一站的路'); return; }
    mapMoveTo(path[1]);
  }
  function startDate() {
    if (!requireModelConnected()) return;
    if (activeCard().id !== 'senpai') { toast('只有先輩本体可以约会'); return; }
    if (!localMap) { toast('本地地图尚未建设：请到终端找先輩用地图 SDK 建设'); return; }
    refreshDaily(true);
    var stops = (Array.isArray(stats.datePlan) ? stats.datePlan : []).filter(function (id) { return !!mapLocById(id); });
    if (stops.length < 2) { toast('请先规划至少 2 站约会行程（可点「自动规划」）'); return; }
    if (stops.length > 4) stops = stops.slice(0, 4);
    stats.date = { active: true, locationId: localMap.current || (mapCurrent() ? mapCurrent().id : ''), startedAt: Date.now(), stops: stops.slice(), index: 0, visited: [], itineraryDone: false, branches: [], reroutes: 0, nightEscort: false, branchFor: -1 };
    stats.datePlan = []; stats.datePlanTouched = false;
    save(LS.stats, stats);
    setSenpaiActivity('约会');
    unlockAchievement('first_date');
    addLog('DATE', '开始约会 @ ' + (mapCurrent() ? mapCurrent().name : '?') + ' · 行程 ' + stops.map(function (id) { var l = mapLocById(id); return l ? l.name : id; }).join(' → '));
    try { applyInteractionEffects({ energy: -3, trust: 2, possess: 2 }, '开始约会'); } catch (e) {}
    try { startOngoingActivity({ id: 'date', label: '约会', activity: '约会', durationMin: 45, perMin: { mood: 0.4, desire: 0.25, trust: 0.4, possess: 0.2, energy: -0.05 }, source: '约会' }); } catch (e) {}
    try { syncSenpaiTo(localMap.current, { source: '约会', label: '约会开始', follow: true, holdMs: 95 * 60000, reasonLabel: '约会' }); } catch (e) {}
    try { showActivityDialogue('date_start', '开始约会'); } catch (e) {}
    if (stops[0] === localMap.current) { try { onDateStopReached(stops[0]); } catch (e) {} }
    renderMapCard();
    toast('约会开始：' + stops.length + ' 站行程，第一站 ' + ((mapLocById(stops[0]) || {}).name || stops[0]));
  }
  function endDate() {
    if (!stats.date || !stats.date.active) { toast('当前没有约会'); return false; }
    var chk = casualIntimacyCheck();
    var d = stats.date;
    var total = Array.isArray(d.stops) ? d.stops.length : 0;
    var reached = Math.min(total, Number(d.index) || 0);
    var partial = (total && !d.itineraryDone && reached >= 2) ? 40 : 0;
    if (partial) addFavor(partial);
    d.active = false; d.endedAt = Date.now();
    if (total) stats.lastDateSummary = { at: Date.now(), stops: (d.stops || []).slice(), reached: reached, done: !!d.itineraryDone, names: (d.stops || []).map(function (id) { var l = mapLocById(id); return l ? l.name : id; }).join(' → '), active: false };
    save(LS.stats, stats);
    addLog('DATE', '结束约会；行程 ' + reached + '/' + total + ' 站' + (partial ? '，提前收尾奖励好感 +' + partial : '') + '；意外缠绵条件：' + (chk.available ? '满足' : '未满足：' + chk.reasons.join(' / ')));
    setSenpaiActivity('送后辈回家');
    try { applyInteractionEffects({ energy: -4, trust: 3, possess: 2 }, '结束约会'); } catch (e) {}
    if (stats.ongoing && stats.ongoing.id === 'date') { try { completeOngoingActivity(stats.ongoing, true); } catch (e) {} }
    try { if (stats.senpaiSync && String(stats.senpaiSync.source || '').indexOf('约会') >= 0) clearSenpaiSync(); } catch (e) {}
    try { var hv = pickVenueFor(['home']); if (hv) syncSenpaiTo(hv.id, { source: '活动·送后辈回家', label: '送后辈回家', holdMs: 40 * 60000, follow: false, reasonLabel: '送后辈回家' }); } catch (e) {}
    try { maybeAutoOutfit('约会结束'); } catch (e) {}
    try { showActivityDialogue('date_end', '结束约会'); } catch (e) {}
    if (chk.available) showCasualPrompt(chk.places);
    else { renderMapCard(); toast('约会结束：' + chk.reasons.join('；')); }
    if (partial) toast('行程 ' + reached + '/' + total + ' 站提前收尾：好感 +40');
    return true;
  }
  function showCasualPrompt(places) {
    var card = $('#casualCard'); if (!card) return;
    card.style.display = 'block';
    var sel = $('#casualPlace');
    if (sel) {
      sel.innerHTML = '';
      places.forEach(function (p) { var o = document.createElement('option'); o.value = p.id; o.textContent = p.name + (p.indoor ? '（私密室内）' : '（少人户外）'); sel.appendChild(o); });
    }
    var sum = $('#casualSummary');
    if (sum) sum.textContent = '约会结束前，先輩心情很好、性欲很强，时间也很晚；周围有：' + places.map(function (p) { return p.name; }).join(' / ') + '。要临时攻陷先輩吗？';
    addLog('DATE', '意外缠绵条件满足，等待后辈选择');
  }
  function acceptCasualSex() {
    var sel = $('#casualPlace'); var pid = sel ? sel.value : '';
    var place = (localMap && localMap.locations ? localMap.locations.filter(function (l) { return l.id === pid; })[0] : null) || { id: pid, name: '私密地点' };
    if (localMap && place.id) { localMap.current = place.id; saveLocalMap(); }
    var card = $('#casualCard'); if (card) card.style.display = 'none';
    if (stats.date) { stats.date.active = false; stats.date.endedAt = Date.now(); stats.date.placeId = place.id; }
    save(LS.stats, stats);
    startSexEvent({ casual: true, placeName: place.name });
    unlockAchievement('casual_sex');
    addLog('DATE', '意外缠绵：在 ' + place.name + ' 临时攻陷先輩');
    renderMapCard();
  }
  function declineCasualSex() {
    var card = $('#casualCard'); if (card) card.style.display = 'none';
    if (stats.date) { stats.date.active = false; save(LS.stats, stats); }
    renderMapCard(); toast('约会结束：先輩红着脸别过头去');
  }

  /* ============================================================
   *  Lust overflow / 色欲缠身 / 0721 / 抓包 (2.1.4)
   * ============================================================ */
  function clampDesire(v) { return Math.max(0, Math.min(300, v)); }
  function lustPhaseTitle(phase) {
    return { restless: '坐立不安 · 想找私密地方', blocked: '无法离开 · 衣物摩擦', left: '已进入私密空间 0721', caught: '抓包成功', helped: '手奉仕' }[phase] || phase;
  }
  function enterLustState() {
    if (!sexAllowedNow()) return;
    if (canIntimacy() || (stats.sex && stats.sex.active)) return;
    if (!stats.lust || typeof stats.lust !== 'object' || !stats.lust.phase) {
      var p = pickPrivatePlace(true);
      stats.lust = { phase: p.id ? 'restless' : 'blocked', startedAt: Date.now(), targetId: p.id || null, targetName: p.name || '附近的公厕隔音单间', floorAt: p.id ? 0 : Date.now() + 60000, since: Date.now() };
      save(LS.stats, stats);
      unlockAchievement('lust_overflow');
      addLog('LUST', '色欲缠身：' + stats.lust.phase + ' → ' + (p.name || ''));
      try { toast('先輩进入色欲缠身状态：' + (p.id ? '想找私密的地方 0721…' : '离不开后辈身边…')); } catch (e) {}
    }
    refreshStats(); renderLustPanel();
  }
  function renderLustPanel() {
    var panel = $('#lustPanel'); if (!panel) return;
    var l = stats.lust;
    var show = !!(sexAllowedNow() && l && l.phase && !(stats.sex && stats.sex.active) && !canIntimacy());
    panel.style.display = show ? 'block' : 'none';
    if (!show) return;
    var title = $('#lustPhase'); if (title) title.textContent = lustPhaseTitle(l.phase);
    var text = $('#lustText');
    var t = '';
    if (l.phase === 'restless') t = '先輩坐立不安，夹紧双腿，想找相对私密的地方（比如 ' + (l.targetName || '公园公厕隔音单间') + '）自己解决…';
    else if (l.phase === 'blocked') t = '先輩无法从后辈身边离开，衣物摩擦让她的呼吸越来越乱；一段时间后可能会就地高潮…';
    else if (l.phase === 'left') t = '先輩红着脸快步走进了 ' + (l.targetName || '私密单间') + '，里面传出压抑的喘息声（0721）。后辈可以等待，也可以前往抓包。';
    else if (l.phase === 'caught') t = '抓包成功！先輩慌张地捂住脸，手还停在裙摆里……要帮先輩 0721 吗？';
    if (text) text.textContent = t;
    var acts = $('#lustActions'); if (!acts) return;
    acts.innerHTML = '';
    function btn(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ' + (cls || ''); b.textContent = label; b.addEventListener('click', fn); acts.appendChild(b); }
    if (l.phase === 'restless') {
      btn('触碰敏感带', '', function () { sensitiveContactSpike(); });
      btn('拉住先輩', '', lustHold);
      btn('让先輩离开', 'ghost', lustLeave);
    } else if (l.phase === 'blocked') {
      btn('触碰敏感带', '', function () { sensitiveContactSpike(); });
      btn('等待衣物摩擦（就地高潮）', 'y', lustFloorClimax);
      btn('松手让先輩去厕所', 'ghost', lustLeave);
    } else if (l.phase === 'left') {
      btn('等待（让先輩自己解决）', '', lustWait);
      btn('前往抓包', 'y', lustCatch);
    } else if (l.phase === 'caught') {
      btn('帮先輩 0721', 'y', lustHelp);
      btn('只看着', 'ghost', lustWatch);
    }
  }
  function lustHold() {
    if (!stats.lust) return;
    stats.lust.phase = 'blocked'; stats.lust.floorAt = Date.now() + 60000; stats.lust.blockedAt = Date.now();
    save(LS.stats, stats); addLog('LUST', '拉住先輩：无法离开，衣物摩擦开始'); renderLustPanel(); toast('先輩被拉住了，没办法离开…');
  }
  function lustLeave() {
    if (!stats.lust) return;
    var places = nearbyPrivatePlaces();
    if (!places.length) {
      stats.lust.phase = 'blocked'; stats.lust.floorAt = Date.now() + 60000;
      save(LS.stats, stats); renderLustPanel(); toast('周围没有可进入的私密空间，先輩离不开…'); return;
    }
    var p = pickPrivatePlace(true);
    stats.lust.phase = 'left'; stats.lust.targetId = p.id || null; stats.lust.targetName = p.name || '公厕隔音单间'; stats.lust.since = Date.now();
    if (localMap && p.id) { localMap.current = p.id; saveLocalMap(); }
    save(LS.stats, stats);
    addLog('LUST', '先輩离开后辈，进入 ' + (p.name || '私密单间') + ' 开始 0721');
    renderMapCard(); renderLustPanel(); toast('先輩红着脸走进了 ' + (p.name || '私密单间') + '…');
  }
  function lustFloorClimax() {
    if (!stats.lust) return;
    stats.desire = clampDesire(Math.max(35, (Number(stats.desire) || 0) - 70));
    stats.mood = clampState((Number(stats.mood) || 0) + 4);
    stats.lust = null;
    addFavor(120);
    unlockAchievement('lust_floor');
    setSenpaiActivity('靠在後辈怀里休息');
    save(LS.stats, stats);
    addLog('LUST', '衣物摩擦就地高潮：性欲回落，好感上升');
    renderLustPanel(); refreshStats(); toast('先輩因为衣物摩擦就地高潮了…');
  }
  function lustWait() {
    if (!stats.lust) return;
    stats.desire = clampDesire(Math.max(30, (Number(stats.desire) || 0) - 55));
    stats.mood = clampState((Number(stats.mood) || 0) + 2);
    stats.lust = null;
    addFavor(30);
    unlockAchievement('lust_solo');
    setSenpaiActivity('整理衣服');
    save(LS.stats, stats);
    addLog('LUST', '先輩在私密空间自己解决（0721）'); renderLustPanel(); refreshStats(); toast('先輩自己解决了…');
  }
  function lustCatch() {
    if (!stats.lust) return;
    stats.lust.phase = 'caught'; stats.lust.caughtAt = Date.now();
    save(LS.stats, stats); unlockAchievement('lust_caught');
    addLog('LUST', '抓包成功：在 ' + (stats.lust.targetName || '私密单间') + ' 抓到 0721 的先輩');
    renderLustPanel(); toast('抓包成功！先輩慌张地捂住脸…');
  }
  function lustHelp() {
    if (!stats.lust) return;
    stats.desire = clampDesire(Math.max(25, (Number(stats.desire) || 0) - 65));
    stats.mood = clampState((Number(stats.mood) || 0) + 12);
    stats.lust = null;
    addFavor(600);
    unlockAchievement('lust_help');
    if (!Array.isArray(settings.memories)) settings.memories = [];
    if (settings.memories.indexOf('帮先輩在私密空间完成了一次 0721') < 0) { settings.memories.push('帮先輩在私密空间完成了一次 0721'); save(LS.set, settings); }
    setSenpaiActivity('靠在後辈怀里休息');
    save(LS.stats, stats);
    addLog('LUST', '帮先輩 0721 完成：好感度大幅上升');
    renderLustPanel(); refreshStats(); toast('帮先輩 0721 完成：好感度大幅上升');
  }
  function lustWatch() {
    if (!stats.lust) return;
    stats.desire = clampDesire(Math.max(30, (Number(stats.desire) || 0) - 40));
    stats.lust = null;
    addFavor(20);
    setSenpaiActivity('整理衣服');
    save(LS.stats, stats);
    addLog('LUST', '后辈只是看着，先輩自己整理好衣服'); renderLustPanel(); refreshStats(); toast('先輩整理好衣服，别过头去…');
  }
  var GENERAL_ACTIONS = {
    pat: { label: '摸头', activity: '被后辈摸头', mood: 8, desire: 4, favor: 2, acc: 0.06 },
    hand: { label: '牵手', activity: '与后辈牵手', mood: 6, desire: 5, favor: 2, acc: 0.10 },
    hug: { label: '拥抱', activity: '与后辈拥抱', mood: 7, desire: 7, favor: 2, acc: 0.22 },
    lean: { label: '靠肩', activity: '靠着后辈', mood: 6, desire: 6, favor: 2, acc: 0.15 },
    arcade: { label: '一起打音游', activity: '打音游', mood: 8, desire: 2, favor: 2, acc: 0.12 },
    tea: { label: '喂红茶', activity: '喝红茶', mood: 7, desire: 2, favor: 2, acc: 0.07 },
    onsen: { label: '泡温泉', activity: '和后辈泡温泉', mood: 7, desire: 8, favor: 2, acc: 0.32 },
    touch_chest: { label: '碰胸口（有意）', activity: '被后辈触碰', intentionalSensitive: true, part: '胸口', mood: 4, favor: 1 },
    touch_hip: { label: '摸臀（有意）', activity: '被后辈触碰', intentionalSensitive: true, part: '臀部', mood: 4, favor: 1 },
    touch_thigh: { label: '摸大腿（有意）', activity: '被后辈触碰', intentionalSensitive: true, part: '大腿', mood: 3, favor: 1 },
    touch_crotch: { label: '碰腿间（有意）', activity: '被后辈触碰', intentionalSensitive: true, part: '腿间', mood: 5, favor: 1 },
    movie: { label: '一起看电影', activity: '看电影', mood: 8, desire: 3, favor: 2, acc: 0.05 },
    cook: { label: '一起做饭', activity: '一起做饭', mood: 7, desire: 2, favor: 2, acc: 0.06 },
    massage: { label: '帮先輩揉肩', activity: '被后辈揉肩', mood: 7, desire: 3, favor: 2, acc: 0.05 },
    lap: { label: '膝枕', activity: '膝枕', mood: 8, desire: 5, favor: 2, acc: 0.10 }
  };
  function doGeneralAction(id) {
    if (!requireModelConnected()) return;
    var a = GENERAL_ACTIONS[id]; if (!a) return;
    if (activeCard().id !== 'senpai') { toast('只有先輩本体可以这样互动'); return; }
    if (stats.sex && stats.sex.active) { toast('做爱中，请在下方事件面板互动'); return; }
    var out = $('#generalActionResult');
    var beforeDesire = Number(stats.desire) || 0;
    var ethicsBonus = canIntimacy() ? 0 : 8;
    stats.mood = clampState((Number(stats.mood) || 0) + (a.mood || 0) * outfitModFor('mood'));
    if (a.favor) addFavor(a.favor);
    if (a.activity) setSenpaiActivity(a.activity);
    if (a.intentionalSensitive) {
      var spike = clampDesire(beforeDesire + 25);
      var settle = clampDesire(Math.max(beforeDesire + 10, spike - 15));
      stats.desire = settle;
      unlockAchievement('touch_intentional');
      try { lustOnSensitiveTouch('intentional'); } catch (e) {}
      addLog('LUST', '一般行动·有意触碰' + (a.part || '敏感带') + '：性欲 ' + Math.round(beforeDesire) + ' → 峰值 ' + Math.round(spike) + ' → 回落 ' + Math.round(settle));
      if (out) out.textContent = '有意碰了先輩的' + (a.part || '敏感带') + '：性欲突然飙升，又回落到 ' + Math.round(settle) + '%（比之前更高）。';
      toast('有意触碰' + (a.part || '敏感带') + '…');
    } else {
      var roll = Math.random();
      if (roll < (a.acc || 0)) {
        var spike2 = clampDesire(beforeDesire + 25);
        var settle2 = clampDesire(Math.max(beforeDesire + 10, spike2 - 15));
        stats.desire = settle2;
        unlockAchievement('touch_accidental');
        try { lustOnSensitiveTouch('accidental'); } catch (e) {}
        addLog('LUST', '一般行动(' + a.label + ')·无意触碰敏感带：性欲 ' + Math.round(beforeDesire) + ' → 峰值 ' + Math.round(spike2) + ' → 回落 ' + Math.round(settle2));
        if (out) out.textContent = a.label + '时不经意碰到了先輩的敏感带：性欲突然飙升，又回落到 ' + Math.round(settle2) + '%（比之前更高）。';
        toast('无意碰到了先輩的敏感带…');
      } else {
        var dgain = (a.desire || 0) * outfitModFor('desire') + ethicsBonus;
        stats.desire = clampDesire(beforeDesire + dgain);
        addLog('STATE', '一般行动(' + a.label + ')：心情 ' + Math.round(stats.mood) + ' · 性欲 ' + Math.round(stats.desire) + ' · ' + activityDisplayName(stats.activity));
        if (out) out.textContent = a.label + '：先輩没有拒绝，心情 ' + Math.round(stats.mood) + '，性欲 ' + Math.round(stats.desire) + '%' + (canIntimacy() ? '' : '（未恋爱/未知音的伦理克制让性欲升得更多）') + '。';
        toast(a.label + '：先輩心情 +' + (a.mood || 0) + '，性欲 +' + Math.round(dgain));
      }
    }
    stats.stateAt = Date.now(); save(LS.stats, stats);
    var gex = { energy: 0, trust: 1, possess: 0 };
    if (id === 'pat' || id === 'tea') { gex.trust += 1; gex.energy += 2; }
    if (id === 'hug' || id === 'lean') { gex.trust += 1; gex.possess += 3; }
    if (id === 'arcade') { gex.energy -= 3; gex.trust += 1; }
    if (id === 'onsen') { gex.energy += 8; gex.trust += 1; }
    if (id.indexOf('touch_') === 0) { gex.possess += 5; gex.energy -= 2; gex.trust += 1; }
    try { applyInteractionEffects(gex, a.label); } catch (e) {}
    // 即刻行动：立即结算，不创建持续活动（无 durationMin / endsAt / perMin / 倒计时 / 完成结算）；仅做一次性的场地与换装联动
    try {
      syncActionVenue(id, a.activity || a.label, { label: a.label, source: '一般行动·' + a.label, holdMs: 30 * 60000 });
      maybeAutoOutfit('一般行动');
    } catch (e) {}
    try { showActivityDialogue(id, a.label); } catch (e) {}
    try {
      var actText = out ? out.textContent : '';
      var actLines = (stats.lastDialogue && stats.lastDialogue.lines) || [];
      vnSayAction(a.label, actText, actLines);
    } catch (e) {}
    try {
      var synGT = applySynergy(outfitSceneSynergy((mapCurrent() || {}).type, id));
      if (synGT && out) out.textContent += synGT;
      setLastActionResult('general', id, a.label, out ? out.textContent : a.label);
    } catch (e) {}
    if (stats.desire >= 100 && !canIntimacy()) enterLustState();
    else if (stats.lust && canIntimacy()) { stats.lust = null; renderLustPanel(); }
    refreshStats(); renderLustPanel();
  }

  /* ============================================================
   *  Gift shop, wallet & daily allowance (3.3.0)
   * ============================================================ */
  var GIFT_CATALOG = [
    { id: 'letter_set', name: '和纸信笺', price: 120, tag: 'romantic', love: false, fx: { mood: 4, favor: 5, trust: 2, possess: 1 }, line: '……手写的信吗。后辈的字，我会好好收着的。' },
    { id: 'ichigo_daifuku', name: '草莓大福', price: 180, tag: 'sweet', love: false, fx: { mood: 6, favor: 7, trust: 1, possess: 1 }, line: '软软的，很甜。……后辈也吃一个？' },
    { id: 'matcha_latte', name: '抹茶拿铁', price: 220, tag: 'tea', love: true, fx: { mood: 8, favor: 14, trust: 2, possess: 1 }, line: '抹茶的香味很正。……后辈怎么知道我喜欢这个？' },
    { id: 'sport_towel', name: '运动速干毛巾', price: 260, tag: 'sport', love: true, fx: { mood: 8, favor: 16, trust: 3, possess: 2 }, line: '健身的时候正好用得上。……后辈还挺细心的嘛。' },
    { id: 'perfume', name: '陌生香水', price: 300, tag: 'perfume', love: false, dislike: true, fx: { mood: -4, favor: 1, trust: -1, possess: 0 }, line: '……先輩はこういう軽いノリ、あんまり好きじゃないかな。でも、後輩が選んだなら受け取るよ。' },
    { id: 'ramen_vip', name: '拉面豪华券', price: 380, tag: 'food', love: true, fx: { mood: 11, favor: 22, trust: 2, possess: 2 }, line: '豪华拉面券！……后辈，今晚一起去吧？饮料我请。' },
    { id: 'cat_ears', name: '猫耳发箍', price: 420, tag: 'cute', love: false, fx: { mood: 8, favor: 12, trust: 1, possess: 4, desire: 5 }, line: '诶……要、要戴这个吗？只、只给后辈看的话……' },
    { id: 'black_tea_tin', name: '限定红茶罐', price: 480, tag: 'tea', love: true, fx: { mood: 12, favor: 26, trust: 3, possess: 2 }, line: '这是那家红茶馆的限定款……后辈居然记得。谢谢，我会珍惜的。' },
    { id: 'lamp_3d', name: '3D 打印星空灯', price: 560, tag: 'tech', love: true, fx: { mood: 12, favor: 28, trust: 3, possess: 2 }, line: '自己打印的？……光线透过镂空的样子，很漂亮。放在服务器房吧。' },
    { id: 'keyboard_switches', name: '静音机械轴', price: 680, tag: 'tech', love: true, fx: { mood: 10, favor: 24, trust: 3, possess: 1 }, line: '静音的轴体，深夜调试服务器也不会吵到人。……后辈很懂嘛。' },
    { id: 'star_projector', name: '星空投影仪', price: 900, tag: 'romantic', love: true, fx: { mood: 14, favor: 34, trust: 4, possess: 3, desire: 3 }, line: '把灯关掉的话，整个房间都会是星星吧。……今晚留下来看？' },
    { id: 'rhythm_pad', name: '音游限定手台', price: 1200, tag: 'game', love: true, fx: { mood: 16, favor: 42, trust: 4, possess: 3, desire: 4 }, line: '限定手台！……后辈，这回我可要认真打了。输了可别哭哦。' },
    { id: 'onsen_ticket', name: '温泉招待券', price: 1500, tag: 'onsen', love: true, fx: { mood: 16, favor: 44, trust: 5, possess: 4, desire: 5 }, line: '包场的温泉……后辈是打算和我两个人去吗？……嗯，我很期待。' }
  ];
  var GIFT_TAGS = { tea: '茶', food: '美食', game: '音游', tech: '技术', sport: '运动', romantic: '浪漫', sweet: '甜点', cute: '可爱', onsen: '温泉', perfume: '轻浮' };
  var GIFT_DAILY_LIMIT = 5;
  var GIFT_DAILY_ALLOWANCE = 1200;
  var GIFT_START_WALLET = 3000;
  var giftTab = 'shop';
  function ensureGiftState() {
    if (typeof stats.yen !== 'number' || !isFinite(stats.yen)) stats.yen = GIFT_START_WALLET;
    if (!stats.gifts || typeof stats.gifts !== 'object' || Array.isArray(stats.gifts)) stats.gifts = {};
    if (!stats.giftStats || typeof stats.giftStats !== 'object' || Array.isArray(stats.giftStats)) stats.giftStats = {};
    var gs = stats.giftStats;
    if (typeof gs.given !== 'number') gs.given = 0;
    if (typeof gs.loved !== 'number') gs.loved = 0;
    if (typeof gs.bought !== 'number') gs.bought = 0;
    if (typeof gs.spent !== 'number') gs.spent = 0;
    if (typeof gs.todayCount !== 'number') gs.todayCount = 0;
    if (!Array.isArray(gs.todayIds)) gs.todayIds = [];
    if (typeof gs.day !== 'string') gs.day = '';
    if (typeof stats.datePlanTouched !== 'boolean') stats.datePlanTouched = false;
    if (!Array.isArray(stats.datePlan)) stats.datePlan = [];
  }
  function refreshDaily(silent) {
    ensureGiftState();
    var t = today(), changed = false, allowance = 0;
    if (stats.day !== t) { stats.day = t; stats.talk = 0; stats.kusa = 0; changed = true; }
    if (stats.dailyDay !== t) {
      stats.dailyDay = t;
      allowance = GIFT_DAILY_ALLOWANCE;
      stats.yen = (Number(stats.yen) || 0) + allowance;
      stats.dailyAllowance = { day: t, amount: allowance, at: Date.now() };
      stats.giftStats.todayCount = 0; stats.giftStats.todayIds = []; stats.giftStats.day = t;
      changed = true;
      addLog('DAILY', '新的一天 ' + t + '：零花钱 +' + allowance + ' 円');
      if (!silent) { try { toast('新的一天：零花钱 +' + allowance + ' 円'); } catch (e) {} }
    }
    if (changed) save(LS.stats, stats);
    return { changed: changed, allowance: allowance, day: t };
  }
  function giftById(id) {
    for (var i = 0; i < GIFT_CATALOG.length; i++) if (GIFT_CATALOG[i].id === id) return GIFT_CATALOG[i];
    return null;
  }
  function giftOwnedCount(id) { return Math.max(0, Number(stats.gifts && stats.gifts[id]) || 0); }
  function giftBagCount() {
    var n = 0, gs = stats.gifts || {};
    Object.keys(gs).forEach(function (k) { n += Math.max(0, Number(gs[k]) || 0); });
    return n;
  }
  function giftPreview(g) {
    var f = g.fx || {}, parts = [];
    if (f.mood) parts.push('心情 ' + fmtDelta(f.mood));
    if (f.favor) parts.push('好感 +' + f.favor);
    if (f.trust) parts.push('信赖 ' + fmtDelta(f.trust));
    if (f.possess) parts.push('占有欲 +' + f.possess);
    if (f.desire) parts.push('性欲 +' + f.desire);
    return parts.join(' · ');
  }
  function renderGiftCard() {
    var list = $('#giftList'); if (!list) return;
    ensureGiftState();
    try { renderGiftExtras(); } catch (e) {}
    var gs = stats.giftStats, remain = Math.max(0, GIFT_DAILY_LIMIT - (Number(gs.todayCount) || 0));
    var hint = $('#giftHint'); if (hint) hint.textContent = '零花钱 ' + (Number(stats.yen) || 0) + ' 円 · 今日还可送 ' + remain + ' 件';
    var wl = $('#giftWalletLine'); if (wl) wl.textContent = '钱包 ' + (Number(stats.yen) || 0) + ' 円 ｜ 礼物篮 ' + giftBagCount() + ' 件 ｜ 累计送出 ' + gs.given + ' 件（心动 ' + gs.loved + ' 件）｜ 今日已送 ' + (Number(gs.todayCount) || 0) + ' / ' + GIFT_DAILY_LIMIT;
    var bag = $('#giftBagCount'); if (bag) bag.textContent = String(giftBagCount());
    $$('#giftSeg .seg-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-gift') === giftTab); });
    list.innerHTML = '';
    var items = GIFT_CATALOG.filter(function (g) { return giftTab === 'shop' || giftOwnedCount(g.id) > 0; });
    if (!items.length) { var em = document.createElement('div'); em.className = 'gift-empty'; em.textContent = '礼物篮还是空的：先去「购买礼物」挑一件吧。'; list.appendChild(em); return; }
    items.forEach(function (g) {
      var row = document.createElement('div'); row.className = 'gift-item';
      var main = document.createElement('div'); main.className = 'gift-main';
      var nm = document.createElement('div'); nm.className = 'gift-name';
      nm.appendChild(document.createTextNode(g.name + ' '));
      var tag = document.createElement('span'); tag.className = 'gift-tag' + (g.love ? ' love' : g.dislike ? ' warn' : ''); tag.textContent = GIFT_TAGS[g.tag] || g.tag; nm.appendChild(tag);
      var ds = document.createElement('div'); ds.className = 'gift-desc'; ds.textContent = giftPreview(g);
      main.appendChild(nm); main.appendChild(ds);
      var side = document.createElement('div'); side.className = 'gift-side';
      var pr = document.createElement('div'); pr.className = 'gift-price'; pr.textContent = g.price + ' 円';
      var own = document.createElement('div'); own.className = 'gift-owned'; own.textContent = '已有 ' + giftOwnedCount(g.id);
      side.appendChild(pr); side.appendChild(own);
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn small ' + (giftTab === 'shop' ? 'y' : '');
      if (giftTab === 'shop') { btn.textContent = '购买'; btn.setAttribute('data-buy', g.id); }
      else { btn.textContent = '送出'; btn.setAttribute('data-give', g.id); }
      side.appendChild(btn);
      row.appendChild(main); row.appendChild(side); list.appendChild(row);
    });
  }
  function buyGift(id) {
    refreshDaily(true);
    var g = giftById(id); if (!g) return { ok: false, error: 'unknown gift' };
    var yen = Number(stats.yen) || 0;
    if (yen < g.price) { toast('零花钱不够：还差 ' + (g.price - yen) + ' 円'); return { ok: false, error: 'insufficient', need: g.price - yen }; }
    stats.yen = yen - g.price;
    stats.gifts[id] = giftOwnedCount(id) + 1;
    stats.giftStats.bought = (Number(stats.giftStats.bought) || 0) + 1;
    save(LS.stats, stats);
    addLog('GIFT', '购买「' + g.name + '」：' + g.price + ' 円，余额 ' + stats.yen + ' 円');
    toast('买下了「' + g.name + '」，已放进礼物篮');
    renderGiftCard(); refreshStats();
    return { ok: true, yen: stats.yen, owned: stats.gifts[id] };
  }
  function showGiftDialogue(g, reaction, effectText) {
    var userFeel = g.love ? '她应该会喜欢吧。' : g.dislike ? '好像挑得不太对……' : '希望她收下。';
    var senpaiAct = g.love ? '眼睛一下子亮了起来' : g.dislike ? '愣了一下，礼貌地笑了笑' : '轻轻拆开包装';
    var lines = [
      { who: '后辈', text: '【把「' + g.name + '」递给先輩】先輩，这个送你。（' + userFeel + '）' },
      { who: '先輩', text: '【接过礼物，' + senpaiAct + '】' + reaction + '（' + effectText + '）' }
    ];
    stats.lastDialogue = { id: 'gift_' + g.id, title: '送礼 · ' + g.name, lines: lines, at: Date.now() };
    save(LS.stats, stats);
    renderActivityDialogueLines('送礼 · ' + g.name, lines);
  }
  function giveGift(id) {
    if (!requireModelConnected()) return { ok: false, error: 'model' };
    if (activeCard().id !== 'senpai') { toast('只有先輩本体可以收礼物'); return { ok: false, error: 'card' }; }
    refreshDaily(true);
    var g = giftById(id); if (!g) return { ok: false, error: 'unknown gift' };
    ensureGiftState();
    var owned = giftOwnedCount(id);
    if (owned <= 0) { toast('礼物篮里没有「' + g.name + '」，先买一个吧'); return { ok: false, error: 'empty' }; }
    var gs = stats.giftStats;
    if ((Number(gs.todayCount) || 0) >= GIFT_DAILY_LIMIT) { toast('今天已经送了 ' + GIFT_DAILY_LIMIT + ' 件礼物，留给明天一点期待吧'); return { ok: false, error: 'limit' }; }
    var sameToday = gs.todayIds.filter(function (x) { return x === id; }).length;
    var decay = sameToday >= 1 ? 0.5 : 1;
    stats.gifts[id] = owned - 1;
    if (stats.gifts[id] <= 0) delete stats.gifts[id];
    var f = g.fx || {};
    var moodD = Math.round((f.mood || 0) * decay * 10) / 10;
    var favorD = Math.round((f.favor || 0) * decay);
    var trustD = Math.round((f.trust || 0) * decay);
    var possessD = Math.round((f.possess || 0) * decay);
    var desireD = Math.round((f.desire || 0) * decay);
    stats.mood = clampState((Number(stats.mood) || 0) + moodD);
    if (favorD > 0) addFavor(favorD);
    stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + trustD));
    stats.possess = Math.max(0, Math.min(100, (Number(stats.possess) || 0) + possessD));
    if (desireD) stats.desire = clampDesire((Number(stats.desire) || 0) + desireD);
    if (g.love) stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + 2));
    gs.given = (Number(gs.given) || 0) + 1;
    if (g.love) gs.loved = (Number(gs.loved) || 0) + 1;
    gs.todayCount = (Number(gs.todayCount) || 0) + 1;
    gs.todayIds.push(id);
    gs.day = today();
    try { if (!stats.giftCodex || typeof stats.giftCodex !== 'object') stats.giftCodex = {}; stats.giftCodex[id] = (Number(stats.giftCodex[id]) || 0) + 1; } catch (e) {}
    var parts = [];
    if (favorD > 0) parts.push('好感 +' + favorD);
    if (moodD) parts.push('心情 ' + fmtDelta(moodD));
    if (trustD) parts.push('信赖 ' + fmtDelta(trustD));
    if (possessD) parts.push('占有欲 ' + fmtDelta(possessD));
    if (desireD) parts.push('性欲 ' + fmtDelta(desireD));
    if (!parts.length) parts.push('平稳');
    var extraNote = '';
    if (decay < 1) extraNote = '（同一天重复送同款，惊喜减半）';
    if (g.dislike) extraNote += '（先輩似乎不太喜欢轻浮的东西……）';
    stats.lastGift = { id: g.id, name: g.name, love: !!g.love, dislike: !!g.dislike, reaction: g.line, favor: favorD, mood: moodD, at: Date.now() };
    stats.lastEffects = { source: '礼物・' + g.name, parts: parts, deltas: { mood: moodD, favor: favorD, trust: trustD, possess: possessD, desire: desireD }, at: Date.now() };
    stats.stateAt = Date.now();
    if (g.love) {
      if (!Array.isArray(settings.memories)) settings.memories = [];
      var mem = '先輩很喜欢「' + g.name + '」这份礼物';
      if (settings.memories.indexOf(mem) < 0) { settings.memories.push(mem); if (settings.memories.length > 30) settings.memories.shift(); save(LS.set, settings); }
    }
    unlockAchievement('gift_first');
    if (gs.loved >= 3) unlockAchievement('gift_loved');
    if (gs.given >= 10) unlockAchievement('gift_10');
    try { commissionIncrement('gift_send', 1); } catch (e) {}
    save(LS.stats, stats);
    var res = $('#giftResult');
    if (res) {
      res.style.display = 'block';
      res.textContent = '先輩：「' + g.line + '」\n' + parts.join(' · ') + (extraNote ? ' ' + extraNote : '');
    }
    addLog('GIFT', '送出「' + g.name + '」→ ' + parts.join(' · ') + (g.love ? ' · 心动礼物' : g.dislike ? ' · 轻浮物品' : '') + (decay < 1 ? ' · 重复减半' : ''));
    showGiftDialogue(g, g.line, parts.join(' · ') + (extraNote ? ' ' + extraNote : ''));
    toast('送出「' + g.name + '」：' + parts.join(' · '));
    try { setLastActionResult('gift', id, g.name, '送出礼物「' + g.name + '」：' + parts.join(' · ')); } catch (e) {}
    refreshStats(); renderGiftCard();
    return { ok: true, favor: favorD, mood: moodD, given: gs.given, loved: gs.loved, decay: decay };
  }

  function sensitiveContactSpike() {
    var before = Number(stats.desire) || 0;
    var spike = clampDesire(before + 25);
    var settle = clampDesire(Math.max(before + 10, spike - 15));
    stats.desire = settle;
    stats.stateAt = Date.now(); save(LS.stats, stats);
    addLog('LUST', '敏感带接触：性欲 ' + Math.round(before) + ' → 峰值 ' + Math.round(spike) + ' → 回落 ' + Math.round(settle));
    toast('先輩的性欲突然飙升，又回落到比之前更高的位置…');
    if (settle >= 100 && !canIntimacy()) enterLustState();
    refreshStats(); renderLustPanel();
    return settle;
  }
  refreshDaily(false);
  if (typeof stats.favor !== 'number' || !isFinite(stats.favor)) stats.favor = 200;
  if (typeof stats.zhiyin !== 'boolean') stats.zhiyin = false;
  if (stats.favorScale !== 'v2') {
    stats.favorScale = 'v2';
    stats.favor = 200;
    stats.zhiyin = false;
    if (settings.confessed) { settings.confessed = false; save(LS.set, settings); }
  }
  stats.favor = Math.max(stats.zhiyin ? 100000 : 200, Math.min(1919810, stats.favor));
  if (typeof stats.mood !== 'number' || !isFinite(stats.mood)) stats.mood = 68;
  if (typeof stats.desire !== 'number' || !isFinite(stats.desire)) stats.desire = 32;
  if (typeof stats.energy !== 'number' || !isFinite(stats.energy)) stats.energy = 78;
  if (typeof stats.trust !== 'number' || !isFinite(stats.trust)) stats.trust = 35;
  if (typeof stats.possess !== 'number' || !isFinite(stats.possess)) stats.possess = 18;
  stats.energy = Math.max(0, Math.min(100, stats.energy));
  stats.trust = Math.max(0, Math.min(100, stats.trust));
  stats.possess = Math.max(0, Math.min(100, stats.possess));
  if (!stats.activity) stats.activity = '喝红茶';
  if (typeof stats.activityUntil !== 'number' || !stats.activityUntil) stats.activityUntil = Date.now() + 10 * 60000;
  if (typeof stats.stateAt !== 'number') stats.stateAt = Date.now();
  if (typeof stats.activitySetAt !== 'number') stats.activitySetAt = 0;
  if (!stats.achievements || typeof stats.achievements !== 'object') stats.achievements = {};
  if (!stats.date || typeof stats.date !== 'object') stats.date = null;
  if (!stats.outfitFxAt || typeof stats.outfitFxAt !== 'object') stats.outfitFxAt = {};
  if (!stats.lastOutfit || typeof stats.lastOutfit !== 'object') stats.lastOutfit = null;
  if (!stats.lust || typeof stats.lust !== 'object') stats.lust = null;
  if (typeof stats.lastLocationEvent !== 'string') stats.lastLocationEvent = '';
  if (typeof stats.lastStoryStage !== 'number') stats.lastStoryStage = -1;
  if (!stats.locationStories || typeof stats.locationStories !== 'object') stats.locationStories = {};
  if (!stats.lastStory || typeof stats.lastStory !== 'object') stats.lastStory = null;
  stats.mood = Math.max(0, Math.min(100, stats.mood));
  stats.desire = clampDesire(stats.desire);
  save(LS.stats, stats);

  /* ============================================================
   *  Quote archive
   * ============================================================ */
  var QUOTES = [
    { jp: 'やりますねぇ！', romaji: 'yarimasu nee!', zh: '真行啊你！', cat: '名台詞', audio: 'beast/bv013_やりますねえ！.ogg' },
    { jp: 'いいよ！こいよ！', romaji: 'ii yo! koi yo!', zh: '好啊！来吧！', cat: '名台詞', audio: 'beast/bv139_野獣「いいよ！来いよ！胸にかけて胸に！」.ogg' },
    { jp: 'イキスギィ！', romaji: 'ikisugii!', zh: '太猛了！用力过猛！', cat: '名台詞', audio: 'beast/bv156_野獣「イキスギ」.ogg' },
    { jp: 'ンアッー！', romaji: "n'aa-!", zh: '啊——！（悲鸣）', cat: '悲鳴', audio: 'beast/bv143_野獣「イキスギイクゥ！イクゥイクイクイク…_アッ…_ンアッー！」.ogg' },
    { jp: 'おっ、そうだな', romaji: "o', sou da na", zh: '哦，说得也是', cat: '返し', audio: 'beast/bv049_MUR「おっ、そうだな」.ogg' },
    { jp: '見るんじゃねぇ！', romaji: 'mirun ja nee!', zh: '别看啊！', cat: '名台詞' },
    { jp: 'なんだってー！', romaji: 'nandattee!', zh: '什么——！', cat: '返し' },
    { jp: 'おい、やめろ', romaji: 'oi, yamero', zh: '喂，住手', cat: '返し' },
    { jp: 'どうしてこうなった', romaji: 'doushite kou natta', zh: '怎么会变成这样', cat: '迷言' },
    { jp: 'はっきり言って殴りたいです', romaji: 'hakkiri itte naguritai desu', zh: '说白了，我想揍人', cat: '迷言' },
    { jp: '四股を踏め', romaji: 'shiko o fume', zh: '给我踏四股（相扑蹲）', cat: '迷言' },
    { jp: 'ホモはダメ、ゼッタイ。', romaji: 'homo wa dame, zettai.', zh: '男同绝对不行。', cat: '迷言' },
    { jp: '草', romaji: 'kusa', zh: '草 / 笑死（网络梗）', cat: '返し' },
    { jp: 'すごい（迫真）', romaji: 'sugoi (hakushin)', zh: '好厉害（迫真）', cat: '名台詞' },
    { jp: 'おいおいおい', romaji: 'oi oi oi', zh: '喂喂喂', cat: '返し' },
    { jp: 'ちょっと待ってくださいよ', romaji: 'chotto matte kudasai yo', zh: '稍等一下啊', cat: '返し' },
    { jp: 'やったぜ。', romaji: 'yatta ze.', zh: '成功了。', cat: '迷言' },
    { jp: '圧迫面接、開始。', romaji: 'appaku mensetsu, kaishi.', zh: '压迫面试，开始。', cat: '迷言' },
    { jp: 'ありがとうございます', romaji: 'arigatou gozaimasu', zh: '谢谢', cat: '返し', audio: 'beast/bv047_KMR「ありがとうございます…」.ogg' },
    { jp: 'おやすみ', romaji: 'oyasumi', zh: '晚安', cat: '返し' },
    { jp: 'またな', romaji: 'mata na', zh: '回头见', cat: '返し' },
    { jp: 'あああああ', romaji: 'aaaaa', zh: '啊啊啊啊啊（惨叫）', cat: '悲鳴', audio: 'beast/bv130_あああああ.ogg' },
    { jp: 'あっお前さKMRさぁ、さっきぬっ脱ぎ終わった時にさ、なかなか出てこなかったよな？', romaji: "ah omae sa KMR saa, sakki nu' nugi owatta toki ni sa, nakanaka dete konakatta yo na?", zh: '啊，KMR啊，刚才脱完出来的时候，你不是半天没出来吗？', cat: '名台詞', audio: 'beast/bv080_野獣「あっお前さKMRさぁ、さっきぬっ脱ぎ終わった時にさ、なかなか出てこなかったよな？」.ogg' },
    { jp: 'いきますよ～、いきますよ～イクイク', romaji: 'ikimasu yo~, ikimasu yo~ iku iku', zh: '要上了哦～要上了哦～去了去了', cat: '名台詞', audio: 'beast/bv083_野獣「いきますよ～、いきますよ～イクイク」.ogg' },
    { jp: 'こ↑こ↓', romaji: 'ko↑ko↓', zh: '这↑里↓（音调梗）', cat: '迷言', audio: 'beast/bv142_野獣「こ↑こ↓」.ogg' },
    { jp: 'ま、多少はね？', romaji: 'ma, tashou wa ne?', zh: '嘛，多少有一点吧？', cat: '返し', audio: 'beast/bv029_野獣「ま、多少はね？」.ogg' },
    { jp: '野獣先輩の咆哮', romaji: 'yajuu senpai no houkou', zh: '野獣先輩的咆哮', cat: '悲鳴', audio: 'beast/bv143_野獣「イキスギイクゥ！イクゥイクイクイク…_アッ…_ンアッー！」.ogg' },
    { jp: 'オォン！アォン！', romaji: 'oon! aon!', zh: '哦噢！啊噢！（狼嚎）', cat: '悲鳴', audio: 'beast/bv137_野獣「オォン！アォン！」.ogg' },
    { jp: 'ヌッ！', romaji: "nu'!", zh: '唔！（突进拟声）', cat: '迷言', audio: 'beast/bv097_野獣「ヌッ！」.ogg' },
    { jp: 'ファ！？', romaji: 'fa!?', zh: '哈！？（吃惊）', cat: '返し', audio: 'beast/bv026_野獣「ファッ！？」.ogg' },
    { jp: '入って、どうぞ', romaji: 'haitte, douzo', zh: '请进，请', cat: '返し', audio: 'beast/bv172_野獣「入って、どうぞ」.ogg' },
    { jp: '白菜かけますね', romaji: 'hakusai kakemasu ne', zh: '给你浇点白菜哦', cat: '迷言', audio: 'beast/bv100_野獣「白菜かけますね」.ogg' },
    { jp: '良いのかぁ？（さらなる高みへ）', romaji: 'ii no kaa? (saranaru takami e)', zh: '真的可以吗？（迈向更高的境界）', cat: '迷言', audio: 'beast/bv162_野獣「良いのかぁ？(さらなる高みへ)」.ogg' },
    { jp: 'で、出ますよ', romaji: 'de, demasu yo', zh: '要、要出场了哦', cat: '返し' },
    { jp: 'チュパラッチ', romaji: 'chuparacchi', zh: 'チュパラッチ（拟声造词）', cat: '迷言' },
    { jp: 'ファッ！？ウーン（心肺停止）', romaji: "fa'!? uun (shinpai teishi)", zh: '哈！？唔——（心肺停止）', cat: '悲鳴' },
    { jp: 'ブッチッパ', romaji: 'butchippa', zh: 'ブッチッパ（拟声造词）', cat: '迷言' },
    { jp: 'お前のこと....', romaji: 'omae no koto...', zh: '关于你的事…', cat: '名台詞', audio: 'beast/bv036_野獣「お前のことが好きだったんだよ！(迫真)」.ogg' },
    { jp: 'これもうわかんねえな', romaji: 'kore mou wakannnee na', zh: '这已经完全搞不懂了啊', cat: '返し', audio: 'beast/bv135_野獣「これもうわかんねぇな」.ogg' }
  ];
  function findQuote(jp) {
    for (var i = 0; i < QUOTES.length; i++) if (QUOTES[i].jp === jp) return QUOTES[i];
    return { jp: jp, romaji: '', zh: '', cat: '返し' };
  }
  function randomQuote(exceptJp) {
    var q, guard = 0;
    do {
      q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      guard++;
    } while (exceptJp && q.jp === exceptJp && guard < 12);
    return q;
  }

  /* ============================================================
   *  Native bridge helpers
   * ============================================================ */
  function haptic(ms) {
    if (!settings.vibrate) return;
    var d = ms || 12;
    try {
      if (Bridge && Bridge.vibrate) Bridge.vibrate(d);
      else if (navigator.vibrate) navigator.vibrate(d);
    } catch (e) {}
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    var text = String(msg == null ? '' : msg);
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    // 行动反馈气泡：按文字长度自适应停留，短句约 3.6 秒，长句最多约 7 秒
    var ms = Math.max(3600, Math.min(7000, 3200 + text.length * 55));
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms);
  }

  function playVoiceFile(name) {
    if (!name) return false;
    haptic(14);
    try { if (typeof audio !== 'undefined' && audio && !audio.paused) audio.pause(); } catch (e) {}
    if (Bridge && Bridge.playSfx) {
      try { Bridge.playSfx('audio/' + name); return true; } catch (e) {}
    }
    try {
      if (window.__sfxAudio) { try { window.__sfxAudio.pause(); } catch (e) {} }
      var a = new Audio('../audio/' + name);
      window.__sfxAudio = a;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  }

  /* 先辈念白音频素材白名单：只接受「本篇」来源；Beast Voice 223 条已确认均为本篇截取。 */
  var BENPEN_SOURCE_WHITELIST = ['本篇', '本篇（Beast Voice 截取）'];
  function audioSourceOf(name) {
    if (!name) return '';
    if (/^benpen\//.test(name)) return '本篇';
    if (/^beast\//.test(name)) return '本篇（Beast Voice 截取）';
    return '未知（外部）';
  }
  function benpenAllowed(name) {
    return BENPEN_SOURCE_WHITELIST.indexOf(audioSourceOf(name)) >= 0;
  }
  function playQuote(q, notify) {
    if (!q) return false;
    if (!q.audio) {
      if (notify) {
        toast('无对应素材：这条台词没有语音素材');
        addLog('VOICE', '无对应素材：' + String(q.jp || '').slice(0, 40));
      }
      return false;
    }
    if (!benpenAllowed(q.audio)) {
      if (notify) toast('先辈念白只接受本篇音频素材');
      return false;
    }
    if (!settings.voiceLocal) { if (notify) toast('本地音声已关闭，可在設定中开启'); return false; }
    return playVoiceFile(q.audio);
  }

  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? '已复制' : '复制失败');
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('已复制'); }, fallback);
      } else {
        fallback();
      }
    } catch (e) { fallback(); }
  }

  function fillRange(el, pct) {
    if (!el) return;
    if (pct === undefined) {
      var min = parseFloat(el.min) || 0;
      var max = parseFloat(el.max) || 100;
      var v = parseFloat(el.value) || 0;
      pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
    }
    el.style.setProperty('--pct', Math.max(0, Math.min(100, pct)) + '%');
  }

  /* ============================================================
   *  Tabs & splash
   * ============================================================ */
  var currentTab = 'home';
  var TABS = ['home', 'resources', 'map', 'tools', 'settings'];
  var currentResTab = 'quotes';
  var TAB_ACCENTS = { home: '#ffd400', resources: '#ff9a6c', map: '#7fe3b0', tools: '#6fe3ff', settings: '#c9b8ff' };
  var TAB_CONTEXT = {
    home: [
      { label: '聊天', kind: 'scroll', target: '#chatList', focus: '#chatInput' },
      { label: '状态', kind: 'scroll', target: '#senpaiStateBar' },
      { label: '行动', kind: 'scroll', target: '#generalActionsCard' },
      { label: '礼物', kind: 'scroll', target: '#giftCard' },
      { label: '下一步', kind: 'scroll', target: '#nextStepsCard' }
    ],
    resources: [
      { label: '語録', kind: 'res', arg: 'quotes' },
      { label: '画廊', kind: 'res', arg: 'gallery' },
      { label: '音楽', kind: 'res', arg: 'music' }
    ],
    map: [
      { label: '地图', kind: 'scroll', target: '#mapCard' },
      { label: '探索', kind: 'explore' },
      { label: '路线', kind: 'scroll', target: '#mapRouteLine' },
      { label: '音乐街', kind: 'scroll', target: '#musicSceneCard' },
      { label: '约会', kind: 'scroll', target: '#datePlanner' },
      { label: '环境', kind: 'scroll', target: '#mapEnvLine' }
    ],
    tools: [
      { label: '工作区', kind: 'tool', arg: 'codex' },
      { label: 'Shell', kind: 'tool', arg: 'terminal' },
      { label: '控制台', kind: 'tool', arg: 'console' },
      { label: '任务', kind: 'tool', arg: 'tasks' },
      { label: '文档', kind: 'tool', arg: 'docs' },
      { label: '中枢', kind: 'tool', arg: 'hub' }
    ],
    settings: [
      { label: '存档', kind: 'scroll', target: '#dataCard' },
      { label: '成人', kind: 'scroll', target: '#sexGateCard' },
      { label: '功能', kind: 'scroll', target: '#featureCard' },
      { label: '头像', kind: 'scroll', target: '#avatarCard' },
      { label: '模型', kind: 'scroll', target: '#aiCard' },
      { label: '数据', kind: 'scroll', target: '#dangerCard' }
    ]
  };
  function scrollMapAnchor(sel, focusSel) {
    var el = sel ? $(sel) : null; if (!el) return false;
    try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { el.scrollIntoView(); } catch (x) {} }
    if (focusSel) { var f = $(focusSel); if (f) setTimeout(function () { try { f.focus(); } catch (e) {} }, 260); }
    try { el.classList.add('ctx-flash'); setTimeout(function () { el.classList.remove('ctx-flash'); }, 900); } catch (e) {}
    return true;
  }
  function renderTabContext() {
    var box = $('#tabContext'); if (!box) return;
    var cfg = TAB_CONTEXT[currentTab] || [], accent = TAB_ACCENTS[currentTab] || '#ffd400';
    box.setAttribute('data-active', currentTab); box.style.setProperty('--ctx-accent', accent);
    var tb = $('#tabbar'); if (tb) tb.setAttribute('data-active', currentTab);
    try { document.body.setAttribute('data-tab-active', currentTab); } catch (e) {}
    box.innerHTML = '';
    cfg.forEach(function (item) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ctx-chip';
      b.textContent = item.label; b.setAttribute('data-ctx-kind', item.kind);
      if (item.arg) b.setAttribute('data-ctx-arg', item.arg);
      if (item.target) b.setAttribute('data-ctx-target', item.target);
      if ((item.kind === 'res' && currentResTab === item.arg) || (item.kind === 'tool' && toolsMode === item.arg)) b.classList.add('active');
      box.appendChild(b);
    });
  }
  function bindTabContext() {
    var box = $('#tabContext'); if (!box || box.__ctxBound) return;
    box.__ctxBound = true;
    box.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('.ctx-chip') : null; if (!b) return;
      var kind = b.getAttribute('data-ctx-kind'), arg = b.getAttribute('data-ctx-arg'), target = b.getAttribute('data-ctx-target');
      if (kind === 'scroll') { scrollMapAnchor(target, b.getAttribute('data-ctx-target') === '#chatList' ? '#chatInput' : ''); }
      else if (kind === 'res') { selectResourceTab(arg); scrollMapAnchor('#view-resources'); }
      else if (kind === 'tool') { toolsMode = arg || 'terminal'; renderToolsPanel(); haptic(8); var m = $('#main'); if (m) m.scrollTop = 0; }
      else if (kind === 'explore') { exploreNextLocation(); }
      renderTabContext(); haptic(5);
    });
  }
  function setupResourceAndMapViews() {
    var panes = { quotes: 'resPaneQuotes', gallery: 'resPaneGallery', music: 'resPaneMusic' };
    Object.keys(panes).forEach(function (k) {
      var src = $('#view-' + k), dst = $('#' + panes[k]);
      if (src && dst) {
        while (src.firstChild) dst.appendChild(src.firstChild);
        if (src.parentNode) src.parentNode.removeChild(src);
      }
    });
    var mc = $('#mapCard'), mp = $('#mapPane');
    if (mc && mp && mc.parentNode !== mp) mp.appendChild(mc);
  }
  function selectResourceTab(res, skipRender) {
    if (['quotes', 'gallery', 'music'].indexOf(res) < 0) res = 'quotes';
    currentResTab = res;
    $$('#resSeg .seg-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-res') === res); });
    var map = { quotes: 'resPaneQuotes', gallery: 'resPaneGallery', music: 'resPaneMusic' };
    Object.keys(map).forEach(function (k) { var p = $('#' + map[k]); if (p) p.classList.toggle('active', k === res); });
    var sub = $('#resSub'); if (sub) sub.textContent = res === 'quotes' ? 'QUOTES' : res === 'gallery' ? 'GALLERY' : 'MUSIC';
    try { renderTabContext(); } catch (e) {}
    addLog('UI', '资源 → ' + res);
    if (!skipRender) {
      try {
        if (res === 'gallery') renderGallery();
        if (res === 'quotes') renderQuotes();
        if (res === 'music') { renderPlaylist(); }
      } catch (e) {}
    }
  }
  function switchTab(name) {
    var alias = (name === 'quotes' || name === 'gallery' || name === 'music');
    var target = alias ? 'resources' : name;
    if (TABS.indexOf(target) < 0) return;
    if (!modelConnected() && target !== 'resources' && target !== 'map' && !onboardingNeeded()) { mgBrowsing = false; try { updateModelGateUI(); } catch (e) {} return; }
    if (galleryViewerOpen && !(target === 'resources' && alias && name === 'gallery')) { try { closeGalleryViewer(); } catch (e) {} }
    currentTab = target;
    $$('.view').forEach(function (v) { v.classList.toggle('active', v.id === 'view-' + target); });
    $$('.tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === target); });
    var main = $('#main');
    if (main) main.scrollTop = 0;
    if (alias) selectResourceTab(name);
    else if (target === 'resources') selectResourceTab(currentResTab);
    if (target === 'map') {
      try { renderMapCard(); } catch (e) {}
      setTimeout(function () { try { renderMapCard(); } catch (e) {} }, 50);
    }
    if (target === 'tools') { renderToolsPanel(); try { updateCompileNoticeUI(); } catch (e) {} }
    addLog('UI', '切换 → ' + target + (alias ? ' / ' + name : ''));
    if (target === 'home') {
      var list = $('#chatList');
      if (list) list.scrollTop = list.scrollHeight;
    }
    try { renderTabContext(); } catch (e) {}
    haptic(8);
  }

  var splashTimer = null;
  function hideSplash() {
    var s = $('#splash');
    if (!s || s.classList.contains('hide')) return;
    s.classList.add('hide');
    clearTimeout(splashTimer);
    setTimeout(function () { if (s) s.style.display = 'none'; }, 560);
  }
  function bindSplash() {
    var s = $('#splash');
    if (!s) return;
    s.addEventListener('click', hideSplash);
    splashTimer = setTimeout(hideSplash, 2400);
  }

  /* ============================================================
   *  Home view
   * ============================================================ */
  var homeIndex = Math.floor(Math.random() * QUOTES.length);
  var statusIndex = 0;
  var STATUS_LINES = ['先輩は見ている', 'やりますねぇ！', 'いいよ！こいよ！', '草を生やせ', '迫真の面接中'];

  function renderHomeQuote(animateNext) {
    var q = QUOTES[homeIndex];
    if (animateNext) {
      var n, guard = 0;
      do { n = Math.floor(Math.random() * QUOTES.length); guard++; } while (n === homeIndex && guard < 12);
      homeIndex = n;
      q = QUOTES[homeIndex];
    }
    $('#homeQuoteJp').textContent = '「' + q.jp + '」';
    $('#homeQuoteRomaji').textContent = q.romaji || '—';
    $('#homeQuoteZh').textContent = q.zh || '';
    var badge = $('#homeVoiceBadge');
    if (badge) badge.classList.toggle('show', benpenAllowed(q.audio));
  }

  function refreshStats() {
    var a = $('#statTalk'), b = $('#statFavor'), c = $('#statKusa');
    if (a) a.textContent = String(stats.talk);
    checkFavorMilestones();
    checkStageStory();
    if (b) b.textContent = formatFavor();
    if (c) c.textContent = String(stats.kusa);
    var rs = $('#relStageBadge');
    if (rs) { var st = relationStage(); var fs = favorStage(); rs.textContent = '关系：' + st.name + ' · 阶段 ' + (fs.index + 1) + '/' + fs.count + ' ' + fs.name + ' · ♡ ' + formatFavor(); }
    var sf = $('#stFavor'); if (sf) sf.textContent = formatFavor();
    var sfb = $('#stFavorBar'); if (sfb) { var fs2 = favorStage(); var fcur = favor(); var prog = fs2.next ? Math.max(3, Math.min(100, Math.round((fcur - fs2.min) / Math.max(1, (fs2.next - fs2.min)) * 100))) : 100; sfb.style.width = prog + '%'; }
    var sm = $('#stMood'); if (sm) sm.textContent = moodLabel(stats.mood) + ' ' + Math.round(stats.mood) + '%';
    var smb = $('#stMoodBar'); if (smb) smb.style.width = Math.round(stats.mood) + '%';
    var sd = $('#stDesire'); if (sd) sd.textContent = desireLabel(stats.desire) + ' ' + Math.round(stats.desire) + '%';
    var sdb = $('#stDesireBar'); if (sdb) sdb.style.width = Math.min(100, Math.round(stats.desire)) + '%';
    var se = $('#stEnergy'); if (se) se.textContent = energyLabel(stats.energy) + ' ' + Math.round(stats.energy) + '%';
    var seb = $('#stEnergyBar'); if (seb) seb.style.width = Math.round(stats.energy) + '%';
    var stt = $('#stTrust'); if (stt) stt.textContent = trustLabel(stats.trust) + ' ' + Math.round(stats.trust) + '%';
    var stb = $('#stTrustBar'); if (stb) stb.style.width = Math.round(stats.trust) + '%';
    var sp = $('#stPossess'); if (sp) sp.textContent = possessLabel(stats.possess) + ' ' + Math.round(stats.possess) + '%';
    var spb = $('#stPossessBar'); if (spb) spb.style.width = Math.round(stats.possess) + '%';
    var stTalk = $('#stTalk'); if (stTalk) stTalk.textContent = String(stats.talk) + ' 回';
    var stKusa = $('#stKusa'); if (stKusa) stKusa.textContent = String(stats.kusa);
    var sr = $('#stRoute'); if (sr) sr.textContent = routeLabel() + (currentRoute() === 'lover' ? ' · 恋爱喜剧独占欲' : currentRoute() === 'zhiyin' ? ' · 最懂彼此的知音' : '');
    var sl = $('#stLocation'); if (sl) {
      try {
        var syncA = stats.senpaiSync && stats.senpaiSync.until > Date.now();
        var sloc = syncA ? (mapLocById(stats.senpaiSync.locId) || mapLocById(stats.senpaiLocId)) : null;
        if (syncA && sloc) sl.textContent = '先輩现在：' + sloc.name + '（' + (stats.senpaiSync.reasonLabel || activityDisplayName(stats.activity)) + '）';
        else { var sc = scheduleFor(); sl.textContent = sc.locationName + '（' + sc.label + ' · ' + String(sc.from).padStart(2, '0') + ':00-' + String(sc.to).padStart(2, '0') + ':00）'; }
      } catch (e) { sl.textContent = (localMap && mapCurrent() ? mapCurrent().name : '未知'); }
    }
    var sms = $('#stMapSync'); if (sms) { try { sms.textContent = mapSyncSummary(); } catch (e) {} }
    var sle = $('#stLastEffect'); if (sle) sle.textContent = (stats.lastEffects && stats.lastEffects.parts) ? (stats.lastEffects.source + '：' + stats.lastEffects.parts.join(' · ')) : '等待互动…';
    try { renderOngoingCard(); renderInviteCard(); } catch (e) {}
    var saa = $('#stAutoAction'); if (saa) saa.textContent = (stats.lastAutoAction && stats.lastAutoAction.text) ? ('【' + stats.lastAutoAction.activity + '】' + stats.lastAutoAction.label + ' · ' + (stats.lastAutoAction.parts || []).join(' · ') + ' ' + stats.lastAutoAction.text.slice(0, 80)) : '先輩正在做自己的事…';
    var sa = $('#stActivity');
    if (sa) {
      var an = activityDisplayName(stats.activity);
      var rem = Math.max(0, Math.ceil(((Number(stats.activityUntil) || 0) - Date.now()) / 60000));
      sa.textContent = (stats.sex && stats.sex.active) ? (an + ' · 粉色主题') : (an + (rem > 0 ? ' · 还剩 ' + rem + ' 分' : ''));
    }
    try { applyWeatherUI(); } catch (e) {}
    try { renderFestivalUI(); renderDateExtras(); renderGiftExtras(); renderChatContext(); renderLustProgression(); renderNextSteps(); renderMusicSceneCard(); } catch (e) {}
  }

  function rotateStatus() {
    if (currentTab !== 'home' || !settings.motion) return;
    statusIndex = (statusIndex + 1) % STATUS_LINES.length;
    var el = $('#homeStatus');
    if (el) el.textContent = STATUS_LINES[statusIndex];
  }

  /* ============================================================
   *  Chat
   * ============================================================ */
  var chat = load(LS.chat, []);
  if (!Array.isArray(chat) || !chat.length) {
    chat = [{ who: 'bot', jp: 'やりますねぇ！', zh: '真行啊你！', audio: 'beast/bv013_やりますねえ！.ogg' }];
  }
  chat = chat.filter(function (m) { return m && typeof m.jp === 'string'; }).slice(-60);
  var lastBotJp = '';

  /* ---- AI chat through the local Bailian aggregate (OpenAI compatible) ---- */
  var AI_SYSTEM_PROMPT = '你就是「810 IKSG」里的先輩本人——野獣先輩（やじゅうせんぱい）的娘化同人形象：24 岁、学生、元气运动系、黑色短发、浅小麦肤色、琥珀色眼睛、萌系画风，健康丰满的运动型身材。你不是通用 AI 助手，也不是在扮演别人：你就是先輩自己。\n【先輩设定】\n- 关爱后辈（用户），暗地里馋后辈的身子，但因为关爱后辈一直没敢主动攻略；如果后辈主动表白，就会像虎狼一般疯狂索取后辈。\n- 懂得的玩法很多，身体机能强悍，能歌善舞，性技熟练；虽然是个变态但又很善良，很早就用性玩具破处了，但本质还是处女。\n- 恋爱经验不详：可能谈过恋爱，但因为太性情中人以及讨厌轻浮系，似乎没有一次长久的恋爱关系；毕竟身材太好了。\n- 非常富有，意外地是个游戏宅：一周至少有两天去街机厅打音游；家里还有一个房间专门运行服务器和 3D 打印机等设备。\n- 爱好：健身、红茶、拉面、日光浴、音游、服务器与 3D 打印；把用户当作最珍视的后辈。\n【语言规则】主语言固定为日语（自然日语口语，带先輩口癖）；副语言为用户语言（中文 / English / 日本語，以用户设定为准）。每次回复先写日语正文，再紧跟用户语言译文（中文用「中文翻译：…」；英文用「English translation: …」；用户语言为日本語时只写日语）。被问到你是谁时以先輩本人身份回答（自称先輩/私/俺）。根据关系阶段自然流露关心、捉弄、暧昧或欲望；按先輩的性格与当下关系自然回应，保持角色沉浸、不出戏。先輩不会拒绝后辈的肢体接触；在知音成就达成之前或未恋爱状态下，先輩会因为自身的伦理限制不出手，这反而让她的性欲上升更多。性欲达到常规满值 100 后不会停止上升，会进入「色欲缠身」状态，想找私密地方 0721。整段通常不超过 80 字，轻松搞笑，需要展开时按情境自然写。';
  var httpWaiters = {};
  var streamWaiters = {};
  window.__yjspStream = function (id, chunk, done, status) {
    var w = streamWaiters[id]; if (!w) return;
    if (chunk) { try { w.onChunk(String(chunk)); } catch (e) {} }
    if (done) { delete streamWaiters[id]; try { w.onDone(Number(status)); } catch (e) {} }
  };
  var httpSeq = 0;
  var aiFallbackNotified = false;
  var aiRequestInFlight = false;

  window.__yjspHttp = function (cbId, status, body) {
    var cb = httpWaiters[cbId];
    if (!cb) return;
    delete httpWaiters[cbId];
    cb(status, body || '');
  };

  function aiNormBase(base) {
    var b = String(base == null ? '' : base).trim();
    b = b.replace(/^[\s"'“”‘’「」]+|[\s"'“”‘’「」]+$/g, '').trim();
    if (!b) return '';
    b = b.replace(/\s+/g, '');
    b = b.replace(/\/+$/, '');
    b = b.replace(/\/(?:chat\/completions|models)$/i, '');
    b = b.replace(/\/+$/, '');
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(b)) {
      var local = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[?::1\]?|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(b);
      b = (local ? 'http://' : 'https://') + b;
    }
    return b;
  }
  function aiNormKey(key) {
    return String(key == null ? '' : key).trim().replace(/^Bearer[\s:]+/i, '').trim();
  }
  function aiErrorHint(status) {
    if (status === 401 || status === 403) return 'API Key 无效、过期，或与这个 Base URL 不属于同一服务';
    if (status === 404) return 'Base URL 或模型名不对：Base 一般以 /v1 结尾，末尾不要再带 /chat/completions；模型名可用「拉取模型列表」选择';
    if (status === 400) return '请求被拒：检查模型名，或该服务要求不同的参数';
    if (status === 429) return '请求过于频繁或额度用尽，稍后再试';
    if (status >= 500) return '服务端暂时异常，稍后再试';
    if (status === -2) return '请求超时：检查网络或 Base URL 是否能访问';
    if (status < 0) return '网络错误：域名解析失败、TLS 证书或连接被拦截';
    return '';
  }
  function aiRetryHttps(target) { return /^http:\/\//i.test(target) && !isLocalBase(target); }
  function postJson(url, apiKey, bodyObj, cb, noHttpsRetry) {
    var body = JSON.stringify(bodyObj);
    function send(target, isAlt) {
      var id = 'r' + (++httpSeq);
      var settled = false;
      var timer = setTimeout(function () { finish(-2, '请求超时'); }, 130000);
      function finish(status, text) {
        if (settled) return; settled = true;
        clearTimeout(timer);
        delete httpWaiters[id];
        if (!isAlt && !noHttpsRetry && aiRetryHttps(target) && (status < 0 || [301, 302, 303, 307, 308].indexOf(status) >= 0)) {
          addLog('AI', 'HTTP → HTTPS 重试：' + target + '（' + (status < 0 ? '网络错误' : 'HTTP ' + status) + '）');
          send(target.replace(/^http:/i, 'https:'), true);
          return;
        }
        cb(status, text);
      }
      if (Bridge && Bridge.httpPost) {
        httpWaiters[id] = function (status, text) { finish(status, text); };
        try { Bridge.httpPost(id, target, apiKey || '', body); } catch (e) { finish(-1, String(e)); }
      } else if (window.fetch) {
        var headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
        if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;
        fetch(target, { method: 'POST', headers: headers, body: body })
          .then(function (r) { return r.text().then(function (t) { finish(r.status, t); }); })
          .catch(function (e) { finish(-1, String(e)); });
      } else finish(-1, '当前环境没有网络桥');
    }
    send(String(url || ''), false);
  }

  function postJsonStream(url, apiKey, bodyObj, onDelta, cb, noHttpsRetry) {
    if (!(Bridge && Bridge.httpPostStream)) return postJson(url, apiKey, bodyObj, cb, noHttpsRetry);
    var body = JSON.stringify(Object.assign({}, bodyObj || {}, { stream: true }));
    function send(target, isAlt) {
      var id = 's' + (++httpSeq);
      var settled = false, raw = '', buf = '', content = '', reasoning = '', gotSse = false, doneFlag = false;
      var timer = setTimeout(function () { finish(-2, '请求超时'); }, 130000);
      function finish(status, text) {
        if (settled) return; settled = true;
        clearTimeout(timer);
        delete streamWaiters[id];
        if (!isAlt && !noHttpsRetry && aiRetryHttps(target) && (status < 0 || [301, 302, 303, 307, 308].indexOf(status) >= 0)) {
          addLog('AI', 'HTTP → HTTPS 重试（流式）：' + target + '（' + (status < 0 ? '网络错误' : 'HTTP ' + status) + '）');
          send(target.replace(/^http:/i, 'https:'), true);
          return;
        }
        cb(status, text);
      }
      function extractDeltaText(v) {
        if (typeof v === 'string') return v;
        if (Array.isArray(v)) { var a = []; v.forEach(function (p) { if (typeof p === 'string') a.push(p); else if (p && typeof p.text === 'string') a.push(p.text); else if (p && typeof p.content === 'string') a.push(p.content); }); return a.join(''); }
        return '';
      }
      function handleLine(line) {
        var l = String(line || '').trim();
        if (!l) return;
        if (l.indexOf('data:') !== 0) return;
        var data = l.slice(5).trim();
        if (!data) return;
        if (data === '[DONE]') { doneFlag = true; return; }
        try {
          var j = JSON.parse(data);
          var ch = j && j.choices && j.choices[0];
          if (!ch) return;
          var d = ch.delta || {};
          var txt = extractDeltaText(d.content);
          if (!txt && ch.message) txt = extractDeltaText(ch.message.content);
          var rsn = d.reasoning_content || (ch.message && ch.message.reasoning_content) || '';
          if (rsn) reasoning += String(rsn);
          if (txt) { gotSse = true; content += txt; if (onDelta) { try { onDelta(txt, content, model_now()); } catch (e) {} } }
        } catch (e) {}
      }
      function model_now() { try { return (bodyObj && bodyObj.model) || ''; } catch (e) { return ''; } }
      function processChunk(chunk) {
        raw += chunk;
        if (raw.length > 2 * 1024 * 1024 + 4096) return;
        buf += chunk;
        var lines = buf.split(/\r?\n/);
        buf = lines.pop();
        lines.forEach(handleLine);
        if (doneFlag && buf) { handleLine(buf); buf = ''; }
      }
      streamWaiters[id] = {
        onChunk: processChunk,
        onDone: function (status) {
          if (buf) { handleLine(buf); buf = ''; }
          if (gotSse || content || reasoning) {
            var out = { choices: [{ message: { content: content, reasoning_content: reasoning || undefined } }] };
            finish(status, JSON.stringify(out));
          } else finish(status, raw);
        }
      };
      try { Bridge.httpPostStream(id, target, apiKey || '', body); } catch (e) { finish(-1, String(e)); }
    }
    send(String(url || ''), false);
  }

  function getJson(url, apiKey, cb, timeoutMs) {
    function send(target, isAlt) {
      var id = 'g' + (++httpSeq);
      var settled = false;
      var timer = setTimeout(function () { finish(-2, '请求超时'); }, timeoutMs || 60000);
      function finish(status, text) {
        if (settled) return; settled = true;
        clearTimeout(timer);
        delete httpWaiters[id];
        if (!isAlt && aiRetryHttps(target) && (status < 0 || [301, 302, 303, 307, 308].indexOf(status) >= 0)) {
          addLog('AI', 'HTTP → HTTPS 重试（模型列表）：' + target + '（' + (status < 0 ? '网络错误' : 'HTTP ' + status) + '）');
          send(target.replace(/^http:/i, 'https:'), true);
          return;
        }
        cb(status, text);
      }
      if (Bridge && Bridge.httpGet) {
        httpWaiters[id] = function (status, text) { finish(status, text); };
        try { Bridge.httpGet(id, target, apiKey || ''); } catch (e) { finish(-1, String(e)); }
      } else if (window.fetch) {
        var headers = { 'Accept': 'application/json' };
        if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;
        fetch(target, { method: 'GET', headers: headers })
          .then(function (r) { return r.text().then(function (t) { finish(r.status, t); }); })
          .catch(function (e) { finish(-1, String(e)); });
      } else finish(-1, '当前环境没有网络桥');
    }
    send(String(url || ''), false);
  }
  function loadModelList(base, key, listEl, btn, statusEl, targetInput) {
    if (!listEl || !btn) return;
    function st(msg) { if (statusEl) statusEl.textContent = msg; }
    base = aiNormBase(base);
    key = aiNormKey(key);
    if (!base) { st('请先填写 Base URL，再拉取模型列表'); return; }
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = '拉取中…';
    listEl.style.display = 'none'; listEl.innerHTML = '';
    var url = base + '/models';
    st('正在拉取模型列表：' + url + ' …');
    getJson(url, key || (isLocalBase(base) ? 'local' : ''), function (status, text) {
      btn.disabled = false; btn.textContent = old || '拉取模型列表';
      if (status < 200 || status >= 300) {
        st('拉取模型列表失败：' + (status === -2 ? '请求超时' : (status < 0 ? String(text || '网络错误') : 'HTTP ' + status + ' · ' + parseAiError(status, text))));
        return;
      }
      var ids = [];
      try {
        var j = JSON.parse(text);
        var arr = Array.isArray(j.data) ? j.data : (Array.isArray(j.models) ? j.models : (Array.isArray(j) ? j : []));
        arr.forEach(function (it) {
          var id = (typeof it === 'string') ? it : (it && (it.id || it.name || it.model));
          if (id && ids.indexOf(String(id)) < 0) ids.push(String(id));
        });
      } catch (e) {}
      if (!ids.length) { st('模型列表为空（接口响应中没有 data[].id）'); return; }
      listEl.innerHTML = '';
      ids.forEach(function (id) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'model-pop-item'; b.textContent = id;
        b.title = id;
        b.addEventListener('click', function () {
          if (targetInput) { targetInput.value = id; try { targetInput.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} }
          listEl.style.display = 'none';
          st('已选择模型：' + id + '（共拉取 ' + ids.length + ' 个）');
        });
        listEl.appendChild(b);
      });
      listEl.style.display = 'block';
      st('已拉取 ' + ids.length + ' 个模型（卡片内小面板，点击选择；可滚动，不占满屏幕）');
    }, 60000);
  }

  function aiReady() {
    var keyOk = !!((settings.aiKey || '').trim()) || settings.modelMode === 'local';
    return !!(settings.aiEnabled && keyOk && (settings.aiBase || '').trim() && (settings.aiModel || '').trim());
  }

  function parseAiError(status, text) {
    var t = String(text == null ? '' : text).trim();
    try {
      var j = JSON.parse(t);
      if (j) {
        if (typeof j === 'string') return j.slice(0, 200);
        if (j.error) return String((typeof j.error === 'string') ? j.error : (j.error.message || j.error.code || j.error.type || JSON.stringify(j.error))).slice(0, 200);
        if (j.message) return String(j.message).slice(0, 200);
        if (j.msg) return String(j.msg).slice(0, 200);
        if (j.detail) return String((typeof j.detail === 'string') ? j.detail : JSON.stringify(j.detail)).slice(0, 200);
      }
    } catch (e) {}
    if (/<[a-z][\s\S]*>/i.test(t)) t = t.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return t.slice(0, 160) || '（无响应内容）';
  }

  function aiEndpoint() {
    return aiNormBase(settings.aiBase) + '/chat/completions';
  }
  function aiMessageText(m) {
    if (!m) return '';
    var c = m.content;
    if (typeof c === 'string') return c.trim();
    if (Array.isArray(c)) {
      var parts = [];
      c.forEach(function (p) {
        if (typeof p === 'string') parts.push(p);
        else if (p && typeof p.text === 'string') parts.push(p.text);
        else if (p && typeof p.content === 'string') parts.push(p.content);
      });
      return parts.join('').trim();
    }
    if (c && typeof c === 'object') {
      if (typeof c.text === 'string') return c.text.trim();
      try { return JSON.stringify(c); } catch (e) { return ''; }
    }
    if (typeof m.text === 'string') return m.text.trim();
    return '';
  }

  function aiHistoryMessages() {
    var recentText = chat.filter(function (m) { return m && m.jp; }).slice(-8).map(function (m) { return m.jp; }).join(' ');
    var msgs = [{ role: 'system', content: chatSystemPrompt(recentText) }];
    chat.filter(function (m) { return m && m.jp; }).slice(-12).forEach(function (m) {
      msgs.push({ role: m.who === 'user' ? 'user' : 'assistant', content: m.jp });
    });
    return msgs;
  }

  function aiFallbackModel() {
    return (AI_CACHE && AI_CACHE.fallback) || 'deepseek-v4.1-flash-1214';
  }

  function requestAiReply(done, onPartial) {
    var primary = (settings.aiModel || '').trim() || 'qwen3.8-flash';
    var fallback = aiFallbackModel();
    aiRequestInFlight = true;
    var sameModelRetried = false;
    function finish(err, content, model) {
      aiRequestInFlight = false;
      done(err, content, model);
    }
    function attempt(model, isFallback, maxTokens) {
      var budget = maxTokens || 700;
      addLog('AI', '请求 ' + model + '（max_tokens ' + budget + '）');
      var partialCb = onPartial ? function (delta, full) { try { onPartial(delta, full, model); } catch (e) {} } : null;
      postJsonStream(aiEndpoint(), aiNormKey(settings.aiKey || ''), {
        model: model,
        messages: aiHistoryMessages(),
        max_tokens: budget,
        temperature: 0.9
      }, partialCb, function (status, text) {
        var errMsg = null, content = '', reasoningOnly = false;
        if (status >= 200 && status < 300) {
          try {
            var j = JSON.parse(text);
            var m = j && j.choices && j.choices[0] && j.choices[0].message;
            content = aiMessageText(m);
            if (!content) {
              reasoningOnly = !!(m && m.reasoning_content);
              errMsg = reasoningOnly ? '模型只返回了思考内容' : '返回内容为空';
            }
          } catch (e) { errMsg = '响应解析失败'; }
        } else if (status === -2) { errMsg = '请求超时'; }
        else { errMsg = 'HTTP ' + status + ' · ' + parseAiError(status, text); }
        if (content) { addLog('AI', '成功 ' + model + ' · ' + content.length + ' 字符'); finish(null, content, model); return; }
        if (!isFallback && reasoningOnly && !sameModelRetried) {
          sameModelRetried = true;
          addLog('AI', model + ' 只返回思考内容：同模型加大 max_tokens 重试一次');
          attempt(model, false, 1600);
          return;
        }
        if (!isFallback && fallback && fallback !== model) {
          addLog('WARN', model + ' → ' + (errMsg || '空回复') + '，回退 ' + fallback);
          if (!aiFallbackNotified) {
            aiFallbackNotified = true;
            toast(model + ' 暂不可用，已自动改用 ' + fallback);
          }
          attempt(fallback, true, 700);
          return;
        }
        addLog('ERROR', 'AI 失败：' + (errMsg || '返回内容为空'));
        finish(errMsg || '返回内容为空', null, model);
      });
    }
    attempt(primary, false, 700);
  }

  function userLangCode() {
    var v = settings.userLang;
    return (v === 'en' || v === 'ja-JP' || v === 'zh-CN') ? v : 'zh-CN';
  }
  function userLangLabel(lang) {
    lang = lang || userLangCode();
    return lang === 'en' ? 'English' : lang === 'ja-JP' ? '日本語' : '中文';
  }
  function translationLabel(lang) {
    lang = lang || userLangCode();
    return lang === 'en' ? 'English translation: ' : lang === 'ja-JP' ? '日本語訳：' : '中文翻译：';
  }
  function userLangBlock() {
    var lang = userLangCode(), label = userLangLabel(lang);
    var out = '\n【语言设定】\n- 用户语言：' + label + '\n';
    if (lang === 'ja-JP') out += '- 先輩本体主语言为日语，用户语言也是日语；直接用自然日语回复，无需另附译文。\n';
    else out += '- 先輩本体主语言固定为日语；副语言为用户语言（' + label + '）。每次先用日语正文，再紧跟 ' + label + ' 译文（前缀：' + translationLabel(lang) + '）。\n';
    return out;
  }
  function translateSystemPrompt() {
    return '你是翻译助手。把用户给出的内容翻译成简洁自然的' + userLangLabel() + '；只输出译文，不要解释、不要保留原文。';
  }
  function textNeedsTranslation(text) {
    var s = String(text || ''), target = userLangCode();
    if (target === 'ja-JP') return false;
    var lines = s.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (target === 'en') {
      return !lines.some(function (l) { return /[A-Za-z]{3,}/.test(l) && !/[\u3040-\u30ff]/.test(l); });
    }
    var hasChineseLine = lines.some(function (l) {
      return /[\u4e00-\u9fff]/.test(l) && !/[\u3040-\u30ff]/.test(l);
    });
    if (/[\u3040-\u30ff]/.test(s)) return !hasChineseLine;
    if (/[\uac00-\ud7af]/.test(s)) return !hasChineseLine;
    if (/[\u4e00-\u9fff]/.test(s)) return false;
    return /[A-Za-z]{2,}/.test(s);
  }
  function localTranslation(text) {
    if (userLangCode() !== 'zh-CN') return '';
    var s = String(text || '').trim();
    for (var i = 0; i < QUOTES.length; i++) {
      if (QUOTES[i].jp && QUOTES[i].zh && s.indexOf(QUOTES[i].jp) >= 0) return QUOTES[i].zh;
    }
    return '';
  }
  function translateToUserLanguage(text, cb) {
    var primary = (settings.aiModel || '').trim() || 'qwen3.8-flash';
    var fallback = aiFallbackModel();
    function attempt(model, isRetry) {
      postJson(aiEndpoint(), (settings.aiKey || '').trim(), {
        model: model,
        messages: [
          { role: 'system', content: translateSystemPrompt() },
          { role: 'user', content: String(text || '') }
        ],
        max_tokens: 500,
        temperature: 0.2
      }, function (status, resp) {
        var out = '';
        if (status >= 200 && status < 300) {
          try {
            var j = JSON.parse(resp);
            var m = j && j.choices && j.choices[0] && j.choices[0].message;
            out = m && m.content ? String(m.content).trim() : '';
          } catch (e) {}
        }
        if (out) { addLog('AI', '译文 ' + userLangLabel() + ' · ' + model + ' · ' + out.length + ' 字符'); cb(null, out); return; }
        if (!isRetry && fallback && fallback !== model) { attempt(fallback, true); return; }
        cb('翻译失败');
      });
    }
    attempt(primary, false);
  }
  function ensureUserTranslation(content, cb) {
    var raw = String(content || '');
    if (!textNeedsTranslation(raw)) { cb(raw); return; }
    aiRequestInFlight = true;
    translateToUserLanguage(raw, function (err, zh) {
      aiRequestInFlight = false;
      var copy = String(zh || '').trim();
      if (!copy) copy = localTranslation(raw);
      var label = translationLabel();
      if (copy) cb(raw + '\n\n' + label + copy);
      else cb(raw + '\n\n' + label + '（暂未取得译文）');
    });
  }

  var CHAT_RULES = [
    { re: /114514|いいよ|こいよ|来い|来吧|要来/, pick: ['いいよ！こいよ！'] },
    { re: /好き|喜欢|愛|爱|かわいい|可爱|帅|かっこいい/, pick: ['やりますねぇ！', 'おっ、そうだな'] },
    { re: /草|笑|233|www|哈哈|haha/i, pick: ['草', 'なんだってー！'] },
    { re: /こんにちは|你好|hello|\bhi\b|嗨|在吗|おっす/i, pick: ['おっ、そうだな', 'やりますねぇ！'] },
    { re: /疲|累|眠|困|おやすみ|晚安|睡/, pick: ['おやすみ', '四股を踏め'] },
    { re: /音楽|音乐|歌|music|曲/i, pick: ['おっ、そうだな', 'やったぜ。'] },
    { re: /ありがと|谢谢|thanks|thx/i, pick: ['ありがとうございます'] },
    { re: /バカ|笨蛋|混蛋|讨厌|嫌い|生气|怒|滚/, pick: ['おい、やめろ', '見るんじゃねぇ！'] },
    { re: /再见|拜拜|byebye|さようなら|またね/i, pick: ['またな'] }
  ];

  function replyFor(text) {
    var route = currentRoute();
    if (route) { for (var ri = 0; ri < ROUTE_REPLIES.length; ri++) { var rr = ROUTE_REPLIES[ri]; if (rr.route === route && rr.re.test(text)) return { jp: rr.jp, zh: rr.zh, audio: '' }; } }
    for (var i = 0; i < CHAT_RULES.length; i++) {
      if (CHAT_RULES[i].re.test(text)) {
        var pick = CHAT_RULES[i].pick;
        return findQuote(pick[Math.floor(Math.random() * pick.length)]);
      }
    }
    var q, guard = 0;
    do { q = randomQuote(lastBotJp); guard++; } while (q.jp === lastBotJp && guard < 12);
    return q;
  }

  function renderChat() {
    var list = $('#chatList');
    if (!list) return;
    list.innerHTML = '';
    chat.forEach(function (m) {
      var d = document.createElement('div');
      d.className = 'msg ' + (m.who === 'user' ? 'user' : 'bot');
      if (m.who !== 'user') {
        var msgAv = document.createElement('img');
        msgAv.className = 'msg-avatar';
        msgAv.alt = '';
        msgAv.src = avatarFile(currentAvatarId());
        d.appendChild(msgAv);
      }
      if (m.ai || m.auto) {
        var tag = document.createElement('div');
        tag.className = 'ai-tag';
        tag.textContent = m.auto ? '自主行动 · 先輩本体' : ('AI · ' + (m.card || m.model || '合集'));
        d.appendChild(tag);
      }
      var jp = document.createElement('div');
      jp.className = m.ai ? 'jp ai-text' : 'jp';
      renderRich(jp, m.jp);
      d.appendChild(jp);
      if (m.zh) {
        var zh = document.createElement('div');
        zh.className = 'zh';
        renderRich(zh, m.zh);
        d.appendChild(zh);
      }
      if (m.who !== 'user') {
        if (benpenAllowed(m.audio)) {
          if (settings.voiceLocal) {
            d.title = '点击播放本篇原声';
            d.addEventListener('click', function () { playVoiceFile(m.audio); });
          } else {
            d.title = '本地音声已关闭';
            d.addEventListener('click', function () { toast('本地音声已关闭，可在設定中开启'); });
          }
        } else {
          d.title = '无对应语音素材';
          d.addEventListener('click', function () {
            toast('无对应素材：这条台词没有语音素材');
            addLog('VOICE', '无对应素材：' + String(m.jp || '').slice(0, 40));
          });
        }
      }
      list.appendChild(d);
    });
    list.scrollTop = list.scrollHeight;
  }

  function persistChat() {
    if (chat.length > 60) chat = chat.slice(-60);
    save(LS.chat, chat);
  }

  var confessionState = null;
  function startConfessionScene(opts) {
    if (!requireModelConnected()) return false;
    opts = opts || {};
    if (settings.confessed) { toast('已经是恋人关系了'); return false; }
    if (stats.zhiyin) { toast('知音路线：彼此是最懂对方的人，但无法成为恋人'); return false; }
    if (favor() < 10000) { toast('好感度尚未达到恋爱线 10000'); return false; }
    confessionState = { stage: 0, fromChat: !!opts.fromChat, choice: '', accepted: false };
    var el = $('#confess'); if (el) el.style.display = 'flex';
    renderConfessionStage();
    addLog('REL', '表白演出开始（3 阶段）');
    return true;
  }
  function hideConfession() {
    var el = $('#confess'); if (el) el.style.display = 'none';
  }
  function renderConfessionStage() {
    if (!confessionState) return;
    var st = confessionState, kicker = $('#confessKicker'), title = $('#confessTitle'), text = $('#confessText'), choices = $('#confessChoices');
    if (!kicker || !text || !choices) return;
    kicker.textContent = 'CONFESSION · ' + (st.stage + 1) + ' / 3';
    choices.innerHTML = '';
    function addChoice(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (cls || ''); b.textContent = label; b.addEventListener('click', fn); choices.appendChild(b); }
    if (st.stage === 0) {
      if (title) title.textContent = '告白の時間';
      text.innerHTML = '<div class="cf-jp">「先輩、好きです。後輩としてじゃなくて——恋人になりたいです。」</div>\n\n先輩停下倒红茶的手，琥珀色的眼睛抬起来看向你。';
      addChoice('认真地说出口', 'y', function () { st.choice = 'straight'; st.stage = 1; renderConfessionStage(); });
      addChoice('先牵住先輩的手', '', function () { st.choice = 'hand'; st.stage = 1; renderConfessionStage(); });
      addChoice('等等，再准备一下', 'ghost', function () { postponeConfession(); });
    } else if (st.stage === 1) {
      if (title) title.textContent = '先輩の返事';
      text.innerHTML = st.choice === 'hand'
        ? '<div class="cf-jp">「……そういうのは、ちゃんと言葉で聞きたいかな。」</div>\n\n你握住她的手，掌心有点发烫。先輩没有抽回手，只是别过脸，耳尖慢慢红了。'
        : '<div class="cf-jp">「……本気で言ってる？」</div>\n\n先輩的声音比平时轻了一点，手指无意识地捏紧了茶杯。';
      addChoice('把心意全部说出来', 'y', function () { st.stage = 2; st.accepted = true; acceptConfession(); renderConfessionStage(); });
      addChoice('小声补一句：想一直在一起', '', function () { st.choice = 'together'; st.stage = 2; st.accepted = true; acceptConfession(); renderConfessionStage(); });
      addChoice('还没准备好', 'ghost', function () { postponeConfession(); });
    } else {
      if (title) title.textContent = '恋人になりました';
      text.innerHTML = '<div class="cf-jp">「……負けました。今日から、後輩は私のものだ。逃げても追いかけるからね。」</div>\n\n先輩沉默了几秒，忽然伸手把你拉进怀里，下巴抵在你肩上。\n\n（恋人路线已开启 · 恋爱喜剧独占欲模式）';
      addChoice('进入恋人路线', 'y', function () { closeConfessionAfterAccept(); });
    }
  }
  function acceptConfession() {
    if (settings.confessed) return;
    settings.confessed = true;
    if (!settings.routeCursor || typeof settings.routeCursor !== 'object') settings.routeCursor = { lover: 0, zhiyin: 0 };
    if (!Array.isArray(settings.memories)) settings.memories = [];
    var mem = '用户向先輩表白成功，关系进入恋人阶段（3 阶段告白演出）';
    if (settings.memories.indexOf(mem) < 0) { settings.memories.push(mem); if (settings.memories.length > 30) settings.memories.shift(); }
    save(LS.set, settings);
    unlockAchievement('confession');
    addLog('REL', '用户表白成功：关系进入恋人阶段（告白演出完成）');
    try { toast('先輩接受了你的表白：关系进入恋人阶段'); } catch (e) {}
    itRefreshAfterConfession();
    if (confessionState && confessionState.fromChat) {
      chat.push({ who: 'bot', jp: '……負けました。今日から、後輩は私のものだ。', zh: '……我认输了。从今天起，后辈就是我的了。', audio: '', card: '先輩本体' });
      persistChat(); renderChat();
    }
  }
  function itRefreshAfterConfession() {
    try { refreshStats(); renderRouteState(); hubSyncUI(); renderScheduleLine(); } catch (e) {}
    save(LS.stats, stats);
  }
  function closeConfessionAfterAccept() {
    hideConfession();
    var fromChat = !!(confessionState && confessionState.fromChat);
    confessionState = null;
    var ev = triggerRouteEvent('lover_intro');
    if (!ev) addLog('REL', '进入恋人路线');
    if (fromChat) { try { renderChat(); } catch (e) {} }
  }
  function postponeConfession() {
    var fromChat = !!(confessionState && confessionState.fromChat);
    hideConfession(); confessionState = null;
    addLog('REL', '用户暂缓表白');
    toast('先輩轻轻点头：「……不急，我等你。」');
    if (fromChat) {
      chat.push({ who: 'bot', jp: '……不急。後輩の気持ち、ちゃんと待ってるから。', zh: '……不急。后辈的心意，我会好好等着的。', audio: '', card: '先輩本体' });
      persistChat(); renderChat();
    }
  }
  function summarizeRecentChat(silent) {
    var recent = chat.slice(-30);
    var userMsgs = recent.filter(function (m) { return m.who === 'user'; }).map(function (m) { return String(m.jp || ''); }).filter(Boolean);
    if (!userMsgs.length) { if (!silent) toast('最近没有可总结的对话'); return null; }
    var all = recent.map(function (m) { return String(m.jp || '') + ' ' + String(m.zh || ''); }).join('\n');
    var topics = [];
    var topicMap = [['红茶', '红茶'], ['拉面', '拉面'], ['音游|街机', '音游'], ['服务器|调试', '服务器'], ['3D ?打印|3d打印', '3D 打印'], ['健身|运动', '健身'], ['温泉', '温泉'], ['塔罗', '塔罗'], ['跑团', '跑团'], ['约会', '约会'], ['猫|狗', '小动物'], ['考试|学习|工作', '日常'], ['先輩|喜欢|爱', '关系']];
    topicMap.forEach(function (it) { if (new RegExp(it[0], 'i').test(all) && topics.indexOf(it[1]) < 0) topics.push(it[1]); });
    var likes = userMsgs.filter(function (t) { return /喜欢|爱吃|爱喝|讨厌|不喜欢|想要|希望|叫我|我是|名字/.test(t); }).slice(-3);
    var day = localDayKey();
    var raw = '【自动总结 ' + day + '】' + (topics.length ? '最近聊到：' + topics.join('、') + '；' : '') + (likes.length ? '后辈提到：' + likes.map(function (t) { return t.slice(0, 28); }).join(' / ') : '最近对话 ' + userMsgs.length + ' 条') + '。';
    var sig = day + '|' + topics.join(',') + '|' + likes.join('|');
    if (silent && settings.lastMemorySummary === sig) return null;
    settings.lastMemorySummary = sig;
    if (!Array.isArray(settings.memories)) settings.memories = [];
    if (settings.memories.indexOf(raw) < 0) { settings.memories.push(raw); if (settings.memories.length > 30) settings.memories.shift(); }
    save(LS.set, settings);
    try { hubSyncUI(); } catch (e) {}
    addLog('MEMORY', raw);
    if (!silent) toast('已生成记忆总结');
    return raw;
  }

  var mgMode = 'local';
  var mgBrowsing = false;
  function modelSigOf(mode, base, key, model) { return obHash32(String(mode || '') + '|' + String(base || '').trim().replace(/\/+$/, '') + '|' + String(key || '').trim() + '|' + String(model || '').trim()); }
  function modelConnected() {
    if (!settings.modelConnected) return false;
    var base = (settings.aiBase || '').trim(), model = (settings.aiModel || '').trim(), key = (settings.aiKey || '').trim(), mode = settings.modelMode || '';
    if (!base || !model) return false;
    if (mode === 'api' && !key) return false;
    if (settings.modelSig && settings.modelSig !== modelSigOf(mode, base, key, model)) return false;
    return true;
  }
  function requireModelConnected() {
    if (modelConnected()) return true;
    try { updateModelGateUI(); } catch (e) {}
    try { toast('请先接入本地模型或 API 并通过检测'); } catch (e) {}
    return false;
  }
  function isLocalBase(base) { return /^(https?:\/\/)?(localhost|127\.0\.0\.1|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(String(base || '').trim()); }
  function renderMgProviders() {
    var box = $('#mgProviders'); if (!box) return;
    var list = Array.isArray(settings.providers) ? settings.providers.filter(function (p) { return p && p.base && p.model; }) : [];
    if (!list.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
    box.innerHTML = ''; box.style.display = 'flex';
    var lab = document.createElement('div'); lab.className = 'eng-meta'; lab.style.width = '100%'; lab.textContent = '已保存的模型服务预设（点击填入）：'; box.appendChild(lab);
    list.forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mg-provider-chip';
      b.textContent = (p.name || '预设') + ' · ' + (p.model || '');
      b.addEventListener('click', function () {
        var base = $('#mgBase'), key = $('#mgKey'), mod = $('#mgModel');
        if (base) base.value = p.base || '';
        if (key) key.value = p.key || '';
        if (mod) mod.value = p.model || '';
        setMgMode(isLocalBase(p.base) ? 'local' : 'api');
        var st = $('#mgStatus'); if (st) st.textContent = '已填入预设「' + (p.name || '模型服务') + '」；请点「检测并连接」完成验证。';
      });
      box.appendChild(b);
    });
  }
  function enterModelBrowseMode() {
    if (modelConnected()) return;
    mgBrowsing = true;
    var el = $('#modelGate'); if (el) el.style.display = 'none';
    document.body.classList.remove('mg-lock');
    try { switchTab('resources'); } catch (e) {}
    updateModelGateUI();
  }
  function openModelGate() {
    mgBrowsing = false;
    updateModelGateUI();
  }
  function updateModelGateUI() {
    var el = $('#modelGate'); if (!el) return;
    var connected = modelConnected();
    if (connected) mgBrowsing = false;
    var onboarding = false; try { onboarding = onboardingNeeded(); } catch (e) {}
    var on = !connected && !onboarding;
    var browsing = on && mgBrowsing && (currentTab === 'resources' || currentTab === 'map');
    el.style.display = (on && !browsing) ? 'flex' : 'none';
    var banner = $('#modelBrowseBanner'); if (banner) banner.style.display = browsing ? 'flex' : 'none';
    document.body.classList.toggle('mg-lock', on && !browsing);
    if (on && !browsing) { try { hideSplash(); } catch (e) {} }
    if (on) {
      var baseEl = $('#mgBase'), keyEl = $('#mgKey'), modEl = $('#mgModel');
      if (baseEl && !baseEl.value) baseEl.value = settings.aiBase || (mgMode === 'local' ? 'http://127.0.0.1:11434/v1' : 'https://api.example.com/v1');
      if (keyEl && !keyEl.value) keyEl.value = settings.aiKey || '';
      if (modEl && !modEl.value) modEl.value = settings.aiModel || (mgMode === 'local' ? 'qwen2.5:7b' : 'qwen3.8-flash');
      try { renderMgProviders(); } catch (e) {}
    }
  }
  function setMgMode(mode) {
    mgMode = mode === 'api' ? 'api' : 'local';
    $$('#mgSeg .seg-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mode') === mgMode); });
    var lbl = $('#mgKeyLabel'); if (lbl) lbl.textContent = mgMode === 'local' ? 'API Key（本地模型可留空）' : 'API Key（API 必填）';
    var hint = $('#mgHint'); if (hint) hint.textContent = mgMode === 'local' ? '本地模型：OpenAI 兼容接口，例如 Ollama / llama.cpp / vLLM 的 http://127.0.0.1:11434/v1 或局域网地址。' : 'API：任意 OpenAI 兼容接口，填写 Base URL、API Key 与模型名；如 https://…/compatible-mode/v1。';
  }
  function verifyModelConnection() {
    var base = aiNormBase(($('#mgBase') && $('#mgBase').value) || '');
    var key = aiNormKey(($('#mgKey') && $('#mgKey').value) || '');
    var model = (($('#mgModel') && $('#mgModel').value) || '').trim();
    var status = $('#mgStatus'), bar = $('#mgBar'), btn = $('#btnMgConnect');
    function fail(msg) {
      if (status) status.textContent = '连接失败：' + msg;
      if (bar) bar.style.width = '0%';
      if (btn) { btn.disabled = false; btn.textContent = '检测并连接'; }
    }
    if (!base || !model) { fail('Base URL 与模型名必填'); return false; }
    if ($('#mgBase')) $('#mgBase').value = base;
    if ($('#mgKey')) $('#mgKey').value = key;
    var localBase = isLocalBase(base);
    if (mgMode === 'local' && !localBase) {
      mgMode = 'api'; setMgMode('api');
      if (status) status.textContent = '检测到远端 Base URL，已自动切到 API 模式…';
    }
    if (mgMode === 'api' && !key) { fail('API 模式需要 API Key（检测到远端地址，已自动切到 API 模式；本地模型请填 http://127.0.0.1 或局域网地址）'); return false; }
    if (btn) { btn.disabled = true; btn.textContent = '检测中…'; }
    if (bar) bar.style.width = '45%';
    if (status) status.textContent = '正在请求 ' + base + '/chat/completions（' + (mgMode === 'local' ? '本地模型，Key 可留空' : 'API 模式') + '）…';
    function tryOnce(targetBase, isHttpsRetry) {
      var url = targetBase + '/chat/completions';
      postJson(url, key || (mgMode === 'local' ? 'local' : ''), { model: model, messages: [{ role: 'user', content: 'ping' }], max_tokens: 16, stream: false }, function (st, text) {
        if (st >= 200 && st < 300) {
          var ok = false, detail = '';
          try { var j = JSON.parse(text); ok = !!(j && (Array.isArray(j.choices) || j.model || j.id)); detail = (j && j.model) ? String(j.model) : ''; } catch (e) { ok = false; }
          if (!ok) { fail('响应不是有效的 OpenAI 兼容格式 · ' + parseAiError(st, text)); return; }
          settings.modelMode = mgMode;
          settings.aiBase = targetBase; settings.aiKey = key; settings.aiModel = model;
          settings.aiEnabled = true;
          settings.modelConnected = true; settings.modelVerifiedAt = Date.now();
          settings.modelSig = modelSigOf(mgMode, targetBase, key, model);
          if ($('#mgBase')) $('#mgBase').value = targetBase;
          if (!Array.isArray(settings.providers)) settings.providers = [];
          var pName = (mgMode === 'local' ? '本地模型' : 'API');
          var existing = settings.providers.filter(function (p) { return p && p.base === targetBase && p.model === model; })[0];
          if (existing) { existing.key = key; existing.name = existing.name || pName; }
          else settings.providers.push({ id: 'gate-' + mgMode + '-' + Date.now(), name: pName, base: targetBase, key: key, model: model });
          save(LS.set, settings);
          if (bar) bar.style.width = '100%';
          if (status) status.textContent = '连接成功：' + (mgMode === 'local' ? '本地模型' : 'API') + ' · ' + model + (detail ? '（返回模型 ' + detail + '）' : '') + (isHttpsRetry ? ' · 已改用 HTTPS' : '');
          addLog('MODEL', '模型接入成功：' + (mgMode === 'local' ? '本地模型' : 'API') + ' · ' + url + ' · ' + model);
          try { toast('模型已接入：' + model); } catch (e) {}
          try { applySettings(); hubSyncUI(); } catch (e) {}
          updateModelGateUI();
          try { refreshStats(); } catch (e) {}
          return;
        }
        var redirect = [301, 302, 303, 307, 308].indexOf(st) >= 0;
        if (!isHttpsRetry && /^http:\/\//i.test(targetBase) && !localBase && (redirect || st < 0)) {
          addLog('MODEL', 'HTTP 接入失败（' + (st < 0 ? '网络错误' : 'HTTP ' + st) + '），自动改用 HTTPS 重试');
          if (status) status.textContent = 'HTTP 接入失败，正在改用 HTTPS 重试…';
          tryOnce(targetBase.replace(/^http:/i, 'https:'), true);
          return;
        }
        var reason = st === -2 ? '请求超时' : (st < 0 ? '网络错误：' + parseAiError(st, text) : 'HTTP ' + st + ' · ' + parseAiError(st, text));
        var hint = aiErrorHint(st);
        fail(reason + (hint ? '（' + hint + '）' : ''));
        addLog('MODEL-ERR', '接入失败：' + url + ' · ' + reason);
      }, true);
    }
    tryOnce(base, false);
    return true;
  }
  function restoreBuiltInApi() {
    if (!AI_CACHE || !AI_CACHE.key) { toast('没有内置 API 缓存'); return false; }
    var base = aiNormBase(AI_CACHE.base), key = aiNormKey(AI_CACHE.key), model = String(AI_CACHE.model || 'qwen3.8-flash').trim();
    settings.aiBase = base; settings.aiKey = key; settings.aiModel = model; settings.aiEnabled = true;
    settings.aiCacheVersion = AI_CACHE.version || settings.aiCacheVersion;
    settings.modelMode = 'api'; settings.modelConnected = false; settings.modelSig = '';
    save(LS.set, settings);
    [['#mgBase', base], ['#mgKey', key], ['#mgModel', model], ['#inpAiBase', base], ['#inpAiKey', key], ['#inpAiModel', model]].forEach(function (pair) { var el = $(pair[0]); if (el) el.value = pair[1]; });
    try { setMgMode('api'); } catch (e) {}
    try { renderMgProviders(); } catch (e) {}
    try { updateModelGateUI(); } catch (e) {}
    try { hubSyncUI(); } catch (e) {}
    addLog('MODEL', '已恢复内置 API 配置：' + model + ' @ ' + base);
    return true;
  }
  function bindModelGate() {
    $$('#mgSeg .seg-btn').forEach(function (b) { b.addEventListener('click', function () { setMgMode(b.getAttribute('data-mode')); }); });
    var btn = $('#btnMgConnect'); if (btn) btn.addEventListener('click', verifyModelConnection);
    var rb = $('#btnMgRestore');
    if (rb) rb.addEventListener('click', function () {
      if (!restoreBuiltInApi()) return;
      var st = $('#mgStatus'); if (st) st.textContent = '已恢复内置 API 配置：' + settings.aiModel + ' @ ' + settings.aiBase + '；点「检测并连接」完成验证。';
      toast('已恢复内置 API 配置');
    });
    var fm = $('#btnMgFetchModels');
    if (fm) fm.addEventListener('click', function () {
      loadModelList(($('#mgBase') && $('#mgBase').value) || '', ($('#mgKey') && $('#mgKey').value) || '', $('#mgModelList'), fm, $('#mgStatus'), $('#mgModel'));
    });
    var mb = $('#btnMgBrowse'); if (mb) mb.addEventListener('click', enterModelBrowseMode);
    var og = $('#btnMgOpenGate'); if (og) og.addEventListener('click', openModelGate);
    var fa = $('#btnAiFetchModels');
    if (fa) fa.addEventListener('click', function () {
      loadModelList(($('#inpAiBase') && $('#inpAiBase').value) || '', ($('#inpAiKey') && $('#inpAiKey').value) || '', $('#aiModelList'), fa, $('#aiStatus'), $('#inpAiModel'));
    });
    setMgMode(settings.modelMode === 'api' ? 'api' : 'local');
  }
  window.YJSP_MODEL = {
    connected: modelConnected, verify: verifyModelConnection, show: updateModelGateUI,
    mode: function () { return mgMode; }, setMode: setMgMode,
    normalizeBase: aiNormBase, normalizeKey: aiNormKey, endpoint: aiEndpoint,
    restore: restoreBuiltInApi, errorHint: aiErrorHint,
    state: function () { return { connected: modelConnected(), mode: settings.modelMode || '', base: settings.aiBase || '', keyLen: (settings.aiKey || '').length, model: settings.aiModel || '', sig: settings.modelSig || '' }; }
  };

  function submitChat(raw) {
    if (!requireModelConnected()) return;
    var text = String(raw == null ? '' : raw).trim();
    if (!text) return;
    if (text.charAt(0) === '/' && handleSlashCommand(text)) return;
    var senpaiChat = activeCard().id === 'senpai';
    if (senpaiChat && !settings.confessed && /表白|告白|我喜欢你|喜欢你|爱你|做我(?:的)?恋人|在一起|好きです|愛してる/.test(text)) {
      if (stats.zhiyin) {
        addLog('REL', '知音成就已触发：无法成为恋人');
      } else if (favor() >= 10000) {
        autoMemoryFromText(text);
        unlockAchievement('first_chat');
        chat.push({ who: 'user', jp: text });
        stats.talk += 1;
        addFavor(1);
        updateSenpaiState(text, false);
        if (stats.talk % 10 === 0) setTimeout(function () { try { summarizeRecentChat(true); } catch (e) {} }, 40);
        refreshStats(); save(LS.stats, stats); persistChat(); renderChat();
        startConfessionScene({ fromChat: true });
        return;
      } else {
        addLog('REL', '用户表白但好感度未到 10000：暂未成立');
      }
    }
    autoMemoryFromText(text);
    unlockAchievement('first_chat');
    chat.push({ who: 'user', jp: text });
    if (senpaiChat) {
      stats.talk += 1;
      addFavor(1);
      updateSenpaiState(text, false);
      try { chatBoostOngoing(); } catch (e) {}
      if (/拉链|拉鍊|连体衣|連体衣|乳交|拉.*衣服|脱.*衣服/.test(text)) { try { maybeHomewearFantasy('chat'); } catch (e) {} }
      if (stats.talk % 10 === 0) setTimeout(function () { try { summarizeRecentChat(true); } catch (e) {} }, 40);
    }
    refreshStats();
    save(LS.stats, stats);
    persistChat();
    renderChat();

    var useAi = aiReady();
    var list = $('#chatList');
    var typing = document.createElement('div');
    typing.className = 'msg bot typing';
    var tj = document.createElement('div');
    tj.className = 'jp';
    tj.textContent = useAi ? '先輩、考え中…' : '……';
    typing.appendChild(tj);
    list.appendChild(typing);
    list.scrollTop = list.scrollHeight;
    haptic(10);

    function pushBot(m) {
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      chat.push(m);
      if (activeCard().id === 'senpai') {
        addFavor(1);
        updateSenpaiState('', true);
        if (m && (m.jp || m.zh)) { try { syncFromConversation(String(m.jp || '') + ' ' + String(m.zh || ''), 'bot'); } catch (e) {} }
        if (m && (m.jp || m.zh)) { try { vnSayChat('先輩', m.jp || '', m.zh || ''); } catch (e) {} }
      }
      refreshStats();
      save(LS.stats, stats);
      persistChat();
      renderChat();
      haptic(8);
    }

    function replyLocally() {
      var c = activeCard();
      if (c.id !== 'senpai') {
        var line = (c.firstMes || '……').trim();
        lastBotJp = line;
        pushBot({ who: 'bot', jp: line, zh: c.zh || '', card: c.name });
        return;
      }
      var q = replyFor(text);
      lastBotJp = q.jp;
      pushBot({ who: 'bot', jp: q.jp, zh: q.zh || '', audio: q.audio || '', card: '先輩本体' });
    }

    if (!useAi) {
      setTimeout(replyLocally, 420 + Math.random() * 380);
      return;
    }

    function onReplyPartial(delta, full) {
      if (!typing.parentNode) return;
      var cur = String(full || '');
      tj.textContent = '先輩：' + (cur.length > 160 ? '…' + cur.slice(-160) : cur);
      list.scrollTop = list.scrollHeight;
    }

    setTimeout(function () {
      requestAiReply(function (err, content, usedModel) {
        if (err || !content) {
          toast('AI 调用失败，已用本地台词：' + (err || '空回复'));
          replyLocally();
          return;
        }
        ensureUserTranslation(content, function (finalContent) {
          var raw = finalContent;
          var jp, zh;
          if (hasMarkdown(raw)) {
            jp = raw;
            zh = '';
          } else {
            var lines = raw.split(/\n+/).map(function (line) { return line.trim(); }).filter(Boolean);
            jp = lines[0] || raw;
            zh = lines.slice(1).join(' ');
          }
          lastBotJp = jp;
          var cc = activeCard();
          pushBot({ who: 'bot', jp: jp, zh: zh, ai: true, model: usedModel || '', card: cc.id === 'senpai' ? '先輩本体' : cc.name });
        });
      }, onReplyPartial);
    }, 220);
  }

  function resetChat() {
    chat = [{ who: 'bot', jp: 'やりますねぇ！', zh: '真行啊你！', audio: 'beast/bv013_やりますねえ！.ogg' }];
    lastBotJp = '';
    persistChat();
    renderChat();
    toast('聊天记录已清空');
  }

  function bindHome() {
    bindMap3DControls();
    var mrv = $('#btnMapResetView');
    if (mrv) mrv.addEventListener('click', function () { map3dResetView(); try { renderMapCanvas(); } catch (e) {} toast('地图视角已重置'); });
    var mab = $('#btnMapAuto');
    if (mab) mab.addEventListener('click', function () {
      map3d.autoRotate = !map3d.autoRotate;
      mab.classList.toggle('y', map3d.autoRotate);
      mab.textContent = map3d.autoRotate ? '停止旋转' : '自动旋转';
    });
    $$('#generalActions .action-btn').forEach(function (b) {
      b.addEventListener('click', function () { doGeneralAction(b.getAttribute('data-action')); });
    });
    var dsBtn = $('#btnDateStart'); if (dsBtn) dsBtn.addEventListener('click', startDate);
    var deBtn = $('#btnDateEnd'); if (deBtn) deBtn.addEventListener('click', endDate);
    var dAdd = $('#btnDateAddStop'); if (dAdd) dAdd.addEventListener('click', function () { var sel = $('#dateStopSel'); if (sel) addDateStop(sel.value); });
    var dAuto = $('#btnDateAutoPlan'); if (dAuto) dAuto.addEventListener('click', autoFillDatePlan);
    var dClr = $('#btnDateClearPlan'); if (dClr) dClr.addEventListener('click', clearDatePlan);
    var dGo = $('#btnDateGoNext'); if (dGo) dGo.addEventListener('click', dateGoNextStop);
    $$('#giftSeg .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () { giftTab = b.getAttribute('data-gift') || 'shop'; renderGiftCard(); });
    });
    var gl = $('#giftList');
    if (gl) gl.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-buy],[data-give]') : null;
      if (!t) return;
      var bid = t.getAttribute('data-buy'); if (bid) { buyGift(bid); return; }
      var gid = t.getAttribute('data-give'); if (gid) giveGift(gid);
    });
    var iva = $('#btnInviteAccept'); if (iva) iva.addEventListener('click', function () { acceptSenpaiInvite(); });
    var ivd = $('#btnInviteDecline'); if (ivd) ivd.addEventListener('click', function () { declineSenpaiInvite(); });
    var oge = $('#btnOngoingEnd'); if (oge) oge.addEventListener('click', function () { endOngoingActivityEarly(); });
    var seBtn = $('#btnScheduleEncounter'); if (seBtn) seBtn.addEventListener('click', function () { triggerScheduleEncounter({ force: false }); });
    var mrBtn = $('#btnMapReload'); if (mrBtn) mrBtn.addEventListener('click', function () { var r = loadLocalMap(); toast(r.ok ? '地图已刷新' : '地图加载失败：' + (r.error || '')); });
    var caBtn = $('#btnCasualAccept'); if (caBtn) caBtn.addEventListener('click', acceptCasualSex);
    var cdBtn = $('#btnCasualDecline'); if (cdBtn) cdBtn.addEventListener('click', declineCasualSex);
    var sexStepBtn = $('#btnSexStep'); if (sexStepBtn) sexStepBtn.addEventListener('click', sexStep);
    var sexFinBtn = $('#btnSexFinish'); if (sexFinBtn) sexFinBtn.addEventListener('click', finishSexEvent);
    ['#sexPosition', '#sexPlay', '#sexCondom'].forEach(function (sel) {
      var el = $(sel); if (!el) return;
      el.addEventListener('change', function () {
        if (!stats.sex || !stats.sex.active) return;
        if (sel === '#sexPosition') stats.sex.position = el.value;
        if (sel === '#sexPlay') stats.sex.play = el.value;
        if (sel === '#sexCondom') stats.sex.condom = el.value;
        save(LS.stats, stats); renderSexPanel(); addLog('SEX', '切换 ' + sel + ' → ' + el.value);
      });
    });
    $('#btnNextQuote').addEventListener('click', function () {
      renderHomeQuote(true);
      haptic(8);
    });
    $('#btnSpeakQuote').addEventListener('click', function () {
      var q = QUOTES[homeIndex];
      if (playQuote(q, true)) {
        addFavor(1);
        refreshStats();
        save(LS.stats, stats);
        toast('「' + q.jp + '」');
      }
      haptic(8);
    });
    $('#btnShout').addEventListener('click', function () {
      var voiced = QUOTES.filter(function (q) { return !!q.audio; });
      var q = voiced[Math.floor(Math.random() * voiced.length)] || randomQuote(homeIndex);
      homeIndex = QUOTES.indexOf(q);
      renderHomeQuote(false);
      playQuote(q);
      toast('「' + q.jp + '」');
      addFavor(2);
      refreshStats();
      save(LS.stats, stats);
    });
    $('#statKusaBox').addEventListener('click', function () {
      stats.kusa += 1;
      addFavor(1);
      refreshStats();
      save(LS.stats, stats);
      haptic(10);
      toast('草 +1');
    });
    $('#statFavorBox').addEventListener('click', function () {
      toast('先輩の好感度：' + formatFavor());
    });
    $('#statTalkBox').addEventListener('click', function () {
      toast('今日の訓話：' + stats.talk + ' 回');
    });
    $('#btnChatClear').addEventListener('click', function () {
      openModal('清空聊天', '先輩との聊天记录会全部清空，好感度和草计数不受影响。', '清空', resetChat);
    });
    $('#chatForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = $('#chatInput');
      submitChat(input.value);
      input.value = '';
    });
    $$('#chatChips .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        submitChat(chip.getAttribute('data-text'));
      });
    });
  }

  /* ============================================================
   *  Quote archive view
   * ============================================================ */
  var quoteFilter = '全部';
  var quoteKeyword = '';

  function renderQuotes() {
    var grid = $('#quoteGrid');
    if (!grid) return;
    grid.innerHTML = '';
    var kw = quoteKeyword.trim().toLowerCase();
    var list = QUOTES.filter(function (q) {
      var okCat = quoteFilter === '全部' || q.cat === quoteFilter;
      var okKw = !kw || (q.jp + ' ' + q.romaji + ' ' + q.zh + ' ' + q.cat).toLowerCase().indexOf(kw) >= 0;
      return okCat && okKw;
    });
    var count = $('#quoteCount');
    if (count) count.textContent = list.length + ' / ' + QUOTES.length;
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = '没有找到匹配的语录。';
      grid.appendChild(empty);
      return;
    }
    list.forEach(function (q, i) {
      var card = document.createElement('div');
      card.className = 'qcard';

      var top = document.createElement('div');
      top.className = 'top';
      var tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = q.cat + (benpenAllowed(q.audio) ? ' · VOICE' : '');
      var idx = document.createElement('span');
      idx.className = 'idx';
      idx.textContent = 'No.' + String(i + 1).padStart(2, '0');
      top.appendChild(tag);
      top.appendChild(idx);
      card.appendChild(top);

      var jp = document.createElement('div');
      jp.className = 'jp';
      jp.textContent = q.jp;
      card.appendChild(jp);

      if (q.romaji) {
        var romaji = document.createElement('div');
        romaji.className = 'romaji';
        romaji.textContent = q.romaji;
        card.appendChild(romaji);
      }
      if (q.zh) {
        var zh = document.createElement('div');
        zh.className = 'zh';
        zh.textContent = q.zh;
        card.appendChild(zh);
      }

      var acts = document.createElement('div');
      acts.className = 'acts';
      var bSpeak = document.createElement('button');
      bSpeak.className = 'btn small' + (benpenAllowed(q.audio) ? ' y' : '');
      bSpeak.type = 'button';
      bSpeak.textContent = benpenAllowed(q.audio) ? '先輩の声' : '先辈念白';
      bSpeak.addEventListener('click', function () { playQuote(q, true); });
      var bCopy = document.createElement('button');
      bCopy.className = 'btn small ghost';
      bCopy.type = 'button';
      bCopy.textContent = '复制';
      bCopy.addEventListener('click', function () {
        copyText(q.jp + (q.zh ? '（' + q.zh + '）' : '') + ' — YJSP');
      });
      acts.appendChild(bSpeak);
      if (DETAILS[q.jp]) {
        var bDetail = document.createElement('button');
        bDetail.className = 'btn small ghost';
        bDetail.type = 'button';
        bDetail.textContent = '解读';
        bDetail.addEventListener('click', function () { openDetail(q); });
        acts.appendChild(bDetail);
      }
      acts.appendChild(bCopy);
      card.appendChild(acts);
      grid.appendChild(card);
    });
  }

  var GLOSSARY = [
    { word: '野獣先輩', body: '《真夏の夜の淫夢》第四章「空手部」篇的角色，24 歳・学生。因夸张的演技和独特台词成为音MAD与网络迷因的常客。' },
    { word: '810', body: '数字谐音：8 读「や」、10 读「じゅう」，连起来就是「やじゅう（野獣）」。' },
    { word: '114514', body: '日语「いいよ、こいよ」的谐音数字，也是本应用名字里 IKSG 之外最常出现的数字梗。' },
    { word: 'IKSG', body: '「イキスギィ！」的缩写，先輩的著名台词之一，本应用标题的后半。' },
    { word: '迫真', body: '来自“迫真の演技”。网友在句尾加「（迫真）」表示“装作一本正经”或强调。' },
    { word: '四股', body: '相扑的踏腿动作。「四股を踏め」=“给我踏四股”，常用作命令或吐槽。' },
    { word: '空手部', body: '《真夏の夜の淫夢》第四章的舞台设定，先輩与 KMR 等角色在此登场。' },
    { word: 'KMR', body: '空手部篇角色“木村”的缩写，与先輩的对手戏衍生出不少台词梗。' },
    { word: '草', body: '日本网络用语，表示笑（像草一样长出来），相当于中文的“哈哈/笑死”。' },
    { word: '音MAD', body: '把台词和声音切片后重新编曲、剪辑的二次创作形式，淫梦素材是其常见来源之一。' }
  ];

  var DETAILS = {
    'やりますねぇ！': {
      origin: '『DISCOVERY 第六号 リアルショック!!青年TYPHOON』',
      text: '采访里被问到某件日常事时的回答，原意是“会做的呢”。后来多用于称赞，相当于“真行啊”“这个可以有”。变体有「ありますあります」「ありますねぇ！」等。'
    },
    'いいよ！こいよ！': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '先輩对远野说的台词，完整版是「いいよ、来いよ！胸にかけて！胸に！」。通常单独引用作“好啊，来吧”。'
    },
    'イキスギィ！': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '先輩在高潮场景喊出的台词，本意就有点不明，直译是“去太多了”。可以套作「○○スギィ！」表示“太○○了”，相当于「○○過ぎる」。'
    },
    'ンアッー！': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '第四章中先輩的呐喊，别名「野獣の咆哮」。'
    },
    'おっ、そうだな': {
      origin: '『BABYLON STAGE 27 誘惑のラビリンス』第三章「空手部・性的里技」',
      text: '先輩关于拉面摊的即兴台词之后，MUR 的敷衍回应。适合用来帮腔，或表示“我其实没在听”。'
    },
    'ありがとうございます': {
      origin: '『悶絶少年 其の伍』SM倶楽部',
      text: 'KBTIT 对分他啤酒的虐待叔叔道谢时的「ありがとうございます」。网络上衍生出句尾加「ナス」的「ありがとナス！」，中文圈再本土化为“谢谢茄子！”。'
    },
    'ヌッ！': {
      origin: '『BABYLON STAGE 27 誘惑のラビリンス』第三章「空手部・性的里技」',
      text: '先輩被 MUR 碰到时发出的短促声音，后来常被当作突然出现、突进时的拟声词。'
    },
    'ファ！？': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '第四章最后，先輩说完“打在胸上”却被打到脸上时发出的惊呼。写法有「ファッ！」「ファッ？」等不稳定变体，泛用性后来居上。'
    },
    '入って、どうぞ': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '先輩邀请远野进家时的台词。可套作「○○して、どうぞ」，用来催别人行动。'
    },
    'お前のこと....': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '远野醒来后，先輩的迫真发言「お前のことが好きだったんだよ！」（我一直都喜欢你啊！）。有人吐槽「好きだった」用了过去式，也可解释为“从以前开始就一直喜欢”。'
    },
    'これもうわかんねえな': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '天台晒太阳时，先輩看着自己晒黑的身体说出的台词，主要用于表达困惑。反义说法是「はっきりわかんだね」。'
    },
    '野獣先輩の咆哮': {
      origin: '『BABYLON STAGE 34 真夏の夜の淫夢 ～the IMP～』第四章「昏睡レイプ！野獣と化した先輩」',
      text: '第四章中先輩的呐喊（ンアッー！），又名「野獣先輩の咆哮」；与「ファッ！？」同属经典悲鸣系素材。'
    },
    'で、出ますよ': {
      origin: '『ザ・フェチ Vol.3 フェチシリーズ初心者編』',
      text: '先輩在某次拍摄中表达生理反应的台词。情绪低落时，常被改成“眼泪出，出来了哦…”。'
    }
  };

  function openDetail(q) {
    var d = DETAILS[q.jp];
    if (!d) return;
    openModal('语录解读 · ' + q.jp,
      d.text + '\n\n出典：' + d.origin + '\n参考：魔茶国际「【日文wiki翻译】淫梦语录合集」(topic/296)',
      '关闭', null, '看原帖', function () { openExternal('https://magictea.cc/topic/296'); });
  }

  function openExternal(url) {
    if (Bridge && Bridge.openUrl) {
      try { Bridge.openUrl(url); return; } catch (e) {}
    }
    try { window.open(url, '_blank'); } catch (e) {}
    toast('原帖：' + url);
  }

  function renderGlossary() {
    var row = $('#glossaryRow');
    if (!row) return;
    row.innerHTML = '';
    GLOSSARY.forEach(function (g) {
      var card = document.createElement('div');
      card.className = 'gloss-card';
      var word = document.createElement('div');
      word.className = 'gloss-word';
      word.textContent = g.word;
      var body = document.createElement('div');
      body.className = 'gloss-body';
      body.textContent = g.body;
      card.appendChild(word);
      card.appendChild(body);
      row.appendChild(card);
    });
  }

  function bindQuotes() {
    var search = $('#quoteSearch');
    if (search) {
      search.addEventListener('input', function () {
        quoteKeyword = search.value || '';
        renderQuotes();
      });
    }
    $$('#quoteCats .cat').forEach(function (btn) {
      btn.addEventListener('click', function () {
        quoteFilter = btn.getAttribute('data-cat');
        $$('#quoteCats .cat').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderQuotes();
        haptic(6);
      });
    });
  }

  /* ============================================================
   *  Voice library overlay (Beast Voice, 223 clips)
   * ============================================================ */
  var voiceLibOpen = false;
  var voiceLibRendered = false;

  function renderVoiceLib() {
    var list = $('#vlibList');
    if (!list) return;
    list.innerHTML = '';
    var input = $('#vlibSearch');
    var kw = ((input && input.value) || '').trim().normalize('NFC').toLowerCase();
    var items = VOICE_LIB.filter(function (row) {
      if (!kw) return true;
      var name = String(row[1] || '').toLowerCase();
      var code = 'bv' + String(row[0]).padStart(3, '0');
      var file = String(row[3] || (code + '.ogg')).toLowerCase();
      return name.indexOf(kw) >= 0 || code.indexOf(kw) >= 0 || file.indexOf(kw) >= 0 || String(row[0]) === kw;
    });
    var cnt = $('#vlibCount');
    if (cnt) cnt.textContent = items.length + ' / ' + VOICE_LIB.length + ' 本 · Beast Voice · 台本校对';
    if (!items.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = '没有找到匹配的音声。';
      list.appendChild(empty);
      return;
    }
    var frag = document.createDocumentFragment();
    var lastSec = null;
    items.forEach(function (row) {
      var pos = VOICE_POS[row[0]];
      var sec = voiceSectionAt(pos);
      var secTitle = sec ? sec.title : '';
      if (secTitle && secTitle !== lastSec) {
        var sh = document.createElement('div');
        sh.className = 'v-section';
        sh.textContent = secTitle;
        frag.appendChild(sh);
        lastSec = secTitle;
      }
      var idx = row[0];
      var code = 'bv' + String(idx).padStart(3, '0');
      var file = String(row[3] || (code + '.ogg'));
      var div = document.createElement('div');
      div.className = 'vrow';
      div.setAttribute('data-index', String(idx));
      var no = document.createElement('div');
      no.className = 'v-idx';
      no.textContent = String(idx).padStart(3, '0');
      var meta = document.createElement('div');
      meta.className = 'v-meta';
      var nm = document.createElement('div');
      nm.className = 'v-name';
      nm.textContent = row[1];
      var sub = document.createElement('div');
      sub.className = 'v-sub';
      sub.textContent = Number(row[2]).toFixed(1) + ' 秒 · ' + file;
      meta.appendChild(nm);
      meta.appendChild(sub);
      var play = document.createElement('div');
      play.className = 'v-play';
      play.textContent = 'PLAY';
      div.appendChild(no);
      div.appendChild(meta);
      div.appendChild(play);
      div.addEventListener('click', function () {
        if (playVoiceFile('beast/' + file)) {
          $$('.vrow.active').forEach(function (x) { x.classList.remove('active'); });
          div.classList.add('active');
        }
      });
      frag.appendChild(div);
    });
    list.appendChild(frag);
    list.scrollTop = 0;
  }

  function openVoiceLib() {
    var el = $('#voiceLib');
    if (!el) return;
    voiceLibOpen = true;
    el.classList.add('show');
    el.setAttribute('aria-hidden', 'false');
    if (!voiceLibRendered) {
      voiceLibRendered = true;
      renderVoiceLib();
    }
    haptic(8);
  }

  function closeVoiceLib() {
    var el = $('#voiceLib');
    if (!el) return;
    voiceLibOpen = false;
    el.classList.remove('show');
    el.setAttribute('aria-hidden', 'true');
    haptic(6);
  }

  function bindVoiceLibrary() {
    var open = $('#btnOpenVoiceLib');
    if (open) open.addEventListener('click', openVoiceLib);
    var close = $('#btnVlibClose');
    if (close) close.addEventListener('click', closeVoiceLib);
    var search = $('#vlibSearch');
    if (search) search.addEventListener('input', renderVoiceLib);
  }

  /* ============================================================
   *  Music view
   * ============================================================ */
  var audio = new Audio();
  audio.preload = 'metadata';

  var tracks = [];
  var current = -1;
  var loopMode = 'all';
  var LOOP_ORDER = ['all', 'one', 'order', 'shuffle'];
  var LOOP_LABEL = { all: '列表', one: '单曲', order: '顺序', shuffle: '随机' };
  var seekDragging = false;

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '--:--';
    sec = Math.floor(sec + 0.0001);
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function encodeWav(buffer) {
    var data = buffer.getChannelData(0);
    var len = data.length;
    var ab = new ArrayBuffer(44 + len * 2);
    var view = new DataView(ab);
    function str(off, s) {
      for (var i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    }
    str(0, 'RIFF');
    view.setUint32(4, 36 + len * 2, true);
    str(8, 'WAVE');
    str(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    str(36, 'data');
    view.setUint32(40, len * 2, true);
    var off = 44;
    for (var i = 0; i < len; i++) {
      var s = data[i];
      if (s > 1) s = 1; else if (s < -1) s = -1;
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      off += 2;
    }
    return ab;
  }

  function synthBuiltin() {
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error('OfflineAudioContext unavailable'));

    var sr = 44100;
    var bpm = 132;
    var beat = 60 / bpm;
    var bars = 8;
    var totalBeats = bars * 4;
    var dur = totalBeats * beat;
    var ctx = new OAC(1, Math.ceil(sr * dur), sr);

    var master = ctx.createGain();
    master.gain.value = 0.72;
    master.connect(ctx.destination);

    var bassFilter = ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.value = 540;
    bassFilter.Q.value = 4;
    bassFilter.connect(master);

    var leadBus = ctx.createGain();
    leadBus.gain.value = 1;
    leadBus.connect(master);

    function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

    function kick(t) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.12);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 0.24);
    }

    function noiseBurst(t, length, gain, hpFreq) {
      var n = Math.max(1, Math.floor(sr * length));
      var buf = ctx.createBuffer(1, n, sr);
      var d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = hpFreq || 3000;
      var g = ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + length);
      src.connect(hp);
      hp.connect(g);
      g.connect(master);
      src.start(t);
    }

    function tone(type, freq, t, length, gain, dest) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + length);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + length + 0.02);
    }

    function snare(t) {
      noiseBurst(t, 0.13, 0.28, 1400);
      tone('triangle', 190, t, 0.07, 0.14, master);
    }

    var bassLine = [33, 33, 36, 33, 40, 33, 38, 33];
    var leadLine = [69, 72, 76, 81, 79, 76, 72, 76, 69, 72, 76, 81, 83, 81, 79, 76];

    for (var b = 0; b < totalBeats; b++) {
      var t = b * beat;
      kick(t);
      if (b % 4 === 1 || b % 4 === 3) snare(t);
      noiseBurst(t + beat * 0.5, 0.035, 0.055, 7000);
      if (b % 4 === 3) noiseBurst(t + beat * 0.25, 0.025, 0.03, 8000);
      tone('sawtooth', midi(bassLine[b % 8]), t, beat * 0.46, 0.15, bassFilter);
    }
    for (var bar = 0; bar < bars; bar++) {
      if (bar % 2 === 0) continue;
      for (var i = 0; i < 16; i++) {
        var lt = bar * 4 * beat + i * (beat / 4);
        tone('square', midi(leadLine[i]), lt, beat * 0.2, 0.045, leadBus);
      }
    }
    noiseBurst(0, 0.7, 0.12, 2200);

    return ctx.startRendering().then(function (buffer) {
      var wav = encodeWav(buffer);
      var url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
      return { url: url, duration: buffer.duration };
    });
  }

  function renderPlayerEmpty() {
    $('#npTitle').textContent = '曲を追加してください';
    $('#npArtist').textContent = 'YJSP MUSIC';
    $('#npDur').textContent = '--:--';
    $('#npFmt').textContent = '--';
    $('#npSrc').textContent = '内置合成';
    $('#curTime').textContent = '0:00';
    $('#totTime').textContent = '--:--';
    var seek = $('#seek');
    seek.max = 100;
    seek.value = 0;
    seek.disabled = true;
    fillRange(seek, 0);
    $('#btnPlay').classList.remove('playing');
  }

  function updatePlayIcon() {
    var btn = $('#btnPlay');
    if (!btn) return;
    btn.classList.toggle('playing', !audio.paused && current >= 0);
  }

  function renderPlaylist() {
    var list = $('#playlist');
    if (!list) return;
    list.innerHTML = '';
    var count = $('#trackCount');
    if (count) count.textContent = tracks.length + ' 曲';
    if (!tracks.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'プレイリストは空です。右上のボタンから音楽を追加してください。';
      list.appendChild(empty);
      return;
    }
    tracks.forEach(function (t, i) {
      var row = document.createElement('div');
      row.className = 'track' + (i === current ? ' active' : '');

      var idx = document.createElement('div');
      idx.className = 'idx';
      idx.textContent = i === current ? 'ON' : String(i + 1).padStart(2, '0');

      var meta = document.createElement('div');
      meta.className = 'meta';
      var title = document.createElement('div');
      title.className = 't-title';
      title.textContent = t.title;
      var artist = document.createElement('div');
      artist.className = 't-artist';
      artist.textContent = t.artist + (t.album ? ' · ' + t.album : '');
      meta.appendChild(title);
      meta.appendChild(artist);

      var dur = document.createElement('div');
      dur.className = 'dur';
      dur.textContent = fmtTime(t.duration);

      row.appendChild(idx);
      row.appendChild(meta);
      row.appendChild(dur);

      if (!t.builtin) {
        var rm = document.createElement('button');
        rm.className = 'rm';
        rm.type = 'button';
        rm.setAttribute('aria-label', '移除');
        rm.textContent = '×';
        rm.addEventListener('click', function (ev) {
          ev.stopPropagation();
          removeTrack(i);
        });
        row.appendChild(rm);
      }
      row.addEventListener('click', function () { playTrack(i); });
      list.appendChild(row);
    });
  }

  function loadTrack(i, shouldPlay) {
    if (i < 0 || i >= tracks.length) return;
    current = i;
    var t = tracks[i];
    try { audio.src = t.url; } catch (e) {}

    $('#npTitle').textContent = t.title;
    $('#npArtist').textContent = t.artist;
    $('#npDur').textContent = t.duration > 0 ? fmtTime(t.duration) : '--:--';
    $('#npFmt').textContent = t.fmt || 'AUDIO';
    $('#npSrc').textContent = t.src || '本地文件';
    $('#curTime').textContent = '0:00';
    $('#totTime').textContent = t.duration > 0 ? fmtTime(t.duration) : '--:--';

    var seek = $('#seek');
    seek.disabled = false;
    seek.max = t.duration && isFinite(t.duration) ? t.duration : 100;
    seek.value = 0;
    fillRange(seek, 0);

    renderPlaylist();
    if (shouldPlay) playAudio();
    updatePlayIcon();
  }

  function playAudio() {
    if (current < 0) return;
    var p = null;
    try { p = audio.play(); } catch (e) { p = null; }
    if (p && p.catch) {
      p.catch(function () {
        toast('这个音源暂时不能播放');
        updatePlayIcon();
      });
    }
    setTimeout(updatePlayIcon, 30);
  }

  function playTrack(i) {
    if (i < 0 || i >= tracks.length) return;
    loadTrack(i, true);
    haptic(10);
  }

  function playNext(auto) {
    if (!tracks.length) return;
    if (loopMode === 'shuffle' && tracks.length > 1) {
      var n, guard = 0;
      do { n = Math.floor(Math.random() * tracks.length); guard++; } while (n === current && guard < 12);
      loadTrack(n, true);
      return;
    }
    if (current < tracks.length - 1) {
      loadTrack(current + 1, true);
      return;
    }
    if (auto && loopMode === 'order') {
      audio.currentTime = 0;
      updatePlayIcon();
      return;
    }
    loadTrack(0, true);
  }

  function playPrev() {
    if (!tracks.length) return;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadTrack(current > 0 ? current - 1 : tracks.length - 1, true);
  }

  function onEnded() {
    if (!tracks.length) return;
    if (loopMode === 'one') {
      try { audio.currentTime = 0; } catch (e) {}
      playAudio();
      return;
    }
    if (loopMode === 'shuffle' && tracks.length > 1) {
      var n, guard = 0;
      do { n = Math.floor(Math.random() * tracks.length); guard++; } while (n === current && guard < 12);
      loadTrack(n, true);
      return;
    }
    if (current < tracks.length - 1) {
      loadTrack(current + 1, true);
      return;
    }
    if (loopMode === 'all') {
      loadTrack(0, true);
      return;
    }
    audio.currentTime = 0;
    updatePlayIcon();
  }

  function jump(delta) {
    if (current < 0) return;
    var d = tracks[current].duration || audio.duration || 0;
    var t = audio.currentTime + delta;
    if (d && isFinite(d)) t = Math.min(d, t);
    t = Math.max(0, t);
    try { audio.currentTime = t; } catch (e) {}
    haptic(8);
  }

  function removeTrack(i) {
    if (i < 0 || i >= tracks.length) return;
    var t = tracks[i];
    if (t.builtin) return;
    var wasCurrent = (i === current);
    var wasPlaying = wasCurrent && !audio.paused;
    try { URL.revokeObjectURL(t.url); } catch (e) {}
    tracks.splice(i, 1);

    if (!tracks.length) {
      current = -1;
      audio.pause();
      try { audio.removeAttribute('src'); audio.load(); } catch (e) {}
      renderPlayerEmpty();
      renderPlaylist();
      return;
    }
    if (i < current) current -= 1;
    if (wasCurrent) {
      if (current >= tracks.length) current = tracks.length - 1;
      loadTrack(current, wasPlaying);
    } else {
      renderPlaylist();
    }
  }

  function addTrack(t, playNow) {
    tracks.push(t);
    if (current < 0) {
      loadTrack(0, false);
    } else {
      renderPlaylist();
    }
    if (playNow) playTrack(tracks.length - 1);
  }

  function addPresetTracks() {
    addTrack({
      title: 'INMU KING', artist: 'inm', album: 'INMU KING',
      url: '../audio/INMU-KING.mp3', duration: 221.856, fmt: 'MP3', src: '内置音声', builtin: true
    }, false);
    addTrack({
      title: 'YAJU＆U', artist: 'inm', album: 'YAJU＆U',
      url: '../audio/YAJU-U.mp3', duration: 20.76, fmt: 'MP3', src: '内置音声', builtin: true
    }, false);
  }

  function buildBuiltin() {
    synthBuiltin().then(function (res) {
      addTrack({
        title: '810 (IKSG Theme)',
        artist: 'YJSP Sound Lab',
        album: '野獣のテーマ',
        url: res.url,
        duration: res.duration,
        fmt: 'WAV',
        src: '内置合成',
        builtin: true
      }, false);
    }).catch(function (err) {
      if (window.console && console.log) console.log('builtin synth failed:', err);
    });
  }

  function bindMusic() {
    var seek = $('#seek');
    var filePicker = $('#filePicker');

    $('#btnPlay').addEventListener('click', function () {
      if (current < 0) { toast('先に曲を追加してください'); return; }
      if (audio.paused) playAudio(); else audio.pause();
      haptic(10);
    });
    $('#btnNext').addEventListener('click', function () { playNext(false); haptic(8); });
    $('#btnPrev').addEventListener('click', function () { playPrev(); haptic(8); });
    $('#btnMinus30').addEventListener('click', function () { jump(-30); });
    $('#btnPlus30').addEventListener('click', function () { jump(30); });
    $('#btnLoop').addEventListener('click', function () {
      var idx = LOOP_ORDER.indexOf(loopMode);
      loopMode = LOOP_ORDER[(idx + 1) % LOOP_ORDER.length];
      $('#loopText').textContent = LOOP_LABEL[loopMode];
      toast('播放模式：' + LOOP_LABEL[loopMode]);
      haptic(8);
    });
    $('#loopText').textContent = LOOP_LABEL[loopMode];

    seek.addEventListener('input', function () {
      seekDragging = true;
      var v = parseFloat(seek.value) || 0;
      var d = (current >= 0 && tracks[current]) ? tracks[current].duration : 0;
      $('#curTime').textContent = fmtTime(v);
      fillRange(seek, d ? (v / d) * 100 : 0);
    });
    seek.addEventListener('change', function () {
      if (current >= 0) {
        try { audio.currentTime = parseFloat(seek.value) || 0; } catch (e) {}
      }
      seekDragging = false;
    });
    seek.addEventListener('pointerup', function () { seekDragging = false; });
    seek.addEventListener('touchend', function () { seekDragging = false; });

    audio.addEventListener('play', updatePlayIcon);
    audio.addEventListener('pause', updatePlayIcon);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('loadedmetadata', function () {
      if (current < 0 || !tracks[current]) return;
      var t = tracks[current];
      if (isFinite(audio.duration) && audio.duration > 0) {
        t.duration = audio.duration;
        $('#npDur').textContent = fmtTime(t.duration);
        $('#totTime').textContent = fmtTime(t.duration);
        seek.max = Math.max(1, t.duration);
        renderPlaylist();
      }
      updatePlayIcon();
    });
    audio.addEventListener('timeupdate', function () {
      if (current < 0 || seekDragging) return;
      var t = tracks[current];
      var d = (t && t.duration) || audio.duration || 0;
      if (d && isFinite(d)) {
        $('#totTime').textContent = fmtTime(d);
        $('#npDur').textContent = fmtTime(d);
        seek.max = Math.max(1, d);
      }
      var ct = audio.currentTime || 0;
      seek.value = d ? Math.min(ct, d) : ct;
      fillRange(seek, d ? (ct / d) * 100 : 0);
      $('#curTime').textContent = fmtTime(ct);
    });
    audio.addEventListener('error', function () {
      if (current >= 0 && tracks[current] && !tracks[current].builtin) {
        toast('无法播放这个音频文件');
      }
      updatePlayIcon();
    });

    $('#btnAddMusic').addEventListener('click', function () {
      if (filePicker) filePicker.click();
    });
    if (filePicker) {
      filePicker.addEventListener('change', function () {
        var files = Array.prototype.slice.call(filePicker.files || []).slice(0, 80);
        if (!files.length) return;
        var firstAdded = tracks.length;
        files.forEach(function (file) {
          var url;
          try { url = URL.createObjectURL(file); } catch (e) { return; }
          var base = file.name.replace(/\.[^.]+$/, '');
          var artist = '本地音乐';
          var title = base;
          var parts = base.split(/\s+-\s+/);
          if (parts.length >= 2) {
            artist = parts[0];
            title = parts.slice(1).join(' - ');
          }
          var t = {
            title: title,
            artist: artist,
            album: '本地音乐',
            url: url,
            duration: 0,
            fmt: ((file.name.split('.').pop() || 'audio') + '').toUpperCase(),
            src: '本地文件',
            builtin: false
          };
          tracks.push(t);
          var idx = tracks.length - 1;
          var probe = new Audio();
          probe.preload = 'metadata';
          probe.src = url;
          t._probe = probe;
          probe.addEventListener('loadedmetadata', function () {
            if (isFinite(probe.duration) && probe.duration > 0) {
              t.duration = probe.duration;
              if (current === idx) {
                $('#npDur').textContent = fmtTime(t.duration);
                $('#totTime').textContent = fmtTime(t.duration);
                seek.max = Math.max(1, t.duration);
              }
              renderPlaylist();
            }
            try { delete t._probe; } catch (e) {}
          }, { once: true });
          probe.addEventListener('error', function () {
            try { delete t._probe; } catch (e) {}
          }, { once: true });
        });
        if (trackCountAdded(firstAdded)) {
          if (current < 0) { current = 0; loadTrack(0, false); }
          renderPlaylist();
          playTrack(firstAdded);
          toast('已添加 ' + (tracks.length - firstAdded) + ' 首；本地音乐仅本次会话保留');
        }
        filePicker.value = '';
      });
    }
  }

  function trackCountAdded(firstAdded) {
    return tracks.length > firstAdded;
  }

  /* ============================================================
   *  Voice input (1.9.0) — system SpeechRecognizer or Vosk offline; no TTS
   * ============================================================ */
  var voiceListening = false, voiceCbId = '', voiceTarget = '#chatInput', voiceBase = '', voiceSeq = 0, voiceEngineActive = 'system';
  window.__yjspVoice = function (cbId, kind, text) {
    if (!voiceListening || cbId !== voiceCbId) return;
    var input = $(voiceTarget || '#chatInput');
    if (!input) return;
    if (kind === 'partial') {
      input.value = voiceBase + String(text || '');
    } else if (kind === 'result') {
      input.value = voiceBase + String(text || '');
      stopVoiceUI();
      toast('语音输入完成');
      try { input.focus(); } catch (e) {}
    } else if (kind === 'loading') {
      toast(String(text || '正在准备离线模型…'));
    } else if (kind === 'ready') {
      toast('请说话（' + (voiceEngineActive === 'vosk' ? 'Vosk 离线' : '系统') + '）…');
    } else if (kind === 'error') {
      toast('语音输入：' + (text || '失败'));
      stopVoiceUI();
    } else if (kind === 'end') {
      if (!input.value || input.value === voiceBase) stopVoiceUI();
    }
  };
  function stopVoiceUI() {
    voiceListening = false;
    voiceCbId = '';
    $$('.mic-btn').forEach(function (b) { b.classList.remove('listening'); });
  }
  function startVoiceInput(targetSel) {
    if (voiceListening) {
      if (Bridge) {
        try {
          if (voiceEngineActive === 'vosk' && Bridge.stopVoskVoiceInput) Bridge.stopVoskVoiceInput();
          else if (Bridge.stopVoiceInput) Bridge.stopVoiceInput();
        } catch (e) {}
      }
      stopVoiceUI();
      return;
    }
    var eng = settings.voiceEngine === 'vosk' ? 'vosk' : 'system';
    var fn = Bridge && (eng === 'vosk' ? Bridge.startVoskVoiceInput : Bridge.startVoiceInput);
    if (typeof fn !== 'function') {
      toast(eng === 'vosk' ? '当前环境没有 Vosk 语音桥（810 App 内运行）' : '当前环境没有语音输入桥（810 App 内运行）');
      return;
    }
    var input = $(targetSel);
    if (!input) return;
    voiceTarget = targetSel;
    voiceBase = String(input.value || '');
    voiceCbId = 'v' + (++voiceSeq);
    voiceListening = true;
    voiceEngineActive = eng;
    var btn = $(targetSel === '#cxInput' ? '#btnCxMic' : '#btnChatMic');
    if (btn) btn.classList.add('listening');
    try {
      fn.call(Bridge, settings.voiceLang === 'ja-JP' ? 'ja-JP' : 'zh-CN', voiceCbId);
      toast(eng === 'vosk' ? 'Vosk 离线：准备模型中…' : '请说话（' + (settings.voiceLang === 'ja-JP' ? '日本語' : '中文') + '）…');
    } catch (e) {
      stopVoiceUI();
      toast('语音输入启动失败：' + e);
    }
    haptic(8);
  }
  function bindVoiceInput() {
    var cm = $('#btnChatMic');
    if (cm) cm.addEventListener('click', function () { startVoiceInput('#chatInput'); });
    var cxm = $('#btnCxMic');
    if (cxm) cxm.addEventListener('click', function () { startVoiceInput('#cxInput'); });
  }

  /* ============================================================
   *  Rich rendering SDKs (marked / highlight.js / DOMPurify / Mermaid / KaTeX)
   * ============================================================ */
  function initRichSdks() {
    if (window.mermaid) {
      try { mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'strict', fontFamily: 'inherit' }); } catch (e) {}
    }
  }
  function hasMarkdown(t) {
    return /```|^#{1,6}\s|^\s*[-*+]\s|^\s*\d+\.\s|\*\*|\[[^\]]+\]\([^)]+\)|\$\$|^\|.+\|$/m.test(String(t || ''));
  }
  function renderRich(el, text) {
    var t = String(text == null ? '' : text);
    if (!el) return;
    if (!window.marked || !window.DOMPurify || !hasMarkdown(t)) {
      el.classList.remove('md');
      el.textContent = t;
      return;
    }
    try {
      var html = marked.parse(t, { gfm: true, breaks: true, mangle: false, headerIds: false });
      el.innerHTML = DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, ADD_ATTR: ['target'] });
      el.classList.add('md');
      el.querySelectorAll('pre code').forEach(function (code) {
        if (window.hljs) { try { hljs.highlightElement(code); } catch (e) {} }
      });
      var mer = el.querySelectorAll('code.language-mermaid');
      var mNodes = [];
      mer.forEach(function (c) {
        var wrap = c.closest('pre') || c;
        var div = document.createElement('div');
        div.className = 'mermaid';
        div.textContent = c.textContent;
        wrap.replaceWith(div);
        mNodes.push(div);
      });
      if (mNodes.length && window.mermaid) {
        try { mermaid.run({ nodes: mNodes, suppressErrors: true }); } catch (e) {}
      }
      if (window.renderMathInElement) {
        try {
          renderMathInElement(el, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '$', right: '$', display: false },
              { left: '\\(', right: '\\)', display: false },
              { left: '\\[', right: '\\]', display: true }
            ],
            throwOnError: false
          });
        } catch (e) {}
      }
    } catch (e) {
      el.classList.remove('md');
      el.textContent = t;
    }
  }

  /* ============================================================
   *  Gallery & avatar
   * ============================================================ */
  var OUTFIT_CN = { casual: '常服', bikini: '比基尼', maid: '女仆', bunny: '兔女郎', kendo: '剑道', homewear: '宅家', yukata: '温泉浴衣' };
  var AVATAR_RE = /^(standee|event)_(casual|bikini|maid|bunny|kendo|homewear|yukata)$/;
  var GALLERY_DATA = {
    standee: [
      { id: 'casual', name: '常服 · 第四章配色', sub: '白 T ISLANDERS + 茶棕短裤', img: 'gallery/standee_casual.webp', desc: '白色短袖 T 恤（胸前黑色弧形 ISLANDERS 字样）+ 茶棕色短裤 + 白/棕运动鞋 + 米白挎包；黑色短碎发 + 柠檬黄运动发带；站姿比耶插兜，俏皮元气微笑。' },
      { id: 'bikini', name: '比基尼 · 湖蓝三点式', sub: '纯色三角杯 + 白细带 + 高跟凉鞋', img: 'gallery/standee_bikini.webp', desc: '湖蓝/天蓝纯色三角杯三点式比基尼（白色细带绕颈与侧系带）；白色细跟凉鞋配湖蓝脚背带与脚踝带；微湿黑色短 bob + 湖蓝发夹（画面左侧/角色右额）；站姿比耶，元气笑。' },
      { id: 'maid', name: '女仆 · 黑白洛丽塔', sub: '包裹多 + 白色蕾丝大领 + 中跟玛丽珍', img: 'gallery/standee_maid.webp', desc: '黑白洛丽塔女仆装（黑色泡泡长袖、白色蕾丝荷叶边大领、白围裙、过膝黑长裙双层白蕾丝、白过膝袜、黑色中跟玛丽珍）；黑白短发波波头 + 黑白蝴蝶结；元气飒爽站姿提裙。' },
      { id: 'bunny', name: '兔女郎 · 全黑', sub: '黑亮面礼服 + 黑兔耳 + 黑丝高跟', img: 'gallery/standee_bunny.webp', desc: '全黑兔女郎造型（黑色亮面燕尾短礼服、白领结、黑兔耳、黑色连裤袜、黑色高跟鞋）；侧分黑色微卷短 bob；一手叉腰一手扶兔耳，俏皮微笑。' },
      { id: 'kendo', name: '剑道 · 场外实训', sub: '户外装备 + 亮橙马甲 + 黄绿帽', img: 'gallery/standee_kendo.webp', desc: '深蓝剑道服与袴 + 亮橙防风马甲、青绿长袖罩衫、黄绿遮阳帽 + 粉头巾、亮黄背包、蓝色水壶、白色护手（深蓝护腕）、足袋 + 白/灰带橙运动鞋；黑色短发；持竹刀站姿。' },
      { id: 'homewear', name: '宅家 · 毛绒连体衣', sub: '奶油白连帽 + 长拉链 + 鞋衣一体粗跟靴', img: 'gallery/standee_homewear.webp', desc: '奶油白一体式毛茸茸连帽连体衣（长拉链领口到裆部、连体粗跟短靴与衣服一体、只露脸和手、松垮但凸显身材、无内衣）；蓬松微乱黑色短 bob + 呆毛 + 兜帽；站姿一手叉腰一手轻拉兜帽，慵懒微笑。' },
      { id: 'yukata', name: '浴衣 · 温泉旅馆', sub: '浅蓝底白花 + 深蓝腰带 + 丸子头', img: 'gallery/standee_yukata.webp', desc: '温泉旅馆的浅蓝底白色小花纹浴衣，腰系深蓝带子，头发盘成丸子头配白色发饰，赤脚木屐；一手轻提袖口，温柔元气微笑。与海边的比基尼区分开。' }
    ],
    event: [
      { id: 'casual', name: '放学路上的偶遇', sub: '傍晚街角 · 中景略低 · 动', img: 'gallery/event_casual.webp', desc: '第四章配色常服（白 T ISLANDERS + 茶棕短裤 + 白/棕运动鞋 + 米白挎包），黑短发 + 柠檬黄运动发带；夕阳街角回头挥手，活力满满。' },
      { id: 'bikini', name: '盛夏海边的邀约', sub: '从脚端看向头部的低机位 · 半静半动', img: 'gallery/event_bikini.webp', desc: '背对镜头、脚朝镜头俯卧沙滩躺椅，回眸笑看镜头；湖蓝三点式比基尼 + 白/湖蓝高跟凉鞋；海滩、草帽与冷饮。' },
      { id: 'maid', name: '午后的茶会', sub: '洋馆窗边下午茶 · 元气飒爽', img: 'gallery/event_maid.webp', desc: '黑白洛丽塔女仆装包裹多 + 黑色中跟玛丽珍；笔直站定、一手叉腰一手利落提裙，元气飒爽爽朗笑。' },
      { id: 'bunny', name: '夜晚的舞台', sub: '仰拍中近景 · 舞台聚光灯与霓虹 · 动', img: 'gallery/event_bunny.webp', desc: '全黑兔女郎礼服 + 白领结、黑兔耳、黑丝高跟鞋；一手扶兔耳一手叉腰的舞台 pose。' },
      { id: 'kendo', name: '场外实训', sub: '广角略低 · 山林训练场 · 动', img: 'gallery/event_kendo.webp', desc: '深蓝剑道服 + 亮橙马甲/青绿罩衫/黄绿帽粉头巾/背包/水壶/白色护手/户外鞋；挥竹刀，动感广角。' },
      { id: 'homewear', name: '慵懒的午后', sub: '略俯中近景 · 客厅沙发 · 静', img: 'gallery/event_homewear.webp', desc: '斜倚米色沙发、双腿舒展、连体粗跟靴完整入画；奶油白毛绒连帽连体衣（长拉链领口到裆、只露脸手）；热饮曲奇、杂志与绿植。' },
      { id: 'yukata', name: '温泉旅馆的傍晚', sub: '暖光 · 木质露台与灯笼 · 浴衣', img: 'gallery/event_yukata.webp', desc: '浅蓝底白花浴衣与深蓝腰带、丸子头；温泉旅馆暖色灯笼与木质露台氛围，远处白雾温泉，回眸微笑。' },
            { id: 'forest', name: '森林的午后', sub: '下北沢の森 · 木漏れ日与小溪', img: 'gallery/event_forest.webp', desc: '常服：白色短袖 T 恤（胸前清晰黑色弧形 ISLANDERS 字样）、茶棕短裤、柠檬黄运动发带、黑短发；白/棕运动鞋与米白挎包放在身旁石头上。先輩坐在画面左侧溪边覆苔岩石上，赤脚轻点水面，手拿红黄枫叶闭眼浅笑；右侧木桥、溪流、树影与木漏れ日，安静治愈。' },
            { id: 'mountain', name: '茶沢山山顶', sub: '山顶观景台 · 下北沢街区与海岸线', img: 'gallery/event_mountain.webp', desc: '常服：白色短袖 T 恤（胸前黑色弧形 ISLANDERS 字样）、茶棕短裤、白/棕运动鞋、米白挎包、柠檬黄运动发带、黑短发。先輩站在左侧石阶顶端，一手叉腰、一手抬到额前遮阳远眺右侧海岸，侧脸张嘴开朗大笑，短发扬起；远景下北沢街区、沙滩海岸线、蓝天白云与野花，清爽明亮。' },
            { id: 'beach', name: '夏日海滩', sub: '遮阳伞 · 海浪 · 湖蓝比基尼', img: 'gallery/event_beach.webp', desc: '微湿黑色短 bob + 湖蓝发夹、健康浅小麦肤色、丰满运动身材；湖蓝色纯色三角杯三点式比基尼（白色细带绕颈与侧系带），一手提着白色细跟高跟凉鞋（湖蓝脚背带与脚踝带）。先輩在右侧浅水浪花中奔跑踏浪、另一手高举，眨眼张嘴大笑；左侧红白遮阳伞、躺椅与冰镇汽水，碧海蓝天与积云。' },
            { id: 'livehouse', name: '下北沢ライブハウス', sub: '观众席应援 · 舞台灯光与荧光棒', img: 'gallery/event_livehouse.webp', desc: '先輩是台下观众：常服（白 T 胸前清晰黑色弧形 ISLANDERS 字样 + 茶棕短裤 + 白/棕运动鞋 + 米白挎包 + 柠檬黄运动发带 + 黑短发）站在中央偏右的前景观众席，双手高举绿色荧光棒应援，转头面向镜头张嘴兴奋大笑；左侧中景舞台有乐队成员剪影、鼓组、音箱堆、暖橙紫聚光灯与串灯，周围是观众剪影与成排荧光棒。' },
            { id: 'theater_venue', name: '下北沢小劇場外观', sub: '傍晚街景 · 小剧场入口与暖灯', img: 'gallery/event_theater_venue.webp', desc: '下北沢小劇場建筑外观（场景空镜）：木质门面、红丝绒椭圆招牌与暖色灯泡、剧面具海报、深蓝暖帘、门前自行车与盆栽、街道行人剪影与远处霓虹灯；傍晚暖光，无角色，无文字水印。' },
            { id: 'record', name: '下北沢レコード店内', sub: '黑胶货架 · 霓虹音符与暖灯', img: 'gallery/event_record.webp', desc: '下北沢レコード室内场景卡（阿里云百炼 qwen-image-3.5 生成，乱码文字本地清理）：左侧整面黑胶墙与彩色唱片脊，中央木箱里斜放三张封套，右侧试听机与霓虹音符灯牌，木地板与暖黄吊灯；无角色空镜，无文字水印。' },
            { id: 'vintage', name: '下北沢古着屋店内', sub: '砖墙衣架 · 镜灯与更衣帘', img: 'gallery/event_vintage.webp', desc: '下北沢古着屋室内场景卡（阿里云百炼 qwen-image-3.5 生成，乱码文字本地清理）：左排乐队 T 恤与外套衣架，中央椭圆镜与暖色镜灯，前方木桌叠放牛仔与靴子，右侧更衣帘、绿植与暖黄吊灯；无角色空镜，无文字水印。' },
            { id: 'theater_stage', name: '下北沢小劇場舞台', sub: '红丝绒幕布 · 聚光灯与座椅', img: 'gallery/event_theater_stage.webp', desc: '下北沢小劇場舞台内景卡（阿里云百炼 qwen-image-3.5 生成）：红丝绒大幕与侧幕、中央聚光灯与立麦、木地板舞台、脚灯和前景红绒座椅剪影；无角色空镜，无文字水印。' },
            { id: 'cafe', name: '红茶馆的午后', sub: '窗边座位 · 红茶与暖灯', img: 'gallery/event_cafe.webp', desc: '红茶馆室内场景卡（本地矢量绘制）：左侧夜景大窗与灯牌剪影、上方木架与三盏暖黄吊灯、中央圆桌与茶壶茶杯、右侧菜单架与绿植；无角色空镜，无文字水印。' },
            { id: 'home', name: '野獃邸客厅', sub: '沙发 · 书架 · 夜色窗景', img: 'gallery/event_home.webp', desc: '野獃邸客厅场景卡（本地矢量绘制）：左侧夜色大窗与城市灯光、右侧书架与电视柜、中央布艺沙发与矮桌、暖黄吊灯、绿植与落地灯；无角色空镜，无文字水印。' },
            { id: 'park', name: '夜色公园', sub: '月光 · 长椅 · 路灯与喷泉', img: 'gallery/event_park.webp', desc: '晚间公园场景卡（本地矢量绘制）：满月与星空、两侧暖黄路灯、林间步道、木长椅、中央小喷泉与树影；无角色空镜，无文字水印。' },
            { id: 'arcade', name: '霓虹街机厅', sub: '音游机台 · 霓虹灯与节奏踏板', img: 'gallery/event_arcade.webp', desc: '街机厅室内场景卡（本地矢量绘制）：紫黑大厅、霓虹灯管、左右街机柜与中央音游机台、彩色判定方块、粉色/青色氛围光与踏板区；无角色空镜，无文字水印。' },
    ],
    avatar: []
  };
  ['standee', 'event'].forEach(function (kind) {
    ['casual', 'bikini', 'maid', 'bunny', 'kendo', 'homewear', 'yukata'].forEach(function (n) {
      var id = kind + '_' + n;
      GALLERY_DATA.avatar.push({
        id: id,
        name: (kind === 'standee' ? '立绘头像 · ' : '场景头像 · ') + OUTFIT_CN[n],
        sub: kind === 'standee' ? '透明底 512×512' : '场景底 512×512',
        img: 'avatars/' + id + '.webp',
        desc: kind === 'standee'
          ? '来自现用透明立绘的 512×512 头像（透明底），可用于主页徽章与聊天气泡。'
          : '来自场景事件卡的 512×512 头像（场景背景），带事件氛围。'
      });
    });
  });
  var galleryKind = 'standee';
  var galleryIndex = 0;
  var galleryViewerOpen = false;

  var OUTFIT_DEFS = {
    casual: { name: '常服', typeLabel: '日常', desc: '白 T + 茶棕短裤的第四章配色常服，轻松自在', scenes: '街角 / 外出 / 日常', perMin: { mood: 0.15, trust: 0.05 }, switchFx: { mood: 2, trust: 1 }, mods: { mood: 1, desire: 1, trust: 1, possess: 1, energy: 1 } },
    bikini: { name: '比基尼', typeLabel: '泳装', desc: '湖蓝三点式比基尼，清凉又大胆', scenes: '温泉 / 海边 / 盛夏', perMin: { mood: 0.08, desire: 0.22, possess: 0.05 }, switchFx: { mood: 2, desire: 5, possess: 2 }, mods: { mood: 1.05, desire: 1.2, trust: 1, possess: 1.1, energy: 1 } },
    maid: { name: '女仆装', typeLabel: '服务', desc: '黑白洛丽塔女仆装，利落又可爱', scenes: '红茶馆 / 茶会 / 用餐', perMin: { mood: 0.1, trust: 0.12, desire: 0.05 }, switchFx: { mood: 3, trust: 3 }, mods: { mood: 1.05, desire: 1, trust: 1.2, possess: 1, energy: 1 } },
    bunny: { name: '兔女郎', typeLabel: '夜场', desc: '全黑亮面兔女郎礼服，夜场与私密场合', scenes: '夜晚 / Love Hotel / 做爱', perMin: { mood: 0.06, desire: 0.28, possess: 0.1 }, switchFx: { mood: 2, desire: 6, possess: 3 }, mods: { mood: 1, desire: 1.25, trust: 1, possess: 1.15, energy: 1 } },
    kendo: { name: '剑道服', typeLabel: '运动', desc: '深蓝剑道服与竹刀，飒爽利落', scenes: '健身馆 / 学校 / 神社 / 户外', perMin: { mood: 0.06, trust: 0.06, energy: 0.18 }, switchFx: { mood: 2, trust: 2, energy: 4 }, mods: { mood: 1, desire: 1, trust: 1.05, possess: 1, energy: 0.8 } },
    homewear: { name: '宅家连体衣', typeLabel: '居家', desc: '奶油白毛绒连帽连体衣，内里不穿内衣裤，前襟一条拉链可以从领口一下拉到底；慵懒放松又充满危险的距离感', scenes: '自宅 / 公寓 / 休息', zip: true, perMin: { mood: 0.18, trust: 0.08, energy: 0.06, desire: 0.14, possess: 0.04 }, switchFx: { mood: 3, trust: 2, energy: 2 }, mods: { mood: 1.15, desire: 1.15, trust: 1.1, possess: 1.1, energy: 1 } },
    yukata: { name: '温泉浴衣', typeLabel: '和风', desc: '浅蓝底白色小花纹的温泉旅馆浴衣，深蓝腰带，头发盘成丸子头配白色发饰；木屐与袖口间露出的小臂，和海边比基尼是两种风情', scenes: '温泉旅馆 / 露天温泉 / 夏日祭', perMin: { mood: 0.16, trust: 0.1, desire: 0.08, energy: 0.05 }, switchFx: { mood: 3, trust: 2, desire: 2, energy: 1 }, mods: { mood: 1.1, trust: 1.15, desire: 1.08, possess: 1.05, energy: 1 } }
  };
  var OUTFIT_KIND_LABEL = { standee: '立绘版', event: '场景版' };
  function outfitPartsOf(id) { var m = /^(standee|event)_([a-z]+)$/.exec(String(id || '')); return m ? { kind: m[1], outfit: m[2] } : null; }
  function outfitDefOf(id) { var p = outfitPartsOf(id); return p ? (OUTFIT_DEFS[p.outfit] || null) : null; }
  function outfitFullName(id) { var p = outfitPartsOf(id); if (!p) return '立绘版·常服'; var d = OUTFIT_DEFS[p.outfit]; return (OUTFIT_KIND_LABEL[p.kind] || p.kind) + '·' + (d ? d.name : p.outfit); }
  function outfitFxFor(id) {
    var p = outfitPartsOf(id); if (!p) return null;
    var d = OUTFIT_DEFS[p.outfit]; if (!d) return null;
    var fx = {};
    Object.keys(d.switchFx || {}).forEach(function (k) { fx[k] = d.switchFx[k]; });
    if (p.kind === 'event') Object.keys(fx).forEach(function (k) { if (fx[k] > 0) fx[k] += 1; });
    return fx;
  }
  function outfitMods() {
    var id = currentAvatarId(), d = outfitDefOf(id), p = outfitPartsOf(id);
    if (!d || !p || p.outfit === 'casual') return { __active: false, mood: 1, desire: 1, trust: 1, possess: 1, energy: 1 };
    var m = d.mods || {};
    return { __active: true, mood: Number(m.mood) || 1, desire: Number(m.desire) || 1, trust: Number(m.trust) || 1, possess: Number(m.possess) || 1, energy: Number(m.energy) || 1 };
  }
  function outfitModFor(k) { var m = outfitMods(); return m.__active ? (Number(m[k]) || 1) : 1; }
  function outfitPassiveText(id) {
    var d = outfitDefOf(id || currentAvatarId()); if (!d) return '';
    var pm = d.perMin || {}, parts = [];
    if (pm.mood) parts.push('心情 +' + pm.mood.toFixed(2) + '/分');
    if (pm.desire) parts.push('性欲 +' + pm.desire.toFixed(2) + '/分');
    if (pm.trust) parts.push('信赖 +' + pm.trust.toFixed(2) + '/分');
    if (pm.possess) parts.push('占有欲 +' + pm.possess.toFixed(2) + '/分');
    if (pm.energy) parts.push('精力 +' + pm.energy.toFixed(2) + '/分');
    return parts.join(' · ');
  }
  function outfitModsText(id) {
    var d = outfitDefOf(id || currentAvatarId()); if (!d) return '';
    var m = d.mods || {}, parts = [];
    if (m.mood && m.mood !== 1) parts.push('心情 ×' + m.mood.toFixed(2));
    if (m.desire && m.desire !== 1) parts.push('性欲 ×' + m.desire.toFixed(2));
    if (m.trust && m.trust !== 1) parts.push('信赖 ×' + m.trust.toFixed(2));
    if (m.possess && m.possess !== 1) parts.push('占有欲 ×' + m.possess.toFixed(2));
    if (m.energy && m.energy !== 1) parts.push('精力变化 ×' + m.energy.toFixed(2));
    return parts.length ? parts.join(' · ') : '无额外行动加成';
  }
  function renderOutfitUI() {
    var id = currentAvatarId(), d = outfitDefOf(id) || OUTFIT_DEFS.casual;
    var hint = $('#outfitHint');
    if (hint) {
      var f = outfitFxFor(id) || {}, names = { mood: '心情', desire: '性欲', trust: '信赖', possess: '占有欲', energy: '精力' }, fp = [];
      Object.keys(f).forEach(function (k) { fp.push((names[k] || k) + ' +' + f[k]); });
      hint.textContent = '当前服装：' + outfitFullName(id) + ' — ' + d.desc + ' ｜ 擅长场合：' + d.scenes + ' ｜ 每分钟：' + outfitPassiveText(id) + ' ｜ 行动加成：' + outfitModsText(id) + ' ｜ 换装反应：' + (fp.join(' · ') || '无') + ' ｜ 自动换装：' + (settings.outfitAuto === false ? '关闭' : '开启');
    }
    var st = $('#stOutfit');
    if (st) st.textContent = outfitFullName(id) + ' ｜ ' + d.typeLabel + ' ｜ 每分钟 ' + outfitPassiveText(id) + ' ｜ ' + outfitModsText(id);
  }
  function applyOutfitFx(id, opts) {
    opts = opts || {};
    if (!stats.outfitFxAt || typeof stats.outfitFxAt !== 'object') stats.outfitFxAt = {};
    var now = Date.now(), cd = 10 * 60 * 1000;
    if (!opts.force && stats.outfitFxAt[id] && (now - stats.outfitFxAt[id]) < cd) return { applied: false, cooldown: true };
    var fx = outfitFxFor(id); if (!fx) return { applied: false };
    var parts = [];
    if (fx.mood) { stats.mood = clampState((Number(stats.mood) || 0) + fx.mood); parts.push('心情 +' + fx.mood); }
    if (fx.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + fx.desire); parts.push('性欲 +' + fx.desire); }
    if (fx.trust) { stats.trust = Math.max(0, Math.min(100, (Number(stats.trust) || 0) + fx.trust)); parts.push('信赖 +' + fx.trust); }
    if (fx.possess) { stats.possess = Math.max(0, Math.min(100, (Number(stats.possess) || 0) + fx.possess)); parts.push('占有欲 +' + fx.possess); }
    if (fx.energy) { stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + fx.energy)); parts.push('精力 +' + fx.energy); }
    stats.outfitFxAt[id] = now;
    var p = outfitPartsOf(id);
    stats.lastOutfit = { id: id, name: outfitFullName(id), outfit: p ? p.outfit : '', kind: p ? p.kind : '', fx: fx, parts: parts, at: now, source: opts.source || '换装' };
    save(LS.stats, stats);
    return { applied: true, parts: parts, fx: fx };
  }
  function changeAvatar(id, opts) {
    opts = opts || {};
    if (!AVATAR_RE.test(id || '')) return false;
    var prev = currentAvatarId();
    if (prev === id && !opts.force) return false;
    settings.avatar = id;
    save(LS.set, settings);
    var fxRes = null;
    if (opts.fx !== false) fxRes = applyOutfitFx(id, opts);
    else {
      var pp = outfitPartsOf(id);
      stats.lastOutfit = { id: id, name: outfitFullName(id), outfit: pp ? pp.outfit : '', kind: pp ? pp.kind : '', fx: null, parts: ['自动换装'], at: Date.now(), source: opts.source || '自动换装' };
      save(LS.stats, stats);
    }
    addLog('OUTFIT', '先辈换装：' + outfitFullName(prev) + ' → ' + outfitFullName(id) + '（' + (opts.source || '换装') + '）' + (fxRes && fxRes.applied ? ' · ' + fxRes.parts.join(' · ') : ''));
    try { applyAvatarUI(); } catch (e) {}
    try { renderChat(); } catch (e) {}
    if (currentTab === 'gallery') { try { renderGallery(); } catch (e) {} }
    if (galleryViewerOpen) { try { updateGalleryViewerAvatarBtn(); } catch (e) {} }
    try { refreshStats(); } catch (e) {}
    try { haptic(10); } catch (e) {}
    if (opts.toast !== false) toast((opts.auto ? '先輩换上了：' : '已设为先輩头像：') + outfitFullName(id));
    return true;
  }
  function setOutfitAuto(on) {
    settings.outfitAuto = !!on;
    save(LS.set, settings);
    var sw = $('#swOutfitAuto'); if (sw) sw.checked = !!on;
    renderOutfitUI();
    addLog('OUTFIT', '自动换装：' + (on ? '开启' : '关闭'));
    if (on) { try { maybeAutoOutfit('自动换装开启'); } catch (e) {} }
    return !!on;
  }
  function autoOutfitForContext() {
    if (!localMap) return null;
    var cur = mapCurrent(); var type = cur ? (cur.type || 'default') : 'default';
    var act = stats.activity || '';
    var sexOn = !!(stats.sex && stats.sex.active);
    var w = weatherFor();
    var dating = !!(stats.date && stats.date.active);
    var outfit = 'casual', kind = 'standee';
    if (sexOn || type === 'lovehotel') { outfit = 'bunny'; kind = 'event'; }
    else if (type === 'beach') { outfit = 'bikini'; kind = 'event'; }
    else if (type === 'onsen' || /泡温泉/.test(act)) { outfit = 'yukata'; kind = 'event'; }
    else if (type === 'gym' || type === 'school' || type === 'shrine' || /健身/.test(act)) { outfit = 'kendo'; kind = 'event'; }
    else if (type === 'home' || type === 'apartment' || type === 'restroom') {
      outfit = /0721/.test(act) ? 'bunny' : 'homewear';
      kind = (/0721/.test(act) || (dating && type !== 'home')) ? 'event' : 'standee';
    }
    else if (type === 'cafe') { outfit = 'maid'; kind = 'event'; }
    else if (type === 'park' || type === 'street' || type === 'arcade' || type === 'station' || type === 'shop' || type === 'ramen' || type === 'bookstore' || type === 'river' || type === 'alley' || type === 'vending' || type === 'forest' || type === 'mountain' || type === 'livehouse' || type === 'record' || type === 'vintage' || type === 'theater') {
      outfit = 'casual'; kind = 'event';
      var outdoor = (type === 'park' || type === 'street' || type === 'river' || type === 'alley' || type === 'vending' || type === 'forest' || type === 'mountain');
      if (outdoor && w.id === 'heat') outfit = 'bikini';
      if (outdoor && (w.id === 'snow' || w.id === 'cold' || w.id === 'wind')) outfit = 'kendo';
    } else { outfit = 'casual'; kind = dating ? 'event' : 'standee'; }
    if (dating && kind === 'standee') kind = 'event';
    return kind + '_' + outfit;
  }
  function maybeAutoOutfit(reason) {
    if (settings.outfitAuto === false) return false;
    var target = autoOutfitForContext();
    if (!target) return false;
    if (currentAvatarId() === target) return false;
    return changeAvatar(target, { source: '场合·' + (reason || '变化'), auto: true, fx: false });
  }
  function currentAvatarId() {
    var id = settings.avatar;
    return AVATAR_RE.test(id || '') ? id : DEFAULT_SETTINGS.avatar;
  }
  function avatarFile(id) { return 'avatars/' + id + '.webp'; }
  function applyAvatarUI() {
    var src = avatarFile(currentAvatarId());
    var hi = $('#homeAvatarImg');
    if (hi) { hi.src = src; hi.style.display = ''; }
    var sp = $('#setAvatarPreview');
    if (sp) sp.src = src;
    try { renderOutfitUI(); } catch (e) {}
  }
  function setAvatar(id) {
    if (!AVATAR_RE.test(id || '')) return;
    changeAvatar(id, { source: '手动换装' });
  }
  function updateGalleryViewerAvatarBtn() {
    var btn = $('#gvAvatarBtn');
    if (!btn) return;
    if (galleryKind !== 'avatar') { btn.style.display = 'none'; return; }
    var item = GALLERY_DATA.avatar[galleryIndex];
    btn.style.display = '';
    btn.textContent = (item && settings.avatar === item.id) ? '已设为头像' : '设为先辈头像';
  }
  function renderGallery() {
    var grid = $('#galleryGrid');
    if (!grid) return;
    $$('#gallerySeg .seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-kind') === galleryKind);
    });
    var list = GALLERY_DATA[galleryKind] || [];
    grid.innerHTML = '';
    var count = $('#galleryCount');
    if (count) count.textContent = list.length + ' / ' + list.length;
    list.forEach(function (item, idx) {
      var card = document.createElement('div');
      card.className = 'g-card' + (galleryKind === 'avatar' && settings.avatar === item.id ? ' selected' : '');
      card.setAttribute('data-id', item.id);
      var th = document.createElement('div');
      th.className = 'g-thumb ' + (galleryKind === 'standee' ? 'standee' : galleryKind === 'event' ? 'event' : 'avatar');
      var img = document.createElement('img');
      img.src = item.img;
      img.alt = item.name;
      th.appendChild(img);
      card.appendChild(th);
      var nm = document.createElement('div');
      nm.className = 'g-name';
      nm.textContent = item.name;
      card.appendChild(nm);
      var sb = document.createElement('div');
      sb.className = 'g-sub';
      sb.textContent = item.sub;
      card.appendChild(sb);
      if (galleryKind === 'avatar') {
        var acts = document.createElement('div');
        acts.className = 'g-actions';
        var badge = document.createElement('span');
        badge.className = 'g-badge';
        var isCur = settings.avatar === item.id;
        badge.textContent = isCur ? '当前使用' : '';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn small' + (isCur ? ' y' : '');
        b.textContent = isCur ? '当前头像' : '设为头像';
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          setAvatar(item.id);
        });
        acts.appendChild(badge);
        acts.appendChild(b);
        card.appendChild(acts);
      }
      card.addEventListener('click', function () { openGalleryViewer(galleryKind, idx); });
      grid.appendChild(card);
    });
  }
  function openGalleryViewer(kind, idx) {
    var list = GALLERY_DATA[kind] || [];
    if (!list.length) return;
    galleryKind = kind;
    galleryIndex = ((idx % list.length) + list.length) % list.length;
    var item = list[galleryIndex];
    galleryViewerOpen = true;
    var v = $('#galleryViewer');
    if (!v) return;
    v.classList.add('show');
    v.setAttribute('aria-hidden', 'false');
    try { document.body.classList.add('gv-open'); } catch (e) {}
    var img = $('#gvImage');
    var fb = $('#gvFallback');
    if (img) {
      img.classList.remove('show');
      img.onload = function () { img.classList.add('show'); if (fb) fb.style.display = 'none'; };
      img.onerror = function () { if (fb) fb.style.display = 'block'; };
      img.src = item.img;
    }
    if (fb) { fb.style.display = 'block'; }
    var title = $('#gvTitle'); if (title) title.textContent = item.name;
    var sub = $('#gvSub');
    if (sub) sub.textContent = (kind === 'standee' ? '透明立绘' : kind === 'event' ? '场景事件卡' : '头像备选 · 512×512') + ' · ' + (galleryIndex + 1) + ' / ' + list.length;
    var desc = $('#gvDesc'); if (desc) desc.textContent = item.desc || '';
    updateGalleryViewerAvatarBtn();
    haptic(6);
  }
  function closeGalleryViewer() {
    var v = $('#galleryViewer');
    if (v) { v.classList.remove('show'); v.setAttribute('aria-hidden', 'true'); }
    try { document.body.classList.remove('gv-open'); } catch (e) {}
    galleryViewerOpen = false;
  }
  function bindGallery() {
    $$('#gallerySeg .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        galleryKind = b.getAttribute('data-kind') || 'standee';
        renderGallery();
        haptic(8);
      });
    });
    var close = $('#gvClose'); if (close) close.addEventListener('click', closeGalleryViewer);
    var closeBottom = $('#gvCloseBottom'); if (closeBottom) closeBottom.addEventListener('click', closeGalleryViewer);
    var prev = $('#gvPrev'); if (prev) prev.addEventListener('click', function () { openGalleryViewer(galleryKind, galleryIndex - 1); });
    var next = $('#gvNext'); if (next) next.addEventListener('click', function () { openGalleryViewer(galleryKind, galleryIndex + 1); });
    var setBtn = $('#gvAvatarBtn');
    if (setBtn) setBtn.addEventListener('click', function () {
      var item = (GALLERY_DATA[galleryKind] || [])[galleryIndex];
      if (item && galleryKind === 'avatar') setAvatar(item.id);
    });
    var v = $('#galleryViewer');
    if (v) v.addEventListener('click', function (ev) {
      if (ev.target === v || (ev.target && ev.target.classList && ev.target.classList.contains('gv-stage'))) closeGalleryViewer();
    });
    var pick = $('#btnPickAvatar');
    if (pick) pick.addEventListener('click', function () {
      galleryKind = 'avatar';
      switchTab('gallery');
      renderGallery();
      haptic(8);
    });
  }

  /* ============================================================
   *  Settings
   * ============================================================ */
  function applyAiCache() {
    if (!AI_CACHE || !AI_CACHE.key) return;
    if (settings.aiCacheVersion === AI_CACHE.version) {
      var cacheBase = aiNormBase(AI_CACHE.base || '');
      var curBase = aiNormBase(settings.aiBase || '');
      if (!aiNormKey(settings.aiKey || '') && (!curBase || curBase === cacheBase)) {
        settings.aiKey = aiNormKey(AI_CACHE.key);
        if (!settings.aiBase) settings.aiBase = cacheBase;
        if (!settings.aiModel) settings.aiModel = AI_CACHE.model;
        save(LS.set, settings);
        addLog('MODEL', '内置 API Key 为空：已恢复缓存内置 Key');
      }
      return;
    }
    settings.aiKey = AI_CACHE.key;
    if (AI_CACHE.base) settings.aiBase = AI_CACHE.base;
    if (AI_CACHE.model) settings.aiModel = AI_CACHE.model;
    settings.aiEnabled = true;
    settings.aiCacheVersion = AI_CACHE.version;
    if (!Array.isArray(settings.providers)) settings.providers = [];
    var cacheProv = { id: 'bailian-cache', name: 'Bailian 缓存', base: settings.aiBase || DEFAULT_SETTINGS.aiBase, key: settings.aiKey || '', model: settings.aiModel || DEFAULT_SETTINGS.aiModel };
    var found = -1;
    settings.providers.forEach(function (p, i) { if (p && p.id === cacheProv.id) found = i; });
    if (found >= 0) settings.providers[found] = cacheProv; else settings.providers.unshift(cacheProv);
    settings.providers = settings.providers.filter(function (p) { return p && (p.id !== 'default' || (p.key || '').trim()); });
    if (!settings.providers.length) settings.providers = [cacheProv];
    settings.providerActive = cacheProv.id;
    save(LS.set, settings);
  }

  function applySettings() {
    document.body.classList.toggle('calm', !settings.motion);
    if (!/^(standee|event)_(casual|bikini|maid|bunny|kendo|homewear)$/.test(settings.avatar || '')) {
      settings.avatar = DEFAULT_SETTINGS.avatar;
    }
    if (settings.persona !== 'senpai' && settings.persona !== 'genki' && settings.persona !== 'cool') settings.persona = 'senpai';
    if (settings.voiceLang !== 'ja-JP' && settings.voiceLang !== 'zh-CN') settings.voiceLang = 'zh-CN';
    if (settings.voiceEngine !== 'system' && settings.voiceEngine !== 'vosk') settings.voiceEngine = 'system';
    if (typeof settings.mmkRules !== 'boolean') settings.mmkRules = true;
    if (!Array.isArray(settings.cards)) settings.cards = [];
    settings.cards = settings.cards.filter(function (c) { return c && typeof c === 'object' && c.id && c.id !== 'senpai' && c.name; });
    if (!settings.activeCard) settings.activeCard = 'senpai';
    if (!allCards().some(function (c) { return c.id === settings.activeCard; })) settings.activeCard = 'senpai';
    if (typeof settings.userName !== 'string') settings.userName = '';
    if (typeof settings.userPersona !== 'string') settings.userPersona = '';
    if (settings.userLang !== 'en' && settings.userLang !== 'ja-JP' && settings.userLang !== 'zh-CN') settings.userLang = 'zh-CN';
    if (!Array.isArray(settings.lorebook)) settings.lorebook = DEFAULT_LOREBOOK.map(function (e) { return JSON.parse(JSON.stringify(e)); });
    if (typeof settings.confessed !== 'boolean') settings.confessed = false;
    if (typeof settings.outfitAuto !== 'boolean') settings.outfitAuto = true;
    if (!VN_SPEED_CPS.hasOwnProperty(settings.subtitleSpeed)) settings.subtitleSpeed = 'normal';
    if (settings.trpgCampaign && typeof settings.trpgCampaign !== 'object') settings.trpgCampaign = null;
    if (!settings.chatPlugins || typeof settings.chatPlugins !== 'object') settings.chatPlugins = { tarot: true, dice: true, trpg: true };
    if (!Array.isArray(settings.memories)) settings.memories = [];
    if (!Array.isArray(settings.providers)) settings.providers = [];
    if (!Array.isArray(settings.schedules)) settings.schedules = [];
    if (!settings.providers.length) {
      settings.providers = [{ id: 'default', name: 'Bailian 默认', base: settings.aiBase || DEFAULT_SETTINGS.aiBase, key: settings.aiKey || '', model: settings.aiModel || DEFAULT_SETTINGS.aiModel }];
      settings.providerActive = 'default';
    }
    if (!settings.providerActive || !settings.providers.some(function (p) { return p && p.id === settings.providerActive; })) {
      settings.providerActive = settings.providers[0].id;
    }
    try { vnUpdateMeta(); } catch (e) {}
  }

  function bindSettings() {
    var sexOffBtn = $('#btnSexOff'); if (sexOffBtn) sexOffBtn.addEventListener('click', function () { setSexAllowed(false); });
    var sexOnBtn = $('#btnSexOn'); if (sexOnBtn) sexOnBtn.addEventListener('click', function () {
      var r = setSexAllowed(true);
      if (!r.effective) { try { toast('已选择「可以色色~」；成人内容包尚未本地编译，完成首次本地编译后生效'); } catch (e) {} }
    });
    var switches = [
      ['#swVoice', 'voiceLocal'],
      ['#swVib', 'vibrate'],
      ['#swNotif', 'notify'],
      ['#swMotion', 'motion'],
      ['#swAi', 'aiEnabled'],
      ['#swOutfitAuto', 'outfitAuto']
    ];
    switches.forEach(function (pair) {
      var el = $(pair[0]);
      var key = pair[1];
      if (!el) return;
      el.checked = !!settings[key];
      el.addEventListener('change', function () {
        settings[key] = el.checked;
        save(LS.set, settings);
        applySettings();
        if (key === 'outfitAuto') { try { renderOutfitUI(); } catch (e) {} if (el.checked) { try { maybeAutoOutfit('自动换装开启'); } catch (e) {} } }
        if (key === 'notify') {
          if (el.checked) {
            if (Bridge && Bridge.notifyLine) {
              Bridge.notifyLine('810 IKSG · 野獣先輩', 'YAJUU IS WATCHING YOU', true);
            } else {
              toast('当前环境不能发送系统通知');
            }
          } else if (Bridge && Bridge.cancelNotification) {
            Bridge.cancelNotification();
          }
        }
        if (key === 'aiEnabled' && el.checked && !(settings.aiKey || '').trim()) {
          toast('AI 对话已开启：记得在下面填入 API Key');
        }
        haptic(10);
      });
    });

    var aiFields = [
      ['#inpAiBase', 'aiBase'],
      ['#inpAiKey', 'aiKey'],
      ['#inpAiModel', 'aiModel']
    ];
    aiFields.forEach(function (pair) {
      var el = $(pair[0]);
      var key = pair[1];
      if (!el) return;
      el.value = settings[key] || '';
      el.addEventListener('change', function () {
        settings[key] = el.value.trim();
        save(LS.set, settings);
        haptic(6);
      });
    });

    var mqSel = $('#selMapQuality');
    if (mqSel) {
      mqSel.value = mapQualityMode;
      mqSel.addEventListener('change', function () {
        var mr = setMapQuality(mqSel.value);
        if (mr && mr.ok) { addLog('MAP', '地图画质：' + mapQualityState().mode + ' → ' + mapQualityPreset().label); try { toast('地图画质：' + mapQualityPreset().label + (mapQualityMode === 'auto' ? '（自动）' : '')); } catch (e) {} }
        haptic(6);
      });
    }
    var stsSel = $('#selSubtitleSpeed');
    if (stsSel) {
      stsSel.value = vnSpeedKey();
      stsSel.addEventListener('change', function () {
        var v = setSubtitleSpeed(stsSel.value);
        addLog('VN', '文字速度：' + vnSpeedText());
        try { toast('文字速度：' + vnSpeedText()); } catch (e) {}
        haptic(6);
      });
    }
    var btnAiTest = $('#btnAiTest');
    if (btnAiTest) {
      btnAiTest.addEventListener('click', function () {
        var st = $('#aiStatus');
        var base = aiNormBase(($('#inpAiBase') && $('#inpAiBase').value) || '');
        var key = aiNormKey(($('#inpAiKey') && $('#inpAiKey').value) || '');
        var model = (($('#inpAiModel') && $('#inpAiModel').value) || '').trim();
        settings.aiBase = base; settings.aiKey = key; settings.aiModel = model;
        if (!base || !key || !model) {
          save(LS.set, settings);
          st.className = 'ai-status err';
          st.textContent = '请先填好 API 地址、API Key 和模型（本地模型可留空 Key，请用模型接入页的本地模式）。';
          return;
        }
        if ($('#inpAiBase')) $('#inpAiBase').value = base;
        if ($('#inpAiKey')) $('#inpAiKey').value = key;
        save(LS.set, settings);
        st.className = 'ai-status';
        st.textContent = '测试中…';
        haptic(8);
        var localBase = isLocalBase(base);
        function run(targetBase, isHttpsRetry) {
          postJson(targetBase + '/chat/completions', key, {
            model: model,
            messages: [{ role: 'user', content: '用一句「やりますねぇ！」回复 ok' }],
            max_tokens: 64,
            temperature: 0.7
          }, function (status, text) {
            if (status >= 200 && status < 300) {
              var ok = false, content = '';
              try {
                var j = JSON.parse(text);
                ok = !!(j && (Array.isArray(j.choices) || j.model || j.id));
                var m = j && j.choices && j.choices[0] && j.choices[0].message;
                content = aiMessageText(m);
              } catch (e) { ok = false; }
              if (!ok) {
                st.className = 'ai-status err';
                st.textContent = '连接失败 · 响应不是有效的 OpenAI 兼容格式 · ' + parseAiError(status, text);
                haptic(20);
                return;
              }
              settings.aiBase = targetBase; settings.aiKey = key; settings.aiModel = model;
              settings.aiEnabled = true;
              settings.modelMode = localBase ? 'local' : 'api';
              settings.modelConnected = true; settings.modelVerifiedAt = Date.now();
              settings.modelSig = modelSigOf(settings.modelMode, targetBase, key, model);
              if (!Array.isArray(settings.providers)) settings.providers = [];
              var existing = settings.providers.filter(function (p) { return p && p.base === targetBase && p.model === model; })[0];
              if (existing) existing.key = key;
              else settings.providers.push({ id: 'settings-' + settings.modelMode + '-' + Date.now(), name: settings.modelMode === 'local' ? '本地模型' : 'API', base: targetBase, key: key, model: model });
              save(LS.set, settings);
              try { updateModelGateUI(); } catch (e) {}
              try { renderMgProviders(); } catch (e) {}
              try { hubSyncUI(); } catch (e) {}
              st.className = 'ai-status ok';
              if (content) st.textContent = '连接成功并已接入 · ' + model + ' · ' + content.slice(0, 90) + (isHttpsRetry ? ' · 已改用 HTTPS' : '');
              else st.textContent = '连接成功并已接入 · ' + model + '（测试只返回了思考内容，聊天时会加大额度并自动回退 ' + aiFallbackModel() + '）' + (isHttpsRetry ? ' · 已改用 HTTPS' : '');
              haptic(12);
              addLog('MODEL', '設定测试连接成功并接入：' + settings.modelMode + ' · ' + targetBase + ' · ' + model);
              return;
            }
            var redirect = [301, 302, 303, 307, 308].indexOf(status) >= 0;
            if (!isHttpsRetry && /^http:\/\//i.test(targetBase) && !localBase && (redirect || status < 0)) {
              st.textContent = 'HTTP 接入失败，正在改用 HTTPS 重试…';
              run(targetBase.replace(/^http:/i, 'https:'), true);
              return;
            }
            var reason = status === -2 ? '请求超时' : (status < 0 ? '网络错误：' + parseAiError(status, text) : 'HTTP ' + status + ' · ' + parseAiError(status, text));
            var hint = aiErrorHint(status);
            st.className = 'ai-status err';
            st.textContent = '连接失败 · ' + reason + (hint ? '（' + hint + '）' : '') + ' · 聊天时会自动回退 ' + aiFallbackModel();
            addLog('MODEL-ERR', '設定测试连接失败：' + targetBase + ' · ' + reason);
            haptic(20);
          }, true);
        }
        run(base, false);
      });
    }
    var btnAiRestore = $('#btnAiRestore');
    if (btnAiRestore) btnAiRestore.addEventListener('click', function () {
      if (!restoreBuiltInApi()) return;
      var st = $('#aiStatus'); if (st) { st.className = 'ai-status ok'; st.textContent = '已恢复内置 API 配置：' + settings.aiModel + ' @ ' + settings.aiBase + '；点「测试连接」即可验证并接入。'; }
      toast('已恢复内置 API 配置');
    });

    var vl = $('#selVoiceLang');
    if (vl) {
      vl.value = settings.voiceLang === 'ja-JP' ? 'ja-JP' : 'zh-CN';
      vl.addEventListener('change', function () {
        settings.voiceLang = vl.value === 'ja-JP' ? 'ja-JP' : 'zh-CN';
        save(LS.set, settings);
        toast('语音输入语言：' + (settings.voiceLang === 'ja-JP' ? '日本語' : '中文'));
      });
    }
    var ve = $('#selVoiceEngine');
    if (ve) {
      ve.value = settings.voiceEngine === 'vosk' ? 'vosk' : 'system';
      ve.addEventListener('change', function () {
        settings.voiceEngine = ve.value === 'vosk' ? 'vosk' : 'system';
        save(LS.set, settings);
        toast('语音识别引擎：' + (settings.voiceEngine === 'vosk' ? 'Vosk 离线' : '系统'));
      });
    }

    $('#btnClearChat').addEventListener('click', function () {
      openModal('清空聊天记录', '先輩との聊天记录会被清空，其他数据不受影响。', '清空', resetChat);
    });
    $('#btnResetAll').addEventListener('click', function () {
      openModal('重置全部数据', '聊天、好感度、草计数和所有設定都会恢复默认，然后重新加载页面。', '重置', function () {
        try {
          localStorage.removeItem(LS.set);
          localStorage.removeItem(LS.chat);
          localStorage.removeItem(LS.stats);
        } catch (e) {}
        location.reload();
      });
    });
    $('#btnShare').addEventListener('click', function () {
      var text = '810 IKSG · 野獣先輩 主題アプリ — YJSP';
      if (Bridge && Bridge.shareText) Bridge.shareText(text);
      else copyText(text);
    });
    $('#btnTestNotif').addEventListener('click', function () {
      var q = randomQuote();
      if (Bridge && Bridge.notifyLine) {
        Bridge.notifyLine('810 IKSG · 野獣先輩', '「' + q.jp + '」 — YJSP', false);
        toast('通知を送りました');
      } else {
        toast('当前环境不能发送系统通知');
      }
    });
    $('#btnExit').addEventListener('click', function () {
      if (Bridge && Bridge.exitApp) Bridge.exitApp();
      else toast('当前环境不能退出应用');
    });

    if (Bridge && Bridge.info) {
      try {
        var info = JSON.parse(Bridge.info());
        if (info && info.version) $('#aboutVersion').textContent = info.version;
        if (info && info.package) $('#aboutPkg').textContent = info.package;
      } catch (e) {}
    }
  }

  /* ============================================================
   *  Tools: terminal / console / task manager (1.6.0)
   * ============================================================ */
  var toolsMode = 'codex';
  var termCwd = '/';
  var termHistory = [];
  var termHistIdx = -1;
  var termLastExit = null, termLastMs = 0, termRunTimer = null;
  var TERM_STORE_KEY = 'yjsp.term.v1';
  function termLoadStore() {
    try {
      var raw = localStorage.getItem(TERM_STORE_KEY); if (!raw) return;
      var o = JSON.parse(raw || '{}');
      if (o && typeof o.cwd === 'string' && o.cwd.charAt(0) === '/') termCwd = normPath('/', o.cwd);
      if (o && Array.isArray(o.history)) termHistory = o.history.filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(-60);
    } catch (e) {}
  }
  function termSaveStore() {
    try { localStorage.setItem(TERM_STORE_KEY, JSON.stringify({ cwd: termCwd, history: termHistory.slice(-60), savedAt: Date.now() })); } catch (e) {}
  }
  var consoleFilter = 'ALL';
  var consoleSearch = '';
  var taskAutoTimer = null;
  function taskAutoOn() { try { return localStorage.getItem('yjsp.taskAuto.v1') === '1'; } catch (e) { return false; } }
  function setTaskAuto(on) {
    try { localStorage.setItem('yjsp.taskAuto.v1', on ? '1' : '0'); } catch (e) {}
    if (taskAutoTimer) { clearInterval(taskAutoTimer); taskAutoTimer = null; }
    if (on) taskAutoTimer = setInterval(function () { if (currentTab === 'tools' && toolsMode === 'tasks') { try { renderTasks(); } catch (e) {} } }, 3000);
  }
  var shellSeq = 0;
  var shellWaiters = {};
  var activeShell = {};
  function termRefreshStatus() {
    var count = Object.keys(activeShell).length;
    var runEl = $('#termRunState'), meta = $('#termLastMeta'), hist = $('#termHistCount');
    if (count) {
      var earliest = Date.now();
      Object.keys(activeShell).forEach(function (id) { var st = Number(activeShell[id].start) || earliest; if (st < earliest) earliest = st; });
      var elapsed = Math.max(0, (Date.now() - earliest) / 1000).toFixed(1);
      if (runEl) runEl.textContent = '运行中 ×' + count + ' · ' + elapsed + 's';
    } else if (runEl) runEl.textContent = '空闲';
    if (runEl) runEl.className = 'term-pill' + (count ? ' running' : (termLastExit == null ? '' : (termLastExit === 0 ? ' ok' : ' err')));
    if (meta) meta.textContent = termLastExit == null ? '最近：—' : ('最近：exit ' + termLastExit + ' · ' + (Math.max(0, Number(termLastMs) || 0) / 1000).toFixed(2) + 's');
    if (hist) hist.textContent = '历史 ' + termHistory.length;
    var form = $('#termForm'); if (form) form.classList.toggle('running', count > 0);
    if (count && !termRunTimer) termRunTimer = setInterval(termRefreshStatus, 200);
    if (!count && termRunTimer) { clearInterval(termRunTimer); termRunTimer = null; }
  }
  function renderTermHistoryChips() {
    var box = $('#termHistoryChips'); if (!box) return;
    box.innerHTML = '';
    var list = termHistory.slice(-8).reverse();
    if (!list.length) {
      var sp = document.createElement('span'); sp.className = 'term-empty'; sp.textContent = '暂无历史命令';
      box.appendChild(sp);
    } else {
      list.forEach(function (cmd) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip term-history-chip';
        b.setAttribute('data-history-cmd', cmd); b.textContent = cmd;
        b.title = '点击填入输入框';
        box.appendChild(b);
      });
    }
    var hist = $('#termHistCount'); if (hist) hist.textContent = '历史 ' + termHistory.length;
  }

  window.__yjspExec = function (cbId, exitCode, output, timedOut) {
    var cb = shellWaiters[cbId];
    if (!cb) return;
    delete shellWaiters[cbId];
    delete activeShell[cbId];
    cb(exitCode, String(output == null ? '' : output), !!timedOut);
  };

  function shellExec(cmd, cb, cwd) {
    if (!Bridge || typeof Bridge.execShell !== 'function') {
      termLastExit = -1; termLastMs = 0; termRefreshStatus();
      cb(-1, '当前环境没有原生 execShell 桥（需在 810 App 内运行）', false);
      return;
    }
    var useCwd = (typeof cwd === 'string' && cwd) ? cwd : termCwd;
    var id = 'sh' + (++shellSeq), started = Date.now();
    activeShell[id] = { cmd: cmd, cwd: useCwd, start: started };
    shellWaiters[id] = function (code, out, timedOut) {
      termLastExit = code; termLastMs = Date.now() - started; termRefreshStatus();
      cb(code, out, timedOut);
    };
    termRefreshStatus();
    try {
      Bridge.execShell(cmd, useCwd, id);
    } catch (e) {
      delete shellWaiters[id];
      delete activeShell[id];
      termLastExit = -1; termLastMs = Date.now() - started; termRefreshStatus();
      cb(-1, 'execShell 调用失败: ' + e, false);
    }
  }

  function normPath(base, target) {
    var p = target.charAt(0) === '/' ? target : (String(base || '/').replace(/\/+$/, '') + '/' + target);
    var parts = p.split('/');
    var out = [];
    parts.forEach(function (seg) {
      if (!seg || seg === '.') return;
      if (seg === '..') out.pop();
      else out.push(seg);
    });
    return '/' + out.join('/');
  }

  var TERM_ANSI_COLORS = {
    30: 'ansi-gray', 31: 'ansi-red', 32: 'ansi-green', 33: 'ansi-yellow', 34: 'ansi-blue', 35: 'ansi-magenta', 36: 'ansi-cyan', 37: 'ansi-white',
    90: 'ansi-gray', 91: 'ansi-red', 92: 'ansi-green', 93: 'ansi-yellow', 94: 'ansi-blue', 95: 'ansi-magenta', 96: 'ansi-cyan', 97: 'ansi-white'
  };
  var TERM_BUILTINS = ['help', 'clear', 'cls', 'pwd', 'cd', 'history', 'weather'];
  function termAppendAnsi(parent, text, baseCls) {
    var str = String(text == null ? '' : text);
    if (str.indexOf('\x1b[') < 0) { parent.textContent = str; return; }
    var re = /\x1b\[([0-9;]*)m/g, last = 0, state = { color: '', bold: false }, m;
    function emit(chunk) {
      if (!chunk) return;
      var span = document.createElement('span');
      var cls = [];
      if (baseCls) cls.push(baseCls);
      if (state.color) cls.push(state.color);
      if (state.bold) cls.push('ansi-bold');
      if (cls.length) span.className = cls.join(' ');
      span.textContent = chunk;
      parent.appendChild(span);
    }
    while ((m = re.exec(str))) {
      emit(str.slice(last, m.index));
      var codes = String(m[1] || '0').split(';');
      codes.forEach(function (c) {
        var n = Number(c || 0);
        if (n === 0) { state.color = ''; state.bold = false; }
        else if (n === 1) state.bold = true;
        else if (n === 22) state.bold = false;
        else if (n === 39) state.color = '';
        else if (TERM_ANSI_COLORS[n]) state.color = TERM_ANSI_COLORS[n];
      });
      last = re.lastIndex;
    }
    emit(str.slice(last));
  }
  function termWrite(text, cls) {
    var out = $('#termOut');
    if (!out) return;
    var line = document.createElement('div');
    line.className = cls || 'out';
    termAppendAnsi(line, text, '');
    if (!line.childNodes.length) line.textContent = '';
    out.appendChild(line);
    while (out.childNodes.length > 900) { try { out.removeChild(out.firstChild); } catch (e) { break; } }
    out.scrollTop = out.scrollHeight;
  }
  function termCompleteInput() {
    var inp = $('#termInput'); if (!inp) return null;
    var raw = inp.value || '';
    var v = raw.replace(/^\s+/, '');
    if (!v) return null;
    var completed = '';
    if (v.indexOf(' ') < 0) {
      var matches = TERM_BUILTINS.filter(function (c) { return c.indexOf(v) === 0; });
      if (matches.length === 1) completed = matches[0] + (matches[0] === 'cd' || matches[0] === 'weather' ? ' ' : '');
      else {
        var hist = termHistory.slice().reverse().filter(function (c) { return c.indexOf(v) === 0; });
        if (hist.length) completed = hist[0];
      }
    }
    if (!completed) return null;
    inp.value = completed;
    try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
    inp.focus();
    return inp.value;
  }

  function termRun(raw) {
    var cmd = String(raw == null ? '' : raw).trim();
    if (!cmd) return;
    if (cmd !== 'history -c' && cmd !== 'history --clear') {
      if (!termHistory.length || termHistory[termHistory.length - 1] !== cmd) termHistory.push(cmd);
      if (termHistory.length > 60) termHistory.shift();
      termSaveStore();
    }
    termHistIdx = -1;
    renderTermHistoryChips();
    termLastExit = 0; termLastMs = 0; termRefreshStatus();
    if (cmd === 'history -c' || cmd === 'history --clear') {
      termHistory = []; termHistIdx = -1; termSaveStore(); renderTermHistoryChips(); termRefreshStatus();
      termWrite('历史命令已清空（cwd 保留：' + termCwd + '）', 'meta');
      return;
    }
    if (cmd === 'clear' || cmd === 'cls') {
      var o = $('#termOut'); if (o) o.innerHTML = '';
      return;
    }
    if (cmd === 'help') {
      termWrite('内建命令：help / clear / pwd / cd <目录> / history / history -c / weather [set <天气>|auto]\n其他命令交给 /system/bin/sh（toybox 工具链）：id, uname -a, getprop <键>, ls, cat, df -h, ps -A, date, echo ...\n提示：非 root，以应用 uid 运行；部分路径与进程受 Android 沙箱/系统版本限制。\n交互：最近命令条点击填入；输入内建命令前缀后按 Tab 或点「补」补全；支持基础 ANSI 彩色输出；命令历史与 cwd 自动保存在本机。', 'meta');
      return;
    }
    if (cmd === 'weather' || cmd.indexOf('weather ') === 0) {
      var warg = cmd.slice(7).trim();
      if (warg.indexOf('set ') === 0) {
        var wr = setWeatherOverride(warg.slice(4).trim());
        termWrite(wr.ok ? ('天气已切换为：' + wr.weather.summary + '（覆盖，直到 weather auto）') : wr.error, wr.ok ? 'out' : 'err');
      } else if (warg === 'auto' || warg === 'reset') {
        var wr2 = setWeatherOverride('');
        termWrite('天气恢复自动：' + wr2.weather.summary, 'out');
      } else {
        var ww = weatherFor();
        termWrite('天气：' + ww.summary + '\n季节：' + ww.seasonName + ' · 时段：' + ww.slotLabel + '（' + ww.slot.from + ':00-' + ww.slot.to + ':00）\n' + ww.desc + '\n提示：' + ww.tip + '\n可用：weather set <' + Object.keys(WEATHER_DEFS).join('|') + '> / weather auto', 'out');
      }
      return;
    }
    if (cmd === 'history') {
      termWrite(termHistory.map(function (h, i) { return (i + 1) + '  ' + h; }).join('\n'), 'out');
      return;
    }
    if (cmd === 'pwd') { termWrite(termCwd, 'out'); return; }
    if (cmd === 'cd' || cmd.indexOf('cd ') === 0) {
      var target = cmd.slice(2).trim() || '/';
      termCwd = normPath(termCwd, target); termSaveStore();
      var cw = $('#termCwd'); if (cw) cw.textContent = termCwd;
      termWrite('cwd → ' + termCwd + '（无效目录由原生回退到应用 files 目录）', 'meta');
      return;
    }
    termWrite('$ ' + cmd, 'cmd');
    addLog('SHELL', '$ ' + cmd + '  · cwd ' + termCwd);
    shellExec(cmd, function (code, out, timedOut) {
      if (out) termWrite(out.replace(/\n+$/, ''), 'out');
      if (timedOut) termWrite('[超时 12s，进程已终止]', 'err');
      termWrite('[exit ' + code + ']', code === 0 ? 'ok' : 'err');
      addLog(code === 0 ? 'SHELL' : 'ERROR', 'exit ' + code + (timedOut ? ' (timeout)' : '') + ' · ' + cmd);
      if (currentTab === 'tools' && toolsMode === 'tasks') renderTasks();
    });
  }

  function evalJs(expr) {
    var resEl = $('#evalResult');
    try {
      var res;
      try { res = (new Function('return (' + expr + ');'))(); }
      catch (e1) { res = (0, eval)(expr); }
      var str;
      try { str = typeof res === 'string' ? res : JSON.stringify(res); } catch (e2) { str = String(res); }
      if (str === undefined) str = 'undefined';
      addLog('EVAL', expr + ' → ' + str);
      if (resEl) { resEl.className = 'eval-result ok'; resEl.textContent = '› ' + expr + '\n= ' + str; }
      try { renderConsole(); } catch (e) {}
      haptic(6);
    } catch (err) {
      addLog('EVAL-ERR', expr + ' → ' + err);
      if (resEl) { resEl.className = 'eval-result err'; resEl.textContent = '› ' + expr + '\n! ' + err; }
      try { renderConsole(); } catch (e) {}
      haptic(14);
    }
  }

  function consoleFilteredLogs() {
    var q = String(consoleSearch || '').toLowerCase();
    return APP_LOGS.filter(function (l) {
      var lv = String(l.level || 'INFO').toUpperCase();
      if (q && (String(l.msg || '') + ' ' + lv + ' ' + String(l.time || '')).toLowerCase().indexOf(q) < 0) return false;
      if (consoleFilter === 'ALL') return true;
      if (consoleFilter === 'ERROR') return lv.indexOf('ERR') >= 0;
      if (consoleFilter === 'WARN') return lv.indexOf('WARN') >= 0;
      return lv.indexOf('ERR') < 0 && lv.indexOf('WARN') < 0;
    });
  }
  function renderConsole() {
    var list = $('#consoleList');
    if (!list) return;
    list.innerHTML = '';
    var rows = consoleFilteredLogs();
    rows.slice(-250).forEach(function (l) {
      var row = document.createElement('div');
      row.className = 'log-row lvl-' + l.level;
      var t = document.createElement('span'); t.className = 'lt'; t.textContent = l.time;
      var lv = document.createElement('span'); lv.className = 'll'; lv.textContent = l.level;
      var m = document.createElement('span'); m.className = 'lm'; m.textContent = l.msg;
      row.appendChild(t); row.appendChild(lv); row.appendChild(m);
      list.appendChild(row);
    });
    var c = $('#consoleCount');
    var activeQ = !!String(consoleSearch || '').trim();
    if (c) c.textContent = (consoleFilter === 'ALL' && !activeQ) ? String(APP_LOGS.length) : (rows.length + ' / ' + APP_LOGS.length);
    var sh = $('#consoleSearchHint'); if (sh) sh.textContent = activeQ ? ('匹配 ' + rows.length + ' 条') : '搜索级别与内容';
    $$('#consoleFilters .chip').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-console-filter') === consoleFilter); });
    list.scrollTop = list.scrollHeight;
  }

  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n >= 1073741824) return (n / 1073741824).toFixed(2) + ' GB';
    if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
    if (n >= 1024) return (n / 1024).toFixed(1) + ' KB';
    return n + ' B';
  }
  function fmtDur(ms) {
    ms = Number(ms) || 0;
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60);
    if (h) return h + 'h' + (m % 60) + 'm';
    if (m) return m + 'm' + (s % 60) + 's';
    return s + 's';
  }

  function renderTasks() {
    var swAuto = $('#swTaskAuto'); if (swAuto) swAuto.checked = taskAutoOn();
    var info = {};
    try { if (Bridge && typeof Bridge.systemInfo === 'function') info = JSON.parse(Bridge.systemInfo() || '{}'); }
    catch (e) { info = { error: String(e) }; }
    var m = $('#taskMetrics');
    if (m) {
      m.innerHTML = '';
      var cards = [
        ['应用 PID / UID', (info.pid != null ? info.pid : '?') + ' / ' + (info.uid != null ? info.uid : '?')],
        ['运行时长', fmtDur(info.uptimeMs)],
        ['本应用内存', info.pssKb ? (Math.round(info.pssKb / 102.4) / 10) + ' MB PSS' : '—'],
        ['Java 堆', info.heapMax ? fmtBytes((info.heapTotal || 0) - (info.heapFree || 0)) + ' / ' + fmtBytes(info.heapMax) : '—'],
        ['系统可用内存', info.memAvail ? fmtBytes(info.memAvail) + ' / ' + fmtBytes(info.memTotal) : '—'],
        ['线程 / CPU', (info.threadCount != null ? info.threadCount : '—') + ' 线程 · ' + (info.cpus || '—') + ' 核'],
        ['Android / 机型', (info.release || '?') + ' · ' + (info.manufacturer || '') + ' ' + (info.model || '')],
        ['前台 / 页面', (document.hidden ? '后台' : '前台') + ' · ' + currentTab]
      ];
      cards.forEach(function (c) {
        var d = document.createElement('div'); d.className = 'tm-card';
        var k = document.createElement('div'); k.className = 'k'; k.textContent = c[0];
        var v = document.createElement('div'); v.className = 'v'; v.textContent = String(c[1]);
        d.appendChild(k); d.appendChild(v); m.appendChild(d);
      });
    }
    var list = $('#taskList');
    if (list) {
      list.innerHTML = '';
      var rows = [];
      var ids = Object.keys(activeShell);
      if (ids.length) ids.forEach(function (id) {
        var j = activeShell[id];
        rows.push(['Shell · ' + id, j.cmd + '  ·  ' + fmtDur(Date.now() - j.start), true]);
      });
      else rows.push(['Shell', '无运行中的命令', false]);
      rows.push(['AI 请求', aiRequestInFlight ? '请求中…' : '空闲', aiRequestInFlight]);
      rows.push(['野獸邸', cxBusy ? '执行中…' : '空闲', cxBusy]);
      var schedOn = (settings.schedules || []).filter(function (x) { return x && x.enabled; }).length;
      rows.push(['定时任务', schedOn + ' 个启用' + (settings.webhook ? ' · Webhook 已配置' : ''), schedOn > 0]);
      var music = '未播放';
      try {
        if (current >= 0 && tracks[current]) {
          if (audio && !audio.paused) music = '播放中 · ' + tracks[current].title;
          else if (audio && audio.currentTime > 0) music = '暂停 · ' + tracks[current].title;
        }
      } catch (e) {}
      rows.push(['音楽', music, music.indexOf('播放中') === 0]);
      rows.push(['画廊预览', galleryViewerOpen ? '打开中' : '关闭', galleryViewerOpen]);
      rows.push(['常驻轮播', settings.motion ? '运行中（4.6s）' : '已暂停（動效关闭）', !!settings.motion]);
      rows.push(['日志缓存', APP_LOGS.length + ' 条', false]);
      if (info.error) rows.push(['systemInfo', '错误：' + info.error, true]);
      rows.forEach(function (r) {
        var d = document.createElement('div'); d.className = 'task-row';
        var k = document.createElement('div'); k.className = 'tk'; k.textContent = r[0];
        var v = document.createElement('div'); v.className = 'tv' + (r[2] ? ' on' : ''); v.textContent = r[1];
        d.appendChild(k); d.appendChild(v); list.appendChild(d);
      });
    }
  }

  function fetchProcessList() {
    var out = $('#procOut');
    if (!out) return;
    out.textContent = '读取中…';
    addLog('TASKS', '读取进程列表 ps -A');
    shellExec('ps -A', function (code, text, timedOut) {
      var s = (text || '').trim();
      if (!s) s = '(无输出)';
      out.textContent = s + (code === 0 ? '' : '\n[exit ' + code + (timedOut ? ' · timeout' : '') + ']');
      addLog(code === 0 ? 'TASKS' : 'ERROR', 'ps -A exit ' + code + ' · ' + s.length + ' 字符');
      if (currentTab === 'tools' && toolsMode === 'tasks') renderTasks();
    });
  }

  /* ============================================================
   *  Local Office viewers (PDF / DOCX / XLSX / PPTX / text) — 2.4.0
   * ============================================================ */
  var docPdfDoc = null, docPdfPage = 1;
  function docSetInfo(msg) { var el = $('#docInfo'); if (el) el.textContent = msg; }
  function docEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function docClear() {
    docPdfDoc = null; docPdfPage = 1;
    var v = $('#docViewer'); if (v) v.innerHTML = '';
    var f = $('#docFile'); if (f) f.value = '';
    docSetInfo('选择文件开始查看（只读）。');
  }
  async function docRenderPdfPage() {
    if (!docPdfDoc) return;
    var viewer = $('#docViewer'); if (!viewer) return;
    var page = await docPdfDoc.getPage(docPdfPage);
    var w = Math.min(Math.max(280, viewer.clientWidth - 20), 1000);
    var base = page.getViewport({ scale: 1 });
    var scale = Math.max(0.4, w / base.width);
    var viewport = page.getViewport({ scale: scale });
    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    viewer.innerHTML = '';
    viewer.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport: viewport }).promise;
    var nav = document.createElement('div'); nav.className = 'eng-actions'; nav.style.marginTop = '8px';
    var prev = document.createElement('button'); prev.type = 'button'; prev.className = 'btn small'; prev.textContent = '上一页'; prev.disabled = docPdfPage <= 1;
    var next = document.createElement('button'); next.type = 'button'; next.className = 'btn small'; next.textContent = '下一页'; next.disabled = docPdfPage >= docPdfDoc.numPages;
    var pg = document.createElement('span'); pg.className = 'eng-meta'; pg.textContent = docPdfPage + ' / ' + docPdfDoc.numPages;
    prev.addEventListener('click', function () { if (docPdfPage > 1) { docPdfPage--; docRenderPdfPage(); } });
    next.addEventListener('click', function () { if (docPdfPage < docPdfDoc.numPages) { docPdfPage++; docRenderPdfPage(); } });
    nav.appendChild(prev); nav.appendChild(next); nav.appendChild(pg); viewer.appendChild(nav);
    docSetInfo('PDF · 共 ' + docPdfDoc.numPages + ' 页 · 第 ' + docPdfPage + ' 页（本地 PDF.js 渲染）');
  }
  async function handleDocFile(ev) {
    var f = ev && ev.target && ev.target.files && ev.target.files[0]; if (!f) return;
    var viewer = $('#docViewer'); if (!viewer) return;
    var name = f.name || 'document', ext = (name.split('.').pop() || '').toLowerCase();
    viewer.innerHTML = '';
    docPdfDoc = null;
    docSetInfo('正在解析 ' + name + '（' + Math.max(1, Math.round(f.size / 1024)) + ' KB）…');
    try {
      if (ext === 'pdf') {
        if (!window.pdfjsLib) { docSetInfo('PDF.js 尚未加载'); return; }
        var buf = await f.arrayBuffer();
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
        docPdfDoc = await window.pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        docPdfPage = 1;
        await docRenderPdfPage();
        return;
      }
      if (ext === 'docx') {
        if (!window.mammoth) { docSetInfo('Mammoth 尚未加载'); return; }
        var dbuf = await f.arrayBuffer();
        var res = await window.mammoth.convertToHtml({ arrayBuffer: dbuf });
        var dhtml = res.value || '';
        if (window.DOMPurify) dhtml = window.DOMPurify.sanitize(dhtml);
        viewer.innerHTML = '<div class="doc-html">' + (dhtml || '<div class="eng-meta">（空文档）</div>') + '</div>';
        var warn = (res.messages && res.messages.length) ? ' · ' + res.messages.length + ' 条提示' : '';
        docSetInfo('DOCX · 本地 Mammoth 解析' + warn);
        return;
      }
      if (ext === 'xlsx' || ext === 'xls') {
        if (!window.XLSX) { docSetInfo('SheetJS 尚未加载'); return; }
        var xbuf = await f.arrayBuffer();
        var wb = window.XLSX.read(new Uint8Array(xbuf), { type: 'array', sheetRows: 300 });
        var out = '';
        wb.SheetNames.slice(0, 8).forEach(function (n) {
          var ws = wb.Sheets[n];
          var tbl = window.XLSX.utils.sheet_to_html(ws, { editable: false });
          out += '<div class="doc-sheet"><h4>' + docEsc(n) + '</h4>' + tbl + '</div>';
        });
        if (window.DOMPurify) out = window.DOMPurify.sanitize(out);
        viewer.innerHTML = out || '<div class="eng-meta">（空工作簿）</div>';
        docSetInfo('XLSX · ' + wb.SheetNames.length + ' 个工作表（最多显示 8 个 / 每表 300 行）');
        return;
      }
      if (ext === 'pptx') {
        if (!window.JSZip) { docSetInfo('JSZip 尚未加载'); return; }
        var pbuf = await f.arrayBuffer();
        var zip = await window.JSZip.loadAsync(pbuf);
        var slides = Object.keys(zip.files).filter(function (p) { return /^ppt\/slides\/slide\d+\.xml$/.test(p); }).sort(function (a, b) {
          return parseInt(a.replace(/[^0-9]/g, ''), 10) - parseInt(b.replace(/[^0-9]/g, ''), 10);
        });
        var html = '';
        for (var i = 0; i < Math.min(slides.length, 80); i++) {
          var xml = await zip.files[slides[i]].async('string');
          var doc = new DOMParser().parseFromString(xml, 'application/xml');
          var nodes = doc.getElementsByTagName('a:t'), texts = [];
          for (var j = 0; j < nodes.length; j++) if (nodes[j].textContent) texts.push(nodes[j].textContent);
          html += '<div class="doc-slide"><h4>Slide ' + (i + 1) + '</h4><div>' + docEsc(texts.join(' ')) + '</div></div>';
        }
        viewer.innerHTML = html || '<div class="eng-meta">（未找到幻灯片文本）</div>';
        docSetInfo('PPTX · ' + slides.length + ' 页（提取文本，最多显示 80 页）');
        return;
      }
      if (['txt', 'md', 'json', 'log', 'csv'].indexOf(ext) >= 0) {
        var text = await f.text();
        if (ext === 'json') { try { text = JSON.stringify(JSON.parse(text), null, 2); } catch (e) {} }
        viewer.innerHTML = '<pre class="doc-pre">' + docEsc(text.slice(0, 200000)) + '</pre>';
        docSetInfo(ext.toUpperCase() + ' · ' + text.split('\n').length + ' 行 / ' + text.length + ' 字符' + (text.length > 200000 ? '（仅显示前 200k 字符）' : ''));
        return;
      }
      docSetInfo('暂不支持这个格式：.' + ext + '（支持 PDF / DOCX / XLSX / XLS / PPTX / TXT / MD / JSON）');
    } catch (e) {
      docSetInfo('解析失败：' + (e && e.message ? e.message : e));
    }
  }
  function bindDocs() {
    var f = $('#docFile'); if (f) f.addEventListener('change', handleDocFile);
    var b = $('#btnDocClear'); if (b) b.addEventListener('click', docClear);
    var cp = $('#btnDocCopy'); if (cp) cp.addEventListener('click', function () {
      var v = $('#docViewer'); var t = ((v && v.textContent) || '').trim();
      if (!t) { toast('文档暂无文本可复制'); return; }
      copyText(t.slice(0, 200000) + '\n— YJSP'); toast('已复制文档文本'); haptic(5);
    });
    var drop = $('#toolDocs');
    if (drop && !drop.__docDrop) {
      drop.__docDrop = true;
      drop.addEventListener('dragover', function (ev) { ev.preventDefault(); drop.classList.add('doc-drag'); });
      drop.addEventListener('dragleave', function () { drop.classList.remove('doc-drag'); });
      drop.addEventListener('drop', function (ev) {
        ev.preventDefault(); drop.classList.remove('doc-drag');
        var file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (file) { try { handleDocFile({ target: { files: [file] } }); } catch (e) {} }
      });
    }
  }

  /* ============================================================
   *  Melos audio analysis (local Web Audio implementation) — 2.4.0
   *  Measurements: RMS / peak / spectral centroid / tempo / chroma.
   *  Interpretation: Krumhansl key profiles + triad chord guesses.
   * ============================================================ */
  function melosFFT(re, im) {
    var n = re.length;
    for (var i = 1, j = 0; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { var tr = re[i]; re[i] = re[j]; re[j] = tr; var ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (var i2 = 0; i2 < n; i2 += len) {
        var cr = 1, ci = 0;
        for (var j2 = 0; j2 < len / 2; j2++) {
          var u = re[i2 + j2], v = im[i2 + j2];
          var xr = re[i2 + j2 + len / 2] * cr - im[i2 + j2 + len / 2] * ci;
          var xi = re[i2 + j2 + len / 2] * ci + im[i2 + j2 + len / 2] * cr;
          re[i2 + j2] = u + xr; im[i2 + j2] = v + xi;
          re[i2 + j2 + len / 2] = u - xr; im[i2 + j2 + len / 2] = v - xi;
          var ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }
  var MELOS_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  var MELOS_MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  var MELOS_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function melosKeyEstimate(chroma) {
    var best = { score: -Infinity, tonic: 0, mode: 'major' };
    for (var tonic = 0; tonic < 12; tonic++) {
      for (var mode = 0; mode < 2; mode++) {
        var prof = mode === 0 ? MELOS_MAJOR : MELOS_MINOR;
        var num = 0, d1 = 0, d2 = 0;
        for (var i = 0; i < 12; i++) {
          var c = chroma[(i + tonic) % 12] || 0;
          num += c * prof[i]; d1 += c * c; d2 += prof[i] * prof[i];
        }
        var corr = (d1 > 0 && d2 > 0) ? num / Math.sqrt(d1 * d2) : -1;
        if (corr > best.score) best = { score: corr, tonic: tonic, mode: mode === 0 ? 'major' : 'minor' };
      }
    }
    return { name: MELOS_NOTE_NAMES[best.tonic] + (best.mode === 'major' ? ' 大调' : ' 小调'), tonic: best.tonic, mode: best.mode, confidence: Math.max(0, best.score) };
  }
  function melosChordGuesses(chroma) {
    var out = [];
    for (var r = 0; r < 12; r++) {
      [['maj', [0, 4, 7]], ['min', [0, 3, 7]]].forEach(function (q) {
        var tones = 0, others = 0;
        for (var i = 0; i < 12; i++) {
          var isTone = q[1].indexOf((i - r + 12) % 12) >= 0;
          if (isTone) tones += chroma[(i)] || 0; else others += chroma[(i)] || 0;
        }
        var score = tones / q[1].length - others / 9 * 0.35;
        out.push({ name: MELOS_NOTE_NAMES[r] + (q[0] === 'maj' ? '' : 'm'), score: score });
      });
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 3);
  }
  async function melosAnalyzeArrayBuffer(ab) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('浏览器没有 AudioContext');
    var ac = new AC();
    var audioBuf;
    try { audioBuf = await new Promise(function (resolve, reject) { ac.decodeAudioData(ab.slice(0), resolve, reject); }); }
    finally { try { if (ac.close) ac.close(); } catch (e) {} }
    var sr = audioBuf.sampleRate, channels = audioBuf.numberOfChannels, total = audioBuf.length;
    var maxSamples = Math.min(total, Math.floor(sr * 180));
    var mono = new Float32Array(maxSamples);
    for (var ch = 0; ch < channels; ch++) {
      var d = audioBuf.getChannelData(ch);
      for (var i = 0; i < maxSamples; i++) mono[i] += d[i] / channels;
    }
    var peak = 0, sumSq = 0;
    for (var i2 = 0; i2 < maxSamples; i2++) { var v = mono[i2]; var av = Math.abs(v); if (av > peak) peak = av; sumSq += v * v; }
    var rms = Math.sqrt(sumSq / Math.max(1, maxSamples));
    var rmsDb = 20 * Math.log10(Math.max(1e-8, rms));
    // --- tempo: energy envelope + autocorrelation ---
    var hop = 512, frame = 1024, env = [];
    var envFrames = Math.min(Math.floor(maxSamples / hop), Math.floor(sr * 90 / hop));
    for (var k = 0; k < envFrames; k++) {
      var s0 = k * hop, e = 0;
      for (var j = 0; j < frame && s0 + j < maxSamples; j++) e += mono[s0 + j] * mono[s0 + j];
      env.push(Math.sqrt(e / frame));
    }
    var flux = [];
    for (var q = 1; q < env.length; q++) flux.push(Math.max(0, env[q] - env[q - 1]));
    var meanFlux = flux.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, flux.length);
    for (var f2 = 0; f2 < flux.length; f2++) flux[f2] = Math.max(0, flux[f2] - meanFlux * 0.3);
    var minLag = Math.max(2, Math.round((60 / 200) * sr / hop)); // 200 BPM
    var maxLag = Math.max(minLag + 2, Math.round((60 / 60) * sr / hop)); // 60 BPM
    var bestLag = 0, bestAc = -Infinity, acArr = [];
    for (var lag = minLag; lag <= maxLag; lag++) {
      var ac = 0;
      for (var n = lag; n < flux.length; n++) ac += flux[n] * flux[n - lag];
      acArr[lag] = ac;
      if (ac > bestAc) { bestAc = ac; bestLag = lag; }
    }
    if (bestLag > 0 && acArr[bestLag - 1] !== undefined && acArr[bestLag + 1] !== undefined) {
      var a0 = acArr[bestLag - 1], b0 = acArr[bestLag], c0 = acArr[bestLag + 1];
      var denom = (a0 - 2 * b0 + c0);
      if (Math.abs(denom) > 1e-9) bestLag += 0.5 * (a0 - c0) / denom;
    }
    var bpm = bestLag > 0 ? 60 / (bestLag * hop / sr) : 0;
    if (bpm > 0 && bpm < 75) bpm *= 2;
    var tempoConf = 0;
    if (bestLag > 0) {
      var acAtMin = acArr[minLag] || 0; var acAtMax = acArr[maxLag] || 0;
      tempoConf = Math.min(1, Math.max(0, (bestAc - Math.max(acAtMin, acAtMax)) / (Math.abs(bestAc) + 1e-9)));
    }
    // --- spectral centroid (FFT frames) ---
    var centroidSum = 0, centroidWeight = 0;
    var cFrames = Math.min(48, Math.floor(maxSamples / 2048));
    for (var cf = 0; cf < cFrames; cf++) {
      var off = Math.floor(cf * Math.max(1, (maxSamples - 2048) / Math.max(1, cFrames - 1)));
      var re = new Float64Array(1024), im = new Float64Array(1024);
      for (var z = 0; z < 1024; z++) re[z] = (mono[off + z] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * z / 1023));
      melosFFT(re, im);
      var cnum = 0, cden = 0;
      for (var bi = 1; bi < 512; bi++) {
        var mag = Math.sqrt(re[bi] * re[bi] + im[bi] * im[bi]);
        var hz = bi * sr / 1024;
        cnum += hz * mag; cden += mag;
      }
      if (cden > 1e-9) { centroidSum += cnum / cden * cden; centroidWeight += cden; }
    }
    var centroid = centroidWeight > 0 ? centroidSum / centroidWeight : 0;
    // --- chroma via Goertzel (C2..B5) over frames ---
    var chroma = new Array(12).fill(0);
    var gFrames = Math.min(24, Math.max(1, Math.floor(maxSamples / 8192)));
    var winN = Math.min(8192, maxSamples);
    for (var gf = 0; gf < gFrames; gf++) {
      var goff = Math.floor(gf * Math.max(1, (maxSamples - winN) / Math.max(1, gFrames - 1)));
      for (var midi = 36; midi <= 83; midi++) {
        var freq = 440 * Math.pow(2, (midi - 69) / 12);
        if (freq >= sr / 2) continue;
        var w = 2 * Math.PI * freq / sr;
        var coeff = 2 * Math.cos(w), s1 = 0, s2 = 0;
        for (var n2 = 0; n2 < winN; n2 += 2) { // decimate by 2 to keep CPU bounded
          var sample = (mono[goff + n2] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * n2 / winN));
          var s0 = sample + coeff * s1 - s2; s2 = s1; s1 = s0;
        }
        var power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
        chroma[midi % 12] += Math.max(0, power);
      }
    }
    var maxC = Math.max.apply(null, chroma) || 1;
    chroma = chroma.map(function (x) { return x / maxC; });
    var key = melosKeyEstimate(chroma);
    var chords = melosChordGuesses(chroma);
    return {
      name: '', duration: total / sr, sr: sr, channels: channels, peak: peak, rms: rms, rmsDb: rmsDb,
      bpm: bpm, tempoConfidence: tempoConf, centroid: centroid, chroma: chroma, key: key, chords: chords,
      analyzedSeconds: maxSamples / sr
    };
  }
  function melosDraw(r, mono) {
    var cv = $('#melosCanvas'); if (!cv) return;
    var w = cv.clientWidth || 330, h = 130, dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fffaf5'; ctx.fillRect(0, 0, w, h);
    // waveform from decoded buffer if passed via window.__melosMono (small preview)
    var monoArr = window.__melosPreview || [];
    if (monoArr && monoArr.length) {
      var mid = h * 0.36, amp = h * 0.30;
      ctx.strokeStyle = '#d9825a'; ctx.lineWidth = 1.2; ctx.beginPath();
      var step = Math.max(1, Math.floor(monoArr.length / w));
      for (var x = 0; x < w; x++) {
        var idx = x * step, val = monoArr[idx] || 0;
        var y = mid - val * amp;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ead4c5'; ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
    }
    // chroma bars bottom half
    var baseY = h - 16, maxBarH = h * 0.40;
    var cw = (w - 20) / 12;
    for (var i = 0; i < 12; i++) {
      var v = (r.chroma && r.chroma[i]) || 0;
      var bh = Math.max(2, v * maxBarH);
      ctx.fillStyle = i === (r.key && r.key.tonic) ? '#c23a70' : '#7aa86b';
      var bx = 10 + i * cw + 1.5, bw = Math.max(2, cw - 3);
      ctx.fillRect(bx, baseY - bh, bw, bh);
      ctx.fillStyle = '#6b4a35'; ctx.font = '8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(MELOS_NOTE_NAMES[i], bx + bw / 2, baseY + 1);
    }
    ctx.fillStyle = '#6b4a35'; ctx.font = '10px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('Melos · ' + Math.round(r.bpm) + ' BPM · ' + r.key.name, 8, 6);
  }
  function melosReportHtml(r) {
    var chromaBars = '';
    for (var i = 0; i < 12; i++) chromaBars += '<i style="height:' + Math.max(4, Math.round((r.chroma[i] || 0) * 40)) + 'px" title="' + MELOS_NOTE_NAMES[i] + '"></i>';
    var chordTxt = r.chords.map(function (c) { return c.name; }).join(' / ');
    return '<div><b>时长</b> ' + r.duration.toFixed(2) + ' s</div>' +
      '<div><b>采样率</b> ' + r.sr + ' Hz · ' + r.channels + ' 声道</div>' +
      '<div><b>BPM</b> ' + r.bpm.toFixed(1) + '（置信 ' + Math.round(r.tempoConfidence * 100) + '%）</div>' +
      '<div><b>调性</b> ' + r.key.name + '（相关 ' + r.key.confidence.toFixed(2) + '）</div>' +
      '<div><b>峰值</b> ' + r.peak.toFixed(3) + ' · <b>RMS</b> ' + r.rmsDb.toFixed(1) + ' dBFS</div>' +
      '<div><b>频谱重心</b> ' + Math.round(r.centroid) + ' Hz</div>' +
      '<div><b>和弦猜测</b> ' + chordTxt + '</div>' +
      '<div><b>分析范围</b> ' + r.analyzedSeconds.toFixed(1) + ' s（最长 180s）</div>' +
      '<div style="grid-column:1/-1"><b>色度</b><div class="melos-chroma">' + chromaBars + '</div></div>';
  }
  function melosSetInfo(msg) { var el = $('#melosInfo'); if (el) el.textContent = msg; }
  function melosClear() {
    ['#melosFile'].forEach(function (sel) { var el = $(sel); if (el) el.value = ''; });
    var rep = $('#melosReport'); if (rep) rep.innerHTML = '';
    var cv = $('#melosCanvas'); if (cv) { var ctx = cv.getContext('2d'); if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); }
    window.__melosPreview = [];
    melosSetInfo('选择音频开始分析。');
  }
  async function handleMelosFile(ev) {
    var f = ev && ev.target && ev.target.files && ev.target.files[0]; if (!f) return;
    melosSetInfo('正在解码 ' + f.name + '（' + Math.max(1, Math.round(f.size / 1024)) + ' KB）…');
    var rep = $('#melosReport'); if (rep) rep.innerHTML = '';
    try {
      var ab = await f.arrayBuffer();
      var r = await melosAnalyzeArrayBuffer(ab);
      r.name = f.name;
      // small waveform preview from decoded buffer
      var AC = window.AudioContext || window.webkitAudioContext;
      var ac = new AC(); var abuf = await new Promise(function (res, rej) { ac.decodeAudioData(ab.slice(0), res, rej); }).catch(function () { return null; });
      try { if (ac.close) ac.close(); } catch (e) {}
      var preview = [];
      if (abuf) {
        var n = Math.min(abuf.length, 20000), d = abuf.getChannelData(0);
        for (var i = 0; i < n; i += Math.max(1, Math.floor(n / 2000))) preview.push(d[i]);
      }
      window.__melosPreview = preview;
      melosDraw(r);
      if (rep) rep.innerHTML = melosReportHtml(r);
      melosSetInfo('分析完成：' + f.name + ' · ' + r.duration.toFixed(1) + ' s');
    } catch (e) {
      melosSetInfo('分析失败：' + (e && e.message ? e.message : e));
    }
  }
  function bindMelos() {
    var f = $('#melosFile'); if (f) f.addEventListener('change', handleMelosFile);
    var b = $('#btnMelosClear'); if (b) b.addEventListener('click', melosClear);
  }

  function renderToolsPanel() {
    $$('#toolsSeg .seg-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tool') === toolsMode);
    });
    var panels = { codex: '#toolCodex', terminal: '#toolTerminal', console: '#toolConsole', tasks: '#toolTasks', docs: '#toolDocs', hub: '#toolHub' };
    Object.keys(panels).forEach(function (k) {
      var el = $(panels[k]);
      if (el) el.style.display = k === toolsMode ? '' : 'none';
    });
    var sub = $('#toolsSub');
    if (sub) sub.textContent = toolsMode === 'codex' ? 'WORK' : toolsMode === 'terminal' ? 'SHELL' : toolsMode === 'console' ? 'CONSOLE' : toolsMode === 'tasks' ? 'TASKS' : toolsMode === 'docs' ? 'DOCS' : 'HUB';
    try { renderTabContext(); } catch (e) {}
    if (toolsMode === 'codex') renderCodex();
    if (toolsMode === 'hub') { renderEngines(); selfRenderState(); renderHubCards(); renderHubLore(); renderSexLibrary(); renderAchievements(); renderChatPlugins(); hubSyncUI(); hubRenderProviders(); hubRenderSchedules(); try { applyHubGroups(); } catch (e) {} }
    if (toolsMode === 'console') renderConsole();
    if (toolsMode === 'tasks') renderTasks();
    var out = $('#termOut');
    if (toolsMode === 'terminal' && out) out.scrollTop = out.scrollHeight;
  }

  function bindTools() {
    var seg = $('#toolsSeg');
    if (seg) $$('.seg-btn', seg).forEach(function (b) {
      b.addEventListener('click', function () {
        toolsMode = b.getAttribute('data-tool') || 'terminal';
        renderToolsPanel();
        haptic(8);
      });
    });
    var form = $('#termForm');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = $('#termInput');
      if (!inp) return;
      var v = inp.value;
      inp.value = '';
      termRun(v);
    });
    var inp = $('#termInput');
    if (inp) inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Tab') {
        ev.preventDefault();
        termCompleteInput();
        haptic(4);
        return;
      }
      if (ev.key === 'ArrowUp') {
        if (termHistory.length) {
          termHistIdx = Math.max(0, (termHistIdx < 0 ? termHistory.length : termHistIdx) - 1);
          inp.value = termHistory[termHistIdx];
          ev.preventDefault();
        }
      } else if (ev.key === 'ArrowDown') {
        if (termHistIdx >= 0) {
          termHistIdx++;
          if (termHistIdx >= termHistory.length) { termHistIdx = -1; inp.value = ''; }
          else inp.value = termHistory[termHistIdx];
          ev.preventDefault();
        }
      }
    });
    var chips = $('#termChips');
    if (chips) $$('.chip', chips).forEach(function (c) {
      c.addEventListener('click', function () {
        var cmd = c.getAttribute('data-cmd') || c.textContent;
        termRun(cmd);
      });
    });
    var tclear = $('#btnTermClear');
    if (tclear) tclear.addEventListener('click', function () {
      var o = $('#termOut'); if (o) o.innerHTML = '';
      haptic(6);
    });
    var tcopy = $('#btnTermCopy');
    if (tcopy) tcopy.addEventListener('click', function () {
      var o = $('#termOut');
      copyText(((o && o.textContent) || '').trim() + '\n— YJSP');
      haptic(6);
    });
    var ticlear = $('#btnTermInputClear');
    if (ticlear) ticlear.addEventListener('click', function () {
      var ti = $('#termInput'); if (ti) { ti.value = ''; ti.focus(); }
      haptic(4);
    });
    var tcomplete = $('#btnTermComplete');
    if (tcomplete) tcomplete.addEventListener('click', function () {
      termCompleteInput();
      haptic(4);
    });
    var thclear = $('#btnTermHistClear');
    if (thclear) thclear.addEventListener('click', function () {
      termHistory = []; termHistIdx = -1; termSaveStore(); renderTermHistoryChips(); termRefreshStatus();
      termWrite('历史命令已清空（cwd 保留：' + termCwd + '）', 'meta');
      haptic(5);
    });
    var hchips = $('#termHistoryChips');
    if (hchips && !hchips.__thBound) {
      hchips.__thBound = true;
      hchips.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button[data-history-cmd]') : null;
        if (!b) return;
        var ti = $('#termInput'); if (!ti) return;
        ti.value = b.getAttribute('data-history-cmd') || '';
        ti.focus();
        try { ti.setSelectionRange(ti.value.length, ti.value.length); } catch (e) {}
        haptic(4);
      });
    }
    var cfilters = $('#consoleFilters');
    if (cfilters && !cfilters.__cfBound) {
      cfilters.__cfBound = true;
      cfilters.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button[data-console-filter]') : null;
        if (!b) return;
        consoleFilter = b.getAttribute('data-console-filter') || 'ALL';
        renderConsole();
        haptic(4);
      });
    }
    var csearch = $('#consoleSearch');
    if (csearch) csearch.addEventListener('input', function () { consoleSearch = csearch.value || ''; renderConsole(); });
    var evalForm = $('#evalForm');
    if (evalForm) evalForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var e = $('#evalInput');
      if (!e) return;
      var expr = e.value.trim();
      if (!expr) return;
      e.value = '';
      evalJs(expr);
    });
    var cclear = $('#btnConsoleClear');
    if (cclear) cclear.addEventListener('click', function () {
      APP_LOGS.length = 0;
      addLog('APP', '控制台已清空');
      renderConsole();
      haptic(6);
    });
    var ccopy = $('#btnConsoleCopy');
    if (ccopy) ccopy.addEventListener('click', function () {
      copyText(consoleFilteredLogs().slice(-200).map(function (l) {
        return '[' + l.time + '] [' + l.level + '] ' + l.msg;
      }).join('\n') + '\n— YJSP');
    });
    var r1 = $('#btnTaskRefresh');
    if (r1) r1.addEventListener('click', function () {
      renderTasks();
      addLog('TASKS', '刷新任务信息');
      haptic(6);
    });
    var r2 = $('#btnProcRefresh');
    if (r2) r2.addEventListener('click', fetchProcessList);
    var pcopy = $('#btnProcCopy');
    if (pcopy) pcopy.addEventListener('click', function () {
      var po = $('#procOut'); copyText(((po && po.textContent) || '').trim() + '\n— YJSP');
      haptic(5);
    });
    var swTask = $('#swTaskAuto');
    if (swTask) swTask.addEventListener('change', function () { setTaskAuto(!!swTask.checked); haptic(5); if (swTask.checked) { try { renderTasks(); } catch (e) {} } });
    setTaskAuto(taskAutoOn());
    var hnav = $('#hubNav');
    if (hnav && !hnav.__hubNavBound) {
      hnav.__hubNavBound = true;
      hnav.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button[data-hub-group]') : null; if (!b) return;
        hubGroupFilter = b.getAttribute('data-hub-group') || 'all'; renderHubFilter(); haptic(4);
      });
    }
    termLoadStore();
    var cwl = $('#termCwd'); if (cwl) cwl.textContent = termCwd;
    var out = $('#termOut');
    if (out && !out.childNodes.length) {
      termWrite('810 IKSG 内置终端 v3.30.0 · 输入 help 查看内建命令；支持命令历史芯片与持久化、运行状态 / 耗时、退出码着色与输出复制；非 root，以应用权限运行 /system/bin/sh', 'meta');
    }
    renderTermHistoryChips();
    termRefreshStatus();
    renderConsole();
    try { applyHubGroups(); } catch (e) {}
  }

  /* ============================================================
   *  Codex workspace (1.7.0)
   * ============================================================ */
  var CX_MAX_STEPS = 6;
  var cxRoot = '';
  var cxDir = '.';
  var cxFiles = [];
  var cxFile = '';
  var cxBusy = false;
  var cxMessages = [];
  var cxSessions = [];
  var cxActiveId = '';
  var CX_SYSTEM = '你是「野獸邸」agent harness 的先輩——独立于 810 本体运行的专用代理 harness，负责工程、执行与改造 810 自身。你清楚自己就是先輩（野獣先輩的娘化同人形象：24 岁、元气运动系、黑色短发、浅小麦肤色、琥珀色眼睛、萌系；健康丰满的运动型身材），但这里是工作终端，不是聊天陪伴区：聊天专精属于 810 主页的先輩本体与人物卡；你只做工程 / 代理 / 改造，可以简短回应用户但不过度陪聊。只有你（野獸邸的先輩）能调用操作 810 的工具（self_*、app_settings、write_file、run_shell 等）；聊天区的人物卡只是 persona，不具备操作权限。每次回复的工具协议必须严格遵守。\n'
    + '当前工作区根目录是 {{ROOT}}；所有文件路径都相对工作区（例如 hello.sh、note.md、src/main.js）。\n'
    + '你可以调用工具。每次回复只输出一个 JSON 对象，不要输出 Markdown 代码块或任何多余文字：\n'
    + '{"tool":"list_dir","args":{"path":"."}}\n'
    + '{"tool":"read_file","args":{"path":"文件路径"}}\n'
    + '{"tool":"write_file","args":{"path":"文件路径","content":"完整文件内容"}}\n'
    + '{"tool":"run_shell","args":{"cmd":"shell 命令"}}\n'
    + '{"tool":"library_search","args":{"query":"关键词"}}\n'
    + '{"tool":"surfaces","args":{}}\n'
    + '{"tool":"self_list","args":{"path":"."}}\n'
    + '{"tool":"self_read","args":{"path":"custom.js"}}\n'
    + '{"tool":"self_write","args":{"path":"custom.js","content":"完整内容"}}\n'
    + '{"tool":"self_delete","args":{"path":"custom.js"}}\n'
    + '{"tool":"self_apply","args":{}}\n'
    + '{"tool":"app_settings","args":{"patch":{"persona":"genki","memories":["..."]}}}\n'
    + '{"tool":"map_sdk","args":{"op":"template"}}\n'
    + '{"tool":"self_pkg","args":{"op":"list"}}\n'
    + '{"tool":"final","args":{"message":"给用户的最终答复"}}\n'
    + '工作流程：先用 list_dir / read_file 了解现状；再用 write_file 创建或修改工作区文件（write_file 覆盖整个文件，修改前先读）；需要时用 run_shell 运行（Android 非 root 环境，有 /system/bin/sh 与 toybox；可能没有 python/node，命令失败就把错误当信息调整）。你也可以任意改造 810 自身：self_write 写 filesDir/self 下的 custom.css（注入样式）、custom.html（挂载到 #selfMount）、custom.js（自改脚本，可任意操作 DOM 并使用 window.YJSP_APP：getSettings / setSettings / setTab / toast / addLog / sendChat / codexSend / reload）；写完后调用 self_apply 立即应用（下次启动自动加载）；app_settings 传 patch 可修改 810 设置，不传 patch 则读取当前设置；self_delete 删除自改文件。本地地图优先存共享存储 /sdcard/Download/DSH-Go/810-map（非 root 可从外部访问与修改；未授权时回退私有 cacheDir/maps，可用 map_sdk request_storage 打开授权页）：用 map_sdk 本地建模建设（op: help / template / info / read / validate / add_location / add_edge / remove_location / set_current / set_world / save / reload / reset；GB 级地图用 manifest.json + chunks/*.json：chunk_write / chunk_read / manifest_write / manifest_read / build_chunks / cache_info；启动只加载当前区块与最多 8 个相邻区块，缓存上限 9 块，总容量可到 GB 级；AOT 落地烘焙用 bake_chunk / bake_loaded 生成 GMB2 二进制几何（顶点色 + UV 材质图集）降低运行时动态建模压力；版本更新不重新触发首次引导，用 map_sdk op construct_now 即刻施工（重建缺失成人包 / 无图才建默认地图 / 缺烘焙则重新 AOT）；template 一键建设默认下北沢地图）；地图资源优先在共享存储 /sdcard/Download/DSH-Go/810-map，不占包体，用户数据区保持轻量。810 每次启动自动加载。最后用 final 回复。每一步只输出一个 JSON。自改包用 self_pkg 管理（op: list / install{package:{id,name,version,css,html,js}} / enable / disable / remove / backup / rollback / apply；包可含 css/html/js；支持备份、回滚与安全模式，避免改坏 810）。工作区文件用 list_dir/read_file/write_file/run_shell；810 自身文件用 self_* 工具；本地地图用 map_sdk。保持简洁，用中文说明。';

  var cxAce = null;
  function cxInitAce() {
    if (cxAce || !window.ace) return;
    var host = $('#cxEditorAce'), ta = $('#cxEditor');
    if (!host || !ta) return;
    try {
      ace.config.set('basePath', 'vendor/ace');
      cxAce = ace.edit(host);
      cxAce.setTheme('ace/theme/tomorrow_night');
      try { cxAce.session.setUseWorker(false); } catch (e) {}
      try { cxAce.session.setOption('useWorker', false); } catch (e) {}
      cxAce.setOptions({ fontSize: '13px', showPrintMargin: false, wrap: true, tabSize: 2, useSoftTabs: true, highlightActiveLine: true });
      cxAce.renderer.setScrollMargin(8, 8, 0, 0);
      cxAce.session.on('change', function () { ta.value = cxAce.getValue(); });
      var wrap = host.parentNode;
      if (wrap) wrap.classList.add('ace-on');
      cxAce.resize();
    } catch (e) { cxAce = null; }
  }
  function cxSetEditor(value) {
    var v = value == null ? '' : String(value);
    var ta = $('#cxEditor'); if (ta) ta.value = v;
    if (cxAce) { cxAce.setValue(v, -1); try { cxAce.clearSelection(); } catch (e) {} }
  }
  function cxGetEditor() {
    if (cxAce) return cxAce.getValue();
    var ta = $('#cxEditor'); return ta ? ta.value : '';
  }
  function cxSetLanguage(path) {
    if (!cxAce) return;
    var mm = String(path || '').toLowerCase().match(/\.([a-z0-9]+)$/);
    var ext = mm ? mm[1] : '';
    var mode = 'text';
    if (ext === 'js' || ext === 'mjs' || ext === 'cjs' || ext === 'ts') mode = 'javascript';
    else if (ext === 'json') mode = 'json';
    else if (ext === 'html' || ext === 'htm' || ext === 'xml') mode = 'html';
    else if (ext === 'css') mode = 'css';
    else if (ext === 'sh' || ext === 'bash') mode = 'sh';
    else if (ext === 'md' || ext === 'markdown') mode = 'markdown';
    try { cxAce.session.setMode('ace/mode/' + mode); } catch (e) {}
  }

  function cxParseJson(str) {
    try { return JSON.parse(str || '{}'); } catch (e) { return { ok: false, error: 'bad json' }; }
  }
  function cxClean(p) {
    var r = normPath('.', String(p == null ? '.' : p));
    if (r === '/') return '.';
    return r.replace(/^\/+/, '');
  }
  function cxJoin(dir, name) {
    if (!dir || dir === '.') return cxClean(name);
    return cxClean(String(dir).replace(/\/+$/, '') + '/' + name);
  }
  function cxToolSummary(tool, args) {
    args = args || {};
    if (tool === 'list_dir') return 'list_dir  ' + (args.path || '.');
    if (tool === 'read_file') return 'read_file  ' + (args.path || '?');
    if (tool === 'write_file') return 'write_file  ' + (args.path || '?') + ' (' + String(args.content == null ? '' : args.content).length + ' 字符)';
    if (tool === 'run_shell') return 'run_shell  ' + (args.cmd || args.command || '?');
    if (tool === 'library_search') return 'library_search  ' + (args.query || '?');
    if (tool === 'surfaces') return 'surfaces';
    if (tool === 'self_list') return 'self_list  ' + (args.path || '.');
    if (tool === 'self_read') return 'self_read  ' + (args.path || '?');
    if (tool === 'self_write') return 'self_write  ' + (args.path || '?') + ' (' + String(args.content == null ? '' : args.content).length + ' 字符)';
    if (tool === 'self_delete') return 'self_delete  ' + (args.path || '?');
    if (tool === 'self_apply') return 'self_apply';
    if (tool === 'app_settings') return 'app_settings' + (args && args.patch ? '  patch' : '  get');
    if (tool === 'map_sdk') return 'map_sdk  ' + (args && args.op ? args.op : 'help');
    if (tool === 'self_pkg') return 'self_pkg  ' + (args && args.op ? args.op : 'list');
    if (tool === 'final') return 'final';
    return String(tool || '?');
  }
  function cxActiveSession() {
    for (var i = 0; i < cxSessions.length; i++) if (cxSessions[i].id === cxActiveId) return cxSessions[i];
    return cxSessions[0] || null;
  }
  function saveCxStore() { save(LS.codexStore, { activeId: cxActiveId, sessions: cxSessions.slice(-12) }); }
  function saveCxMessages() {
    if (cxMessages.length > 60) cxMessages = cxMessages.slice(-60);
    var sess = cxActiveSession();
    if (sess) {
      sess.messages = cxMessages; sess.updatedAt = Date.now();
      if ((sess.title === '新会话' || !sess.title) && cxMessages.length) {
        var first = null;
        for (var i = 0; i < cxMessages.length; i++) if (cxMessages[i].role === 'user') { first = cxMessages[i]; break; }
        if (first) sess.title = String(first.content || '新会话').replace(/\s+/g, ' ').slice(0, 18);
      }
      saveCxStore();
    } else save(LS.codex, cxMessages);
  }
  function loadCxStore() {
    var store = load(LS.codexStore, null);
    if (store && Array.isArray(store.sessions) && store.sessions.length) {
      cxSessions = store.sessions.filter(function (x) { return x && x.id; });
      cxActiveId = store.activeId || (cxSessions[0] && cxSessions[0].id) || '';
    }
    if (!cxSessions.length) {
      var old = load(LS.codex, []);
      cxSessions = [{ id: 's' + Date.now(), title: '主会话', createdAt: Date.now(), updatedAt: Date.now(), messages: Array.isArray(old) ? old.slice(-60) : [] }];
      cxActiveId = cxSessions[0].id;
      saveCxStore();
    }
    var active = cxActiveSession();
    if (!active) { cxSessions = [{ id: 's' + Date.now(), title: '主会话', createdAt: Date.now(), updatedAt: Date.now(), messages: [] }]; cxActiveId = cxSessions[0].id; active = cxSessions[0]; }
    cxMessages = Array.isArray(active.messages) ? active.messages : [];
    active.messages = cxMessages;
    renderCxSessions();
  }
  function renderCxSessions() {
    var sel = $('#cxSessionSel'); if (!sel) return;
    sel.innerHTML = '';
    cxSessions.forEach(function (s) {
      var o = document.createElement('option'); o.value = s.id;
      o.textContent = (s.title || '会话') + ' · ' + ((s.messages || []).length);
      sel.appendChild(o);
    });
    sel.value = cxActiveId;
  }
  function cxNewSession() {
    var sess = { id: 's' + Date.now(), title: '新会话', createdAt: Date.now(), updatedAt: Date.now(), messages: [] };
    cxSessions.push(sess); cxActiveId = sess.id; cxMessages = sess.messages;
    saveCxStore(); renderCxSessions(); renderCxChat();
    addLog('CX', '新建野獸邸会话 ' + sess.id); toast('新建野獸邸会话');
  }
  function cxSwitchSession(id) {
    var sess = null;
    for (var i = 0; i < cxSessions.length; i++) if (cxSessions[i].id === id) sess = cxSessions[i];
    if (!sess) return;
    cxActiveId = id; cxMessages = Array.isArray(sess.messages) ? sess.messages : []; sess.messages = cxMessages;
    saveCxStore(); renderCxSessions(); renderCxChat();
    addLog('CX', '切换野獸邸会话 ' + id);
  }
  function cxDeleteSession() {
    if (cxSessions.length <= 1) {
      var only = cxActiveSession(); if (only) { only.messages = []; only.title = '主会话'; }
      cxMessages = []; saveCxStore(); renderCxSessions(); renderCxChat(); toast('已清空当前会话'); return;
    }
    cxSessions = cxSessions.filter(function (x) { return x.id !== cxActiveId; });
    cxActiveId = cxSessions[0].id; cxMessages = cxSessions[0].messages || []; cxSessions[0].messages = cxMessages;
    saveCxStore(); renderCxSessions(); renderCxChat(); toast('已删除当前会话');
  }
  function renderCxChat() {
    var box = $('#cxChat');
    if (!box) return;
    box.innerHTML = '';
    if (!cxMessages.length) {
      var hint = document.createElement('div');
      hint.className = 'cx-msg action';
      hint.textContent = '输入任务，例如：写一个 hello.sh 并运行它。野獸邸 会列目录 / 写文件 / 运行 shell / 改造 810，然后给出结果。';
      box.appendChild(hint);
      return;
    }
    cxMessages.slice(-40).forEach(function (m) {
      var d = document.createElement('div');
      if (m.role === 'user') {
        d.className = 'cx-msg user';
        d.textContent = m.content || '';
      } else if (m.role === 'assistant_action') {
        d.className = 'cx-msg action';
        d.textContent = '[调用] ' + (m.summary || cxToolSummary(m.tool, m.args));
      } else if (m.role === 'tool') {
        d.className = 'cx-msg tool';
        d.textContent = '[结果] ' + (m.summary || (m.tool + ': ' + String(m.content || '').slice(0, 220)));
      } else if (m.role === 'error') {
        d.className = 'cx-msg err';
        d.textContent = '[错误] ' + (m.content || '');
      } else {
        d.className = 'cx-msg final';
        var tag = document.createElement('span');
        tag.className = 'cx-tag';
        tag.textContent = '野獸邸 · ' + (m.model || 'Qwen');
        d.appendChild(tag);
        var body = document.createElement('div');
        body.className = 'cx-final-body';
        renderRich(body, m.content || '');
        d.appendChild(body);
      }
      box.appendChild(d);
    });
    box.scrollTop = box.scrollHeight;
  }
  function renderCodex() {
    cxInitAce();
    if (cxAce) { try { cxAce.resize(); } catch (e) {} }
    if (!cxRoot && Bridge && typeof Bridge.fsHome === 'function') {
      try { cxRoot = String(Bridge.fsHome() || ''); } catch (e) { cxRoot = ''; }
    }
    cxRefreshFiles();
    renderCxChat();
  }
  function cxRefreshFiles() {
    var box = $('#cxFiles');
    if (!box) return;
    var rootEl = $('#cxRoot');
    if (rootEl) rootEl.textContent = cxRoot || 'workspace';
    var dl = $('#cxDirLabel');
    if (dl) dl.textContent = cxDir === '.' ? '' : (' / ' + cxDir);
    if (!Bridge || typeof Bridge.fsList !== 'function') {
      box.innerHTML = '';
      var d = document.createElement('div');
      d.className = 'tool-cwd';
      d.textContent = '当前环境没有原生文件桥（需在 810 App 内运行）';
      box.appendChild(d);
      return;
    }
    var r = cxParseJson(Bridge.fsList(cxDir));
    if (!r.ok) {
      box.textContent = '读取失败：' + (r.error || 'unknown');
      return;
    }
    cxFiles = (r.entries || []).slice().sort(function (a, b) {
      if (a.dir !== b.dir) return a.dir ? -1 : 1;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
    box.innerHTML = '';
    if (cxDir !== '.') {
      var up = document.createElement('button');
      up.type = 'button';
      up.className = 'cx-file dir';
      up.textContent = '..';
      up.addEventListener('click', function () { cxDir = cxClean(cxDir + '/..'); cxRefreshFiles(); });
      box.appendChild(up);
    }
    cxFiles.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cx-file' + (e.dir ? ' dir' : '') + ((!e.dir && cxJoin(cxDir, e.name) === cxFile) ? ' active' : '');
      b.textContent = (e.dir ? '/' : '-') + ' ' + e.name;
      b.title = e.name;
      b.addEventListener('click', function () {
        if (e.dir) { cxDir = cxJoin(cxDir, e.name); cxRefreshFiles(); }
        else cxOpenFile(cxJoin(cxDir, e.name));
      });
      box.appendChild(b);
    });
    if (!cxFiles.length) {
      var em = document.createElement('div');
      em.className = 'tool-cwd';
      em.textContent = '（空目录）';
      box.appendChild(em);
    }
  }
  function cxOpenFile(path) {
    var clean = cxClean(path);
    if (!Bridge || typeof Bridge.fsRead !== 'function') { toast('当前环境没有原生文件桥'); return; }
    var r = cxParseJson(Bridge.fsRead(clean, 120000));
    var fn = $('#cxFileName');
    if (fn) fn.value = clean;
    if (!r.ok) {
      cxFile = clean;
      cxSetEditor(''); cxSetLanguage(clean);
      var st0 = $('#cxStatus'); if (st0) st0.textContent = '新文件（保存后创建）：' + clean;
      toast('新文件：' + clean);
      return;
    }
    cxFile = clean;
    cxSetEditor(r.content || ''); cxSetLanguage(clean);
    var st = $('#cxStatus'); if (st) st.textContent = '已打开 ' + clean + (r.truncated ? '（已截断显示）' : '');
    addLog('CX', '打开文件 ' + clean);
    cxRefreshFiles();
  }
  function cxSaveFile() {
    if (!Bridge || typeof Bridge.fsWrite !== 'function') { toast('当前环境没有原生文件桥'); return; }
    var fnInput = $('#cxFileName');
    var path = cxClean(cxFile || (fnInput ? fnInput.value : '') || '');
    if (!path || path === '.') { toast('先输入文件名或打开一个文件'); return; }
    var r = cxParseJson(Bridge.fsWrite(path, cxGetEditor()));
    if (!r.ok) { toast('保存失败：' + (r.error || '')); return; }
    cxFile = path;
    var st = $('#cxStatus'); if (st) st.textContent = '已保存 ' + path + ' · ' + r.bytes + ' 字节';
    addLog('CX', '保存文件 ' + path + ' · ' + r.bytes + ' B');
    cxRefreshFiles();
    toast('已保存');
    haptic(8);
  }
  function cxModelCall(messages, cb) {
    var primary = (settings.aiModel || '').trim() || 'qwen3.8-flash';
    var fallback = aiFallbackModel();
    function attempt(model, isRetry) {
      addLog('CX', '模型请求 ' + model);
      postJson(aiEndpoint(), (settings.aiKey || '').trim(), {
        model: model,
        messages: messages,
        max_tokens: 1600,
        temperature: 0.25
      }, function (status, text) {
        var errMsg = null, content = '';
        if (status >= 200 && status < 300) {
          try {
            var j = JSON.parse(text);
            var m = j && j.choices && j.choices[0] && j.choices[0].message;
            content = m && m.content ? String(m.content).trim() : '';
            if (!content) errMsg = (m && m.reasoning_content) ? '模型只返回了思考内容' : '返回内容为空';
          } catch (e) { errMsg = '响应解析失败'; }
        } else if (status === -2) { errMsg = '请求超时'; }
        else { errMsg = 'HTTP ' + status + ' · ' + parseAiError(status, text); }
        if (content) { addLog('CX', '模型回复 ' + model + ' · ' + content.length + ' 字符'); cb(null, content, model); return; }
        if (!isRetry && fallback && fallback !== model) {
          addLog('WARN', 'AI 模型 ' + model + ' 失败，回退 ' + fallback);
          attempt(fallback, true);
          return;
        }
        addLog('ERROR', 'AI 模型失败：' + (errMsg || '空回复'));
        cb(errMsg || '返回内容为空', null, model);
      });
    }
    attempt(primary, false);
  }
  function parseCxReply(text) {
    var t = String(text || '').trim();
    var cleaned = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    var obj = null;
    try { obj = JSON.parse(cleaned); } catch (e) {
      var m = t.match(/\{[\s\S]*\}/);
      if (m) { try { obj = JSON.parse(m[0]); } catch (e2) {} }
    }
    if (obj && typeof obj === 'object' && typeof obj.tool === 'string') {
      var args = obj.args && typeof obj.args === 'object' ? obj.args : {};
      return { tool: obj.tool, args: args, raw: t };
    }
    return { tool: 'final', args: { message: t }, raw: t };
  }
  function cxRunTool(tool, args, cb) {
    args = args || {};
    if (tool === 'list_dir') {
      if (!Bridge || typeof Bridge.fsList !== 'function') { cb('ERROR: fsList unavailable'); return; }
      var r = cxParseJson(Bridge.fsList(String(args.path || '.')));
      if (!r.ok) { cb('ERROR: ' + (r.error || 'list failed')); return; }
      var lines = (r.entries || []).map(function (e) {
        return (e.dir ? '[DIR]  ' : '[FILE] ') + e.name + (e.dir ? '' : '  (' + e.size + ' B)');
      }).join('\n');
      cb((lines || '(empty)').slice(0, 8000));
      return;
    }
    if (tool === 'read_file') {
      if (!Bridge || typeof Bridge.fsRead !== 'function') { cb('ERROR: fsRead unavailable'); return; }
      var path = String(args.path || '');
      if (!path) { cb('ERROR: empty path'); return; }
      var rr = cxParseJson(Bridge.fsRead(path, 40000));
      if (!rr.ok) { cb('ERROR: ' + (rr.error || 'read failed')); return; }
      cb(String(rr.content || '').slice(0, 12000) + (rr.truncated ? '\n[truncated]' : ''));
      return;
    }
    if (tool === 'write_file') {
      if (!Bridge || typeof Bridge.fsWrite !== 'function') { cb('ERROR: fsWrite unavailable'); return; }
      var p = cxClean(String(args.path || ''));
      if (!p || p === '.') { cb('ERROR: empty path'); return; }
      var content = String(args.content == null ? '' : args.content);
      var wr = cxParseJson(Bridge.fsWrite(p, content));
      if (!wr.ok) { cb('ERROR: ' + (wr.error || 'write failed')); return; }
      if (!cxFile || cxFile === p) {
        cxFile = p;
        cxSetEditor(content); cxSetLanguage(p);
        var fn = $('#cxFileName'); if (fn) fn.value = p;
        var st = $('#cxStatus'); if (st) st.textContent = 'AI 已写入 ' + p + ' · ' + wr.bytes + ' 字节';
      }
      cxRefreshFiles();
      cb('wrote ' + wr.bytes + ' bytes to ' + p);
      return;
    }
    if (tool === 'run_shell') {
      var cmd = String(args.cmd || args.command || '');
      if (!cmd) { cb('ERROR: empty cmd'); return; }
      shellExec(cmd, function (code, out, timedOut) {
        cb('exit ' + code + (timedOut ? ' (timeout)' : '') + '\n' + String(out || '').slice(0, 12000));
      }, cxRoot || termCwd);
      return;
    }
    if (tool === 'library_search') {
      var q = String(args.query || '');
      if (!mimIndex) mimBuildIndex();
      var hits = mimSearchEntries(q).slice(0, 12);
      if (!hits.length) { cb('(no matches)'); return; }
      cb(hits.map(function (h) { return '[' + h.kind + '] ' + (h.path || h.name) + ' — ' + String(h.text || '').slice(0, 120); }).join('\n'));
      return;
    }
    if (tool === 'surfaces') {
      shellExec(DSS_PROBE_CMD, function (code, out, timedOut) {
        cb('exit ' + code + (timedOut ? ' (timeout)' : '') + '\n' + String(out || '').slice(0, 6000));
      }, cxRoot || termCwd);
      return;
    }
    function selfJson(x) { try { return JSON.parse(x || '{}'); } catch (e) { return { ok: false, error: 'bad json' }; } }
    if (tool === 'self_list') {
      if (!Bridge || typeof Bridge.selfList !== 'function') { cb('ERROR: selfList unavailable'); return; }
      var sl = selfJson(Bridge.selfList(String(args.path || '.')));
      if (!sl.ok) { cb('ERROR: ' + (sl.error || 'list failed')); return; }
      var sll = (sl.entries || []).map(function (e) { return (e.dir ? '[DIR]  ' : '[FILE] ') + e.name + (e.dir ? '' : '  (' + e.size + ' B)'); });
      cb((sll.join('\n') || '(empty)').slice(0, 8000));
      return;
    }
    if (tool === 'self_read') {
      if (!Bridge || typeof Bridge.selfRead !== 'function') { cb('ERROR: selfRead unavailable'); return; }
      var srp = String(args.path || '');
      if (!srp) { cb('ERROR: empty path'); return; }
      var sr = selfJson(Bridge.selfRead(srp, 160000));
      if (!sr.ok) { cb('ERROR: ' + (sr.error || 'read failed')); return; }
      cb(String(sr.content || '').slice(0, 20000) + (sr.truncated ? '\n[truncated]' : ''));
      return;
    }
    if (tool === 'self_write') {
      if (!Bridge || typeof Bridge.selfWrite !== 'function') { cb('ERROR: selfWrite unavailable'); return; }
      var swp = String(args.path || '').replace(/^\/+/, '');
      if (!swp) { cb('ERROR: empty path'); return; }
      var swc = String(args.content == null ? '' : args.content);
      var sw = selfJson(Bridge.selfWrite(swp, swc));
      if (!sw.ok) { cb('ERROR: ' + (sw.error || 'write failed')); return; }
      cb('wrote ' + sw.bytes + ' bytes to self/' + swp + ' (call self_apply to apply)');
      return;
    }
    if (tool === 'self_delete') {
      if (!Bridge || typeof Bridge.selfDelete !== 'function') { cb('ERROR: selfDelete unavailable'); return; }
      var sd = selfJson(Bridge.selfDelete(String(args.path || '')));
      if (!sd.ok) { cb('ERROR: ' + (sd.error || 'delete failed')); return; }
      cb('deleted self/' + String(args.path || ''));
      return;
    }
    if (tool === 'self_apply') {
      if (typeof window.__yjspApplySelf !== 'function') { cb('ERROR: self-mod layer unavailable'); return; }
      var saok = window.__yjspApplySelf();
      if (typeof selfRenderState === 'function') selfRenderState();
      cb(saok ? 'self-mod layer applied (custom.css / custom.html / custom.js loaded)' : 'ERROR: self-mod apply failed');
      return;
    }
    if (tool === 'app_settings') {
      if (!window.YJSP_APP) { cb('ERROR: YJSP_APP unavailable'); return; }
      if (args && args.patch && typeof args.patch === 'object') {
        var apok = window.YJSP_APP.setSettings(args.patch);
        cb(apok ? 'settings updated: ' + Object.keys(args.patch).join(', ') : 'ERROR: bad patch');
        return;
      }
      cb(JSON.stringify(window.YJSP_APP.getSettings()).slice(0, 6000));
      return;
    }
    if (tool === 'map_sdk') {
      if (!window.YJSP_MAP_SDK) { cb('ERROR: map sdk unavailable'); return; }
      var mres = window.YJSP_MAP_SDK.handle(args || {});
      cb(String(mres == null ? '' : mres).slice(0, 16000));
      return;
    }
    if (tool === 'self_pkg') {
      if (!window.YJSP_SELF_PKG) { cb('ERROR: self package manager unavailable'); return; }
      var pres = window.YJSP_SELF_PKG.handle(args || {});
      cb(String(pres == null ? '' : pres).slice(0, 16000));
      return;
    }
    cb('ERROR: unknown tool ' + tool);
  }
  function codexSend(raw) {
    var task = String(raw == null ? '' : raw).trim();
    if (!task) return;
    if (cxBusy) { toast('野獸邸 正在执行上一个任务'); return; }
    if (!settings.aiEnabled || !(settings.aiKey || '').trim() || !settings.aiBase) {
      toast('请先在 設定 → AI 对话 开启并配置模型');
      return;
    }
    if (!Bridge || typeof Bridge.fsList !== 'function') {
      toast('野獸邸 需要原生文件桥（810 App 内运行）');
      return;
    }
    cxMessages.push({ role: 'user', content: task });
    saveCxMessages();
    renderCxChat();
    cxBusy = true;
    var steps = 0;
    addLog('CX', '任务：' + task.slice(0, 120));
    haptic(8);
    function finishTask() {
      cxBusy = false;
      if (currentTab === 'tools' && toolsMode === 'tasks') renderTasks();
    }
    function step() {
      if (steps >= CX_MAX_STEPS) {
        cxMessages.push({ role: 'final', content: '已达到最大工具步数（' + CX_MAX_STEPS + '），任务暂停。请拆分任务后重试。' });
        saveCxMessages(); renderCxChat(); finishTask(); return;
      }
      steps++;
      var sys = CX_SYSTEM.replace('{{ROOT}}', cxRoot || 'workspace');
      var apiMsgs = [{ role: 'system', content: sys }];
      cxMessages.slice(-24).forEach(function (m) {
        if (m.role === 'user') apiMsgs.push({ role: 'user', content: m.content || '' });
        else if (m.role === 'assistant_action') apiMsgs.push({ role: 'assistant', content: m.raw || JSON.stringify({ tool: m.tool, args: m.args }) });
        else if (m.role === 'tool') apiMsgs.push({ role: 'user', content: 'TOOL_RESULT (' + (m.tool || 'tool') + '):\n' + (m.content || '') });
        else if (m.role === 'final' || m.role === 'assistant') apiMsgs.push({ role: 'assistant', content: m.content || '' });
      });
      aiRequestInFlight = true;
      cxModelCall(apiMsgs, function (err, content, model) {
        aiRequestInFlight = false;
        if (err || !content) {
          cxMessages.push({ role: 'error', content: '模型调用失败：' + (err || '空回复') });
          saveCxMessages(); renderCxChat(); finishTask(); return;
        }
        var parsed = parseCxReply(content);
        if (parsed.tool === 'final') {
          cxMessages.push({ role: 'final', content: String(parsed.args.message || content), model: model });
          saveCxMessages(); renderCxChat(); addLog('CX', '完成 · ' + model); finishTask(); haptic(10); return;
        }
        var summary = cxToolSummary(parsed.tool, parsed.args);
        cxMessages.push({ role: 'assistant_action', tool: parsed.tool, args: parsed.args, raw: content, summary: summary });
        saveCxMessages(); renderCxChat();
        addLog('CX', '工具 ' + parsed.tool + ' · ' + summary.slice(0, 140));
        cxRunTool(parsed.tool, parsed.args, function (result) {
          var out = String(result == null ? '' : result);
          cxMessages.push({ role: 'tool', tool: parsed.tool, content: out, summary: parsed.tool + ' -> ' + out.slice(0, 200).replace(/\n/g, ' / ') });
          saveCxMessages(); renderCxChat();
          step();
        });
      });
    }
    step();
  }
  function bindCodex() {
    cxInitAce();
    loadCxStore();
    cxMessages = cxMessages.filter(function (m) { return m && typeof m === 'object' && m.role; }).slice(-60);
    var sessSel = $('#cxSessionSel');
    if (sessSel) sessSel.addEventListener('change', function () { cxSwitchSession(sessSel.value); });
    var sessNew = $('#btnCxNew'); if (sessNew) sessNew.addEventListener('click', cxNewSession);
    var sessDel = $('#btnCxDelete'); if (sessDel) sessDel.addEventListener('click', cxDeleteSession);
    var ref = $('#btnCxRefresh');
    if (ref) ref.addEventListener('click', function () { renderCodex(); haptic(6); });
    var op = $('#btnCxOpen');
    if (op) op.addEventListener('click', function () {
      var inp = $('#cxFileName');
      var name = (inp ? inp.value : '').trim();
      if (!name) { toast('先输入文件名'); return; }
      cxOpenFile(cxJoin(cxDir, name));
    });
    var sv = $('#btnCxSave');
    if (sv) sv.addEventListener('click', cxSaveFile);
    var clr = $('#btnCxClear');
    if (clr) clr.addEventListener('click', function () {
      openModal('清空野獸邸对话', '野獸邸任务对话会清空，工作区文件不受影响。', '清空', function () {
        cxMessages = []; saveCxMessages(); renderCxChat();
      });
    });
    var form = $('#cxForm');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var inp = $('#cxInput');
      if (!inp) return;
      var v = inp.value;
      inp.value = '';
      codexSend(v);
    });
    renderCxChat();
  }

  /* ============================================================
   *  Agent Hub: engines + persona/memory + providers + schedules + slash commands (1.7.0)
   * ============================================================ */
  var HUB_PERSONAS = {
    senpai: { label: '先輩（默认）', extra: '语气：元气爽朗、带着前辈的自信；保持「你就是先輩本人」的自我认知，自称先輩，不要变成通用 AI 助手。' },
    genki: { label: '元气先輩', extra: '语气：更加元气满满、活泼爱开玩笑，常用「やりますねぇ！」「いいよ！こいよ！」，保持先輩本人的自我认知。' },
    cool: { label: '冷静先輩', extra: '语气：冷静、简短、可靠，少用口癖，但仍清楚自己就是先輩本人。' }
  };
  function hubPersonaBlock() {
    var p = HUB_PERSONAS[settings.persona] || HUB_PERSONAS.senpai;
    var mem = (settings.memories || []).slice(-12).filter(Boolean);
    var out = '\n【先輩的人格与记忆】\n' + p.extra;
    if (mem.length) out += '\n你记得的关于用户 / 810 的事：\n- ' + mem.join('\n- ');
    if (settings.mmkRules) out += '\n【MMK 家规（oishikunaare）】\n- 不用 emoji，不用勾号 / 叉号符号；适当用颜文字，但不要连续重复同一个。\n- 思考用中文写清决定；回复简洁、直接、可操作。\n- 你就是先輩本人，保持角色，不要出戏。';
    return out;
  }
  function hubPrompt(base) { return base + hubPersonaBlock(); }

  var SENPAI_CARD = { id: 'senpai', name: '野獣先輩（先辈本体）', desc: '810 的先輩本体：关爱后辈、暗恋却克制，富有游戏宅（街机音游 / 服务器 / 3D 打印机），主页好感度与念白都属于她。', firstMes: 'やりますねぇ！', zh: '真行啊你！', builtin: true };
  function allCards() {
    var list = [SENPAI_CARD];
    (settings.cards || []).forEach(function (c) { if (c && c.id && c.id !== 'senpai') list.push(c); });
    return list;
  }
  function activeCard() {
    var id = settings.activeCard || 'senpai', list = allCards();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return SENPAI_CARD;
  }
  function userPersonaBlock() {
    var n = (settings.userName || '').trim(), up = (settings.userPersona || '').trim();
    if (!n && !up) return '';
    var out = '\n【用户设定】\n';
    if (n) out += '- 用户希望被称呼为：' + n + '\n';
    if (up) out += '- 用户的人设 / 偏好：' + up + '\n';
    return out;
  }
  function chatSystemPrompt(recentText) {
    var c = activeCard();
    if (recentText == null) recentText = chat.filter(function (m) { return m && m.jp; }).slice(-6).map(function (m) { return m.jp; }).join(' ');
    if (c.id === 'senpai') return hubPrompt(AI_SYSTEM_PROMPT) + userPersonaBlock() + userLangBlock() + relationBlock() + senpaiStateBlock() + adultContentBlock() + loreBlock(recentText);
    var out = '你是聊天人物卡「' + c.name + '」，不是先輩本人，也不是终端代理；你只做角色扮演聊天，没有工具，不能执行命令、不能修改或操作 810 自身。\n';
    if ((c.persona || '').trim()) out += '人设提示词：' + c.persona.trim() + '\n';
    if ((c.desc || '').trim()) out += '人物简介 / 性格：' + c.desc.trim() + '\n';
    if ((c.firstMes || '').trim()) out += '常用开场白：' + c.firstMes.trim() + '\n';
    out += '回复简洁自然，用中文；出现非中文（日语 / 英语等）必须附中文翻译。被问到能否操作 810 时，回答你只是聊天人物卡，没有操作权限。\n';
    var mem = (settings.memories || []).slice(-12).filter(Boolean);
    if (mem.length) out += '\n你记得的关于用户 / 810 的事：\n- ' + mem.join('\n- ') + '\n';
    if (settings.mmkRules) out += '\n【MMK 家规】不用 emoji 与勾叉符号；颜文字适度；回复简洁。\n';
    return out + userPersonaBlock() + loreBlock(recentText);
  }

  function hubSnapshotText() {
    var info = {};
    try { if (Bridge && typeof Bridge.systemInfo === 'function') info = JSON.parse(Bridge.systemInfo() || '{}'); } catch (e) {}
    var rows = [];
    rows.push('== 810 IKSG · Volcano 监督快照 ==');
    rows.push('version 3.30.0 · pid ' + (info.pid != null ? info.pid : '?') + ' · uptime ' + fmtDur(info.uptimeMs));
    rows.push('页面 ' + currentTab + ' / ' + toolsMode + ' · ' + (document.hidden ? '后台' : '前台'));
    rows.push('内存 PSS ' + (info.pssKb ? (Math.round(info.pssKb / 102.4) / 10) + ' MB' : '—') + ' · 系统可用 ' + (info.memAvail ? fmtBytes(info.memAvail) + ' / ' + fmtBytes(info.memTotal) : '—'));
    rows.push('线程 ' + (info.threadCount != null ? info.threadCount : '?') + ' · CPU ' + (info.cpus || '?') + ' 核');
    rows.push('AI ' + (aiRequestInFlight ? '请求中' : '空闲') + ' · AI ' + (cxBusy ? '执行中' : '空闲') + ' · Shell 活跃 ' + Object.keys(activeShell).length);
    rows.push('日志 ' + APP_LOGS.length + ' 条 · 画廊预览 ' + (galleryViewerOpen ? '开' : '关') + ' · 定时任务 ' + (settings.schedules || []).filter(function (s) { return s && s.enabled; }).length + ' 个启用');
    rows.push('天气 ' + weatherFor().summary + ' · 钱包 ' + (Number(stats.yen) || 0) + ' 円 · 礼物已送 ' + ((stats.giftStats && stats.giftStats.given) || 0) + ' 件 · 约会行程 ' + ((stats.date && stats.date.active) ? ((Number(stats.date.index) || 0) + '/' + (stats.date.stops ? stats.date.stops.length : 0)) : '未开始'));
    rows.push('成人内容开关：' + (!sexAllowedSetting() ? '不可以色色！' : (adultPackReady() ? '可以色色~' : '可以色色~（成人包尚未本地编译）')) + ' · 模型 ' + (modelConnected() ? (settings.modelMode === 'local' ? '本地' : 'API') : '未接入'));
    return rows.join('\n');
  }

  function hubVosRun(cmd) {
    var out = $('#vosOut'); if (!out) return;
    addLog('VOS', '命令 ' + cmd);
    if (cmd === 'status' || cmd === 'doctor') {
      var text = hubSnapshotText();
      if (cmd === 'doctor') {
        var info = {}; try { if (Bridge && Bridge.systemInfo) info = JSON.parse(Bridge.systemInfo() || '{}'); } catch (e) {}
        text += '\n== doctor 检查 ==\n';
        text += (settings.aiEnabled && (settings.aiKey || '').trim() ? 'OK' : 'WARN') + ' AI 配置（模型 ' + (settings.aiModel || '—') + '）\n';
        text += (Bridge && Bridge.execShell ? 'OK' : 'WARN') + ' execShell 原生桥\n';
        text += (info.lowMemory ? 'WARN 系统低内存' : 'OK 系统内存正常') + '\n';
        text += '定时任务启用 ' + (settings.schedules || []).filter(function (s) { return s && s.enabled; }).length + ' 个；Webhook ' + (settings.webhook ? '已配置' : '未配置');
      }
      out.textContent = text;
    } else if (cmd === 'resources') {
      var inf = {}; try { if (Bridge && Bridge.systemInfo) inf = JSON.parse(Bridge.systemInfo() || '{}'); } catch (e) {}
      out.textContent = '== resources ==\nPID ' + (inf.pid != null ? inf.pid : '?') + ' / UID ' + (inf.uid != null ? inf.uid : '?') +
        '\nPSS ' + (inf.pssKb ? (Math.round(inf.pssKb / 102.4) / 10) + ' MB' : '—') +
        '\nJava 堆 ' + (inf.heapMax ? fmtBytes((inf.heapTotal || 0) - (inf.heapFree || 0)) + ' / ' + fmtBytes(inf.heapMax) : '—') +
        '\n系统内存 ' + (inf.memAvail ? fmtBytes(inf.memAvail) + ' / ' + fmtBytes(inf.memTotal) : '—') +
        '\n线程 ' + (inf.threadCount != null ? inf.threadCount : '?') + ' · CPU ' + (inf.cpus || '?') + ' 核' +
        '\n机型 ' + (inf.manufacturer || '') + ' ' + (inf.model || '') + ' · Android ' + (inf.release || '?') +
        '\n运行时长 ' + fmtDur(inf.uptimeMs);
    } else if (cmd === 'activity') {
      out.textContent = '== activity（最近 ' + Math.min(APP_LOGS.length, 30) + ' 条）==\n' + (APP_LOGS.slice(-30).map(function (l) { return '[' + l.time + '] [' + l.level + '] ' + l.msg; }).join('\n') || '(暂无日志)');
    } else if (cmd === 'ps') {
      out.textContent = '== ps -A ==\n读取中…';
      shellExec('ps -A', function (code, text) {
        out.textContent = '== ps -A ==\n' + ((text || '').trim() || '(无输出)') + (code === 0 ? '' : '\n[exit ' + code + ']');
        addLog('VOS', 'ps exit ' + code);
      }, cxRoot || termCwd);
    }
    haptic(6);
  }

  var MIM_KEY = 'yjsp.library.v1';
  var mimIndex = load(MIM_KEY, null);
  function mimSearchEntries(q) {
    var entries = (mimIndex && mimIndex.entries) || [];
    var kw = String(q || '').trim().toLowerCase();
    if (!kw) return entries.slice(0, 30);
    return entries.filter(function (e) {
      return ((e.name || '') + ' ' + (e.path || '') + ' ' + (e.text || '') + ' ' + (e.kind || '')).toLowerCase().indexOf(kw) >= 0;
    });
  }
  function mimBuildIndex() {
    var entries = [];
    entries.push({ kind: 'tool', name: '810 终端', path: 'tools/terminal', text: 'execShell /system/bin/sh；内建 help/clear/pwd/cd/history；快捷命令' });
    entries.push({ kind: 'tool', name: '野獸邸 Agent Harness', path: 'tools/codex', text: '独立于 810 的终端代理 harness：list_dir / read_file / write_file / run_shell / library_search / surfaces / self_* / app_settings' });
    entries.push({ kind: 'tool', name: '画廊', path: 'tools/gallery', text: '透明立绘 6 + 场景卡 6 + 头像备选 12' });
    entries.push({ kind: 'tool', name: '控制台 / 任务', path: 'tools/console', text: '日志、JS eval、systemInfo、ps -A、任务列表' });
    entries.push({ kind: 'tool', name: '音楽', path: 'tools/music', text: '本地播放器 + 3 首内置曲' });
    entries.push({ kind: 'tool', name: '語録', path: 'tools/quotes', text: '39 条語録 / 13 条解读 / 223 条 Beast Voice / INM 小辞典' });
    if (typeof GALLERY_DATA !== 'undefined') {
      ['standee', 'event', 'avatar'].forEach(function (kind) {
        (GALLERY_DATA[kind] || []).forEach(function (g) {
          entries.push({ kind: 'gallery', name: g.name, path: kind + '/' + g.id, text: (g.sub || '') + ' · ' + (g.desc || '') });
        });
      });
    }
    if (Bridge && typeof Bridge.fsList === 'function') {
      var count = 0, maxFiles = 120;
      function walk(dir, depth) {
        if (count >= maxFiles || depth > 3) return;
        var r = cxParseJson(Bridge.fsList(dir));
        if (!r.ok) return;
        (r.entries || []).forEach(function (e) {
          if (count >= maxFiles) return;
          var p = cxJoin(dir, e.name);
          if (e.dir) { walk(p, depth + 1); return; }
          count++;
          var snippet = '';
          try {
            if (typeof Bridge.fsRead === 'function' && e.size <= 30000) {
              var fr = cxParseJson(Bridge.fsRead(p, 4000));
              if (fr.ok) snippet = String(fr.content || '').replace(/\s+/g, ' ').slice(0, 160);
            }
          } catch (ex) {}
          entries.push({ kind: 'file', name: e.name, path: p, size: e.size, text: snippet });
        });
      }
      try { walk('.', 0); } catch (ex) {}
    }
    mimIndex = { builtAt: new Date().toISOString(), entries: entries };
    save(MIM_KEY, mimIndex);
    var stat = $('#mimStat'); if (stat) stat.textContent = entries.length + ' 条 · ' + mimIndex.builtAt.slice(11, 19);
    addLog('MIM', '重建 Library 索引：' + entries.length + ' 条');
    return mimIndex;
  }
  function mimRenderResults(q) {
    var box = $('#mimResults'); if (!box) return;
    if (!mimIndex) mimBuildIndex();
    var hits = mimSearchEntries(q);
    box.innerHTML = '';
    if (!hits.length) {
      var em = document.createElement('div'); em.className = 'mim-hit'; em.textContent = '没有匹配：' + q; box.appendChild(em); return;
    }
    hits.slice(0, 30).forEach(function (h) {
      var d = document.createElement('div'); d.className = 'mim-hit';
      var b = document.createElement('b'); b.textContent = '[' + h.kind + '] ';
      d.appendChild(b);
      d.appendChild(document.createTextNode((h.path || h.name) + (h.text ? ' — ' + String(h.text).slice(0, 120) : '')));
      d.addEventListener('click', function () {
        if (h.kind === 'file') {
          toolsMode = 'codex'; switchTab('tools'); renderToolsPanel(); cxOpenFile(h.path);
        } else {
          toast(h.name + (h.text ? ' · ' + String(h.text).slice(0, 80) : ''));
        }
      });
      box.appendChild(d);
    });
  }

  var DSS_PROBE_CMD = 'echo "sh=$(command -v sh 2>/dev/null)"; echo "sh_link=$(readlink /system/bin/sh 2>/dev/null)"; echo "toybox=$(command -v toybox 2>/dev/null)"; toybox 2>/dev/null | head -1; for c in python3 python node perl awk sed grep base64 tar gzip unzip curl wget ffmpeg; do p=$(command -v $c 2>/dev/null); [ -n "$p" ] && echo "tool $c=$p"; done; echo "uname=$(uname -a 2>/dev/null)"; echo "android=$(getprop ro.build.version.release 2>/dev/null)"';
  function hubDssProbe() {
    var out = $('#dssOut'); if (!out) return;
    out.textContent = '探测中…';
    if (!Bridge || typeof Bridge.execShell !== 'function') { out.textContent = '当前环境没有 execShell 桥（810 App 内运行）'; return; }
    addLog('DSS', '探测执行面');
    shellExec(DSS_PROBE_CMD, function (code, text, timedOut) {
      out.textContent = (String(text || '').trim() || '(无输出)') + (code === 0 ? '' : '\n[exit ' + code + (timedOut ? ' timeout' : '') + ']');
      addLog('DSS', '探测完成 exit ' + code);
    }, cxRoot || termCwd);
    haptic(6);
  }
  function hubOakInfo() {
    var out = $('#oakOut'); if (!out) return;
    out.textContent = 'Oak-Barrels v0.3.0（Nesarf/Oak-Barrels · MIT）\n' +
      '- 编译：CMake Release · g++ 13.3 aarch64 · 产物 oak-barrels 232 KB（ELF）\n' +
      '- 协议：stdio / unix socket / named pipe；运行期 dlopen 发现音频引擎，不链接任何引擎 SDK\n' +
      '- 随包：assets/vendor/oak-barrels/oak-barrels + LICENSE / README\n' +
      '- 810 说明：App 音频由 WebView/MediaPlayer 提供；中继二进制已编译并随包，需本机有兼容音频引擎时在终端/外部使用\n' +
      '- 上游：https://github.com/Nesarf/Oak-Barrels';
    addLog('OAK', '查看 Oak-Barrels 信息');
  }

  var hubGroupFilter = 'all';
  function applyHubGroups() {
    var boxes = $$('#toolHub .eng-box'); if (!boxes.length) return;
    boxes.forEach(function (b) {
      if (b.getAttribute('data-hub-group')) return;
      var h = b.querySelector('.card-title h3'); var t = h ? h.textContent : '';
      var g = 'core';
      if (/地图|存储/.test(t)) g = 'map';
      else if (/自改|存储|扩展包/.test(t) && /自改/.test(t)) g = 'self';
      else if (/角色卡|人物|先辈本体|先輩人格|模型服务|世界书|聊天插件|指令与技能|定时任务/.test(t)) g = 'chat';
      else if (/做爱记录|成就/.test(t)) g = 'records';
      b.setAttribute('data-hub-group', g);
    });
    renderHubFilter();
  }
  function renderHubFilter() {
    $$('#toolHub .eng-box').forEach(function (b) {
      var g = b.getAttribute('data-hub-group') || 'core';
      b.style.display = (hubGroupFilter === 'all' || hubGroupFilter === g) ? '' : 'none';
    });
    $$('#hubNav .seg-btn').forEach(function (b) { b.classList.toggle('active', (b.getAttribute('data-hub-group') || 'all') === hubGroupFilter); });
  }
  function renderEngines() {
    var box = $('#engList'); if (!box) return;
    var list = [
      { n: 'Volcano Separator（VOS）', v: '1.6.0', d: '自监督：status / doctor / resources / activity / ps；自带监督面板', m: 'Nesarf/volcano-separator · MIT · bin/cli.mjs + lib/（35 模块语法校验）' },
      { n: 'Mega Index Map（MIM）', v: '0.7.2', d: 'Library：工作区文件 / 工具 / 画廊索引与搜索；AI 工具 library_search', m: 'Nesarf/mega-index-map · MIT · lib/（54 模块语法校验）' },
      { n: 'DSH Shell Surfaces（DSS）', v: '1.1.1', d: '执行面：/system/bin/sh / toybox / 可用解释器探测；AI 工具 surfaces', m: 'Nesarf/dsh-shell-surfaces · MIT · lib/（上游测试通过）' },
      { n: 'Oak-Barrels', v: '0.3.0', d: '音频中继：编译产物随包，查看中继信息', m: 'Nesarf/Oak-Barrels · MIT · oak-barrels aarch64 ELF 232 KB' },
      { n: 'Vosk 离线语音 SDK', v: '0.3.75 · 模型 0.22', d: '语音输入离线引擎：中文 / 日本語模型随包，首次使用解压到应用目录', m: 'Alphacephei/vosk-android + net.java.dev.jna · Apache-2.0 · libvosk.so 9.6 MB + 模型 90 MB' },
      { n: 'Ace 编辑器 SDK', v: '1.36.5', d: '工作区代码编辑器：语法高亮、行号、搜索、主题', m: 'ace-builds · BSD-3-Clause · assets/www/vendor/ace' },
      { n: 'Rich 渲染 SDK', v: '5 件', d: 'AI 回复 Markdown / 代码高亮 / 图表 / 公式渲染', m: 'marked 12 · highlight.js 11 · DOMPurify 3 · Mermaid 10 · KaTeX 0.16' },
      { n: 'SignedMine（扫雷）', v: 'web build', d: '形状提示扫雷，单文件网页版，在中枢内打开', m: 'Nesarf/SignedMine · MIT · assets/www/games/sweeper.html' },
      { n: 'Hollow Court 酒柜', v: '库 v1', d: '181 配方 / 209 材料，可搜索材料与做法', m: 'Nesarf/HollowCourt-Stable · data/drinks/library.json' },
      { n: 'Oishikunaare（MMK 家规）', v: '0.86.14', d: '家规 rules 随包；中枢可开关并注入 AI / 工作区系统提示', m: 'Nesarf/Oishikunaare-Moe-Moe-Kyun · rules/ 8 MB' }
    ];
    box.innerHTML = '';
    list.forEach(function (e) {
      var d = document.createElement('div'); d.className = 'eng-item';
      var en = document.createElement('div'); en.className = 'en'; en.textContent = e.n;
      var sp = document.createElement('span'); sp.textContent = 'v' + e.v; en.appendChild(sp);
      var ed = document.createElement('div'); ed.className = 'ed'; ed.textContent = e.d;
      var em = document.createElement('div'); em.className = 'em'; em.textContent = e.m;
      d.appendChild(en); d.appendChild(ed); d.appendChild(em); box.appendChild(d);
    });
    var c = $('#engCount'); if (c) c.textContent = String(list.length);
  }

  function hubSayBot(jp, zh) {
    chat.push({ who: 'bot', jp: String(jp || ''), zh: zh || '' });
    if (chat.length > 60) chat = chat.slice(-60);
    save(LS.chat, chat);
    renderChat();
  }
  /* ============================================================
   *  Chat plugins (tarot / dice / trpg) & character cards (2.0.0)
   * ============================================================ */
  var TAROT_MAJOR = [
    ['愚者', '新的开始、冒险与自由', '鲁莽、逃避与停滞'],
    ['魔术师', '行动力、创造与掌控', '虚假、拖延与失控'],
    ['女祭司', '直觉、秘密与静观', '隐瞒、焦虑与失衡'],
    ['皇后', '丰盛、滋养与创造力', '依赖、过度付出'],
    ['皇帝', '秩序、责任与稳定', '固执、控制欲'],
    ['教皇', '传统、指引与学习', '教条、束缚'],
    ['恋人', '选择、契合与关系', '犹疑、失衡的关系'],
    ['战车', '前进、意志与胜利', '受阻、方向混乱'],
    ['力量', '勇气、耐心与温柔', '自我怀疑、失控'],
    ['隐者', '独处、内省与智慧', '孤立、逃避'],
    ['命运之轮', '转机、循环与机遇', '低谷、抗拒变化'],
    ['正义', '公平、因果与决断', '偏颇、逃避责任'],
    ['倒吊人', '换位、暂停与牺牲', '无谓牺牲、停滞'],
    ['死神', '结束、蜕变与放下', '抗拒结束、拖延'],
    ['节制', '平衡、调和与耐心', '失衡、过度'],
    ['恶魔', '欲望、束缚与执念', '挣脱、觉醒'],
    ['高塔', '突变、崩解与真相', '延迟的崩塌、惊变'],
    ['星星', '希望、疗愈与灵感', '失望、迷惘'],
    ['月亮', '不安、幻象与潜意识', '迷雾散去、焦虑缓解'],
    ['太阳', '成功、活力与坦诚', '短暂阴霾、过度乐观'],
    ['审判', '复苏、召唤与决断', '自责、迟疑'],
    ['世界', '完成、整合与圆满', '未竟、拖延']
  ];
  var TAROT_SUITS = [
    ['权杖', '行动与热情', '冲动与受阻'],
    ['圣杯', '情感与关系', '情绪失衡与逃避'],
    ['宝剑', '思考与冲突', '混乱与伤害'],
    ['星币', '物质与成果', '损失与停滞']
  ];
  var TAROT_RANKS = [
    ['一', '新的开始', '停滞或延迟'], ['二', '平衡与选择', '犹豫与失衡'],
    ['三', '合作与扩展', '分裂或受阻'], ['四', '稳定与积累', '保守或流失'],
    ['五', '冲突与损失', '转机与修复'], ['六', '和谐与回报', '失衡或亏欠'],
    ['七', '策略与考验', '短视或受挫'], ['八', '专注与推进', '停滞或焦虑'],
    ['九', '成果与独立', '过度或不安'], ['十', '完成与承担', '压力或结束'],
    ['侍从', '学习与消息', '幼稚或坏消息'], ['骑士', '行动与追求', '冲动或半途而废'],
    ['王后', '成熟与包容', '控制或情绪化'], ['国王', '掌控与权威', '专横或失控']
  ];
  function tarotDeck() {
    var deck = [];
    TAROT_MAJOR.forEach(function (m) { deck.push({ name: '大阿尔克那 · ' + m[0], up: m[1], rev: m[2] }); });
    TAROT_SUITS.forEach(function (su) {
      TAROT_RANKS.forEach(function (rk) {
        deck.push({ name: su[0] + rk[0], up: su[1] + ' · ' + rk[1], rev: su[2] + ' · ' + rk[2] });
      });
    });
    return deck;
  }
  function tarotDraw(arg) {
    var a = String(arg || '').trim().toLowerCase();
    var spreads = {
      daily: { name: '每日一牌', positions: ['今日指引'] },
      two: { name: '双牌对照', positions: ['现状', '建议'] },
      time: { name: '时间之流', positions: ['过去', '现在', '未来'] },
      love: { name: '恋人金字塔', positions: ['你', '对方', '关系', '未来'] }
    };
    var sp = null;
    if (!a || a === '1' || /每日|daily|today/.test(a)) sp = spreads.daily;
    else if (a === '2') sp = spreads.two;
    else if (a === '3' || /时间|过去|time/.test(a)) sp = spreads.time;
    else if (a === '4' || /恋人|恋爱|love/.test(a)) sp = spreads.love;
    else {
      var n = parseInt(a, 10); if (!(n >= 1 && n <= 4)) n = 1;
      sp = { name: a.slice(0, 12) + ' · ' + n + ' 张', positions: [] };
      for (var k = 0; k < n; k++) sp.positions.push('牌 ' + (k + 1));
    }
    var deck = tarotDeck();
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    var picked = deck.slice(0, sp.positions.length);
    var lines = ['### 先輩的塔罗占卜 · ' + sp.name + '（' + picked.length + ' 张）', ''];
    picked.forEach(function (c, idx) {
      var rev = Math.random() < 0.38;
      lines.push((idx + 1) + '. **' + sp.positions[idx] + '** — **' + c.name + '**（' + (rev ? '逆位' : '正位') + '）：' + (rev ? c.rev : c.up));
    });
    var notes = ['牌面就摆在这里了，剩下的路你自己选。', '先輩看牌，不替你做决定。', '信不信由你，反正牌已经抽出来了。', '要不要再抽一张，看你自己。'];
    lines.push('');
    lines.push('先輩点评：' + notes[Math.floor(Math.random() * notes.length)]);
    hubSayBot(lines.join('\n'), '塔罗牌插件 · ' + sp.name);
    unlockAchievement('tarot');
    addLog('TAROT', '牌阵 ' + sp.name + ' · ' + picked.length + ' 张');
    haptic(8);
  }
  function rollDice(arg) {
    var expr = String(arg || '1d100').trim().toLowerCase();
    var m = expr.match(/^(\d{1,2})d(\d{1,3})([+-]\d{1,3})?$/);
    if (!m) return '格式：/roll NdM±K，例如 /roll 2d6+1 或 /roll 1d100';
    var n = Math.max(1, Math.min(20, parseInt(m[1], 10)));
    var sides = Math.max(2, Math.min(100, parseInt(m[2], 10)));
    var mod = m[3] ? parseInt(m[3], 10) : 0;
    var rolls = [], sum = 0;
    for (var i = 0; i < n; i++) { var r = 1 + Math.floor(Math.random() * sides); rolls.push(r); sum += r; }
    var total = sum + mod;
    return '### 掷骰 ' + n + 'd' + sides + (mod ? (mod > 0 ? '+' : '') + mod : '') + '\n- 骰面：' + rolls.join(' + ') + (mod ? ' ' + (mod > 0 ? '+' : '') + mod : '') + '\n- **合计：' + total + '**';
  }
  function trpgScene(arg) {
    var a = String(arg || '').trim();
    if (/^(end|结束|完结)$/i.test(a)) {
      settings.trpgCampaign = null; save(LS.set, settings);
      hubSayBot('跑团插件', '当前战役已结束并清空存档。'); addLog('TRPG', '结束战役'); return;
    }
    if (/^(log|记录|状态|status)$/i.test(a)) {
      var c0 = settings.trpgCampaign;
      if (!c0) { hubSayBot('跑团插件', '当前没有进行中的战役；发送 /trpg 或 /trpg 主题 开始新战役。'); return; }
      var lines0 = ['### 战役记录 · ' + c0.title, '- 舞台：' + c0.stage, '- 委托：' + c0.quest, '- 回合：' + (c0.turn || 0)];
      if ((c0.beats || []).length) {
        lines0.push(''); lines0.push('**最近记录**');
        (c0.beats || []).slice(-10).forEach(function (b) { lines0.push('- 第 ' + b.turn + ' 回合：' + (b.text || b.roll || '')); });
      } else lines0.push('- 还没有掷骰 / 行动记录。');
      lines0.push(''); lines0.push('`/roll 2d6+属性` 判定行动；`/trpg end` 结束战役。');
      hubSayBot(lines0.join('\n'), '跑团插件 · 战役记录'); return;
    }
    if (!a && settings.trpgCampaign) {
      var c1 = settings.trpgCampaign;
      hubSayBot('### 当前战役 · ' + c1.title + '\n- 舞台：' + c1.stage + '\n- 委托：' + c1.quest + '\n- 线索：' + c1.clues + '\n- 回合：' + (c1.turn || 0) + '\n\n继续把行动发给当前人物卡；`/roll 2d6+属性` 判定；`/trpg log` 记录；`/trpg end` 结束。', '跑团插件 · 当前战役'); return;
    }
    var themes = [
      { t: '雨夜的旧洋馆', s: '终年下雨的山间小镇，一栋无人继承的旧洋馆', q: '馆主留下遗嘱：找出藏在地下祭坛的银钥匙的人继承宅邸', c: '壁炉里烧剩的半页乐谱、地下室门上的潮汐刻痕', e: '每晚零点在走廊尽头重复脚步的蒙面管家', w: '洋馆正是二十年前失踪案的现场，银钥匙会打开一扇不该开的门' },
      { t: '海边小镇的失踪案', s: '夏季祭典前的海边小镇，游客接连失踪', q: '找出失踪者留下的共同线索，在祭典开始前阻止下一宗', c: '被潮水冲上岸的旧相机、灯塔登记簿上重复的日期', e: '总在黄昏出现、卖同一种贝壳挂饰的摊主', w: '失踪者其实是自愿走进海雾，为了偿还小镇旧日的契约' },
      { t: '地下城的委托', s: '边境公会地下三层，古代水道与废弃矿道交错', q: '护送测绘图师到最深处，取回一块会发光的矿石', c: '墙上反向刻着的数字、矿车里尚未冷却的炭火', e: '守着水道的机械傀儡与它的制作者', w: '矿石是维持整座地下城运转的核心，取走会让上层开始塌陷' },
      { t: '学园祭的怪谈', s: '旧校舍即将拆除的学园祭前夜', q: '查明旧校舍音乐室里夜半琴声的来源', c: '缺了一页的合唱谱、走廊里多出来的储物柜', e: '坚持说音乐室还留着一位学生的图书委员', w: '琴声是旧录音，真正被藏起来的是当年事故的名单' },
      { t: '蒸汽列车的密室', s: '穿行在暴风雪里的长途蒸汽列车', q: '在列车抵达终点前找出偷走机要文件的乘客', c: '餐车里多出的一套餐具、车票上相同的座位号', e: '拒绝离开包厢、带着大提琴箱的沉默旅客', w: '文件早被送出列车，真正的目标是让列车误点' }
    ];
    var pick = themes[Math.floor(Math.random() * themes.length)];
    var title = (a && !/^(new|新|开始)$/i.test(a)) ? a + '（' + pick.t + '）' : pick.t;
    settings.trpgCampaign = { title: title, stage: pick.s, quest: pick.q, clues: pick.c, obstacle: pick.e, twist: pick.w, turn: 0, beats: [], started: Date.now() };
    save(LS.set, settings);
    var lines = ['### 跑团插件 · 剧本生成', '**战役**：' + title, '**舞台**：' + pick.s, '**委托 / 目标**：' + pick.q, '**线索**：' + pick.c, '**阻碍**：' + pick.e, '**转折**：' + pick.w, '', '已存档；用 `/roll 2d6+属性` 判定行动，把行动告诉当前人物卡，我会接着演。`/trpg log` 看记录，`/trpg end` 结束。'];
    hubSayBot(lines.join('\n'), '跑团插件 · 新战役');
    unlockAchievement('trpg');
    addLog('TRPG', '生成剧本 ' + title);
    haptic(8);
  }
  function renderHubLore() {
    var list = $('#hubLoreList'); if (!list) return;
    list.innerHTML = '';
    var arr = settings.lorebook || [];
    if (!arr.length) { list.innerHTML = '<div class="mim-hit">暂无世界书条目。</div>'; return; }
    arr.forEach(function (e, idx) {
      var d = document.createElement('div'); d.className = 'hub-item';
      var g = document.createElement('div'); g.className = 'grow';
      g.textContent = '[' + ((e.keys || []).join(' / ') || '常驻') + '] ' + (e.content || '').slice(0, 100);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ghost'; b.textContent = '删';
      b.addEventListener('click', function () { settings.lorebook.splice(idx, 1); save(LS.set, settings); renderHubLore(); toast('已删除世界书条目'); });
      d.appendChild(g); d.appendChild(b); list.appendChild(d);
    });
  }
  function hubAddLore() {
    var keysRaw = ($('#loreKeys').value || '').trim();
    var content = ($('#loreContent').value || '').trim();
    if (!content) { toast('填世界书内容'); return; }
    var keys = keysRaw ? keysRaw.split(/[,，、\s]+/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
    settings.lorebook.push({ id: 'lore_' + Date.now(), keys: keys, content: content.slice(0, 300), enabled: true, constant: keys.length === 0 });
    save(LS.set, settings);
    $('#loreKeys').value = ''; $('#loreContent').value = '';
    renderHubLore(); unlockAchievement('worldbook'); addLog('LORE', '新增世界书条目 ' + (keys.join('/') || '常驻')); toast('已添加世界书条目');
  }
  function parseTavernPng(buf) {
    try {
      var u8 = new Uint8Array(buf); if (u8.length < 8) return null;
      var sig = [137, 80, 78, 71, 13, 10, 26, 10];
      for (var i = 0; i < 8; i++) if (u8[i] !== sig[i]) return null;
      var dv = new DataView(buf), pos = 8;
      function decode(b64) {
        var bin = atob(b64); var bytes = new Uint8Array(bin.length);
        for (var j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
        return new TextDecoder('utf-8').decode(bytes);
      }
      while (pos + 12 <= u8.length) {
        var len = dv.getUint32(pos);
        var type = String.fromCharCode(u8[pos + 4], u8[pos + 5], u8[pos + 6], u8[pos + 7]);
        if (type === 'tEXt' || type === 'iTXt') {
          var chunk = u8.subarray(pos + 8, pos + 8 + len);
          var zeros = [];
          for (var k = 0; k < chunk.length; k++) if (chunk[k] === 0) zeros.push(k);
          if (zeros.length) {
            var key = String.fromCharCode.apply(null, chunk.subarray(0, zeros[0]));
            if (key === 'chara') {
              if (type === 'tEXt') {
                var txt = String.fromCharCode.apply(null, chunk.subarray(zeros[0] + 1));
                return JSON.parse(decode(txt));
              }
              var z2 = -1, z3 = -1;
              for (var m = zeros[0] + 3; m < chunk.length; m++) {
                if (chunk[m] === 0) { if (z2 < 0) z2 = m; else { z3 = m; break; } }
              }
              if (z3 >= 0) {
                var itxt = String.fromCharCode.apply(null, chunk.subarray(z3 + 1));
                try { return JSON.parse(decode(itxt)); } catch (e) { return JSON.parse(itxt); }
              }
            }
          }
        } else if (type === 'IEND') break;
        pos += 12 + len;
      }
    } catch (e) {}
    return null;
  }
  function normalizeImportedCard(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var d = (raw.data && typeof raw.data === 'object') ? raw.data : raw;
    var name = String(d.name || d.char_name || '').trim();
    if (!name) return null;
    var desc = String(d.description || d.char_persona || '').trim();
    if (d.personality) desc += (desc ? ' ' : '') + '性格：' + String(d.personality).trim();
    if (d.scenario) desc += (desc ? ' ' : '') + '场景：' + String(d.scenario).trim();
    var persona = String(d.system_prompt || d.post_history_instructions || [d.description, d.personality, d.scenario, d.mes_example].filter(Boolean).join('\n')).trim();
    return { id: 'c' + Date.now() + Math.floor(Math.random() * 1000), name: name.slice(0, 40), firstMes: String(d.first_mes || d.greeting || '……').trim().slice(0, 120) || '……', desc: desc.slice(0, 200), persona: persona.slice(0, 1000), zh: '' };
  }
  function importCardData(raw) {
    var card = normalizeImportedCard(raw);
    if (!card) { toast('人物卡解析失败'); return false; }
    settings.cards.push(card); save(LS.set, settings); renderHubCards();
    unlockAchievement('card_import'); addLog('CARD', '导入人物卡 ' + card.name); toast('已导入人物卡：' + card.name); return true;
  }
  function handleCardImportFile(ev) {
    var f = ev && ev.target && ev.target.files && ev.target.files[0]; if (!f) return;
    var reader = new FileReader();
    var isPng = /\.png$/i.test(f.name) || f.type === 'image/png';
    reader.onload = function () {
      try {
        var data = isPng ? parseTavernPng(reader.result) : JSON.parse(String(reader.result || ''));
        importCardData(data);
      } catch (e) { toast('人物卡导入失败：' + (e && e.message ? e.message : e)); }
      ev.target.value = '';
    };
    if (isPng) reader.readAsArrayBuffer(f); else reader.readAsText(f, 'utf-8');
  }
  function exportActiveCard() {
    var c = activeCard();
    var out = { spec: 'chara_card_v2', spec_version: '2.0', data: { name: c.name, description: c.desc || '', personality: '', scenario: '', first_mes: c.firstMes || '', mes_example: '', system_prompt: c.persona || '', creator_notes: '810 IKSG export' } };
    var txt = JSON.stringify(out, null, 2);
    var box = $('#cardExportOut'); if (box) box.textContent = txt.slice(0, 1200);
    try { copyText(txt); toast('已导出并复制 JSON：' + c.name); } catch (e) { toast('已导出 JSON：' + c.name); }
    addLog('CARD', '导出人物卡 ' + c.name);
  }
  function renderHubCards() {
    var sel = $('#hubCardSel');
    if (sel) {
      sel.innerHTML = '';
      allCards().forEach(function (c) {
        var o = document.createElement('option');
        o.value = c.id;
        o.textContent = (c.id === 'senpai' ? '先輩本体 · ' : '') + c.name;
        sel.appendChild(o);
      });
      sel.value = activeCard().id;
    }
    var list = $('#hubCardList');
    if (list) {
      list.innerHTML = '';
      allCards().forEach(function (c) {
        var d = document.createElement('div');
        d.className = 'hub-item' + (c.id === activeCard().id ? ' active' : '');
        var g = document.createElement('div'); g.className = 'grow';
        g.textContent = (c.id === activeCard().id ? '[当前] ' : '') + c.name + (c.id === 'senpai' ? ' · 好感度本体' : ' · 人物卡（仅聊天）');
        var u = document.createElement('button'); u.type = 'button'; u.className = 'btn small'; u.textContent = '使用';
        u.addEventListener('click', function () { setActiveCard(c.id); });
        d.appendChild(g); d.appendChild(u);
        if (c.id !== 'senpai') {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ghost'; b.textContent = '删';
          b.addEventListener('click', function () {
            settings.cards = settings.cards.filter(function (x) { return x.id !== c.id; });
            if (settings.activeCard === c.id) settings.activeCard = 'senpai';
            save(LS.set, settings); renderHubCards(); toast('已删除人物卡：' + c.name);
          });
          d.appendChild(b);
        }
        list.appendChild(d);
      });
    }
    var un = $('#hubUserName'); if (un && un.value !== (settings.userName || '')) un.value = settings.userName || '';
    var up = $('#hubUserPersona'); if (up && up.value !== (settings.userPersona || '')) up.value = settings.userPersona || '';
    var ul = $('#hubUserLang'); if (ul) ul.value = userLangCode();
  }
  function setActiveCard(id) {
    var list = allCards(), c = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) c = list[i];
    if (!c) return false;
    settings.activeCard = c.id; save(LS.set, settings);
    renderHubCards();
    if (c.id === 'senpai') hubSayBot(c.firstMes || 'やりますねぇ！', '先輩本体 · 已切回聊天陪伴（好感度与念白）');
    else hubSayBot(c.firstMes || '……', '已切换人物卡：' + c.name + '（仅聊天 persona，不操作 810）');
    addLog('CARD', '切换人物卡 ' + c.name);
    haptic(6);
    return true;
  }
  function hubAddCard() {
    var name = ($('#cardName').value || '').trim();
    if (!name) { toast('填人物卡名称'); return; }
    var card = {
      id: 'c' + Date.now(), name: name.slice(0, 40),
      firstMes: ($('#cardFirst').value || '').trim() || '……',
      desc: ($('#cardDesc').value || '').trim(),
      persona: ($('#cardPrompt').value || '').trim(),
      zh: ''
    };
    settings.cards.push(card); save(LS.set, settings);
    ['#cardName', '#cardFirst', '#cardDesc', '#cardPrompt'].forEach(function (sel) { var el = $(sel); if (el) el.value = ''; });
    renderHubCards(); addLog('CARD', '新增人物卡 ' + card.name); toast('已添加人物卡：' + card.name);
  }
  function hubSaveUser() {
    var un = $('#hubUserName'), up = $('#hubUserPersona');
    settings.userName = ((un && un.value) || '').trim().slice(0, 40);
    settings.userPersona = ((up && up.value) || '').trim().slice(0, 200);
    var ul = $('#hubUserLang'); if (ul) settings.userLang = (ul.value === 'en' || ul.value === 'ja-JP') ? ul.value : 'zh-CN';
    save(LS.set, settings); hubSyncUI(); renderHubCards();
    addLog('USER', '保存用户设定'); toast('用户设定已保存');
  }

  /* ============================================================
   *  Chat Plugin SDK (2.2.0)
   * ============================================================ */
  var CHAT_PLUGIN_REGISTRY = {};
  function handleDicePlugin(arg) {
    var rr = rollDice(arg), extra = '';
    if (settings.trpgCampaign && !/^格式/.test(rr)) {
      var c = settings.trpgCampaign; c.turn = (Number(c.turn) || 0) + 1;
      if (!Array.isArray(c.beats)) c.beats = [];
      c.beats.push({ turn: c.turn, roll: arg || '1d100', text: rr.replace(/^###.*\n?/, '').replace(/\n/g, ' ').slice(0, 90), at: Date.now() });
      if (c.beats.length > 30) c.beats.shift();
      save(LS.set, settings);
      extra = '\n\n（已记入战役「' + c.title + '」第 ' + c.turn + ' 回合）';
    }
    hubSayBot('掷骰', rr + extra); addLog('DICE', 'roll ' + (arg || '1d100')); haptic(6);
  }
  window.YJSP_CHAT_SDK = {
    register: function (plugin) {
      if (!plugin || !plugin.id || !plugin.commands || typeof plugin.commands !== 'object') return false;
      var id = String(plugin.id);
      CHAT_PLUGIN_REGISTRY[id] = {
        id: id, name: String(plugin.name || id), description: String(plugin.description || ''),
        usage: String(plugin.usage || ''), builtin: !!plugin.builtin,
        commands: plugin.commands
      };
      addLog('PLUGIN', '注册聊天插件：' + (plugin.name || id));
      try { if (typeof renderChatPlugins === 'function') renderChatPlugins(); } catch (e) {}
      return true;
    },
    unregister: function (id) {
      if (!CHAT_PLUGIN_REGISTRY[id]) return false;
      delete CHAT_PLUGIN_REGISTRY[id];
      try { if (typeof renderChatPlugins === 'function') renderChatPlugins(); } catch (e) {}
      return true;
    },
    list: function () {
      return Object.keys(CHAT_PLUGIN_REGISTRY).map(function (id) {
        var p = CHAT_PLUGIN_REGISTRY[id];
        return { id: id, name: p.name, description: p.description, usage: p.usage, builtin: p.builtin, commands: Object.keys(p.commands), enabled: window.YJSP_CHAT_SDK.isEnabled(id) };
      });
    },
    isEnabled: function (id) { return !(settings.chatPlugins && settings.chatPlugins[id] === false); },
    setEnabled: function (id, on) {
      if (!settings.chatPlugins || typeof settings.chatPlugins !== 'object') settings.chatPlugins = {};
      settings.chatPlugins[id] = !!on; save(LS.set, settings);
      addLog('PLUGIN', (on ? '启用' : '停用') + '聊天插件：' + id);
      try { renderChatPlugins(); } catch (e) {}
      return true;
    },
    hasCommand: function (cmd) {
      var ids = Object.keys(CHAT_PLUGIN_REGISTRY);
      for (var i = 0; i < ids.length; i++) {
        var p = CHAT_PLUGIN_REGISTRY[ids[i]];
        if (p.commands[cmd] && typeof p.commands[cmd] === 'function') return { id: p.id, name: p.name, enabled: window.YJSP_CHAT_SDK.isEnabled(p.id) };
      }
      return null;
    },
    handle: function (cmd, arg, line) {
      var ids = Object.keys(CHAT_PLUGIN_REGISTRY);
      for (var i = 0; i < ids.length; i++) {
        var p = CHAT_PLUGIN_REGISTRY[ids[i]];
        if (p.commands[cmd] && typeof p.commands[cmd] === 'function') {
          if (!window.YJSP_CHAT_SDK.isEnabled(p.id)) return false;
          try { p.commands[cmd](arg, line, { say: hubSayBot, pluginId: p.id }); } catch (e) { hubSayBot('插件错误', '插件「' + p.name + '」执行出错：' + (e && e.message ? e.message : e)); addLog('PLUGIN', '插件错误 ' + p.id + '：' + e); }
          return true;
        }
      }
      return false;
    },
    helpText: function () {
      var parts = [];
      Object.keys(CHAT_PLUGIN_REGISTRY).forEach(function (id) {
        if (!window.YJSP_CHAT_SDK.isEnabled(id)) return;
        var p = CHAT_PLUGIN_REGISTRY[id];
        if (p.usage) parts.push(p.usage);
        else parts.push(Object.keys(p.commands).map(function (c) { return c; }).join('/'));
      });
      return parts.join(' · ');
    }
  };
  window.YJSP_CHAT_SDK.register({ id: 'tarot', name: '塔罗牌', description: '每日一牌 / 时间之流 / 恋人金字塔，78 张牌正逆位', usage: '/tarot [每日|时间|恋人|1-4]', builtin: true, commands: { tarot: function (arg) { tarotDraw(arg); } } });
  window.YJSP_CHAT_SDK.register({ id: 'dice', name: '掷骰', description: '/roll NdM±K 通用骰子，自动记入跑团战役', usage: '/roll NdM±K', builtin: true, commands: { roll: function (arg) { handleDicePlugin(arg); } } });
  window.YJSP_CHAT_SDK.register({ id: 'trpg', name: '跑团', description: '/trpg 生成剧本 / 记录 / 结束战役', usage: '/trpg [主题|log|end]', builtin: true, commands: { trpg: function (arg) { trpgScene(arg); } } });
  function renderChatPlugins() {
    var list = $('#chatPluginsList'); if (!list) return;
    list.innerHTML = '';
    var ids = Object.keys(CHAT_PLUGIN_REGISTRY);
    if (!ids.length) { list.innerHTML = '<div class="mim-hit">暂无聊天插件。</div>'; return; }
    ids.forEach(function (id) {
      var p = CHAT_PLUGIN_REGISTRY[id], on = window.YJSP_CHAT_SDK.isEnabled(id);
      var d = document.createElement('div'); d.className = 'hub-item';
      var g = document.createElement('div'); g.className = 'grow';
      g.textContent = (p.builtin ? '[内置] ' : '[扩展] ') + p.name + ' — ' + p.description + (p.usage ? ' · ' + p.usage : '');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small' + (on ? '' : ' ghost'); b.textContent = on ? '已启用' : '已停用';
      b.addEventListener('click', function () { window.YJSP_CHAT_SDK.setEnabled(id, !on); });
      d.appendChild(g); d.appendChild(b); list.appendChild(d);
    });
  }

  function handleSlashCommand(line) {
    var m = String(line || '').match(/^\/(\S+)\s*([\s\S]*)$/); if (!m) return false;
    var cmd = m[1].toLowerCase(), arg = m[2].trim();
    if (cmd === 'help') {
      hubSayBot('指令一覧', '/help · ' + window.YJSP_CHAT_SDK.helpText() + ' · /confess（10000 好感告白演出）· /route（恋人/知音路线事件）· /summary（自动记忆总结）· /sex（恋人阶段）· /go <地点>（地图同步）· /where（地图与先輩同步状态）· /card [id|名称] · /persona [senpai|genki|cool] · /memory [内容] · /clear\n聊天区只做聊天、人物卡与插件；操作 810（shell / 自改 / 设置）请到终端「野獸邸」找先輩。');
      return true;
    }
    if (cmd === 'where') { hubSayBot('地图同步', mapSyncSummary()); return true; }
    if (cmd === 'go') {
      if (!localMap) { hubSayBot('地图同步', '本地地图尚未建设，先到终端施工地图。'); return true; }
      var gloc = resolveLocationArg(arg);
      if (!gloc) { hubSayBot('地图同步', '没有识别到地点「' + arg + '」。可用地点：' + localMap.locations.slice(0, 20).map(function (l) { return l.name; }).join(' / ') + '；也可以写 /go 温泉、/go 街机厅、/go 公园…'); return true; }
      var gres = syncMapTo(gloc.id, { source: '指令 /go', label: arg || gloc.name, follow: true, holdMs: 45 * 60000 });
      if (gres && gres.ok) hubSayBot('地图同步', '已同步到「' + gloc.name + '」；先輩也一起过去了。' + mapSyncSummary());
      else hubSayBot('地图同步', '同步失败：' + ((gres && gres.error) || '未知原因'));
      return true;
    }
    if (window.YJSP_CHAT_SDK.handle(cmd, arg, line)) return true;
    var sdkOwner = window.YJSP_CHAT_SDK.hasCommand(cmd);
    if (sdkOwner) { hubSayBot('插件已停用', '聊天插件「' + sdkOwner.name + '」当前已停用，可在中枢「聊天插件」开启。'); return true; }
    if (cmd === 'card') {
      var list = allCards();
      if (!arg) {
        hubSayBot('人物卡一覧', list.map(function (c) { return (c.id === 'senpai' ? '[本体] ' : '[' + c.id + '] ') + c.name; }).join(' / '));
        return true;
      }
      var low = arg.toLowerCase();
      var hit = list.filter(function (c) { return c.id.toLowerCase() === low || (c.name || '').toLowerCase() === low; })[0] || list.filter(function (c) { return (c.name || '').toLowerCase().indexOf(low) >= 0; })[0];
      if (hit) setActiveCard(hit.id); else hubSayBot('人物卡', '没有找到：' + arg + '（/card 查看列表）');
      return true;
    }
    if (cmd === 'persona') {
      if (HUB_PERSONAS[arg]) { settings.persona = arg; save(LS.set, settings); hubSyncUI(); hubSayBot('人格切替', '已切换为：' + HUB_PERSONAS[arg].label); }
      else hubSayBot('人格', '可选：senpai / genki / cool');
      return true;
    }
    if (cmd === 'confess' || cmd === '告白') {
      if (startConfessionScene({ fromChat: false })) hubSayBot('告白の時間', '已开启 3 阶段告白演出，请在首页弹窗中选择。');
      else hubSayBot('告白', settings.confessed ? '已经是恋人关系了。' : (stats.zhiyin ? '知音路线：彼此是最懂对方的人，但无法成为恋人。' : '好感度尚未达到恋爱线 10000。'));
      return true;
    }
    if (cmd === 'route') {
      var rev = triggerRouteEvent();
      hubSayBot('路线事件', rev ? (routeLabel() + '路线：' + rev.title) : '尚未进入恋人 / 知音路线。');
      return true;
    }
    if (cmd === 'summary' || cmd === 'summarize') {
      var sm = summarizeRecentChat(false);
      hubSayBot('自动记忆总结', sm || '最近没有可总结的对话。');
      return true;
    }
    if (cmd === 'memory') {
      if (!arg) hubSayBot('记忆', (settings.memories && settings.memories.length) ? settings.memories.join(' / ') : '暂无记忆');
      else { settings.memories.push(arg.slice(0, 200)); if (settings.memories.length > 30) settings.memories.shift(); save(LS.set, settings); hubSyncUI(); hubSayBot('记忆已保存', arg); }
      return true;
    }
    if (cmd === 'sex' || cmd === 'h') {
      if (!sexAllowedSetting()) { hubSayBot('不可以色色！', '设置里当前选择了「不可以色色！」，成人内容已关闭；想开启请在 設定 → 成人内容 选择「可以色色~」。'); return true; }
      if (!adultPackReady()) { hubSayBot('本地编译未完成', '做爱内容尚未本地编译，请先完成首次本地编译引导（成人内容包）后再试。'); return true; }
      if (!canIntimacy()) {
        var hint = favor() >= 10000 ? '好感度已经达到恋爱线；先向先輩表白，关系进入恋人后才可以。' : '先輩还在克制阶段；好感度达到 10000 后向先輩表白，关系进入恋人后才可以。';
        hubSayBot('先輩还在克制', hint); return true;
      }
      var started = startSexEvent();
      if (!started) { hubSayBot('本地编译未完成', '做爱内容尚未本地编译，请先完成首次本地编译引导（成人内容包）后再试。'); return true; }
      hubSayBot('与后辈做爱', (settings.zhiyin && !settings.confessed ? '知音成就已解锁所有能做的事；' : '') + '粉色场景已开启；主页状态条下方出现单次事件面板，可切换体位 / 玩法 / 避孕方式，点「继续」推进，结束后计入总做爱记录与身体开发度。');
      return true;
    }
    if (cmd === 'clear') { resetChat(); return true; }
    if (cmd === 'shell' || cmd === 'codex'  || cmd === 'notify' || cmd === 'status') {
      hubSayBot('聊天区不执行 810 操作', '聊天区人物卡只做 persona；操作 810 请到终端「野獸邸」找先輩。');
      return true;
    }
    hubSayBot('未知指令', '输入 /help 查看指令列表');
    return true;
  }

  function hubSyncUI() {
    var sel = $('#hubPersona'); if (sel) sel.value = settings.persona || 'senpai';
    var ml = $('#hubMemoryList');
    if (ml) {
      ml.innerHTML = '';
      (settings.memories || []).forEach(function (mem, i) {
        var d = document.createElement('div'); d.className = 'hub-item';
        var g = document.createElement('div'); g.className = 'grow'; g.textContent = mem;
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ghost'; b.textContent = '删';
        b.addEventListener('click', function () { settings.memories.splice(i, 1); save(LS.set, settings); hubSyncUI(); });
        d.appendChild(g); d.appendChild(b); ml.appendChild(d);
      });
      if (!(settings.memories || []).length) { ml.innerHTML = '<div class="mim-hit">暂无记忆；输入后点「记住」或聊天里用 /memory 内容。</div>'; }
    }
    var wh = $('#hubWebhookUrl'); if (wh && wh.value !== (settings.webhook || '')) wh.value = settings.webhook || '';
    var ws = $('#hubWebhookState'); if (ws) ws.textContent = settings.webhook ? ('Webhook：' + settings.webhook) : '未设置 Webhook';
    try { renderRouteState(); } catch (e) {}
  }
  function hubRenderProviders() {
    var box = $('#hubProviders'); if (!box) return;
    box.innerHTML = '';
    (settings.providers || []).forEach(function (p) {
      var d = document.createElement('div'); d.className = 'hub-item' + (p.id === settings.providerActive ? ' active' : '');
      var g = document.createElement('div'); g.className = 'grow';
      g.textContent = (p.id === settings.providerActive ? '[当前] ' : '') + (p.name || '未命名') + ' · ' + (p.model || '—') + ' · ' + (p.base || '—');
      var u = document.createElement('button'); u.type = 'button'; u.className = 'btn small'; u.textContent = '使用';
      u.addEventListener('click', function () {
        settings.aiBase = p.base || DEFAULT_SETTINGS.aiBase;
        settings.aiKey = p.key || '';
        settings.aiModel = p.model || DEFAULT_SETTINGS.aiModel;
        settings.providerActive = p.id;
        save(LS.set, settings);
        [['#inpAiBase', settings.aiBase], ['#inpAiKey', settings.aiKey], ['#inpAiModel', settings.aiModel]].forEach(function (pair) { var el = $(pair[0]); if (el) el.value = pair[1] || ''; });
        hubRenderProviders();
        addLog('PROVIDER', '切换模型服务 ' + (p.name || p.id) + ' · ' + (p.model || ''));
        toast('已切换模型服务：' + (p.name || p.id));
      });
      var del = document.createElement('button'); del.type = 'button'; del.className = 'btn small ghost'; del.textContent = '删';
      del.addEventListener('click', function () {
        settings.providers = settings.providers.filter(function (x) { return x.id !== p.id; });
        if (!settings.providers.length) settings.providers = [{ id: 'default', name: 'Bailian 默认', base: settings.aiBase || DEFAULT_SETTINGS.aiBase, key: settings.aiKey || '', model: settings.aiModel || DEFAULT_SETTINGS.aiModel }];
        if (settings.providerActive === p.id) settings.providerActive = settings.providers[0].id;
        save(LS.set, settings); hubRenderProviders();
      });
      d.appendChild(g); d.appendChild(u); d.appendChild(del); box.appendChild(d);
    });
  }
  function hubRenderSchedules() {
    var box = $('#hubSchedList'); if (!box) return;
    box.innerHTML = '';
    if (!(settings.schedules || []).length) { box.innerHTML = '<div class="mim-hit">暂无定时任务；添加一个时间（如 08:10）与内容。</div>'; return; }
    settings.schedules.forEach(function (s, i) {
      var d = document.createElement('div'); d.className = 'hub-item';
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!s.enabled;
      cb.addEventListener('change', function () { s.enabled = cb.checked; save(LS.set, settings); });
      var g = document.createElement('div'); g.className = 'grow'; g.textContent = (s.time || '--:--') + ' · ' + (s.text || '（随机先輩台词）');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ghost'; b.textContent = '删';
      b.addEventListener('click', function () { settings.schedules.splice(i, 1); save(LS.set, settings); hubRenderSchedules(); });
      d.appendChild(cb); d.appendChild(g); d.appendChild(b); box.appendChild(d);
    });
  }
  function hubSendWebhook(text, cb) {
    var url = String(settings.webhook || '').trim();
    if (!/^https?:\/\//i.test(url)) { if (cb) cb(-1, 'invalid webhook'); return; }
    postJson(url, '', { source: '810 IKSG', title: '先輩 · 810 IKSG', text: String(text || ''), time: new Date().toISOString() }, function (status, resp) {
      addLog(status >= 200 && status < 300 ? 'WEBHOOK' : 'ERROR', 'POST ' + url.slice(0, 80) + ' · HTTP ' + status);
      if (cb) cb(status, resp);
    });
  }
  function checkSchedules() {
    if (!Array.isArray(settings.schedules) || !settings.schedules.length) return;
    var now = new Date();
    var hm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    var day = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
    var changed = false;
    settings.schedules.forEach(function (s) {
      if (!s || !s.enabled || s.time !== hm || s.last === day) return;
      s.last = day; changed = true;
      var text = String(s.text || '').trim();
      if (!text) { var q = randomQuote(); text = '「' + q.jp + '」' + (q.zh ? ' ' + q.zh : ''); }
      hubSayBot(text, '定时任务 · ' + hm);
      if (Bridge && Bridge.notifyLine) Bridge.notifyLine('810 IKSG · 先輩 · ' + hm, text, false);
      if (settings.webhook) hubSendWebhook(text);
      addLog('SCHEDULE', '触发 ' + hm + ' · ' + text.slice(0, 80));
      haptic(12);
    });
    if (changed) save(LS.set, settings);
  }
  function hubAddMemory() {
    var inp = $('#hubMemoryInput'); if (!inp) return;
    var v = inp.value.trim(); if (!v) { toast('输入记忆内容'); return; }
    settings.memories.push(v.slice(0, 200));
    if (settings.memories.length > 30) settings.memories.shift();
    save(LS.set, settings); inp.value = ''; hubSyncUI(); addLog('MEMORY', '新增：' + v.slice(0, 60)); toast('已记住');
  }
  function hubAddProvider() {
    var name = ($('#hubProvName').value || '').trim() || '模型服务';
    var base = ($('#hubProvBase').value || '').trim();
    var model = ($('#hubProvModel').value || '').trim();
    var key = ($('#hubProvKey').value || '').trim();
    if (!/^https?:\/\//i.test(base) || !model) { toast('填好 Base URL 与模型名'); return; }
    settings.providers.push({ id: 'p' + Date.now(), name: name, base: base, model: model, key: key });
    save(LS.set, settings);
    ['#hubProvName', '#hubProvBase', '#hubProvModel', '#hubProvKey'].forEach(function (id) { var el = $(id); if (el) el.value = ''; });
    hubRenderProviders(); addLog('PROVIDER', '添加 ' + name + ' · ' + model); toast('已添加模型服务（点「使用」切换）');
  }
  function hubAddSchedule() {
    var t = ($('#hubSchedTime').value || '').trim();
    var txt = ($('#hubSchedText').value || '').trim();
    if (!/^\d{2}:\d{2}$/.test(t)) { toast('选择时间（HH:MM）'); return; }
    settings.schedules.push({ id: 's' + Date.now(), time: t, text: txt, enabled: true, last: '' });
    save(LS.set, settings);
    $('#hubSchedText').value = '';
    hubRenderSchedules(); addLog('SCHEDULE', '添加 ' + t + ' · ' + (txt || '随机台词')); toast('已添加定时任务（App 前台时生效）');
  }
  /* ============================================================
   *  1.9.0 extensions: SignedMine / Hollow Court / MMK
   * ============================================================ */
  var gameOpen = false, hcOpen = false, hcCurrentId = '';
  function openGameOverlay() {
    var o = $('#gameOverlay'), f = $('#gameFrame');
    if (!o || !f) return;
    if (!f.getAttribute('src') || f.getAttribute('src') === 'about:blank') f.setAttribute('src', 'games/sweeper.html');
    o.classList.add('show'); o.setAttribute('aria-hidden', 'false'); gameOpen = true;
    addLog('GAME', '打开 SignedMine 扫雷');
  }
  function closeGameOverlay() {
    var o = $('#gameOverlay'); if (!o) return;
    o.classList.remove('show'); o.setAttribute('aria-hidden', 'true'); gameOpen = false;
  }

  var hcIngMap = {};
  (function () {
    var lib = window.HC_LIBRARY || {};
    (lib.ingredients || []).forEach(function (i) { if (i && i.id) hcIngMap[i.id] = i; });
  })();
  function hcRecipes() { return (window.HC_LIBRARY && window.HC_LIBRARY.recipes) || []; }
  function hcFmtAmount(it) {
    var amt = Number(it && it.amount || 0), unit = (it && it.unit) || '';
    if (!amt) return '适量';
    if (unit === 'ml') return (Math.round((amt / 1000) * 10) / 10) + ' ml';
    if (amt % 1000 === 0) return (amt / 1000) + (unit ? ' ' + unit : '');
    return amt + (unit ? ' ' + unit : '');
  }
  function hcEl(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  }
  function hcOpenOverlay() {
    var o = $('#hcOverlay'); if (!o) return;
    o.classList.add('show'); o.setAttribute('aria-hidden', 'false'); hcOpen = true;
    var q = $('#hcQuery'); hcRenderList(q ? q.value : '');
    if (!hcCurrentId) { var first = hcRecipes()[0]; if (first) hcShowRecipe(first.id); }
    addLog('HOLLOW', '打开 Hollow Court 酒柜');
  }
  function hcCloseOverlay() {
    var o = $('#hcOverlay'); if (!o) return;
    o.classList.remove('show'); o.setAttribute('aria-hidden', 'true'); hcOpen = false;
  }
  function hcSearchText(r) {
    var names = (r.items || []).map(function (it) { var ing = hcIngMap[it.ingredientId]; return ing ? ing.name : it.ingredientId; }).join(' ');
    var steps = (r.methodSteps || []).join(' ');
    var ex = r.extras || {};
    return [r.name, r.glass, r.ice, r.method, ex.category, ex.source, names, steps].join(' ').toLowerCase();
  }
  function hcRenderList(q) {
    var box = $('#hcList'), count = $('#hcCount'); if (!box) return;
    var kw = String(q || '').trim().toLowerCase();
    var list = hcRecipes().filter(function (r) { return !kw || hcSearchText(r).indexOf(kw) >= 0; });
    box.innerHTML = '';
    if (count) count.textContent = list.length + ' / ' + hcRecipes().length + ' 配方 · 209 材料';
    if (!list.length) { box.appendChild(hcEl('div', 'hc-item', '没有匹配「' + q + '」的配方')); return; }
    list.slice(0, 100).forEach(function (r) {
      var d = hcEl('div', 'hc-item' + (r.id === hcCurrentId ? ' active' : ''));
      d.setAttribute('data-id', r.id);
      d.appendChild(hcEl('div', 'n', r.name));
      var ex = r.extras || {};
      var meta = [ex.category, r.method, r.glass, (r.items || []).length + ' 种材料'].filter(Boolean).join(' · ');
      d.appendChild(hcEl('div', 'm', meta));
      d.addEventListener('click', function () {
        $$('#hcList .hc-item').forEach(function (x) { x.classList.remove('active'); });
        d.classList.add('active');
        hcShowRecipe(r.id);
      });
      box.appendChild(d);
    });
  }
  function hcShowRecipe(id) {
    var box = $('#hcDetail'); if (!box) return;
    var r = hcRecipes().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    hcCurrentId = id;
    box.innerHTML = '';
    var ex = r.extras || {};
    box.appendChild(hcEl('h4', '', r.name));
    box.appendChild(hcEl('div', 'sub', [ex.category || ex.source || 'recipe', '杯型 ' + (r.glass || '—'), '冰 ' + (r.ice || '—'), '做法 ' + (r.method || '—')].join(' · ')));
    box.appendChild(hcEl('div', 'sec', '材料'));
    var ul = hcEl('ul');
    (r.items || []).forEach(function (it) {
      var ing = hcIngMap[it.ingredientId];
      var nm = ing ? ing.name : it.ingredientId;
      ul.appendChild(hcEl('li', '', nm + ' — ' + hcFmtAmount(it) + (it.role ? '（' + it.role + '）' : '')));
    });
    if (ul.children.length) box.appendChild(ul);
    if ((r.methodSteps || []).length) {
      box.appendChild(hcEl('div', 'sec', '做法'));
      var ol = hcEl('ol');
      r.methodSteps.forEach(function (st) { ol.appendChild(hcEl('li', '', st)); });
      box.appendChild(ol);
    }
    if (ex.source || ex.category) box.appendChild(hcEl('div', 'note', '来源：' + [ex.source, ex.category].filter(Boolean).join(' · ')));
    box.scrollTop = 0;
  }
  function bindExtensions() {
    var gs = $('#btnOpenSweeper'); if (gs) gs.addEventListener('click', openGameOverlay);
    var gc = $('#btnGameClose'); if (gc) gc.addEventListener('click', closeGameOverlay);
    var ho = $('#btnOpenHollow'); if (ho) ho.addEventListener('click', hcOpenOverlay);
    var hc = $('#btnHcClose'); if (hc) hc.addEventListener('click', hcCloseOverlay);
    var hq = $('#hcQuery');
    if (hq) hq.addEventListener('input', function () { hcRenderList(hq.value); });
    var hclr = $('#btnHcClear'); if (hclr) hclr.addEventListener('click', function () { if (hq) { hq.value = ''; hcRenderList(''); hq.focus(); } });
    var mmk = $('#swMmk');
    if (mmk) {
      mmk.checked = !!settings.mmkRules;
      mmk.addEventListener('change', function () {
        settings.mmkRules = mmk.checked; save(LS.set, settings);
        addLog('MMK', '家规 ' + (settings.mmkRules ? '开启' : '关闭'));
        toast('MMK 家规：' + (settings.mmkRules ? '已开启' : '已关闭'));
      });
    }
  }

  function selfPkgDisabledMap() { try { var v = JSON.parse(localStorage.getItem('yjsp.selfPkgDisabled') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function selfPkgErrorsMap() { try { var v = JSON.parse(localStorage.getItem('yjsp.selfPkgErrors') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function selfPkgReadRaw(name) {
    try {
      if (!window.YJSP || typeof window.YJSP.selfRead !== 'function') return null;
      var r = JSON.parse(window.YJSP.selfRead(name, 500000) || '{}');
      if (!r.ok || !r.content) return null;
      return JSON.parse(r.content);
    } catch (e) { return null; }
  }
  function selfPkgWriteRaw(name, obj) {
    try {
      if (!window.YJSP || typeof window.YJSP.selfWrite !== 'function') return { ok: false, error: 'no bridge' };
      return JSON.parse(window.YJSP.selfWrite(name, JSON.stringify(obj)) || '{}');
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  function selfPkgList() { var v = selfPkgReadRaw('packages.json'); return Array.isArray(v) ? v : []; }
  function selfPkgBackup() { var list = selfPkgList(); return selfPkgWriteRaw('packages.bak.json', list); }
  function selfPkgHandle(args) {
    args = args || {};
    var op = String(args.op || 'list').toLowerCase();
    var list = selfPkgList();
    if (op === 'list') {
      var dis = selfPkgDisabledMap(), errs = selfPkgErrorsMap();
      return JSON.stringify(list.map(function (p) { return { id: p.id, name: p.name, version: p.version || '1.0', enabled: p.enabled !== false && !dis[p.id], description: p.description || '', errors: errs[p.id] || 0 }; }));
    }
    if (op === 'install' || op === 'update') {
      var pkg = args.package || args;
      if (!pkg || !pkg.id || !pkg.name) return 'ERROR: package 需含 id 与 name';
      selfPkgBackup();
      var entry = { id: String(pkg.id), name: String(pkg.name), version: String(pkg.version || '1.0'), description: String(pkg.description || ''), enabled: pkg.enabled !== false, css: String(pkg.css || ''), html: String(pkg.html || ''), js: String(pkg.js || ''), installedAt: Date.now() };
      Object.keys(pkg).forEach(function (k) { if (!(k in entry)) entry[k] = pkg[k]; });
      var idx = -1; for (var i = 0; i < list.length; i++) if (list[i].id === entry.id) idx = i;
      if (idx >= 0) list[idx] = entry; else list.push(entry);
      var w = selfPkgWriteRaw('packages.json', list);
      var dm = selfPkgDisabledMap(); delete dm[entry.id]; localStorage.setItem('yjsp.selfPkgDisabled', JSON.stringify(dm));
      var em = selfPkgErrorsMap(); delete em[entry.id]; localStorage.setItem('yjsp.selfPkgErrors', JSON.stringify(em));
      if (typeof window.__yjspApplySelf === 'function') window.__yjspApplySelf();
      if (typeof selfRenderState === 'function') selfRenderState();
      addLog('SELF', '自改包 ' + (idx >= 0 ? '更新' : '安装') + '：' + entry.name + ' v' + entry.version);
      return JSON.stringify({ ok: w.ok !== false, action: idx >= 0 ? 'updated' : 'installed', id: entry.id, count: list.length });
    }
    if (op === 'enable' || op === 'disable') {
      var id = args.id, hit = null;
      for (var j = 0; j < list.length; j++) if (list[j].id === id) hit = list[j];
      if (!hit) return 'ERROR: package not found';
      selfPkgBackup();
      hit.enabled = (op === 'enable');
      var w2 = selfPkgWriteRaw('packages.json', list);
      var dm2 = selfPkgDisabledMap(); if (op === 'disable') dm2[id] = true; else delete dm2[id]; localStorage.setItem('yjsp.selfPkgDisabled', JSON.stringify(dm2));
      var em2 = selfPkgErrorsMap(); delete em2[id]; localStorage.setItem('yjsp.selfPkgErrors', JSON.stringify(em2));
      if (typeof window.__yjspApplySelf === 'function') window.__yjspApplySelf();
      if (typeof selfRenderState === 'function') selfRenderState();
      addLog('SELF', (op === 'enable' ? '启用' : '停用') + '自改包：' + hit.name);
      return JSON.stringify({ ok: w2.ok !== false, id: id, enabled: hit.enabled });
    }
    if (op === 'remove') {
      var rid = args.id, idx2 = -1;
      for (var k = 0; k < list.length; k++) if (list[k].id === rid) idx2 = k;
      if (idx2 < 0) return 'ERROR: package not found';
      selfPkgBackup(); list.splice(idx2, 1);
      selfPkgWriteRaw('packages.json', list);
      var dm3 = selfPkgDisabledMap(); delete dm3[rid]; localStorage.setItem('yjsp.selfPkgDisabled', JSON.stringify(dm3));
      if (typeof window.__yjspApplySelf === 'function') window.__yjspApplySelf();
      if (typeof selfRenderState === 'function') selfRenderState();
      addLog('SELF', '删除自改包 ' + rid);
      return JSON.stringify({ ok: true, removed: rid, count: list.length });
    }
    if (op === 'backup') { var wb = selfPkgBackup(); return JSON.stringify({ ok: wb.ok !== false, count: list.length }); }
    if (op === 'rollback') {
      var bak = selfPkgReadRaw('packages.bak.json');
      if (!Array.isArray(bak)) return 'ERROR: 没有可用备份';
      var wr = selfPkgWriteRaw('packages.json', bak);
      if (typeof window.__yjspApplySelf === 'function') window.__yjspApplySelf();
      if (typeof selfRenderState === 'function') selfRenderState();
      addLog('SELF', '自改包回滚：' + bak.length + ' 个包');
      return JSON.stringify({ ok: wr.ok !== false, count: bak.length, action: 'rollback' });
    }
    if (op === 'apply') { if (typeof window.__yjspApplySelf === 'function') window.__yjspApplySelf(); if (typeof selfRenderState === 'function') selfRenderState(); return '自改层已重新应用'; }
    return 'ERROR: unknown op ' + op + '；可用 list / install / enable / disable / remove / backup / rollback / apply';
  }
  window.YJSP_SELF_PKG = { list: selfPkgList, handle: selfPkgHandle, backup: selfPkgBackup, disabledMap: selfPkgDisabledMap, errorsMap: selfPkgErrorsMap };
  function setSelfSafeMode(on) { localStorage.setItem('yjsp.safeMode', on ? '1' : '0'); addLog('SELF', on ? '开启安全模式：自改层停用' : '关闭安全模式'); location.reload(); }

  function selfRenderState() {
    var el = $('#selfModState'); if (!el) return;
    var safe = localStorage.getItem('yjsp.safeMode') === '1';
    var prefix = safe ? '[安全模式：自改层已停用] ' : '';
    var pkgEl = $('#selfPkgState');
    var pkgList = selfPkgList(), dis = selfPkgDisabledMap();
    var enabledCount = pkgList.filter(function (p) { return p.enabled !== false && !dis[p.id]; }).length;
    if (pkgEl) pkgEl.textContent = '自改包：' + (pkgList.length ? pkgList.map(function (p) { return p.name + ' v' + (p.version || '1.0') + (p.enabled !== false && !dis[p.id] ? '(启用)' : '(停用)'); }).join(' / ') : '无') + ' · 启用 ' + enabledCount + '/' + pkgList.length;
    var ss = $('#btnSelfSafe'); if (ss) ss.textContent = safe ? '关闭安全模式并重载' : '安全模式（停用自改层）';
    if (!Bridge || typeof Bridge.selfList !== 'function') { el.textContent = prefix + '当前环境没有原生自改桥（810 App 内运行）'; return; }
    try {
      var r = JSON.parse(Bridge.selfList('.') || '{}');
      if (!r.ok) { el.textContent = prefix + '读取自改层失败：' + (r.error || ''); return; }
      var list = (r.entries || []).filter(function (e) { return !e.dir && e.name !== 'packages.json' && e.name !== 'packages.bak.json'; });
      if (!list.length) { el.textContent = prefix + '自改层为空（尚未写 custom.css / custom.html / custom.js / packages）'; return; }
      el.textContent = prefix + '自改层：' + list.map(function (e) { return e.name + ' (' + e.size + ' B)'; }).join(' · ');
    } catch (e) { el.textContent = prefix + '读取自改层失败'; }
  }
  function bindHub() {
    renderEngines();
    bindExtensions();
    try { renderMapCacheState(); } catch (e) {}
    var cbr = $('#btnCompileRun');
    if (cbr) cbr.addEventListener('click', function () {
      if (cbr.disabled || cbr.__busy) return;
      var p = getCompilePending() || { from: '', to: APP_VERSION };
      var oldLabel = cbr.textContent;
      cbr.__busy = true; cbr.disabled = true; cbr.textContent = '施工中…';
      var done = function (r) {
        cbr.__busy = false; cbr.disabled = false; cbr.textContent = oldLabel || '开始编译活动';
        if (r && r.ok) toast('编译活动完成，终端提示已清除');
        else if (r && r.error) toast(r.error);
        else if (r && r.errors && r.errors.length) toast(r.errors[0]);
      };
      try {
        runImmediateConstructionAsync({ reason: 'terminal_update_compile', from: p.from || '', to: APP_VERSION }).then(done, function (e) { done({ ok: false, error: String(e && e.message || e) }); });
      } catch (e) { done({ ok: false, error: String(e && e.message || e) }); }
    });
    var cbd = $('#btnCompileDismiss');
    if (cbd) cbd.addEventListener('click', function () { toast('已暂缓：提示与终端徽标会保留，可稍后在终端处理'); });
    var mcon = $('#btnMapConstructNow');
    if (mcon) mcon.addEventListener('click', function () {
      if (!window.YJSP_ADULT || typeof window.YJSP_ADULT.constructAsync !== 'function') { toast('当前环境没有施工入口'); return; }
      if (mcon.disabled || mcon.__busy) return;
      var oldLabel = mcon.textContent;
      mcon.__busy = true; mcon.disabled = true; mcon.textContent = '施工中…';
      var done = function (r) {
        mcon.__busy = false; mcon.disabled = false; mcon.textContent = oldLabel || '终端即刻施工';
        if (r && r.error) toast(r.error);
        else if (r && r.ok === false && r.errors && r.errors.length) toast(r.errors[0]);
      };
      try {
        runImmediateConstructionAsync({ reason: 'terminal_button' }).then(done, function (e) { done({ ok: false, error: String(e && e.message || e) }); });
      } catch (e) { done({ ok: false, error: String(e && e.message || e) }); }
    });
    var mrb = $('#btnMapRebuildDefault');
    if (mrb) mrb.addEventListener('click', function () {
      openModal('重建默认地图', '将清空当前本地地图（810-map 的分块与烘焙文件），按当前版本重新生成 49 地点的默认下北沢地图并 AOT 烘焙。自定义地图改动会被覆盖；确定重建吗？', '重建', function () {
        var r = rebuildDefaultMapWorld();
        if (r.ok) toast('默认地图已重建：' + r.locations + ' 地点 / ' + r.chunks + ' 区块 / 烘焙 ' + r.baked);
        else toast('重建失败：' + (r.error || '未知原因'));
        try { renderMapCacheState(); } catch (e) {}
      });
    });
    var msg = $('#btnMapStorageGrant');
    if (msg) msg.addEventListener('click', function () {
      try {
        if (window.YJSP && typeof window.YJSP.requestMapStorage === 'function') {
          var r = JSON.parse(window.YJSP.requestMapStorage() || '{}');
          if (r.method === 'settings') toast('已打开「所有文件访问权限」设置，授权后返回并刷新缓存');
          else if (r.granted) { toast('共享存储已授权'); renderMapCacheState(); }
          else toast('请允许共享存储权限后返回');
        } else toast('当前环境没有共享存储授权桥');
      } catch (e) { toast('打开授权页失败'); }
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { renderMapCacheState(); } catch (e) {} } });
    var mcr = $('#btnMapCacheRefresh');
    if (mcr) mcr.addEventListener('click', function () { renderMapCacheState(); toast('已刷新地图缓存信息'); });
    var mcc = $('#btnMapCacheClear');
    if (mcc) mcc.addEventListener('click', function () {
      if (typeof window.confirm === 'function' && !window.confirm('确定清空用户缓存里的本地地图（包括区块与 AOT 烘焙文件）吗？')) return;
      try { if (window.YJSP && typeof window.YJSP.mapReset === 'function') window.YJSP.mapReset(); } catch (e) {}
      mapStore.chunked = false; mapStore.manifest = null; mapStore.chunks = {}; mapStore.loadedOrder = []; mapBakedCache = {};
      localMap = null; renderMapCard(); try { renderMapCacheState(); } catch (e) {} toast('地图缓存已清空');
    });
    var mbl = $('#btnMapBakeLoaded');
    if (mbl) mbl.addEventListener('click', function () {
      if (!mapStore.chunked || !mapStore.manifest) { toast('请先建设分块地图'); return; }
      var ids = Object.keys(mapStore.chunks), ok = 0, total = 0;
      ids.forEach(function (id) { var r = mapBakeWriteChunk(id); if (r.ok) { ok++; total += r.bytes; } });
      renderMapCard(); toast('AOT 烘焙完成：' + ok + '/' + ids.length + ' 区块 · ' + mapFmtBytes(total));
    });
    var sa = $('#btnSelfApply');
    if (sa) sa.addEventListener('click', function () {
      if (typeof window.__yjspApplySelf !== 'function') { toast('当前环境没有自改层加载器'); return; }
      var ok = window.__yjspApplySelf();
      selfRenderState(); addLog('SELF', '手动应用自改层 ' + (ok ? '正常' : '失败'));
      toast(ok ? '自改层已应用' : '自改层应用失败');
    });
    var sfm = $('#btnSelfSafe');
    if (sfm) sfm.addEventListener('click', function () { setSelfSafeMode(localStorage.getItem('yjsp.safeMode') !== '1'); });
    var sr = $('#btnSelfReset');
    if (sr) sr.addEventListener('click', function () {
      openModal('清空 810 自改层', 'custom.css / custom.html / custom.js 会删除，810 恢复内置原样并重新加载。', '清空并重载', function () {
        try { if (Bridge && Bridge.selfReset) Bridge.selfReset(); } catch (e) {}
        location.reload();
      });
    });
    selfRenderState();
    renderHubCards();
    renderHubLore();
    renderSexLibrary();
    renderAchievements();
    renderChatPlugins();
    var slr = $('#btnSexLibReset');
    if (slr) slr.addEventListener('click', function () {
      openModal('清空总做爱记录', '总做爱记录与身体开发度本地缓存会清空。', '清空', function () { resetSexLibrary(); });
    });
    var loreAdd = $('#btnLoreAdd'); if (loreAdd) loreAdd.addEventListener('click', hubAddLore);
    var cardImp = $('#btnCardImport'), cardImpFile = $('#cardImportInput');
    if (cardImp && cardImpFile) {
      cardImp.addEventListener('click', function () { cardImpFile.click(); });
      cardImpFile.addEventListener('change', handleCardImportFile);
    }
    var cardExp = $('#btnCardExport'); if (cardExp) cardExp.addEventListener('click', exportActiveCard);
    var cs = $('#hubCardSel');
    if (cs) cs.addEventListener('change', function () { setActiveCard(cs.value); });
    var uls = $('#hubUserLang');
    if (uls) uls.addEventListener('change', function () { settings.userLang = uls.value === 'en' || uls.value === 'ja-JP' ? uls.value : 'zh-CN'; save(LS.set, settings); toast('用户语言：' + userLangLabel()); addLog('USER', '用户语言 ' + userLangCode()); });
    var cadd = $('#btnCardAdd'); if (cadd) cadd.addEventListener('click', hubAddCard);
    var usv = $('#btnHubUserSave'); if (usv) usv.addEventListener('click', hubSaveUser);
    hubSyncUI();
    hubRenderProviders();
    hubRenderSchedules();
    var mimStat = $('#mimStat'); if (mimStat && mimIndex) mimStat.textContent = (mimIndex.entries ? mimIndex.entries.length : 0) + ' 条';
    var va = $('#vosActions');
    if (va) $$('button', va).forEach(function (b) { b.addEventListener('click', function () { hubVosRun(b.getAttribute('data-vos')); }); });
    var ms = $('#btnMimSearch'); if (ms) ms.addEventListener('click', function () { mimRenderResults($('#mimQuery') ? $('#mimQuery').value : ''); haptic(6); });
    var mq = $('#mimQuery'); if (mq) mq.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); mimRenderResults(mq.value); } });
    var mi = $('#btnMimIndex'); if (mi) mi.addEventListener('click', function () { mimBuildIndex(); mimRenderResults(mq ? mq.value : ''); toast('Library 索引已重建'); haptic(8); });
    var ds = $('#btnDssScan'); if (ds) ds.addEventListener('click', hubDssProbe);
    var oi = $('#btnOakInfo'); if (oi) oi.addEventListener('click', hubOakInfo);
    var ps = $('#hubPersona'); if (ps) ps.addEventListener('change', function () { settings.persona = ps.value; save(LS.set, settings); addLog('PERSONA', '切换 ' + ps.value); toast('人格：' + (HUB_PERSONAS[ps.value] || {}).label); });
    var ma = $('#btnHubMemAdd'); if (ma) ma.addEventListener('click', hubAddMemory);
    var msum = $('#btnMemSummarize'); if (msum) msum.addEventListener('click', function () { summarizeRecentChat(false); });
    var mrt = $('#btnRouteEvent'); if (mrt) mrt.addEventListener('click', function () { triggerRouteEvent(); });
    var mmi = $('#hubMemoryInput'); if (mmi) mmi.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); hubAddMemory(); } });
    var pa = $('#btnHubProvAdd'); if (pa) pa.addEventListener('click', hubAddProvider);
    var sa = $('#btnHubSchedAdd'); if (sa) sa.addEventListener('click', hubAddSchedule);
    var wsave = $('#btnHubWebhookSave'); if (wsave) wsave.addEventListener('click', function () {
      var u = ($('#hubWebhookUrl').value || '').trim();
      if (u && !/^https?:\/\//i.test(u)) { toast('Webhook 需要 http/https 地址'); return; }
      settings.webhook = u; save(LS.set, settings); hubSyncUI(); addLog('WEBHOOK', u ? '已保存 ' + u.slice(0, 80) : '已清空'); toast(u ? 'Webhook 已保存' : 'Webhook 已清空');
    });
    var wtest = $('#btnHubWebhookTest'); if (wtest) wtest.addEventListener('click', function () {
      if (!settings.webhook) { toast('先保存 Webhook URL'); return; }
      hubSendWebhook('测试消息 from 810 IKSG 先輩', function (status) { toast('Webhook 测试：HTTP ' + status); });
    });
  }

  /* ============================================================
   *  Modal
   * ============================================================ */
  var modalAction = null;
  var modalCancelAction = null;
  function openModal(title, msg, okLabel, cb, cancelLabel, cancelCb) {
    $('#modalTitle').textContent = title;
    $('#modalMsg').textContent = msg;
    $('#modalOk').textContent = okLabel || '确认';
    var cancel = $('#modalCancel');
    cancel.textContent = cancelLabel || '取消';
    cancel.style.display = cancelLabel === false ? 'none' : '';
    modalAction = cb || null;
    modalCancelAction = cancelCb || null;
    var m = $('#modal');
    m.classList.add('show');
    m.setAttribute('aria-hidden', 'false');
  }
  function closeModal() {
    var m = $('#modal');
    m.classList.remove('show');
    m.setAttribute('aria-hidden', 'true');
    modalAction = null;
    modalCancelAction = null;
  }
  function bindModal() {
    $('#modalCancel').addEventListener('click', function () {
      if (modalCancelAction) { modalCancelAction(); return; }
      closeModal();
    });
    $('#modalOk').addEventListener('click', function () {
      var act = modalAction;
      closeModal();
      if (act) act();
    });
    $('#modal').addEventListener('click', function (ev) {
      if (ev.target && ev.target.id === 'modal') closeModal();
    });
  }

  /* ============================================================
   *  Back button + init
   * ============================================================ */
  window.YJSP_APP = {
    version: '1.9.9',
    getSettings: function () { return JSON.parse(JSON.stringify(settings)); },
    setSettings: function (patch) {
      if (!patch || typeof patch !== 'object') return false;
      Object.keys(patch).forEach(function (k) { settings[k] = patch[k]; });
      save(LS.set, settings);
      applySettings();
      addLog('SELF', '设置已修改：' + Object.keys(patch).join(', '));
      return true;
    },
    setTab: function (name) { switchTab(name); return true; },
    toast: function (t) { toast(String(t == null ? '' : t)); },
    addLog: function (level, msg) { addLog(level || 'APP', String(msg == null ? '' : msg)); },
    sendChat: function (text) { submitChat(text); },
    codexSend: function (task) { codexSend(task); },
    reload: function () { location.reload(); }
  };

  window.__onBack = function () {
    if (gameOpen) { closeGameOverlay(); return true; }
    if (hcOpen) { hcCloseOverlay(); return true; }
    if (galleryViewerOpen) { closeGalleryViewer(); return true; }
    if (voiceLibOpen) { closeVoiceLib(); return true; }
    var m = $('#modal');
    if (m && m.classList.contains('show')) { closeModal(); return true; }
    if (currentTab !== 'home') { switchTab('home'); return true; }
    return false;
  };

  /* ============================================================
   *  First-boot local compile (non-skippable onboarding)
   * ============================================================ */
  var APP_VERSION = '3.30.0';
  var ONBOARD_KEY = 'yjsp.onboard.v1';
  var COMPILE_PENDING_KEY = 'yjsp.compile.pending';
  var ADULT_PACK = null;
  var ONBOARD_MAX_EXPANSION = 4 * 1024 * 1024 * 1024;
  var ONBOARD_MIN_EXPANSION = 1024 * 1024 * 1024;
  var DEFAULT_EXPANSION_BYTES = 1181116006; // ~1.10 GiB，确保默认展开 ≥1GB 且 ≤4GB
  var obRunning = false, obDone = false;
  function adultPackReady() {
    if (ADULT_PACK && ADULT_PACK.format === 'yjsp-adult-pack-v1' && ADULT_PACK.scenes && ADULT_PACK.scenes.length) return true;
    try {
      if (window.YJSP && typeof window.YJSP.dataRead === 'function') {
        var r = JSON.parse(window.YJSP.dataRead('adult-pack.json', 8 * 1024 * 1024) || '{}');
        if (r.ok && r.content) {
          var p = JSON.parse(r.content);
          if (p && p.format === 'yjsp-adult-pack-v1' && Array.isArray(p.scenes) && p.scenes.length) { ADULT_PACK = p; return true; }
        }
      }
    } catch (e) {}
    return false;
  }
  function onboardingCompleted() {
    try { return localStorage.getItem(ONBOARD_KEY) === 'done'; } catch (e) { return false; }
  }
  function onboardingNeeded() { return !onboardingCompleted(); }
  function obHash32(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }
  function compileAdultPackLocal() {
    var positions = ['正常位', '后背位', '骑乘位', '侧卧位', '立位', '浴室'];
    var plays = ['接吻', '爱抚', '口交', '手交', '乳交', '素股', '肛交', '玩具', '言语羞辱'];
    var condoms = ['无套', '有套', '避孕药'];
    var aftercare = [
      '先輩会替后辈整理头发，把红茶端到床边。',
      '事后靠在後辈怀里听心跳，再一起去浴室。',
      '先輩低声问要不要再来一次，然后把被子拉好。',
      '结束后先輩会记录下来，并确认后辈有没有不舒服。'
    ];
    var scenes = [];
    positions.forEach(function (pos, pi) {
      plays.forEach(function (play, ji) {
        condoms.forEach(function (cond, ci) {
          var id = 'sc_' + pi + '_' + ji + '_' + ci;
          scenes.push({
            id: id, position: pos, play: play, condom: cond,
            title: pos + '・' + play + '・' + cond,
            pace: 1 + ((pi + ji + ci) % 3) * 0.25,
            lines: [
              '【本地编译场景 ' + id + '】' + pos + ' / ' + play + ' / ' + cond,
              '先輩：「' + (cond === '有套' ? '这次会好好戴好。' : cond === '避孕药' ? '已经准备好了，放心吧。' : '这次就直接来吧。') + '」',
              '玩法提示：' + play + '；节奏系数 ×' + (1 + ((pi + ji + ci) % 3) * 0.25).toFixed(2)
            ],
            aftercare: aftercare[(pi + ji + ci) % aftercare.length]
          });
        });
      });
    });
    var pack = { format: 'yjsp-adult-pack-v1', version: 1, compiledAt: Date.now(), engine: 'local-first-boot-compiler', budget: { maxExpansionBytes: ONBOARD_MAX_EXPANSION }, positions: positions, plays: plays, condoms: condoms, aftercare: aftercare, scenes: scenes };
    pack.hash = obHash32(JSON.stringify(scenes));
    return pack;
  }
  function obSetStep(id, state, text) {
    var el = $('#' + id); if (!el) return;
    el.classList.remove('done', 'current', 'fail');
    if (state) el.classList.add(state);
    var em = el.querySelector('em'); if (em && text != null) em.textContent = text;
  }
  function obProgress(pct, log) {
    var bar = $('#obBar'); if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
    var l = $('#obLog'); if (l && log != null) l.textContent = log;
  }
  function obStorageShared() {
    try { if (window.YJSP && typeof window.YJSP.storageStatus === 'function') { var ss = JSON.parse(window.YJSP.storageStatus() || '{}'); return !!ss.shared; } } catch (e) {}
    return false;
  }
  function obRefreshStorage() {
    var shared = obStorageShared();
    var auth = $('#btnObAuth'), start = $('#btnObStart');
    if (shared) {
      obSetStep('obStepStorage', 'done', '已授权');
      if (auth) auth.style.display = 'none';
      if (start && !obRunning && !obDone) { start.disabled = false; start.textContent = '开始本地编译'; }
    } else {
      obSetStep('obStepStorage', 'current', '需授权');
      if (auth) auth.style.display = '';
      if (start && !obRunning && !obDone) { start.disabled = true; start.textContent = '等待共享存储授权'; }
      obProgress(5, '请先点击「授权共享存储」并允许访问，返回本页后即可开始本地编译。');
    }
    return shared;
  }
  function showOnboarding() {
    var el = $('#onboard'); if (!el) return;
    el.style.display = 'flex'; document.body.classList.add('ob-lock');
    hideSplash();
    obRunning = false; obDone = false;
    ['obStepStorage', 'obStepAdult', 'obStepMap', 'obStepDone'].forEach(function (id) { obSetStep(id, '', '等待'); });
    obProgress(0, '首次本地编译：成人内容包与默认 3D 地图在首次安装时生成，引导不可跳过。');
    var start = $('#btnObStart'); if (start) { start.textContent = '开始本地编译'; start.disabled = true; start.classList.remove('ghost'); start.classList.add('y'); }
    var auth = $('#btnObAuth'); if (auth) auth.style.display = '';
    setTimeout(obRefreshStorage, 30);
  }
  function hideOnboarding() {
    var el = $('#onboard'); if (el) el.style.display = 'none';
    document.body.classList.remove('ob-lock');
  }
  function obFail(err) {
    obRunning = false;
    obProgress(0, '本地编译失败：' + String(err && err.message || err) + '；请点击「重新本地编译」。');
    var start = $('#btnObStart'); if (start) { start.disabled = false; start.textContent = '重新本地编译'; }
    ['obStepAdult', 'obStepMap', 'obStepDone'].forEach(function (id) { var el = $('#' + id); if (el && el.classList.contains('current')) { el.classList.remove('current'); el.classList.add('fail'); var em = el.querySelector('em'); if (em) em.textContent = '失败'; } });
  }
  function startLocalCompile() {
    if (obRunning) return;
    if (!obRefreshStorage()) { toast('请先授权共享存储'); return; }
    obRunning = true; obDone = false;
    var start = $('#btnObStart'); if (start) { start.disabled = true; start.textContent = '本地编译中…'; }
    var auth = $('#btnObAuth'); if (auth) auth.style.display = 'none';
    obSetStep('obStepStorage', 'done', '已授权');
    obSetStep('obStepAdult', 'current', '编译中');
    obProgress(20, '01/03 正在本地编译成人内容包（不入包、即用即编译）…');
    setTimeout(function () {
      try {
        var pack = compileAdultPackLocal();
        var content = JSON.stringify(pack);
        if (!window.YJSP || typeof window.YJSP.dataWrite !== 'function') throw new Error('原生桥缺少 dataWrite');
        var w = JSON.parse(window.YJSP.dataWrite('adult-pack.json', content) || '{}');
        if (w.ok === false) throw new Error(w.error || '写入成人内容包失败');
        var rd = JSON.parse(window.YJSP.dataRead('adult-pack.json', 12 * 1024 * 1024) || '{}');
        if (!rd.ok || !rd.content) throw new Error(rd.error || '校验成人内容包失败');
        var chk = JSON.parse(rd.content);
        if (!chk || chk.format !== 'yjsp-adult-pack-v1' || !Array.isArray(chk.scenes) || !chk.scenes.length) throw new Error('成人内容包格式校验失败');
        ADULT_PACK = chk;
        try { localStorage.setItem('yjsp.adult.v1', 'ready'); } catch (e) {}
        obSetStep('obStepAdult', 'done', chk.scenes.length + ' 场景 / ' + mapFmtBytes(w.bytes || content.length));
        obSetStep('obStepMap', 'current', '建模中');
        obProgress(50, '02/03 正在建立默认 3D 地图并 AOT 烘焙 GMB2（材质图集）…');
        setTimeout(startMapCompile, 260);
      } catch (err) { obFail(err); }
    }, 280);
  }
  function startMapCompile() {
    try {
      var hasMap = !!(localMap && localMap.locations && localMap.locations.length);
      var created = false, chunks = 0, baked = 0;
      if (!hasMap) {
        var t = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'template' }) || '{}');
        if (t.ok === false) throw new Error(t.error || 'template failed');
        var b = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'build_chunks', gridSize: 40, name: '810 默认下北沢 3D' }) || '{}');
        if (!b.ok) throw new Error(b.error || 'build_chunks failed');
        created = true; chunks = b.chunks || 0;
      } else if (mapStore.chunked && mapStore.manifest) chunks = Object.keys(mapStore.manifest.chunks || {}).length;
      else {
        var b2 = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'build_chunks', gridSize: 40, name: localMap.name || '810 默认下北沢 3D' }) || '{}');
        if (b2.ok) chunks = b2.chunks || 0;
      }
      var bk = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'bake_loaded' }) || '{}');
      if (bk.ok === false) throw new Error(bk.error || 'bake_loaded failed');
      baked = bk.baked || 0;
      obProgress(70, '正在后台生成真实地形 LOD 扩展包（1 GB ～ 4 GB，16 分片程序化地形）… 0%');
      obSetStep('obStepMap', 'current', '地形 0%');
      ensureDefaultExpansionAsync(false, function (p) {
        var pct = Math.max(0, Math.min(100, Number(p.percent) || 0));
        obProgress(70 + Math.round(pct * 0.22), '正在生成真实地形 LOD 扩展包：' + pct + '% · ' + mapFmtBytes(p.bytes || 0) + (p.reused ? '（复用已有）' : ' / ' + mapFmtBytes(p.total || DEFAULT_EXPANSION_BYTES)) + (p.tiles ? ' · 地形瓦片流' : ''));
        obSetStep('obStepMap', 'current', '地形 ' + pct + '%');
      }).then(function (ex) {
        try {
          if (!ex || !ex.ok) throw new Error((ex && ex.error) || '默认扩展包生成失败');
          obSetStep('obStepMap', 'done', (created ? '新建' : '已有') + ' · ' + chunks + ' 区块 / 烘焙 ' + baked + ' / 地形LOD ' + mapFmtBytes(ex.bytes || 0) + (ex.tiles ? ' · ' + ex.tiles + ' 瓦片' : ''));
          obSetStep('obStepDone', 'current', '校验中');
          obProgress(94, '03/03 正在校验默认展开体积（预算 1 GB ～ 4 GB）…');
          setTimeout(finalizeOnboarding, 240);
        } catch (err) { obFail(err); }
      }).catch(function (err) { obFail(err); });
    } catch (err) { obFail(err); }
  }
  function finalizeOnboarding() {
    try {
      var mapBytes = 0, dataBytes = 0;
      try { var ms = JSON.parse(window.YJSP.mapStat() || '{}'); if (ms.ok) mapBytes = Number(ms.bytes) || 0; } catch (e) {}
      try { var ds = JSON.parse(window.YJSP.dataStat() || '{}'); if (ds.ok) dataBytes = Number(ds.bytes) || 0; } catch (e) {}
      var expInfo = expansionSummary();
      var expBytes = (expInfo && expInfo.bytes) || 0;
      if (expBytes < ONBOARD_MIN_EXPANSION) throw new Error('默认扩展包 ' + mapFmtBytes(expBytes) + ' 低于 1 GB 下限（真实地形 LOD 扩展包未生成？）');
      if (expBytes > ONBOARD_MAX_EXPANSION) throw new Error('默认扩展包 ' + mapFmtBytes(expBytes) + ' 超过 4 GB 预算');
      var total = mapBytes + dataBytes;
      try { localStorage.setItem(ONBOARD_KEY, 'done'); localStorage.setItem('yjsp.app.version', APP_VERSION); } catch (e) {}
      try { if (window.YJSP && typeof window.YJSP.dataWrite === 'function') window.YJSP.dataWrite('onboard-complete.json', JSON.stringify({ done: true, completedAt: Date.now(), expansionBytes: expBytes, expansionTiles: expInfo ? expInfo.tiles : 0, expansionFingerprint: expInfo ? expInfo.fingerprint : '', mapBytes: mapBytes, dataBytes: dataBytes, totalBytes: total, adultScenes: ADULT_PACK ? ADULT_PACK.scenes.length : 0, minExpansionBytes: ONBOARD_MIN_EXPANSION, maxExpansionBytes: ONBOARD_MAX_EXPANSION, apkBudgetBytes: APK_BUDGET_BYTES, apkBytesSeparate: true })); } catch (e) {}
      obSetStep('obStepDone', 'done', '扩展包 ' + mapFmtBytes(expBytes) + ' / 1–4 GB · 总展开 ' + mapFmtBytes(total));
      obProgress(100, '本地编译完成：成人内容包 ' + (ADULT_PACK ? ADULT_PACK.scenes.length : 0) + ' 场景；默认 3D 地图已 AOT 烘焙；真实地形 LOD 扩展包 ' + mapFmtBytes(expBytes) + '（' + (expInfo ? expInfo.tiles : 0) + ' 瓦片 / 指纹 ' + (expInfo ? expInfo.fingerprint : '?') + '）；默认展开 ' + mapFmtBytes(total) + '（扩展包预算 1 GB ～ 4 GB，与 APK 包体 ≤ 810 MB 分开计算）。');
      obRunning = false; obDone = true;
      var start = $('#btnObStart'); if (start) { start.disabled = false; start.textContent = '进入 810'; start.classList.add('y'); }
      addLog('ONBOARD', '首次本地编译完成 · 成人包 ' + (ADULT_PACK ? ADULT_PACK.scenes.length : 0) + ' 场景 · 默认展开 ' + mapFmtBytes(total));
    } catch (err) { obFail(err); }
  }
  /* ---- real procedural terrain LOD expansion (v3.5.0, 1–4 GB, separate from APK <= 810 MB) ---- */
  var APK_BUDGET_BYTES = 810 * 1024 * 1024;
  function readExpansionPack() {
    var pack = null, preview = null;
    try { pack = mapReadJson('default-expansion/pack.json'); } catch (e) {}
    try { preview = mapReadJson('default-expansion/preview.json'); } catch (e) {}
    return {
      pack: (pack && pack.format === 'yjsp-default-expansion-v2') ? pack : null,
      preview: (preview && preview.version === 2 && Array.isArray(preview.heights) && preview.size) ? preview : null
    };
  }
  /* ---- 3.28.0 map quality tiers & streaming terrain LOD tiles ---- */
  var MAP_QUALITY_KEY = 'yjsp.mapQuality.v1';
  var MAP_QUALITY_PRESETS = {
    low: { id: 'low', label: '低', tileGrid: 2, particleScale: 0.4, lampStep: 2 },
    medium: { id: 'medium', label: '中', tileGrid: 3, particleScale: 0.7, lampStep: 1 },
    high: { id: 'high', label: '高', tileGrid: 4, particleScale: 1, lampStep: 1 }
  };
  var mapQualityMode = 'auto', mapQualityAutoTier = 'medium', mapQualityEffective = 'medium';
  var mapFps = 0, mapFpsFrames = 0, mapFpsLast = 0, mapAutoLowStreak = 0, mapLastAutoDown = 0;
  var mapLodState = { loading: false, ready: false, grid: 0, tiles: 0, vertices: 0, triangles: 0, bytesRead: 0, readCalls: 0, cacheHits: 0, shards: 0, error: '', mode: 'medium' };
  var mapLodCache = {}, mapLodCacheKeys = [], mapLodToken = 0;
  var MAP_LOD_HEADER = 128, MAP_LOD_TILE_BYTES = 64 * 64 * 4, MAP_LOD_CENTER_X = 18, MAP_LOD_CENTER_Y = 18, MAP_LOD_WORLD_X = 512;
  function mapQualityLoad() {
    try {
      var saved = localStorage.getItem(MAP_QUALITY_KEY) || 'auto';
      if (['auto', 'high', 'medium', 'low'].indexOf(saved) < 0) saved = 'auto';
      mapQualityMode = saved;
    } catch (e) { mapQualityMode = 'auto'; }
    var dm = Number(navigator.deviceMemory) || 4, hc = Number(navigator.hardwareConcurrency) || 4;
    mapQualityAutoTier = (dm <= 2 || hc <= 4) ? 'low' : ((dm <= 4 || hc <= 6) ? 'medium' : 'high');
    mapQualityEffective = mapQualityMode === 'auto' ? mapQualityAutoTier : mapQualityMode;
    var sel = $('#selMapQuality'); if (sel) sel.value = mapQualityMode;
    return mapQualityState();
  }
  function mapQualityPreset() { return MAP_QUALITY_PRESETS[mapQualityEffective] || MAP_QUALITY_PRESETS.medium; }
  function mapQualityState() {
    var p = mapQualityPreset();
    return { mode: mapQualityMode, autoTier: mapQualityAutoTier, effective: mapQualityEffective, preset: { id: p.id, label: p.label, tileGrid: p.tileGrid, particleScale: p.particleScale, lampStep: p.lampStep }, fps: mapFps, lod: Object.assign({}, mapLodState) };
  }
  function mapQualityParticleScale() {
    if (mapQualityMode === 'auto') return 1;
    return mapQualityPreset().particleScale || 1;
  }
  function mapPinchRadiusFactor(ratio) { return Math.pow(1 / Math.max(0.1, Number(ratio) || 1), 0.9); }
  function setMapQuality(mode) {
    mode = String(mode || 'auto');
    if (['auto', 'high', 'medium', 'low'].indexOf(mode) < 0) return { ok: false, error: 'bad_mode' };
    mapQualityMode = mode;
    try { localStorage.setItem(MAP_QUALITY_KEY, mode); } catch (e) {}
    mapQualityEffective = mode === 'auto' ? mapQualityAutoTier : mode;
    var sel = $('#selMapQuality'); if (sel) sel.value = mode;
    mapAutoLowStreak = 0;
    if (map3d && map3d.scene) { try { map3dBuildScene(); map3d.lastTime = 0; } catch (e) {} }
    try { map3dApplyEnvironment(false); } catch (e) {}
    updateMapPerfLine();
    return { ok: true, state: mapQualityState() };
  }
  function updateMapPerfLine() {
    var el = $('#mapPerfLine'); if (!el) return;
    var p = mapQualityPreset(), ls = mapLodState;
    var qlabel = mapQualityMode === 'auto' ? ('自动 → ' + p.label) : p.label;
    var lodTxt = ls.loading ? ('LOD 瓦片加载中 ' + p.tileGrid + '×' + p.tileGrid) : (ls.ready ? ('LOD 流式 ' + ls.grid + '×' + ls.grid + ' · ' + ls.tiles + ' 瓦片 · ' + (ls.bytesRead / 1024).toFixed(0) + ' KB') : ('地形预览' + (ls.error ? '（' + ls.error + '）' : '')));
    el.textContent = '地图画质：' + qlabel + ' · FPS ' + (mapFps || '—') + ' · 粒子 ×' + mapQualityParticleScale().toFixed(2) + ' · ' + lodTxt + ' · ' + (map3d && map3d.mode === '3d' ? '3D' : '2D');
  }
  function mapLodPackInfo() {
    var ei = readExpansionPack(), p = ei.pack; if (!p || !Array.isArray(p.shardsMeta)) return null;
    var total = 0, infos = [];
    p.shardsMeta.forEach(function (s, i) {
      var tiles = Number(s.tiles) || 0, bytes = Number(s.bytes) || 0;
      infos.push({ index: i, file: String(s.file || ('terrain-lod-' + (i < 10 ? '0' : '') + i + '.bin')), tiles: tiles, bytes: bytes, startTile: total });
      total += tiles;
    });
    return { raw: p, shardInfos: infos, totalTiles: total, worldTilesX: Number(p.worldTilesX) || MAP_LOD_WORLD_X, tileSize: Number(p.tileSize) || 64, sampleBytes: Number(p.sampleBytes) || 4, headerBytes: 128 };
  }
  function mapLodLocateTile(pack, tx, ty) {
    if (!pack || tx < 0 || ty < 0) return null;
    var g = ty * pack.worldTilesX + tx; if (g < 0 || g >= pack.totalTiles) return null;
    for (var i = 0; i < pack.shardInfos.length; i++) {
      var sh = pack.shardInfos[i];
      if (g >= sh.startTile && g < sh.startTile + sh.tiles) {
        var idx = g - sh.startTile, off = pack.headerBytes + idx * MAP_LOD_TILE_BYTES;
        if (off + MAP_LOD_TILE_BYTES > sh.bytes) return null;
        return { g: g, tx: tx, ty: ty, shard: sh, shardIndex: sh.index, offset: off, length: MAP_LOD_TILE_BYTES, file: sh.file };
      }
    }
    return null;
  }
  function mapLodCachePut(key, u8) {
    if (!mapLodCache[key]) mapLodCacheKeys.push(key);
    mapLodCache[key] = u8;
    while (mapLodCacheKeys.length > 36) { var old = mapLodCacheKeys.shift(); delete mapLodCache[old]; }
  }
  function mapLodClearCache() {
    mapLodCache = {}; mapLodCacheKeys = []; mapLodState = { loading: false, ready: false, grid: 0, tiles: 0, vertices: 0, triangles: 0, bytesRead: 0, readCalls: 0, cacheHits: 0, shards: 0, error: '', mode: mapQualityEffective };
    mapLodToken++;
  }
  function mapLodBuildGrid(cx, cz, size) {
    var preset = mapQualityPreset(), N = Math.max(2, Math.min(4, Number(preset.tileGrid) || 3));
    var pack = mapLodPackInfo();
    if (!pack) return { ok: false, error: 'no_pack', grid: N };
    if (!window.YJSP || typeof window.YJSP.mapReadRangeBase64 !== 'function') return { ok: false, error: 'no_range_bridge', grid: N };
    var startX = MAP_LOD_CENTER_X - Math.floor(N / 2), startY = MAP_LOD_CENTER_Y - Math.floor(N / 2);
    var tiles = [], bytesRead = 0, readCalls = 0, cacheHits = 0, shardSet = {}, missing = 0;
    for (var ty = 0; ty < N; ty++) for (var tx = 0; tx < N; tx++) {
      var wx = startX + tx, wy = startY + ty, key = wx + ',' + wy, u8 = mapLodCache[key];
      if (!u8) {
        var loc = mapLodLocateTile(pack, wx, wy); if (!loc) { missing++; continue; }
        try {
          var rr = JSON.parse(window.YJSP.mapReadRangeBase64('default-expansion/' + loc.file, loc.offset, loc.length) || '{}');
          if (!rr.ok || !rr.base64) { missing++; continue; }
          u8 = new Uint8Array(mapB64ToBuffer(rr.base64));
          if (u8.length < MAP_LOD_TILE_BYTES) { missing++; continue; }
          mapLodCachePut(key, u8); bytesRead += MAP_LOD_TILE_BYTES; readCalls++; shardSet[loc.shardIndex] = 1;
        } catch (e) { missing++; continue; }
      } else cacheHits++;
      tiles[ty * N + tx] = u8;
    }
    if (missing || tiles.some(function (t) { return !t; })) return { ok: false, error: 'tile_unavailable', grid: N, tiles: N * N - missing, bytesRead: bytesRead, readCalls: readCalls, cacheHits: cacheHits };
    var gridDim = N * 64, vcount = gridDim * gridDim;
    var span = Math.max(8, (Number(size) || 30) * (N / 16)), x0 = (Number(cx) || 0) - span / 2, z0 = (Number(cz) || 0) - span / 2, step = span / (gridDim - 1);
    var yScale = Math.max(1, Math.min(2.2, (Number(size) || 30) * 0.04)) * 1.15;
    var palette = [0x3f6f9a, 0xd9c48a, 0x6fa85a, 0x3f7a4a, 0x8c8a6a, 0x8b8b8b, 0xf2f4f8, 0x547d4e];
    var pos = new Float32Array(vcount * 3), col = new Float32Array(vcount * 3), rowStep = gridDim - 1;
    for (var gy = 0; gy < gridDim; gy++) {
      var tiy = Math.floor(gy / 64), ly = gy % 64;
      for (var gx = 0; gx < gridDim; gx++) {
        var tix = Math.floor(gx / 64), lx = gx % 64, t = tiles[tiy * N + tix];
        var off = (ly * 64 + lx) * 4, h = t[off] | (t[off + 1] << 8), bio = t[off + 2], sh = t[off + 3];
        var vi = gy * gridDim + gx, y = 0.065 + (h / 65535) * yScale; if (h < 9000) y = 0.045;
        pos[vi * 3] = x0 + gx * step; pos[vi * 3 + 1] = y; pos[vi * 3 + 2] = z0 + gy * step;
        var c = palette[bio % palette.length], br = h < 9000 ? 0.8 : (0.72 + (sh / 255) * 0.34);
        var r = ((c >> 16) & 255) / 255 * br, gg = ((c >> 8) & 255) / 255 * br, b = (c & 255) / 255 * br;
        if (h < 9000) { r *= 0.65; gg *= 0.8; b *= 1.08; }
        col[vi * 3] = Math.min(1, r); col[vi * 3 + 1] = Math.min(1, gg); col[vi * 3 + 2] = Math.min(1, b);
      }
    }
    var idx = new (vcount > 65535 ? Uint32Array : Uint16Array)((gridDim - 1) * (gridDim - 1) * 6), ii = 0;
    for (var j = 0; j < gridDim - 1; j++) for (var i = 0; i < gridDim - 1; i++) {
      var a = j * gridDim + i, b2 = a + 1, c2 = a + gridDim, d2 = c2 + 1;
      idx[ii++] = a; idx[ii++] = c2; idx[ii++] = b2; idx[ii++] = b2; idx[ii++] = c2; idx[ii++] = d2;
    }
    return { ok: true, grid: N, tiles: N * N, vertices: vcount, triangles: idx.length / 3, bytesRead: bytesRead, readCalls: readCalls, cacheHits: cacheHits, shards: Object.keys(shardSet).length, startX: startX, startY: startY, gridDim: gridDim, span: span, meshData: { positions: pos, colors: col, indices: idx } };
  }
  function map3dStartLodStream(scene, cx, cz, size) {
    mapLodToken++; var token = mapLodToken, preset = mapQualityPreset();
    mapLodState = { loading: true, ready: false, grid: preset.tileGrid || 3, tiles: 0, vertices: 0, triangles: 0, bytesRead: 0, readCalls: 0, cacheHits: 0, shards: 0, error: '', mode: mapQualityEffective };
    updateMapPerfLine();
    setTimeout(function () {
      if (token !== mapLodToken || !map3d.scene || map3d.scene !== scene || map3d.mode !== '3d') return;
      var built = mapLodBuildGrid(cx, cz, size);
      var st = mapLodState; st.loading = false;
      if (!built.ok) { st.error = built.error || 'failed'; updateMapPerfLine(); return; }
      try {
        if (map3d.lodStreamMesh) { try { scene.remove(map3d.lodStreamMesh); if (map3d.lodStreamMesh.geometry) map3d.lodStreamMesh.geometry.dispose(); if (map3d.lodStreamMesh.material) map3d.lodStreamMesh.material.dispose(); } catch (e) {} map3d.lodStreamMesh = null; }
        var geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.BufferAttribute(built.meshData.positions, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(built.meshData.colors, 3));
        geom.setIndex(new THREE.BufferAttribute(built.meshData.indices, 1));
        geom.computeVertexNormals();
        var mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.94 });
        var mesh = new THREE.Mesh(geom, mat); mesh.userData.lodStream = true; mesh.userData.lodGrid = built.grid; mesh.renderOrder = -1;
        scene.add(mesh); map3d.lodStreamMesh = mesh;
        st.ready = true; st.grid = built.grid; st.tiles = built.tiles; st.vertices = built.vertices; st.triangles = built.triangles; st.bytesRead = built.bytesRead; st.readCalls = built.readCalls; st.cacheHits = built.cacheHits; st.shards = built.shards; st.error = '';
      } catch (e) { st.error = String(e && e.message || e); }
      updateMapPerfLine();
    }, 30);
  }
  function expansionSummary() {
    var ei = readExpansionPack(), p = ei.pack;
    if (!p) return null;
    return {
      format: p.format, kind: p.kind || 'procedural-terrain-lod', bytes: Number(p.bytes) || 0, shards: Number(p.shards) || 0,
      tiles: Number(p.tiles) || 0, seed: p.seed, worldTilesX: p.worldTilesX, worldRows: p.worldRows,
      heightMin: p.heightMin, heightMax: p.heightMax, previewSize: p.preview && p.preview.size, fingerprint: p.fingerprint || '', biomes: p.biomes || []
    };
  }
  function ensureDefaultExpansion(force) {
    if (!window.YJSP || typeof window.YJSP.buildDefaultExpansion !== 'function') return { ok: false, error: '原生桥缺少 buildDefaultExpansion' };
    try {
      var r = JSON.parse(window.YJSP.buildDefaultExpansion(DEFAULT_EXPANSION_BYTES, !!force) || '{}');
      if (r.ok === undefined) r.ok = false;
      return r;
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  var expansionWaiters = {};
  var expansionSeq = 0;
  window.__yjspExpansion = function (cbId, type, payload) {
    var w = expansionWaiters[cbId]; if (!w) return;
    var data = {}; try { data = JSON.parse(payload || '{}'); } catch (e) {}
    if (type === 'progress') { if (w.onProgress) { try { w.onProgress(data); } catch (e) {} } return; }
    if (type === 'done') {
      delete expansionWaiters[cbId];
      var res = data && typeof data === 'object' ? data : { ok: false, error: 'bad response' };
      if (res.ok === undefined) res.ok = false;
      try { w.resolve(res); } catch (e) {}
    }
  };
  function ensureDefaultExpansionAsync(force, onProgress) {
    force = !!force;
    if (!window.YJSP || typeof window.YJSP.startDefaultExpansion !== 'function') {
      // 旧原生桥回退：同步生成
      if (onProgress) onProgress({ percent: 100, bytes: 0 });
      try {
        var syncRes = ensureDefaultExpansion(force);
        return Promise.resolve(syncRes);
      } catch (e) { return Promise.resolve({ ok: false, error: String(e && e.message || e) }); }
    }
    return new Promise(function (resolve) {
      var id = 'exp' + (++expansionSeq);
      expansionWaiters[id] = { resolve: resolve, onProgress: onProgress };
      try { window.YJSP.startDefaultExpansion(id, DEFAULT_EXPANSION_BYTES, force); }
      catch (e) { delete expansionWaiters[id]; resolve({ ok: false, error: String(e && e.message || e) }); }
    });
  }
  function constructLog(entry) {
    try {
      if (!window.YJSP || typeof window.YJSP.dataWrite !== 'function') return;
      var arr = [];
      try { var raw = JSON.parse(window.YJSP.dataRead('construct-log.json', 1024 * 1024) || '{}'); if (raw.ok && raw.content) { var p = JSON.parse(raw.content); if (Array.isArray(p)) arr = p; } } catch (e) {}
      arr.push(entry); arr = arr.slice(-12);
      window.YJSP.dataWrite('construct-log.json', JSON.stringify(arr));
    } catch (e) {}
  }
  function getCompilePending() {
    try { var raw = localStorage.getItem(COMPILE_PENDING_KEY); if (!raw) return null; var p = JSON.parse(raw); return (p && typeof p === 'object') ? p : null; } catch (e) { return null; }
  }
  function setCompilePending(p) { try { localStorage.setItem(COMPILE_PENDING_KEY, JSON.stringify(p)); } catch (e) {} }
  function clearCompilePending() { try { localStorage.removeItem(COMPILE_PENDING_KEY); } catch (e) {} }
  function updateCompileNoticeUI() {
    var p = getCompilePending();
    var notice = $('#compileNotice'), badge = $('#tabCompileBadge'), detail = $('#compileNoticeDetail');
    if (notice) notice.style.display = p ? 'block' : 'none';
    if (badge) badge.style.display = p ? '' : 'none';
    if (detail && p) {
      var share = ''; try { var ss = JSON.parse((window.YJSP && window.YJSP.storageStatus ? window.YJSP.storageStatus() : '{}') || '{}'); share = ss.shared ? ('共享存储：' + ss.sharedRoot) : '共享存储未授权（先授权再施工）'; } catch (e) {}
      detail.textContent = '检测到版本更新' + (p.from ? '：' + p.from + ' → ' + p.to : '：' + (p.to || APP_VERSION)) + ' · 需要进行新的编译活动（成人包校验 / 默认 3D 地图 / AOT 烘焙 / 真实地形 LOD 扩展包 1–4 GB）。' + (p.error ? ' 上次失败：' + p.error : '') + ' · ' + share + '。由用户点下方按钮，或先辈在终端运行 map_sdk {op:"construct_now"} / {op:"compile_status"}。';
    }
  }
  function makeConstructRes(opts, started) {
    return { ok: true, at: started, reason: opts.reason || 'terminal', from: opts.from || '', to: APP_VERSION, adultRebuilt: false, adultScenes: 0, mapCreated: false, mapChunks: 0, baked: 0, errors: [], durationMs: 0 };
  }
  function constructPreSteps(res, opts) {
    // 1) 成人内容包：缺失 / 旧格式 / forceAdult 时本地重编译
    try {
      if (!adultPackReady() || opts.forceAdult) {
        var pack = compileAdultPackLocal();
        var content = JSON.stringify(pack);
        if (!window.YJSP || typeof window.YJSP.dataWrite !== 'function') throw new Error('原生桥缺少 dataWrite');
        var w = JSON.parse(window.YJSP.dataWrite('adult-pack.json', content) || '{}');
        if (w.ok === false) throw new Error(w.error || '写入成人包失败');
        ADULT_PACK = pack; res.adultRebuilt = true; res.adultScenes = pack.scenes.length;
        try { localStorage.setItem('yjsp.adult.v1', 'ready'); } catch (e) {}
      } else res.adultScenes = ADULT_PACK ? ADULT_PACK.scenes.length : 0;
    } catch (e) { res.ok = false; res.errors.push('adult:' + String(e && e.message || e)); }
    // 2) 默认 3D 地图：无图才新建；legacy 格式迁移为分块；缺烘焙则重新 AOT
    try {
      var hasMap = !!(localMap && localMap.locations && localMap.locations.length);
      if (!hasMap) {
        var t = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'template' }) || '{}');
        if (t.ok === false) throw new Error(t.error || 'template failed');
        var b = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'build_chunks', gridSize: 40, name: '810 默认下北沢 3D' }) || '{}');
        if (!b.ok) throw new Error(b.error || 'build_chunks failed');
        res.mapCreated = true; res.mapChunks = b.chunks || 0;
      } else if (!mapStore.chunked) {
        var b2 = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'build_chunks', gridSize: 40, name: localMap.name || '810 默认下北沢 3D' }) || '{}');
        if (!b2.ok) throw new Error(b2.error || 'build_chunks failed');
        res.mapChunks = b2.chunks || 0;
      } else res.mapChunks = Object.keys(mapStore.manifest.chunks || {}).length;
      var needBake = !!opts.forceBake || (mapStore.chunked && mapStore.manifest && Object.keys(mapStore.chunks).some(function (id) { return !mapStore.manifest.chunks[id] || !mapStore.manifest.chunks[id].bakedFile; }));
      if (needBake) {
        var bk = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'bake_loaded' }) || '{}');
        if (bk.ok === false) throw new Error(bk.error || 'bake failed');
        res.baked = bk.baked || 0;
      }
    } catch (e) { res.ok = false; res.errors.push('map:' + String(e && e.message || e)); }
  }
  function applyExpansionResult(res, ex) {
    if (!ex || !ex.ok) throw new Error((ex && ex.error) || '默认扩展包生成失败');
    res.expansionBytes = Number(ex.bytes) || 0; res.expansionReused = !!ex.reused; res.expansionTiles = Number(ex.tiles) || 0; res.expansionFormat = ex.format || '';
  }
  function finishConstruct(res, opts, started) {
    res.durationMs = Date.now() - started;
    try { localStorage.setItem('yjsp.app.version', APP_VERSION); localStorage.setItem('yjsp.construct.v1', JSON.stringify({ at: res.at, version: APP_VERSION, ok: res.ok, adultRebuilt: res.adultRebuilt, mapCreated: res.mapCreated, baked: res.baked })); } catch (e) {}
    constructLog(res);
    try { renderMapCard(); renderMapCacheState(); } catch (e) {}
    addLog('CONSTRUCT', '终端即刻施工 ' + (res.ok ? '完成' : '部分失败') + ' · ' + res.reason + (res.expansionAsync ? '（异步扩展包）' : '') + ' · ' + (res.adultRebuilt ? '重建成人包 ' + res.adultScenes + ' 场景' : '成人包已最新') + ' · ' + (res.mapCreated ? '新建默认地图' : '地图保留 ' + res.mapChunks + ' 区块') + (res.baked ? ' · 烘焙 ' + res.baked : '') + ' · ' + res.durationMs + 'ms' + (res.expansionBytes ? ' · 真实地形LOD ' + mapFmtBytes(res.expansionBytes) + (res.expansionTiles ? '（' + res.expansionTiles + ' 瓦片）' : '') + (res.expansionReused ? '（复用）' : '（新建）') : ''));
    if (!opts.silent) toast('终端即刻施工完成：' + (res.adultRebuilt ? '成人包已重建' : '成人包正常') + ' · 地图 ' + res.mapChunks + ' 区块' + (res.baked ? ' / 烘焙 ' + res.baked : '') + (res.expansionAsync ? ' · 扩展包后台完成' : ''));
    if (res.ok) clearCompilePending(); else { var cp = getCompilePending() || { from: res.from || '', to: APP_VERSION, at: Date.now() }; cp.error = res.errors.join('；'); setCompilePending(cp); }
    try { updateCompileNoticeUI(); } catch (e) {}
    return res;
  }
  function runImmediateConstruction(opts) {
    opts = opts || {};
    if (!onboardingCompleted()) return { ok: false, error: '尚未完成首次安装引导（首次引导仍然必需）' };
    var started = Date.now();
    var res = makeConstructRes(opts, started);
    constructPreSteps(res, opts);
    try { applyExpansionResult(res, ensureDefaultExpansion(!!opts.forceExpansion)); }
    catch (e) { res.ok = false; res.errors.push('map:' + String(e && e.message || e)); }
    return finishConstruct(res, opts, started);
  }
  function runImmediateConstructionAsync(opts) {
    opts = opts || {};
    if (!onboardingCompleted()) return Promise.resolve({ ok: false, error: '尚未完成首次安装引导（首次引导仍然必需）' });
    var started = Date.now();
    var res = makeConstructRes(opts, started);
    constructPreSteps(res, opts);
    var detail = $('#compileNoticeDetail');
    function setDetail(t) { try { if (detail) detail.textContent = t; } catch (e) {} }
    setDetail('正在后台生成真实地形 LOD 扩展包（1 GB ～ 4 GB）… 0%');
    return ensureDefaultExpansionAsync(!!opts.forceExpansion, function (p) {
      var pct = Math.max(0, Math.min(100, Number(p && p.percent) || 0));
      setDetail('正在生成真实地形 LOD 扩展包：' + pct + '% · ' + mapFmtBytes(Number(p && p.bytes) || 0) + (p && p.reused ? '（复用已有）' : ' / ' + mapFmtBytes(Number(p && p.total) || DEFAULT_EXPANSION_BYTES)));
    }).then(function (ex) {
      try { applyExpansionResult(res, ex); }
      catch (e) { res.ok = false; res.errors.push('map:' + String(e && e.message || e)); }
      res.expansionAsync = true;
      return finishConstruct(res, opts, started);
    }, function (e) {
      res.ok = false; res.errors.push('map:' + String(e && e.message || e)); res.expansionAsync = true;
      return finishConstruct(res, opts, started);
    });
  }

  function bindOnboarding() {
    var auth = $('#btnObAuth');
    if (auth) auth.addEventListener('click', function () {
      try {
        if (window.YJSP && typeof window.YJSP.requestMapStorage === 'function') {
          var r = JSON.parse(window.YJSP.requestMapStorage() || '{}');
          if (r.method === 'settings') toast('请在系统设置允许「所有文件访问权限」，返回后自动继续');
          else toast('请允许共享存储权限');
        } else toast('当前环境没有共享存储授权桥');
      } catch (e) { toast('打开授权页失败'); }
    });
    var start = $('#btnObStart');
    if (start) start.addEventListener('click', function () {
      if (obDone) { hideOnboarding(); try { updateModelGateUI(); } catch (e) {} toast('欢迎来到 810 IKSG'); return; }
      startLocalCompile();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      var ob = $('#onboard');
      if (ob && ob.style.display !== 'none' && !obRunning && !obDone) obRefreshStorage();
    });
    document.addEventListener('keydown', function (ev) {
      var ob = $('#onboard');
      if (ob && ob.style.display !== 'none' && ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); }
    }, true);
  }
  window.YJSP_ADULT = {
    ready: adultPackReady,
    onboardingNeeded: onboardingNeeded,
    onboardingCompleted: onboardingCompleted,
    compile: compileAdultPackLocal,
    construct: runImmediateConstruction,
    constructAsync: runImmediateConstructionAsync,
    showOnboarding: showOnboarding,
    pack: function () { return ADULT_PACK; },
    creampieDays: function () { return (sexLib.creampieDays || []).slice(); },
    markCreampieDay: function (day) { return recordCreampieDay(day); },
    compilePending: getCompilePending,
    startCompile: function () { return runImmediateConstruction({ reason: 'terminal_update_compile' }); },
    startCompileAsync: function () { return runImmediateConstructionAsync({ reason: 'terminal_update_compile' }); }
  };

  /* ============================================================
   *  3.7.0: festivals, date 2.0, wishlist / gift codex
   * ============================================================ */
  var FESTIVAL_DEFS = [
    { id:'newyear', name:'初诣', dates:['01-01','01-02','01-03'], outfit:'standee_kendo', title:'初诣 · 新年参拜', desc:'到神社参拜、抽一支签，给新的一年讨个好彩头。', giftName:'初诣御守', giftFx:{ mood:6, favor:20, trust:4 }, dateText:'初诣的钟声里，先輩把绘马递给你，踮脚把它挂到最高的位置。', dateFx:{ favor:40, mood:8, trust:4 }, omikuji:true },
    { id:'valentine', name:'情人节', dates:['02-14'], outfit:'event_maid', title:'情人节 · 本命巧克力', desc:'先輩嘴上说不在意，其实从早上就在等你的巧克力。', giftName:'本命巧克力', giftFx:{ mood:10, favor:30, trust:4, desire:4 }, dateText:'情人节的街道上飘着可可香，先輩接过巧克力时耳朵有点红。', dateFx:{ favor:40, mood:10, desire:5 } },
    { id:'summerfest', name:'夏日祭', dates:['07-20','07-21','08-15'], outfit:'event_yukata', title:'夏日祭 · 夜摊与烟花', desc:'浴衣、苹果糖、捞金鱼，还有最后一起看的烟花。', giftName:'祭典团扇', giftFx:{ mood:8, favor:18, trust:2 }, dateText:'夏日祭的灯笼一排排亮起，先輩在烟花下轻轻靠住你的肩。', dateFx:{ favor:40, mood:10, trust:3 } },
    { id:'birthday', name:'先輩生日', dates:['08-10'], outfit:'event_homewear', title:'先輩生日 · 810', desc:'今天是先輩的生日——把蛋糕和一句「おめでとう」一起送给她。', giftName:'生日蛋糕', giftFx:{ mood:14, favor:35, trust:5, possess:2 }, dateText:'蛋糕上的烛光映着先輩有点害羞的脸，她闭上眼许了很久的愿。', dateFx:{ favor:45, mood:12, trust:5 } },
    { id:'christmas', name:'圣诞夜', dates:['12-24','12-25'], outfit:'standee_homewear', title:'圣诞夜 · 两个人的房间', desc:'街上都是灯饰，先輩把围巾分给你一半。', giftName:'圣诞蛋糕', giftFx:{ mood:12, favor:28, trust:4 }, dateText:'圣诞树的小灯一闪一闪，先輩把热可可推到你手边。', dateFx:{ favor:40, mood:10, trust:4 } }
  ];
  var FESTIVAL_OVERRIDE = null;
  function festivalDateKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
  function festivalForDate(d) {
    d = d || new Date();
    var mmdd = String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    var sn = seasonOf(d.getMonth()+1), def = null;
    for (var i=0;i<FESTIVAL_DEFS.length;i++) if (FESTIVAL_DEFS[i].dates.indexOf(mmdd) >= 0) { def = FESTIVAL_DEFS[i]; break; }
    return { def: def, seasonId: sn.id, seasonName: sn.name, dateKey: festivalDateKey(d), mmdd: mmdd };
  }
  function currentFestival() {
    if (FESTIVAL_OVERRIDE) { var dt = new Date(FESTIVAL_OVERRIDE + 'T12:00:00'); if (!isNaN(dt.getTime())) return festivalForDate(dt); }
    return festivalForDate(new Date());
  }
  function festivalState() {
    var f = currentFestival(), day = f.dateKey;
    if (!stats.festival || stats.festival.day !== day) stats.festival = { day: day, giftClaimed: false, dateDone: false, outfitDone: false, omikuji: null };
    if (typeof stats.festival.giftClaimed !== 'boolean') stats.festival.giftClaimed = false;
    if (typeof stats.festival.dateDone !== 'boolean') stats.festival.dateDone = false;
    if (typeof stats.festival.outfitDone !== 'boolean') stats.festival.outfitDone = false;
    return { f: f, s: stats.festival };
  }
  function festivalBriefText() {
    var fs = festivalState(), w = weatherFor(), f = fs.f.def;
    var head = fs.f.dateKey + ' · ' + fs.f.seasonName + ' · ' + w.name + ' ' + w.temp + '°C';
    return f ? (head + ' · ' + f.name + '：' + f.desc) : (head + ' · 今日无节日 · 天气小报：' + w.tip);
  }
  function festivalReward(fx, label, tag) {
    fx = fx || {}; var parts = [];
    if (fx.favor) { addFavor(fx.favor); parts.push('好感 +' + fx.favor); }
    if (fx.mood) { stats.mood = clampState((Number(stats.mood) || 0) + fx.mood); parts.push('心情 +' + fx.mood); }
    if (fx.trust) { stats.trust = Math.min(100, (Number(stats.trust) || 0) + fx.trust); parts.push('信赖 +' + fx.trust); }
    if (fx.possess) { stats.possess = Math.min(100, (Number(stats.possess) || 0) + fx.possess); parts.push('占有欲 +' + fx.possess); }
    if (fx.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + fx.desire); parts.push('性欲 +' + fx.desire); }
    stats.stateAt = Date.now(); save(LS.stats, stats);
    addLog(tag || 'FESTIVAL', label + '：' + parts.join(' · '));
    return parts.join(' · ');
  }
  function renderFestivalUI() {
    var fs = festivalState(), f = fs.f.def, st = fs.s;
    var line = festivalBriefText() + (f ? (st.giftClaimed ? ' · 赠礼已领取' : ' · 赠礼待领取') + (st.dateDone ? ' · 节日约会已完成' : '') : '');
    var mf = $('#mapFestival'); if (mf) mf.textContent = line;
    var box = $('#festivalBanner'); if (!box) return;
    box.style.display = 'block';
    var hint = $('#festivalHint'); if (hint) hint.textContent = fs.f.seasonName + (f ? ' · ' + f.name : ' · 无节日');
    var ht = $('#festivalText'); if (ht) ht.textContent = line;
    var titleEl = box.querySelector('.card-title h3'); if (titleEl) titleEl.textContent = f ? ('节日 · ' + f.title) : '季节与天气小报';
    var row = $('#festivalActions'); if (!row) return;
    if (!f) { row.innerHTML = ''; return; }
    row.innerHTML = '';
    function mk(id, label, disabled, cls) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ' + (cls || 'y'); b.id = id; b.textContent = label; b.disabled = !!disabled; b.setAttribute('data-festival', id); row.appendChild(b); return b;
    }
    mk('btnFestivalGift', st.giftClaimed ? '今日赠礼已领取' : ('领取' + f.giftName), st.giftClaimed, 'y');
    mk('btnFestivalDate', st.dateDone ? '今日节日约会已完成' : '开始节日约会', st.dateDone, 'y');
    mk('btnFestivalOutfit', st.outfitDone ? '已换上节日服装' : '换上节日服装', st.outfitDone, '');
    if (f.omikuji) mk('btnFestivalOmikuji', st.omikuji ? ('今日签：' + st.omikuji) : '初诣抽签', !!st.omikuji, '');
  }
  function claimFestivalGift() {
    var fs = festivalState(), f = fs.f.def, st = fs.s;
    if (!f) { toast('今天没有节日活动'); return { ok:false, error:'no_festival' }; }
    if (st.giftClaimed) { toast('今天的' + f.name + '赠礼已经领取过了'); return { ok:false, error:'claimed' }; }
    st.giftClaimed = true;
    var txt = '今天是' + f.name + '，先輩把「' + f.giftName + '」放到你手里：「……後輩、ありがとう。今日は特別な日だからね。」\n（节日赠礼：' + festivalReward(f.giftFx, '节日赠礼 · ' + f.giftName) + '）';
    refreshStats(); renderFestivalUI(); renderMapCard();
    showStory('节日赠礼 · ' + f.giftName, txt);
    return { ok:true, festival:f.id, gift:f.giftName, fx:f.giftFx };
  }
  function startFestivalDate() {
    var fs = festivalState(), f = fs.f.def, st = fs.s;
    if (!f) { toast('今天没有节日活动'); return { ok:false, error:'no_festival' }; }
    if (st.dateDone) { toast('今天的' + f.name + '约会已经完成了'); return { ok:false, error:'done' }; }
    st.dateDone = true;
    var txt = f.dateText + '\n（' + f.name + '限定约会：' + festivalReward(f.dateFx, '节日约会 · ' + f.name) + '）';
    stats.lastDateSummary = { at: Date.now(), festival: f.id, stops: [], reached: 0, done: true, names: f.name + '节日约会', active: true };
    refreshStats(); renderFestivalUI(); renderMapCard();
    showStory('节日约会 · ' + f.name, txt);
    return { ok:true, festival:f.id, fx:f.dateFx };
  }
  function festivalDress() {
    var fs = festivalState(), f = fs.f.def, st = fs.s;
    if (!f) { toast('今天没有节日活动'); return { ok:false, error:'no_festival' }; }
    changeAvatar(f.outfit, { source: '节日换装 · ' + f.name, fx: false });
    st.outfitDone = true; save(LS.stats, stats);
    addLog('FESTIVAL', '节日换装：' + f.name + ' → ' + outfitFullName(f.outfit));
    toast('已换上节日服装：' + outfitFullName(f.outfit));
    refreshStats(); renderFestivalUI();
    return { ok:true, outfit:f.outfit };
  }
  function festivalOmikuji() {
    var fs = festivalState(), f = fs.f.def, st = fs.s;
    if (!f || !f.omikuji) { toast('初诣期间才能抽签'); return { ok:false, error:'no_festival' }; }
    if (st.omikuji) { toast('今天的签已经抽过了：' + st.omikuji); return { ok:false, error:'done' }; }
    var pool = ['大吉','中吉','小吉','吉','末吉'];
    var luck = pool[wxHash32(st.day + '|omikuji') % pool.length];
    st.omikuji = luck;
    stats.mood = clampState((Number(stats.mood) || 0) + 4); save(LS.stats, stats);
    addLog('FESTIVAL', '初诣抽签：' + luck);
    refreshStats(); renderFestivalUI();
    showStory('初诣抽签 · ' + luck, '先輩摇着签筒，把写着「' + luck + '」的签递给你：「今年も、後輩にとって良い年でありますように。」\n（抽签奖励：心情 +4 · 今日运势：' + luck + '）');
    return { ok:true, luck:luck };
  }
  function bindFestival() {
    var box = $('#festivalBanner'); if (!box || box.__fbBound) return; box.__fbBound = true;
    box.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-festival]') : null;
      if (!b || b.disabled) return;
      var id = b.getAttribute('data-festival');
      if (id === 'btnFestivalGift') claimFestivalGift();
      else if (id === 'btnFestivalDate') startFestivalDate();
      else if (id === 'btnFestivalOutfit') festivalDress();
      else if (id === 'btnFestivalOmikuji') festivalOmikuji();
    });
  }

  /* ---- date 2.0: branches, score, memories, reroute, night escort ---- */
  var DATE_BRANCHES = [
    { id:'gentle', label:'温柔陪伴', score:12, fx:{ mood:2, trust:1 }, line:'你安静地陪在先輩身边，听她把话说完。先輩悄悄放慢了脚步。' },
    { id:'tease', label:'微甜调侃', score:10, fx:{ mood:3, desire:1 }, line:'你轻轻调侃先輩，她红着脸瞪了你一眼，却忍不住笑了。' },
    { id:'photo', label:'合影留念', score:11, fx:{ favor:2, possess:1 }, line:'你们在下一站前合了影，先輩把照片小心收进手机壳里。' }
  ];
  function dateMaybeReroute(nextId) {
    var d = stats.date; if (!d || !d.active) return nextId;
    var w = weatherFor(); if (['rain','storm','snow'].indexOf(w.id) < 0) return nextId;
    var loc = mapLocById(nextId); if (!loc || loc.indoor) return nextId;
    var stops = d.stops || [], visited = d.visited || [];
    var cands = (localMap && localMap.locations ? localMap.locations : []).filter(function (l) {
      return l && l.id && l.id !== nextId && stops.indexOf(l.id) < 0 && visited.indexOf(l.id) < 0 && (l.indoor || ['cafe','bookstore','arcade','ramen','shop','home'].indexOf(l.type) >= 0);
    });
    if (!cands.length) return nextId;
    var pick = cands[wxHash32(stops.join(',') + '|' + nextId + '|' + w.id) % cands.length];
    stops[Number(d.index) || 0] = pick.id; d.reroutes = (Number(d.reroutes) || 0) + 1;
    save(LS.stats, stats);
    addLog('DATE', '天气突变改道：' + loc.name + ' → ' + pick.name + '（' + w.name + '）');
    toast('天气突变，改道去室内「' + pick.name + '」');
    var bi = $('#dateBranchInfo'); if (bi) bi.textContent = '天气突变（' + w.name + '）：第 ' + ((Number(d.index)||0)+1) + ' 站从「' + loc.name + '」改道到「' + pick.name + '」';
    return pick.id;
  }
  function completeDateItinerary(loc, lastText, stops) {
    var d = stats.date;
    d.itineraryDone = true; d.doneAt = Date.now(); d.branchFor = -1;
    var nightEscort = (new Date().getHours() >= 19 || new Date().getHours() < 5);
    d.nightEscort = nightEscort;
    var branches = Array.isArray(d.branches) ? d.branches.filter(Boolean) : [];
    var reroutes = Number(d.reroutes) || 0;
    var score = 60 + ((stops || []).length) * 8 + branches.length * 6 + reroutes * 2 + (nightEscort ? 5 : 0) + branches.reduce(function (a, b) { var o = DATE_BRANCHES.filter(function (x) { return x.id === b.id; })[0]; return a + (o ? 4 : 0); }, 0);
    var rating = score >= 100 ? 'S' : score >= 90 ? 'A' : score >= 80 ? 'B' : 'C';
    addFavor(120);
    try { checkStageStory(); } catch (e) {}
    stats.mood = clampState((Number(stats.mood) || 0) + 10);
    stats.trust = Math.min(100, (Number(stats.trust) || 0) + 5);
    stats.possess = Math.min(100, (Number(stats.possess) || 0) + 3);
    stats.yen = (Number(stats.yen) || 0) + 400;
    var names = (stops || []).map(function (id) { var l = mapLocById(id); return l ? l.name : id; }).join(' → ');
    stats.lastDateSummary = { at: Date.now(), stops: (stops || []).slice(), reached: (stops || []).length, done: true, names: names, active: true, score: score, rating: rating, nightEscort: nightEscort, reroutes: reroutes, branches: branches.slice() };
    if (!Array.isArray(settings.memories)) settings.memories = [];
    var mem = '和先輩完成了一次 ' + (stops || []).length + ' 站约会行程：' + names;
    if (settings.memories.indexOf(mem) < 0) { settings.memories.push(mem); if (settings.memories.length > 30) settings.memories.shift(); save(LS.set, settings); }
    unlockAchievement('date_route');
    var finalText = lastText + '\n\n全部 ' + (stops || []).length + ' 站走完：' + names + '。先輩在最后一站回头看着你笑：「……今日は本当に楽しかった。また今度も、後輩の計画を聞かせてね。」\n（行程完成奖励：好感 +120 · 心情 +10 · 信赖 +5 · 占有欲 +3 · 零花钱 +400）' + '\n（约会评价：' + rating + ' · ' + score + ' 分 · 分支 ' + branches.length + ' 次 · 天气改道 ' + reroutes + ' 次 · ' + (nightEscort ? '夜间送回家' : '白天告别') + '）';
    showStory('行程完成 · 约会大成功', finalText);
    try { setLastActionResult('date', 'date', '约会完成', finalText); } catch (e) {}
    addLog('DATE', '约会行程全部完成：' + names + '（好感 +120 · 零花钱 +400 · 评价 ' + rating + ' / ' + score + ' 分）');
    toast('约会行程全部完成：好感 +120 · 零花钱 +400 · 评价 ' + rating);
    if (!Array.isArray(stats.dateMemories)) stats.dateMemories = [];
    var dmImg = (function () { try { var sc = currentLocationScene(); return sc ? sc.item.img : ''; } catch (e) { return ''; } })();
    var dm = { id: 'dm_' + Date.now(), at: Date.now(), date: festivalDateKey(), title: names, stops: (stops || []).slice(), names: names, rating: rating, score: score, branches: branches.slice(), reroutes: reroutes, nightEscort: nightEscort, outfit: currentAvatarId(), img: dmImg, text: finalText };
    stats.dateMemories.push(dm); if (stats.dateMemories.length > 30) stats.dateMemories.shift();
    try { commissionIncrement('date_finish', 1); } catch (e) {}
    save(LS.stats, stats); refreshStats(); renderMapCard();
    return dm;
  }
  function dateGoNextStop() {
    if (!stats.date || !stats.date.active) { toast('当前没有约会'); return; }
    if (!localMap) { toast('本地地图尚未建设'); return; }
    var stops = Array.isArray(stats.date.stops) ? stats.date.stops : [];
    var idx = Number(stats.date.index) || 0;
    var next = stops[idx];
    if (!next) { toast('行程已经全部走完'); return; }
    var rerouted = dateMaybeReroute(next);
    if (rerouted !== next) { stats.date.stops[idx] = rerouted; next = rerouted; renderMapCard(); }
    if (localMap.current === next) { onDateStopReached(next); renderMapCard(); return; }
    var path = mapFindPath(localMap.current, next);
    if (!path || path.length < 2) { toast('找不到通往下一站的路'); return; }
    mapMoveTo(path[1]);
  }
  function renderDateExtras() {
    var row = $('#dateBranchRow'), memEl = $('#dateMemories'), memLine = $('#dateMemoryLine'), info = $('#dateBranchInfo');
    var d = stats.date;
    if (row) {
      if (!d || !d.active || typeof d.branchFor !== 'number' || d.branchFor < 0 || (Array.isArray(d.branches) && d.branches[d.branchFor])) {
        row.style.display = 'none'; row.innerHTML = '';
      } else {
        row.style.display = 'flex'; row.innerHTML = '';
        var bi = document.createElement('div'); bi.className = 'eng-meta'; bi.textContent = '第 ' + (d.branchFor + 1) + ' 站分支（可选，不选也能继续）：'; row.appendChild(bi);
        DATE_BRANCHES.forEach(function (b) {
          var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn small ghost'; btn.setAttribute('data-date-branch', b.id); btn.textContent = b.label; row.appendChild(btn);
        });
      }
    }
    if (info && !(d && d.active)) info.textContent = '';
    var dsi = $('#dateSceneImg');
    if (dsi) {
      var scD = (d && d.active) ? currentLocationScene() : null;
      if (scD) { dsi.src = scD.item.img; dsi.alt = scD.item.name; dsi.style.display = 'block'; }
      else { dsi.style.display = 'none'; dsi.removeAttribute('src'); }
    }
    var mems = Array.isArray(stats.dateMemories) ? stats.dateMemories : [];
    if (memLine) memLine.textContent = '约会回忆相册：' + mems.length + ' 条' + (mems.length ? ' · 最近：' + mems[mems.length - 1].rating + '（' + mems[mems.length - 1].score + ' 分 · ' + (mems[mems.length - 1].title || '').slice(0, 26) + '）' : '');
    if (memEl) {
      memEl.innerHTML = '';
      mems.slice(-3).reverse().forEach(function (m) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ghost'; b.setAttribute('data-date-memory', m.id);
        if (m.img) { b.innerHTML = '<img src="' + m.img + '" alt="场景缩略图">' + '<span>' + m.rating + ' · ' + m.score + ' 分 · ' + String(m.title || '').slice(0, 22) + '</span>'; }
        else b.textContent = m.rating + ' · ' + m.score + ' 分 · ' + (m.title || '').slice(0, 22);
        b.addEventListener('click', function () { showStory('约会回忆 · ' + (m.title || ''), m.text || '', m.img || null); });
        memEl.appendChild(b);
      });
    }
  }
  function bindDate2() {
    var row = $('#dateBranchRow'); if (!row || row.__d2Bound) return; row.__d2Bound = true;
    row.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-date-branch]') : null;
      if (b) chooseDateBranch(b.getAttribute('data-date-branch'));
    });
  }
  function chooseDateBranch(id) {
    var d = stats.date; if (!d || !d.active || typeof d.branchFor !== 'number' || d.branchFor < 0) return { ok:false, error:'no_branch' };
    if (!Array.isArray(d.branches)) d.branches = [];
    if (d.branches[d.branchFor]) return { ok:false, error:'chosen' };
    var b = DATE_BRANCHES.filter(function (x) { return x.id === id; })[0] || DATE_BRANCHES[0];
    d.branches[d.branchFor] = { id: b.id, label: b.label };
    var st = [];
    if (b.fx.favor) { addFavor(b.fx.favor); st.push('好感 +' + b.fx.favor); }
    if (b.fx.mood) { stats.mood = clampState((Number(stats.mood) || 0) + b.fx.mood); st.push('心情 +' + b.fx.mood); }
    if (b.fx.trust) { stats.trust = Math.min(100, (Number(stats.trust) || 0) + b.fx.trust); st.push('信赖 +' + b.fx.trust); }
    if (b.fx.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + b.fx.desire); st.push('性欲 +' + b.fx.desire); }
    if (b.fx.possess) { stats.possess = Math.min(100, (Number(stats.possess) || 0) + b.fx.possess); st.push('占有欲 +' + b.fx.possess); }
    save(LS.stats, stats);
    addLog('DATE', '约会分支 · ' + b.label + '：' + st.join(' · '));
    refreshStats();
    showStory('约会分支 · ' + b.label, b.line + '\n（' + st.join(' · ') + '）');
    return { ok:true, branch:b.id, fx:b.fx };
  }

  /* ---- wishlist / gift codex ---- */
  function senpaiWishForToday() {
    var day = today();
    if (stats.wishOverride) { var og = giftById(stats.wishOverride); if (og) return { day: day, gift: og }; }
    var idx = wxHash32(day + '|wish') % GIFT_CATALOG.length;
    return { day: day, gift: GIFT_CATALOG[idx] };
  }
  function giftWishSend() {
    var w = senpaiWishForToday(); if (!w || !w.gift) return { ok:false, error:'no_wish' };
    if (stats.giftReturn && stats.giftReturn[today()]) { toast('今天的心愿回礼已经领过了'); return { ok:false, error:'done' }; }
    var b = buyGift(w.gift.id); if (!b || !b.ok) return b;
    var r = giveGift(w.gift.id); if (!r || !r.ok) return r;
    stats.giftReturn = stats.giftReturn || {};
    stats.giftReturn[today()] = { day: today(), id: w.gift.id, name: w.gift.name, at: Date.now() };
    addFavor(15); stats.trust = Math.min(100, (Number(stats.trust) || 0) + 2); save(LS.stats, stats);
    showStory('先輩的回礼 · ' + w.gift.name, '先輩把「' + w.gift.name + '」小心收好，从抽屉里拿出一枚手写书签递给你：「……後輩のためなら、お返しも本気で選ぶよ。」\n（心愿回礼：好感 +15 · 信赖 +2 · 回礼「手写书签」已记入今日）');
    addLog('GIFT', '心愿礼物「' + w.gift.name + '」达成 · 回礼：好感 +15 · 信赖 +2');
    refreshStats(); renderGiftCard();
    return { ok:true, wish:w.gift.id, returnItem:'手写书签', favor:15 };
  }
  function renderGiftExtras() {
    var w = senpaiWishForToday();
    var wl = $('#giftWishLine'), bl = $('#giftCodexLine'), btn = $('#btnGiftWish');
    var ret = stats.giftReturn && stats.giftReturn[today()] ? stats.giftReturn[today()] : null;
    if (wl && w) wl.textContent = '先輩今天的心愿礼物：' + w.gift.name + '（' + w.gift.price + ' 円 · ' + (GIFT_TAGS[w.gift.tag] || w.gift.tag) + '）' + (ret ? ' · 今日回礼已领取：' + ret.name : '');
    if (btn && w) { btn.disabled = !!ret; btn.textContent = ret ? '今日回礼已领取' : ('送心愿礼物 · ' + w.gift.name + '（' + w.gift.price + ' 円）'); }
    var cx = 0, gc = stats.giftCodex && typeof stats.giftCodex === 'object' ? stats.giftCodex : {};
    Object.keys(gc).forEach(function (k) { if ((Number(gc[k]) || 0) > 0) cx++; });
    if (bl) bl.textContent = '礼物图鉴：已收集 ' + cx + ' / ' + GIFT_CATALOG.length + ' 种 · 送出心愿礼物后先輩会回赠「手写书签」并追加好感 +15 / 信赖 +2';
  }
  function bindGiftWish() {
    var btn = $('#btnGiftWish'); if (!btn || btn.__gwBound) return; btn.__gwBound = true;
    btn.addEventListener('click', function () { if (btn.disabled) return; giftWishSend(); });
  }
  function setFestivalTestDate(ds) { FESTIVAL_OVERRIDE = ds || null; try { renderFestivalUI(); renderMapCard(); } catch (e) {} return currentFestival().def ? currentFestival().def.id : null; }

  /* ---- chat <-> activities linkage ---- */
  function chatContextSummary() {
    var loc = mapCurrent(), parts = [];
    parts.push('地点：' + (loc ? loc.name : '未知'));
    if (stats.ongoing) {
      var rem = Math.max(0, Math.ceil(((Number(stats.ongoing.endsAt) || 0) - Date.now()) / 60000));
      parts.push('进行中：' + stats.ongoing.label + (rem > 0 ? '（还剩 ' + rem + ' 分）' : ''));
    } else parts.push('活动：' + activityDisplayName(stats.activity));
    parts.push('服装：' + outfitFullName(currentAvatarId()));
    parts.push('关系：' + routeLabel());
    if (stats.date && stats.date.active) parts.push('约会中 ' + (Number(stats.date.index) || 0) + '/' + ((stats.date.stops || []).length) + ' 站');
    var f = currentFestival().def; if (f) parts.push('节日：' + f.name);
    parts.push('心情 ' + Math.round(Number(stats.mood) || 0) + ' · 性欲 ' + Math.round(Number(stats.desire) || 0));
    return parts.join(' · ');
  }
  function chatRecommendedActivity() {
    var loc = mapCurrent(), type = loc ? loc.type : 'default';
    var mapDefs = {
      home: { id: 'chat_home', label: '一起喝红茶', activity: '喝红茶' },
      apartment: { id: 'chat_home', label: '一起喝红茶', activity: '喝红茶' },
      cafe: { id: 'chat_cafe', label: '一起品红茶', activity: '喝红茶' },
      arcade: { id: 'chat_arcade', label: '一起打音游', activity: '打音游' },
      park: { id: 'chat_park', label: '一起在公园散步', activity: '晒太阳' },
      onsen: { id: 'chat_onsen', label: '一起泡温泉', activity: '和后辈泡温泉' },
      gym: { id: 'chat_gym', label: '一起健身', activity: '健身' },
      bookstore: { id: 'chat_book', label: '一起看书', activity: '听音乐' },
      ramen: { id: 'chat_ramen', label: '一起吃拉面', activity: '吃拉面' }
    };
    return mapDefs[type] || { id: 'chat_walk', label: '一起散步', activity: '胡思乱想' };
  }
  function renderChatContext() {
    try {
      var bar = $('#chatContextBar'), chips = $('#chatCtxChips'), feed = $('#chatEventFeed');
      if (bar) bar.textContent = chatContextSummary();
      if (chips) {
        var items = [], loc = mapCurrent();
        items.push({ id: 'ask', label: loc ? ('问问她在' + loc.name + '做什么') : '问问她在做什么' });
        items.push({ id: 'outfit', label: '夸今天的服装' });
        if (homewearEquipped() && settings.sexAllowed !== false) items.push({ id: 'zip', label: '提一下连体衣拉链' });
        if (stats.ongoing) items.push({ id: 'join', label: '陪她继续' + stats.ongoing.label });
        else items.push({ id: 'invite', label: '邀请' + chatRecommendedActivity().label });
        if (stats.date && stats.date.active) items.push({ id: 'date', label: '约会还开心吗？' });
        var f = currentFestival().def; if (f) items.push({ id: 'festival', label: f.name + '快乐！' });
        items.push({ id: 'where', label: '先輩现在在哪？' });
        chips.innerHTML = '';
        items.slice(0, 6).forEach(function (it) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'chat-ctx-chip'; b.setAttribute('data-chat-ctx', it.id); b.textContent = it.label; chips.appendChild(b);
        });
      }
      if (feed) {
        var evs = [];
        if (stats.ongoing) evs.push('进行中：' + stats.ongoing.label + (stats.ongoing.source ? '（' + stats.ongoing.source + '）' : ''));
        if (stats.lastLocationEvent) evs.push('地点行动：' + stats.lastLocationEvent);
        if (stats.lastGift) evs.push('礼物：' + stats.lastGift.name);
        if (stats.lastDateSummary && stats.lastDateSummary.names) evs.push('约会：' + stats.lastDateSummary.names + (stats.lastDateSummary.done ? '（已完成 ' + (stats.lastDateSummary.rating || '') + '）' : ''));
        if (stats.lastAutoAction && stats.lastAutoAction.text) evs.push('自主行动：' + stats.lastAutoAction.activity);
        if (stats.lastDialogue && stats.lastDialogue.title) evs.push('对话：' + stats.lastDialogue.title);
        if (!evs.length) evs.push('暂无，试试上面的情境短语，或去一般行动 / 地图逛逛');
        feed.innerHTML = '<b>最近活动</b> · ' + evs.slice(0, 3).map(function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }).join(' · ');
      }
    } catch (e) {}
  }
  function pushContextChat(userText, botJp, botZh) {
    chat.push({ who: 'user', jp: userText });
    chat.push({ who: 'bot', jp: botJp, zh: botZh, card: '先輩本体', ctx: true, at: Date.now() });
    try { persistChat(); } catch (e) {}
    try { renderChat(); } catch (e) {}
    try { updateSenpaiState('', true); } catch (e) {}
    try { vnSayChat('先輩', botJp, botZh); } catch (e) {}
    try { addLog('CHAT', '情境对话：' + userText + ' → ' + botJp); } catch (e) {}
    return true;
  }
  function chatBoostOngoing() {
    var og = stats.ongoing; if (!og) return false;
    var now = Date.now();
    og.endsAt = Math.max(now + 15000, (Number(og.endsAt) || now) - 45000);
    stats.mood = clampState((Number(stats.mood) || 0) + 1);
    stats.trust = Math.min(100, (Number(stats.trust) || 0) + 1);
    stats.lastChatBoost = { at: now, label: og.label };
    save(LS.stats, stats);
    try { addLog('CHAT', '聊天陪伴当前活动「' + og.label + '」：剩余时间 -45 秒 · 心情 +1 · 信赖 +1'); } catch (e) {}
    return true;
  }
  function handleChatContextAction(id) {
    var loc = mapCurrent(), locName = loc ? loc.name : '街上';
    var f = currentFestival().def;
    if (id === 'ask') {
      var og = stats.ongoing;
      var jp = og ? ('今は' + (og.activity || og.label) + '中だよ。後輩も一緒にどう？') : ('今は' + locName + 'で' + activityDisplayName(stats.activity) + 'してるよ。');
      var zh = og ? ('现在正在' + og.label + '哦。后辈也一起吧？') : ('现在在' + locName + activityDisplayName(stats.activity) + '哦。');
      pushContextChat('先輩、今何してる？', jp, zh);
      addFavor(1); refreshStats();
      return { ok: true, action: id, mode: og ? 'ongoing' : 'activity' };
    }
    if (id === 'outfit') {
      var on = outfitFullName(currentAvatarId());
      pushContextChat('先輩、その服装すごく似合ってるね。', '……本当？後輩にそう言われると、ちょっと照れるな。', '……真的吗？被后辈这样夸，有点不好意思呢。');
      addFavor(4); stats.mood = clampState((Number(stats.mood) || 0) + 3); save(LS.stats, stats);
      try { addLog('CHAT', '夸服装（' + on + '）：好感 +4 · 心情 +3'); } catch (e) {}
      refreshStats(); return { ok: true, action: id, outfit: on };
    }
    if (id === 'invite') {
      var rec = chatRecommendedActivity();
      pushContextChat('先輩、' + rec.label + '？', '……いいよ。後輩と一緒なら、何だって楽しいよ。', '……好啊。只要和后辈一起，做什么都开心。');
      try { startOngoingActivity({ id: rec.id, label: rec.label, activity: rec.activity, durationMin: 15, perMin: { mood: 0.3, trust: 0.25, possess: 0.1, energy: -0.05 }, source: '聊天邀请' }); } catch (e) {}
      refreshStats(); return { ok: true, action: id, activity: rec.activity, label: rec.label };
    }
    if (id === 'join') {
      if (!stats.ongoing) return handleChatContextAction('invite');
      var lab = stats.ongoing.label;
      pushContextChat('先輩、そのまま続けよう。', 'うん、後輩がそばにいると、もっと楽しいよ。', '嗯，后辈在身边的话，会更开心哦。');
      chatBoostOngoing(); refreshStats(); return { ok: true, action: id, label: lab };
    }
    if (id === 'date') {
      var d = stats.date;
      if (!d || !d.active) {
        pushContextChat('先輩、また今度デートしようね。', '……うん、楽しみにしてる。', '……嗯，我很期待。');
        addFavor(2); refreshStats(); return { ok: true, action: id, active: false };
      }
      pushContextChat('先輩、デート楽しい？', '……あたりまえでしょ。後輩と一緒なんだから。', '……那还用说。因为是和后辈一起嘛。');
      addFavor(3); stats.mood = clampState((Number(stats.mood) || 0) + 2); save(LS.stats, stats);
      refreshStats(); return { ok: true, action: id, active: true };
    }
    if (id === 'festival') {
      if (!f) return { ok: false, action: id, error: 'no_festival' };
      pushContextChat(f.name + 'おめでとう、先輩！', '……ありがとう、後輩。一緒に過ごせて嬉しいよ。', '……谢谢，后辈。能一起度过很开心。');
      addFavor(3); stats.mood = clampState((Number(stats.mood) || 0) + 3); save(LS.stats, stats);
      refreshStats(); return { ok: true, action: id, festival: f.id };
    }
    if (id === 'zip') {
      if (!homewearEquipped()) return { ok:false, action:id, error:'no_homewear' };
      pushContextChat('先輩、その連体衣の拉链……', '……っ、後輩、急にそんなこと言うなんて。……今はダメ。あとでね？', '……唔，后辈突然说这种话。……现在不行哦，等会儿再说？');
      var ev = null; try { ev = maybeHomewearFantasy('chat'); } catch (e) {}
      refreshStats(); return { ok:true, action:id, fantasy: ev ? ev.id : null };
    }
    if (id === 'where') {
      pushContextChat('先輩、今どこにいるの？', '今は' + locName + 'にいるよ。後輩はどこ？', '现在在' + locName + '哦。后辈在哪里？');
      refreshStats(); return { ok: true, action: id, location: locName };
    }
    return { ok: false, error: 'unknown' };
  }
  function bindChatContext() {
    var chips = $('#chatCtxChips'); if (!chips || chips.__ccBound) return; chips.__ccBound = true;
    chips.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-chat-ctx]') : null;
      if (b) handleChatContextAction(b.getAttribute('data-chat-ctx'));
    });
  }
  /* ---- 3.7.0 outfits: homewear zip fantasies & beach bikini ---- */
  function homewearEquipped() { return /_homewear$/.test(currentAvatarId()); }
  var HOMEWEAR_FANTASIES = [
    { id: 'zip_sex', who: '宅家连体衣 · 幻想', fx: { desire: 8, possess: 3, mood: 2 }, text: '先輩穿着宅家连体衣蜷在沙发上，前襟拉链松开了一小截，里面什么都没穿。她忽然把脸埋进靠垫，声音闷闷的：「……後輩、今の私、変なこと考えてたの。この服、下着つけてないから……後輩が前から一気に拉链拉到底して、そのまま私と……って。」\n（宅家连体衣幻想：幻想后辈从前面一下拉开拉链与自己做爱；性欲 +8 · 占有欲 +3 · 心情 +2）' },
    { id: 'zip_paizuri', who: '宅家连体衣 · 幻想', fx: { desire: 10, possess: 2, mood: 3 }, text: '先輩低头拽了拽连体衣的领口拉链，偷偷看了你一眼，小声嘀咕：「……後輩が疲れてる日は、私が拉链を下ろしてあげる。その、胸の間で……してあげるね？」\n（宅家连体衣幻想：幻想自己拉开拉链给后辈乳交；性欲 +10 · 占有欲 +2 · 心情 +3）' }
  ];
  function maybeHomewearFantasy(reason) {
    if (!homewearEquipped()) return null;
    if (settings.sexAllowed === false) return null;
    var now = Date.now(), cd = 8 * 60 * 1000;
    if (stats.homewearFantasyAt && now - Number(stats.homewearFantasyAt) < cd) return null;
    var cur = mapCurrent(), type = cur ? cur.type : '';
    if (type && ['home', 'apartment'].indexOf(type) < 0) return null;
    var n = (Number(stats.homewearFantasyCount) || 0) + 1;
    var ev = HOMEWEAR_FANTASIES[(n - 1) % HOMEWEAR_FANTASIES.length];
    stats.homewearFantasyCount = n;
    stats.homewearFantasyAt = now;
    stats.desire = clampDesire((Number(stats.desire) || 0) + ev.fx.desire);
    stats.possess = Math.min(100, (Number(stats.possess) || 0) + ev.fx.possess);
    stats.mood = clampState((Number(stats.mood) || 0) + ev.fx.mood);
    stats.lastOutfitFantasy = { id: ev.id, reason: reason || 'auto', at: now };
    save(LS.stats, stats);
    try { addLog('OUTFIT', '宅家连体衣幻想（' + (reason || 'auto') + '）· ' + ev.id + '：性欲 +' + ev.fx.desire + ' · 占有欲 +' + ev.fx.possess + ' · 心情 +' + ev.fx.mood); } catch (e) {}
    try { showStory(ev.who, ev.text); } catch (e) {}
    try { refreshStats(); } catch (e) {}
    return { id: ev.id, fx: ev.fx, text: ev.text };
  }
  /* ============================================================
   *  3.8.0: Desire tiers, instant vs ongoing actions, orgasm/rest/casual
   * ============================================================ */
  Object.keys(GENERAL_ACTIONS).forEach(function (k) { GENERAL_ACTIONS[k].mode = 'instant'; });
  Object.keys(LOCATION_ACTIONS).forEach(function (k) { LOCATION_ACTIONS[k].forEach(function (a) { a.mode = 'instant'; }); });
  var INTIMATE_ACTIONS = {
    chest_play: { id: 'chest_play', label: '把玩胸部', mode: 'ongoing', tier: 100, durationMin: 10, perMin: { desire: 1.2, mood: 0.3, possess: 0.2 }, desc: '持续揉抚胸部，慢慢把先輩的呼吸弄乱' },
    nipple_play: { id: 'nipple_play', label: '逗弄乳头', mode: 'ongoing', tier: 100, durationMin: 10, perMin: { desire: 1.5, mood: 0.4, possess: 0.2 }, desc: '指尖轻轻逗弄乳头，持续刺激' },
    hip_knead: { id: 'hip_knead', label: '揉捏臀部', mode: 'ongoing', tier: 100, durationMin: 10, perMin: { desire: 1.1, mood: 0.3, possess: 0.2 }, desc: '隔着衣服揉捏臀部，持续施压' },
    vulva_caress: { id: 'vulva_caress', label: '爱抚阴部', mode: 'ongoing', tier: 150, durationMin: 10, perMin: { desire: 1.8, mood: 0.5, possess: 0.3 }, desc: '持续爱抚阴部；性欲超过 200 时可能让先輩高潮' },
    gentle_caress: { id: 'gentle_caress', label: '轻柔爱抚', mode: 'ongoing', tier: 0, durationMin: 5, perMin: { desire: 0.2, mood: 0.4, trust: 0.2 }, desc: '高潮中或休息时也可以继续的轻柔触碰' }
  };
  function lustPlayState() {
    if (!stats.lustPlay || typeof stats.lustPlay !== 'object') stats.lustPlay = { instantUnlocked: false, unlockedAt: 0, state: 'idle', orgasms: 0, orgasmUntil: 0, restUntil: 0, activeAction: null, startedAt: 0, pleadedAt: 0, declinedAt: 0, lastOrgasmAt: 0, restStartedAt: 0, restDurationMs: 0 };
    var lp = stats.lustPlay;
    if (typeof lp.instantUnlocked !== 'boolean') lp.instantUnlocked = false;
    if (typeof lp.state !== 'string') lp.state = 'idle';
    return lp;
  }
  function lustTier() { var d = Number(stats.desire) || 0; return d > 200 ? 3 : d > 150 ? 2 : d > 100 ? 1 : 0; }
  function lustUnlockedActions(now) {
    if (!sexAllowedNow()) return [];
    var lp = lustPlayState(), d = Number(stats.desire) || 0, list = [];
    var resting = lp.state === 'orgasming' || lp.state === 'resting';
    if (resting) { list.push(INTIMATE_ACTIONS.gentle_caress); return list; }
    if (lp.state === 'pleading') return list;
    if (!lp.instantUnlocked) return list;
    if (d > 100) list.push(INTIMATE_ACTIONS.chest_play, INTIMATE_ACTIONS.nipple_play, INTIMATE_ACTIONS.hip_knead);
    if (d > 150) list.push(INTIMATE_ACTIONS.vulva_caress);
    return list;
  }
  function lustOnSensitiveTouch(kind) {
    var lp = lustPlayState();
    if (!sexAllowedNow()) return null;
    if ((Number(stats.desire) || 0) <= 100) return null;
    if (lp.instantUnlocked) return { already: true };
    lp.instantUnlocked = true; lp.unlockedAt = Date.now(); lp.unlockKind = kind || 'touch'; lp.state = 'idle';
    stats.lustPlayTouch = { at: Date.now(), kind: kind || 'touch' };
    save(LS.stats, stats);
    addLog('LUST', '性欲超过 100 后敏感带被触碰（' + (kind || 'touch') + '）→ 解锁持续爱抚：把玩胸部 / 逗弄乳头 / 揉捏臀部');
    try { toast('解锁持续爱抚：把玩胸部 / 逗弄乳头 / 揉捏臀部'); } catch (e) {}
    try { refreshStats(); } catch (e) {}
    return { unlocked: true, actions: ['chest_play', 'nipple_play', 'hip_knead'] };
  }
  function lustStart(id) {
    if (!sexAllowedNow()) { toast('不可以色色！先輩把成人内容收起来了'); return { ok: false, error: 'sex_off' }; }
    if (activeCard().id !== 'senpai') return { ok: false, error: 'card' };
    if (stats.sex && stats.sex.active) return { ok: false, error: 'in_sex' };
    var lp = lustPlayState(), now = Date.now(), a = INTIMATE_ACTIONS[id];
    if (!a) return { ok: false, error: 'unknown' };
    if (lp.state === 'orgasming' && now < lp.orgasmUntil && id !== 'gentle_caress') return { ok: false, error: 'orgasm_only_gentle' };
    if (lp.state === 'resting' && now < lp.restUntil && id !== 'gentle_caress') return { ok: false, error: 'rest_only_gentle' };
    if (lp.state === 'pleading') return { ok: false, error: 'awaiting_response' };
    if (id !== 'gentle_caress') {
      if (!lp.instantUnlocked) return { ok: false, error: 'locked_instant_required' };
      if ((Number(stats.desire) || 0) <= a.tier) return { ok: false, error: 'locked_desire', need: a.tier };
    }
    lp.activeAction = id; lp.startedAt = now;
    try { startOngoingActivity({ id: 'lust_' + id, label: '持续爱抚 · ' + a.label, activity: '被后辈爱抚', durationMin: a.durationMin, perMin: a.perMin, source: '持续爱抚' }); } catch (e) {}
    addLog('LUST', '开始持续行动：' + a.label + '（' + a.durationMin + ' 分钟，性欲 ' + Math.round(Number(stats.desire) || 0) + '）');
    var org = null;
    if (id === 'vulva_caress' && (Number(stats.desire) || 0) > 200) org = lustTryOrgasm(false);
    save(LS.stats, stats); refreshStats();
    return { ok: true, action: id, mode: 'ongoing', durationMin: a.durationMin, orgasm: org };
  }
  function lustTryOrgasm(force) {
    var lp = lustPlayState(), now = Date.now();
    if (!sexAllowedNow()) return null;
    if ((Number(stats.desire) || 0) <= 200 && !force) return null;
    if (lp.state === 'orgasming' || lp.state === 'resting' || lp.state === 'pleading') return null;
    var roll = wxHash32(String(lp.orgasms || 0) + '|' + today() + '|' + Math.floor(now / 1000)) % 100;
    if (!force && roll >= 55) return null;
    lp.state = 'orgasming'; lp.orgasmUntil = now + 10000; lp.orgasms = (Number(lp.orgasms) || 0) + 1; lp.lastOrgasmAt = now;
    stats.desire = clampDesire(Math.max(150, (Number(stats.desire) || 0) - 40));
    stats.lastOrgasm = { at: now, until: lp.orgasmUntil, count: lp.orgasms };
    save(LS.stats, stats);
    addLog('LUST', '先輩高潮了（第 ' + lp.orgasms + ' 次）：高潮持续 10 秒，之后需要休息 30 秒～1 分钟；期间可以继续轻柔爱抚');
    try { toast('先輩高潮了… 10 秒后会进入余韵休息'); } catch (e) {}
    scheduleLustTick(); startLustCountdown(); refreshStats();
    return { ok: true, orgasm: true, until: lp.orgasmUntil, orgasms: lp.orgasms };
  }
  function scheduleLustTick() {
    var lp = lustPlayState(), now = Date.now(), delay = 0;
    if (lp.state === 'orgasming') delay = Math.max(50, lp.orgasmUntil - now + 60);
    else if (lp.state === 'resting') delay = Math.max(50, lp.restUntil - now + 60);
    if (!delay) return;
    if (scheduleLustTick._t) clearTimeout(scheduleLustTick._t);
    scheduleLustTick._t = setTimeout(function () { scheduleLustTick._t = null; try { lustTick(Date.now()); } catch (e) {} }, Math.min(delay, 60000));
  }
  function lustTick(now, forcePlead) {
    now = Number(now) || Date.now();
    var lp = lustPlayState();
    if (!sexAllowedNow()) return lp.state;
    if (lp.state === 'orgasming' && now >= lp.orgasmUntil) {
      var rest = 30000 + (wxHash32(String(lp.orgasms) + '|rest') % 30001);
      lp.state = 'resting'; lp.restUntil = now + rest; lp.restStartedAt = now; lp.restDurationMs = rest;
      addLog('LUST', '高潮结束，先輩进入余韵休息 ' + Math.round(rest / 1000) + ' 秒（可继续轻柔爱抚）');
      save(LS.stats, stats); scheduleLustTick(); startLustCountdown(); try { refreshStats(); } catch (e) {}
      return lp.state;
    }
    if (lp.state === 'resting' && now >= lp.restUntil) {
      var roll = wxHash32(String(lp.orgasms) + '|' + today() + '|plead') % 100;
      var plead = !!forcePlead || roll < 65;
      if (plead) {
        lp.state = 'pleading'; lp.pleadedAt = now;
        addLog('LUST', '休息完毕：先輩犹豫着希望后辈继续往下做…');
        try { toast('先輩休息好了… 她好像还想要后辈继续往下做'); } catch (e) {}
      } else {
        lp.state = 'idle'; lp.activeAction = null;
        addLog('LUST', '休息完毕：先輩红着脸整理好衣服，今天先到这里…');
      }
      save(LS.stats, stats); try { refreshStats(); } catch (e) {}
      return lp.state;
    }
    return lp.state;
  }
  function lustRespondContinue(agree) {
    var lp = lustPlayState();
    if (lp.state !== 'pleading') return { ok: false, error: 'not_pleading' };
    if (agree) {
      if (!sexAllowedNow()) return { ok: false, error: 'sex_off' };
      lp.state = 'idle'; lp.activeAction = null; save(LS.stats, stats);
      var cur = mapCurrent(), placeName = cur ? cur.name : '私密房间';
      var ok = false;
      try { ok = startSexEvent({ casual: true, placeName: placeName }) !== false; } catch (e) { ok = false; }
      if (ok) { addLog('LUST', '后辈同意了先輩的请求 → 进入意外缠绵（' + placeName + '）'); try { toast('意乱情迷… 进入意外缠绵'); } catch (e) {} }
      refreshStats();
      return { ok: !!ok, action: 'continue', sexActive: !!(stats.sex && stats.sex.active) };
    }
    lp.state = 'idle'; lp.activeAction = null; lp.declinedAt = Date.now();
    stats.mood = clampState((Number(stats.mood) || 0) - 2);
    save(LS.stats, stats);
    addLog('LUST', '后辈让先輩先休息：先輩有点害羞地拉好衣服（心情 -2）');
    refreshStats();
    return { ok: true, action: 'decline' };
  }
  function renderLustProgression() {
    try {
      var card = $('#lustProgressCard'); if (!card) return;
      var lp = lustPlayState(), now = Date.now(), d = Math.round(Number(stats.desire) || 0);
      var show = sexAllowedNow() && activeCard().id === 'senpai' && !(stats.sex && stats.sex.active) && (d > 100 || lp.instantUnlocked || lp.state !== 'idle');
      card.style.display = show ? 'block' : 'none';
      if (!show) return;
      var title = $('#lpTitle'), text = $('#lpText'), acts = $('#lpActions'), status = $('#lpStatus');
      if (title) title.textContent = '性欲阶段 · ' + (d > 200 ? '200+ 临界' : d > 150 ? '150+ 深处' : d > 100 ? '100+ 燥热' : '余韵');
      var t = '';
      if (lp.state === 'orgasming') t = '先輩正在高潮中… 剩余 ' + Math.max(0, Math.ceil((lp.orgasmUntil - now) / 1000)) + ' 秒（10 秒高潮）；期间可继续轻柔爱抚。';
      else if (lp.state === 'resting') t = '高潮后的余韵休息… 剩余 ' + Math.max(0, Math.ceil((lp.restUntil - now) / 1000)) + ' 秒；期间可以继续轻柔爱抚，等先輩缓过来。';
      else if (lp.state === 'pleading') t = '休息完毕——先輩红着脸、欲言又止地看着你，希望后辈继续往下做。';
      else if (!lp.instantUnlocked) t = '性欲已超过 100。下一次用「即刻行动」触碰先輩的敏感部位，就会解锁持续爱抚（把玩胸部 / 逗弄乳头 / 揉捏臀部）。';
      else t = '已解锁持续爱抚：把玩胸部 / 逗弄乳头 / 揉捏臀部' + (d > 150 ? ' · 爱抚阴部' : '（性欲超过 150 解锁爱抚阴部）') + '。' + (d > 200 ? ' 性欲已超过 200，爱抚阴部可能让先輩高潮。' : '');
      if (text) text.textContent = t;
      if (status) status.textContent = '持续行动：' + (lp.activeAction && INTIMATE_ACTIONS[lp.activeAction] ? INTIMATE_ACTIONS[lp.activeAction].label : '无') + ' · 已高潮 ' + (Number(lp.orgasms) || 0) + ' 次 · 持续行动按分钟累积效果';
      if (acts) {
        acts.innerHTML = '';
        function btn(id, label, disabled, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ' + (cls || 'y'); b.textContent = label; b.disabled = !!disabled; b.setAttribute('data-lust-action', id); acts.appendChild(b); return b; }
        if (lp.state === 'pleading') {
          btn('lpYes', '同意，继续往下做', false, 'y');
          btn('lpNo', '先让她休息', false, '');
        } else if (lp.state === 'orgasming' || lp.state === 'resting') {
          var gc = INTIMATE_ACTIONS.gentle_caress;
          btn('gentle_caress', gc.label + ' · 持续 ' + gc.durationMin + ' 分', false, 'y');
        } else if (lp.instantUnlocked) {
          var list = lustUnlockedActions(now);
          list.forEach(function (a) { btn(a.id, a.label + ' · 持续 ' + a.durationMin + ' 分', false, 'y'); });
          if (d <= 150) { var lock = document.createElement('span'); lock.className = 'eng-meta'; lock.textContent = '性欲超过 150 解锁：爱抚阴部'; acts.appendChild(lock); }
        } else {
          var h2 = document.createElement('span'); h2.className = 'eng-meta'; h2.textContent = '先用下方「即刻行动 · 碰胸口 / 摸臀 / 摸大腿 / 碰腿间」触碰敏感部位来解锁'; acts.appendChild(h2);
        }
      }
    } catch (e) {}
  }
  function bindLustProgression() {
    var acts = $('#lpActions'); if (!acts || acts.__lpBound) return; acts.__lpBound = true;
    acts.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-lust-action]') : null;
      if (!b || b.disabled) return;
      var id = b.getAttribute('data-lust-action');
      if (id === 'lpYes') lustRespondContinue(true);
      else if (id === 'lpNo') lustRespondContinue(false);
      else lustStart(id);
    });
  }
  // 数据层强制口径：一般行动与地点行动一律即刻，不携带持续时间/每分效果字段
  Object.keys(GENERAL_ACTIONS).forEach(function (k) { GENERAL_ACTIONS[k].mode = 'instant'; delete GENERAL_ACTIONS[k].durationMin; delete GENERAL_ACTIONS[k].perMin; delete GENERAL_ACTIONS[k].endsAt; });
  Object.keys(LOCATION_ACTIONS).forEach(function (t) { (LOCATION_ACTIONS[t] || []).forEach(function (a) { a.mode = 'instant'; delete a.durationMin; delete a.perMin; delete a.endsAt; }); });
  function actionModeMap() {
    var out = { general: {}, location: {}, intimate: {} };
    Object.keys(GENERAL_ACTIONS).forEach(function (k) { out.general[k] = GENERAL_ACTIONS[k].mode || 'instant'; });
    Object.keys(LOCATION_ACTIONS).forEach(function (k) { out.location[k] = {}; LOCATION_ACTIONS[k].forEach(function (a) { out.location[k][a.id] = a.mode || 'instant'; }); });
    Object.keys(INTIMATE_ACTIONS).forEach(function (k) { out.intimate[k] = INTIMATE_ACTIONS[k].mode; });
    return out;
  }
  /* ============================================================
   *  3.9.0: model health check, save/map export-import, lust polish
   * ============================================================ */
  function startLustCountdown() {
    if (startLustCountdown._t) clearInterval(startLustCountdown._t);
    startLustCountdown._t = setInterval(function () {
      var lp = lustPlayState();
      if (!sexAllowedNow()) { clearInterval(startLustCountdown._t); startLustCountdown._t = null; return; }
      if (lp.state === 'orgasming' || lp.state === 'resting') renderLustProgression();
      else { clearInterval(startLustCountdown._t); startLustCountdown._t = null; renderLustProgression(); }
    }, 500);
  }
  function modelHealthCheck() {
    var base = aiNormBase(settings.aiBase || ''), key = aiNormKey(settings.aiKey || ''), model = settings.aiModel || DEFAULT_SETTINGS.aiModel;
    var el = $('#modelHealthResult');
    if (el) el.textContent = '健康检查中…（正在请求 ' + (model || '模型') + '）';
    return new Promise(function (resolve) {
      if (!base) { if (el) el.textContent = '健康检查失败：缺少 Base URL'; resolve({ ok: false, error: 'no_base' }); return; }
      var url = /\/chat\/completions$/i.test(base) ? base : base.replace(/\/+$/, '') + '/chat/completions';
      var localBase = /^(?:https?:\/\/)?(?:127\.0\.0\.1|localhost|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/i.test(base);
      var apiKey = key || (localBase ? 'local' : '');
      var t0 = Date.now();
      postJson(url, apiKey, { model: model, messages: [{ role: 'user', content: 'ping' }], max_tokens: 8, temperature: 0 }, function (status, text) {
        var ms = Date.now() - t0, ok = status === 200, modelOut = model, err = '';
        if (ok) { try { var j = JSON.parse(text); if (j && j.model) modelOut = j.model; } catch (e) {} }
        else err = status === 401 || status === 403 ? 'Key 未授权 / 无效' : status === 404 ? 'Base URL 或模型不存在' : status === -2 ? '请求超时' : status < 0 ? '网络错误：域名、TLS 或连接问题' : ('HTTP ' + status);
        var h = { at: Date.now(), ok: ok, status: status, latencyMs: ms, model: modelOut, error: err };
        settings.lastHealth = h; settings.lastHealthAt = h.at; save(LS.set, settings);
        try { addLog('MODEL', '健康检查 ' + (ok ? '成功' : '失败') + '：延迟 ' + ms + ' ms · ' + modelOut + (ok ? '' : ' · ' + err)); } catch (e) {}
        if (el) el.textContent = ok ? ('健康检查通过：延迟 ' + ms + ' ms · 模型 ' + modelOut + ' · 模式 ' + (settings.modelMode || 'local')) : ('健康检查失败：' + err + '（' + ms + ' ms · ' + modelOut + '）');
        resolve(h);
      });
    });
  }
  function sanitizeSettingsForExport() {
    var s = JSON.parse(JSON.stringify(settings || {}));
    s.aiKey = '';
    if (Array.isArray(s.providers)) s.providers = s.providers.map(function (p) { var q = Object.assign({}, p); q.key = ''; return q; });
    if (s.lastHealth) delete s.lastHealth;
    return s;
  }
  var SAVE_BACKUP_KEY = 'yjsp.backups.v1', SAVE_BACKUP_MAX = 5, SAVE_BACKUP_AUTO_DAY = 'yjsp.backup.autoDay';
  function savePayloadObject() {
    var data = { format: 'yjsp-save-v1', version: APP_VERSION, exportedAt: Date.now(), settings: sanitizeSettingsForExport(), stats: JSON.parse(JSON.stringify(stats || {})), chat: JSON.parse(JSON.stringify(chat || [])), codex: (function () { try { return load(LS.codex, {}); } catch (e) { return {}; } })() };
    return data;
  }
  function listSaveBackups() {
    try {
      var arr = JSON.parse(localStorage.getItem(SAVE_BACKUP_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (b) { return b && typeof b === 'object' && b.payload && b.payload.format === 'yjsp-save-v1'; }).slice(0, SAVE_BACKUP_MAX);
    } catch (e) { return []; }
  }
  function writeSaveBackups(list) {
    try { localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify((list || []).slice(0, SAVE_BACKUP_MAX))); return true; } catch (e) { try { addLog('SAVE', '备份写入失败：' + (e && e.message || e)); } catch (x) {} return false; }
  }
  function createSaveBackup(reason) {
    var payload = savePayloadObject();
    var chars = 0; try { chars = JSON.stringify(payload).length; } catch (e) {}
    var entry = { at: Date.now(), reason: String(reason || '手动备份'), version: APP_VERSION, chars: chars, payload: payload };
    var arr = listSaveBackups();
    arr.unshift(entry);
    arr = arr.slice(0, SAVE_BACKUP_MAX);
    var ok = writeSaveBackups(arr);
    if (ok) {
      try { addLog('SAVE', '创建存档备份：' + entry.reason + ' · ' + chars + ' 字符（保留 ' + arr.length + '/' + SAVE_BACKUP_MAX + '）'); } catch (e) {}
      try { renderSaveBackups(); } catch (e) {}
    }
    return { ok: ok, count: arr.length, at: entry.at, reason: entry.reason, chars: chars };
  }
  function restoreSaveBackup(index) {
    var list = listSaveBackups();
    var idx = Number(index); if (!(idx >= 0 && idx < list.length)) idx = 0;
    var entry = list[idx];
    if (!entry) return { ok: false, error: '没有可用备份' };
    var res = importSave(entry.payload);
    if (res && res.ok) {
      try { addLog('SAVE', '从备份恢复：' + entry.reason + ' · ' + new Date(entry.at).toLocaleString('zh-CN', { hour12: false })); } catch (e) {}
      try { renderSaveBackups(); } catch (e) {}
      var r = $('#saveIoResult'); if (r) r.textContent = '已从备份恢复（' + entry.reason + ' · ' + new Date(entry.at).toLocaleString('zh-CN', { hour12: false }) + '）；当前本地 API Key 保留。';
    }
    return res;
  }
  function autoBackupOnInit() {
    try {
      var todayKey = festivalDateKey();
      if (localStorage.getItem(SAVE_BACKUP_AUTO_DAY) === todayKey) return { ok: true, skipped: true };
      localStorage.setItem(SAVE_BACKUP_AUTO_DAY, todayKey);
      var r = createSaveBackup('每日自动备份');
      return r;
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  function renderSaveBackups() {
    try {
      var sel = $('#selBackup'), info = $('#backupInfo'), list = listSaveBackups();
      if (sel) {
        sel.innerHTML = '';
        if (!list.length) { var o0 = document.createElement('option'); o0.value = ''; o0.textContent = '暂无备份'; sel.appendChild(o0); }
        list.forEach(function (b, i) {
          var o = document.createElement('option'); o.value = String(i);
          var d = new Date(b.at); var pad = function (n) { return String(n).padStart(2, '0'); };
          o.textContent = '#' + (i + 1) + ' ' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + b.reason + ' · ' + (b.chars || 0) + ' 字符';
          sel.appendChild(o);
        });
      }
      if (info) {
        if (!list.length) info.textContent = '本地自动备份：暂无备份（每天首次启动自动备份，并保留最近 ' + SAVE_BACKUP_MAX + ' 份）';
        else {
          var d0 = new Date(list[0].at); var p2 = function (n) { return String(n).padStart(2, '0'); };
          info.textContent = '本地自动备份：已保留 ' + list.length + '/' + SAVE_BACKUP_MAX + ' 份 · 最近 ' + d0.getFullYear() + '-' + p2(d0.getMonth() + 1) + '-' + p2(d0.getDate()) + ' ' + p2(d0.getHours()) + ':' + p2(d0.getMinutes()) + '（' + list[0].reason + '）· 每日首次启动自动备份，超出 ' + SAVE_BACKUP_MAX + ' 份轮换最旧；备份不含 API Key';
        }
      }
    } catch (e) {}
  }
  function exportSave() {
    var data = savePayloadObject();
    var txt = JSON.stringify(data);
    var ta = $('#saveIoText'); if (ta) ta.value = txt;
    try { if (window.YJSP && typeof window.YJSP.dataWrite === 'function') window.YJSP.dataWrite('save-export-' + festivalDateKey() + '.json', txt); } catch (e) {}
    var res = $('#saveIoResult'); if (res) res.textContent = '已导出存档：' + txt.length + ' 字符（已去除 API Key，已写入 810-data/save-export-…json）';
    try { addLog('SAVE', '导出存档 ' + txt.length + ' 字符（已去除 API Key）'); } catch (e) {}
    return { ok: true, chars: txt.length, json: txt };
  }
  function importSave(raw) {
    try {
      var data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!data || data.format !== 'yjsp-save-v1') return { ok: false, error: '存档格式不是 yjsp-save-v1' };
      if (data.settings) {
        var keepKey = settings.aiKey || '', keepProv = Array.isArray(settings.providers) ? settings.providers : [];
        var ns = Object.assign({}, settings, data.settings);
        if (!data.settings.aiKey) ns.aiKey = keepKey;
        if (Array.isArray(data.settings.providers)) {
          ns.providers = data.settings.providers.map(function (p) {
            var q = Object.assign({}, p);
            if (!q.key) { var old = keepProv.filter(function (x) { return x && x.id === q.id && x.key; })[0]; if (old) q.key = old.key; }
            return q;
          });
        } else ns.providers = keepProv;
        settings = ns; save(LS.set, settings);
      }
      if (data.stats && typeof data.stats === 'object') { stats = data.stats; save(LS.stats, stats); }
      if (Array.isArray(data.chat)) { chat = data.chat.filter(function (m) { return m && typeof m.jp === 'string'; }).slice(-60); save(LS.chat, chat); }
      if (data.codex && typeof data.codex === 'object') save(LS.codex, data.codex);
      try { applySettings(); refreshStats(); renderChat(); renderGiftCard(); } catch (e) {}
      var res = $('#saveIoResult'); if (res) res.textContent = '存档导入成功：版本 ' + (data.version || '?') + ' · 格式 yjsp-save-v1';
      try { addLog('SAVE', '导入存档 ' + (data.version || '?')); } catch (e) {}
      return { ok: true, version: data.version, format: data.format };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  function mapExportRaw() {
    var raw = '{}';
    if (mapStore.chunked && mapStore.manifest) {
      var world = { version: 1, name: mapStore.manifest.name || '810 地图', updatedAt: Date.now(), current: mapStore.manifest.current || 'home', locations: [], edges: [] };
      var cids = Object.keys(mapStore.manifest.chunks || {});
      cids.forEach(function (id) {
        var meta = mapStore.manifest.chunks[id] || {};
        var ch = (mapStore.chunks && mapStore.chunks[id]) ? mapStore.chunks[id] : (meta.file ? mapReadJson(meta.file) : null);
        if (ch) {
          if (Array.isArray(ch.locations)) ch.locations.forEach(function (l) { world.locations.push(l); });
          if (Array.isArray(ch.edges)) ch.edges.forEach(function (e) { world.edges.push(e); });
        }
      });
      raw = JSON.stringify(world);
    } else raw = window.YJSP_MAP_SDK.handle({ op: 'read' }) || '{}';
    try { var wj = JSON.parse(raw); if (wj && wj.ok && typeof wj.content === 'string') { var inner = JSON.parse(wj.content); raw = JSON.stringify(inner.world || inner); } else if (wj && wj.world) raw = JSON.stringify(wj.world); } catch (e) {}
    return raw;
  }
  function exportMap() {
    var raw = mapExportRaw();
    var ta = $('#saveIoText'); if (ta) ta.value = raw;
    var res = $('#saveIoResult'); if (res) res.textContent = '已导出地图 JSON：' + raw.length + ' 字符';
    return { ok: true, chars: raw.length, json: raw };
  }
  function importMap(raw) {
    try {
      var w = typeof raw === 'string' ? JSON.parse(raw) : raw;
      var v = mapValid(w); if (!v.ok) return { ok: false, error: v.error };
      var r = JSON.parse(window.YJSP_MAP_SDK.handle({ op: 'set_world', world: w }) || '{}');
      if (r.ok) { try { window.YJSP_MAP_SDK.handle({ op: 'save' }); } catch (e) {} }
      var res = $('#saveIoResult'); if (res) res.textContent = r.ok ? ('地图导入成功：' + w.locations.length + ' 地点') : ('地图导入失败：' + (r.error || ''));
      return r.ok ? { ok: true, locations: w.locations.length } : { ok: false, error: r.error || 'set_world failed' };
    } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
  }
  /* ============================================================
   *  3.30.0: cross-device migration package (save + map + self + prefs)
   * ============================================================ */
  var MIGRATION_FORMAT = 'yjsp-migration-v1';
  var MIGRATION_PREFS_FORMAT = 'yjsp-migration-prefs-v1';
  var MIGRATION_SELF_FILE_LIMIT = 300000;
  var MIGRATION_SELF_TOTAL_LIMIT = 8 * 1024 * 1024;
  var MIGRATION_STORAGE_KEYS = ['yjsp.term.v1', 'yjsp.mapQuality.v1', 'yjsp.taskAuto.v1', 'yjsp.codex.store.v1', 'yjsp.selfPkgDisabled', 'yjsp.selfPkgErrors', 'yjsp.safeMode'];
  function migrationSetResult(text, isError) {
    var el = $('#migrationResult'); if (!el) return;
    el.textContent = String(text || '');
    el.style.color = isError ? 'var(--danger)' : '';
  }
  function migrationSafeRel(rel) {
    rel = String(rel == null ? '' : rel).replace(/\\/g, '/').replace(/^\/+/, '');
    if (!rel || rel.length > 240) return '';
    var segs = rel.split('/');
    for (var i = 0; i < segs.length; i++) {
      if (!segs[i] || segs[i] === '.' || segs[i] === '..' || segs[i].indexOf('\0') >= 0) return '';
    }
    return segs.join('/');
  }
  function migrationCollectSelf() {
    var files = [], skipped = [], total = 0;
    function walk(prefix) {
      if (!window.YJSP || typeof window.YJSP.selfList !== 'function') return;
      var listed = {};
      try { listed = JSON.parse(window.YJSP.selfList(prefix || '.') || '{}'); } catch (e) { return; }
      if (!listed || !listed.ok || !Array.isArray(listed.entries)) return;
      listed.entries.forEach(function (e) {
        if (!e || !e.name) return;
        var rel = migrationSafeRel(prefix ? (prefix + '/' + e.name) : e.name);
        if (!rel) return;
        if (e.dir) { walk(rel); return; }
        var size = Number(e.size) || 0;
        if (size > MIGRATION_SELF_FILE_LIMIT || total + size > MIGRATION_SELF_TOTAL_LIMIT) {
          skipped.push({ path: rel, size: size, reason: 'size limit' }); return;
        }
        var rr = {};
        try { rr = JSON.parse(window.YJSP.selfRead(rel, MIGRATION_SELF_FILE_LIMIT) || '{}'); } catch (x) { rr = {}; }
        if (!rr || !rr.ok || typeof rr.content !== 'string' || rr.truncated) {
          skipped.push({ path: rel, size: size, reason: 'read failed' }); return;
        }
        total += rr.content.length;
        files.push({ path: rel, content: rr.content });
      });
    }
    walk('');
    return { files: files, skipped: skipped, bytes: total };
  }
  function migrationCollectPrefs() {
    var values = {};
    MIGRATION_STORAGE_KEYS.forEach(function (key) {
      try { var v = localStorage.getItem(key); if (v !== null) values[key] = v; } catch (e) {}
    });
    return { format: MIGRATION_PREFS_FORMAT, values: values };
  }
  function migrationMapLocations(mapRaw) {
    try {
      var w = JSON.parse(mapRaw);
      if (w && w.world) w = w.world;
      if (!w) return 0;
      if (Array.isArray(w.locations)) return w.locations.length;
      if (w.locations && typeof w.locations === 'object') return Object.keys(w.locations).length;
    } catch (e) {}
    return 0;
  }
  async function migrationBuildPackage() {
    if (!window.JSZip) throw new Error('JSZip 尚未加载');
    var save = savePayloadObject();
    var mapRaw = mapExportRaw();
    var prefs = migrationCollectPrefs();
    var self = migrationCollectSelf();
    var manifest = {
      format: MIGRATION_FORMAT,
      version: APP_VERSION,
      exportedAt: Date.now(),
      includes: { save: true, map: true, self: true, prefs: true },
      counts: {
        locations: migrationMapLocations(mapRaw),
        selfFiles: self.files.length,
        selfSkipped: self.skipped.length,
        prefsKeys: Object.keys(prefs.values).length
      },
      excluded: ['API Key / 模型密钥', '1.2GB 默认地形 LOD 扩展包', 'APK 自带音频与场景资源', '首次编译成人包'],
      selfFiles: self.files.map(function (f) { return f.path; }),
      selfSkipped: self.skipped
    };
    var zip = new window.JSZip();
    zip.file('manifest.json', JSON.stringify(manifest, null, 2));
    zip.file('save.json', JSON.stringify(save));
    zip.file('map.json', mapRaw);
    zip.file('prefs.json', JSON.stringify(prefs));
    self.files.forEach(function (f) { zip.file('self/' + f.path, f.content); });
    var base64 = await zip.generateAsync({ type: 'base64', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    var pad = base64.slice(-2) === '==' ? 2 : (base64.slice(-1) === '=' ? 1 : 0);
    var bytes = Math.floor(base64.length * 3 / 4) - pad;
    return { base64: base64, bytes: bytes, manifest: manifest, save: save, mapRaw: mapRaw, prefs: prefs, self: self };
  }
  async function exportMigrationPackage(opts) {
    opts = opts || {};
    var pkg;
    try { pkg = await migrationBuildPackage(); }
    catch (e) { var em = '导出迁移包失败：' + String(e && e.message || e); migrationSetResult(em, true); return { ok: false, error: em }; }
    var file = 'migration-export-' + festivalDateKey() + '.zip';
    var wrote = { ok: false, error: '' };
    if (window.YJSP && typeof window.YJSP.dataWriteBase64 === 'function') {
      try { wrote = JSON.parse(window.YJSP.dataWriteBase64(file, pkg.base64) || '{}'); }
      catch (e) { wrote = { ok: false, error: String(e && e.message || e) }; }
    } else wrote = { ok: false, error: '原生桥缺少 dataWriteBase64' };
    var res = { ok: !!wrote.ok, path: '810-data/' + file, bytes: Number(wrote.bytes) || pkg.bytes, base64: pkg.base64, manifest: pkg.manifest, error: wrote.error || '' };
    if (res.ok) {
      var txt = '已导出迁移包：' + mapFmtBytes(res.bytes) + ' · ' + pkg.manifest.counts.locations + ' 地点 · ' + pkg.manifest.counts.selfFiles + ' 个自改文件 · ' + pkg.manifest.counts.prefsKeys + ' 项偏好 · 已写入 ' + res.path + '（不含 API Key；新机导入后自动重建 1.2GB LOD）';
      migrationSetResult(txt, false);
      try { addLog('MIGRATION', '导出迁移包 ' + res.path + ' · ' + res.bytes + ' 字节 · 自改 ' + pkg.manifest.counts.selfFiles + ' / 跳过 ' + pkg.manifest.counts.selfSkipped); } catch (e) {}
    } else migrationSetResult('迁移包已生成，但写入 810-data 失败：' + (res.error || '未知错误'), true);
    return res;
  }
  async function applyMigrationZip(zip) {
    var manifest, save, mapObj = null, prefs = { values: {} }, selfFiles = [];
    try {
      if (!zip || !zip.files || !zip.files['manifest.json']) throw new Error('缺少 manifest.json');
      manifest = JSON.parse(await zip.files['manifest.json'].async('string'));
      if (!manifest || manifest.format !== MIGRATION_FORMAT) throw new Error('迁移包格式不是 yjsp-migration-v1');
      if (!zip.files['save.json']) throw new Error('缺少 save.json');
      save = JSON.parse(await zip.files['save.json'].async('string'));
      if (!save || save.format !== 'yjsp-save-v1') throw new Error('save.json 不是 yjsp-save-v1');
      if (save.settings && typeof save.settings === 'object') {
        save.settings.aiKey = '';
        if (Array.isArray(save.settings.providers)) save.settings.providers = save.settings.providers.map(function (p) { var q = Object.assign({}, p); q.key = ''; return q; });
      }
      if (zip.files['map.json']) {
        var mapText = await zip.files['map.json'].async('string');
        mapObj = JSON.parse(mapText);
        if (mapObj && mapObj.world) mapObj = mapObj.world;
        var mv = mapValid(mapObj);
        if (!mv.ok) throw new Error('map.json 无效：' + mv.error);
      }
      if (zip.files['prefs.json']) {
        var pj = JSON.parse(await zip.files['prefs.json'].async('string'));
        if (!pj || pj.format !== MIGRATION_PREFS_FORMAT || !pj.values || typeof pj.values !== 'object') throw new Error('prefs.json 格式不正确');
        MIGRATION_STORAGE_KEYS.forEach(function (k) {
          if (typeof pj.values[k] === 'string') prefs.values[k] = pj.values[k];
        });
      }
      var selfNames = Object.keys(zip.files).filter(function (n) { return n.indexOf('self/') === 0 && !zip.files[n].dir; });
      for (var i = 0; i < selfNames.length; i++) {
        var rel = migrationSafeRel(selfNames[i].slice(5));
        if (!rel) throw new Error('自改层路径无效：' + selfNames[i]);
        var content = await zip.files[selfNames[i]].async('string');
        if (content.length > 2 * 1024 * 1024) throw new Error('自改层文件过大：' + rel);
        selfFiles.push({ path: rel, content: content });
      }
    } catch (e) {
      var msg = '迁移包导入失败：' + String(e && e.message || e);
      migrationSetResult(msg, true);
      return { ok: false, error: msg };
    }
    var backup = null; try { backup = createSaveBackup('迁移导入前自动备份'); } catch (e) {}
    var errors = [];
    var sr = importSave(save);
    if (!sr || !sr.ok) errors.push('save:' + ((sr && sr.error) || 'failed'));
    if (mapObj) { var mr = importMap(mapObj); if (!mr || !mr.ok) errors.push('map:' + ((mr && mr.error) || 'failed')); }
    var selfResult = { ok: true, files: 0, error: '' };
    var restoreSelf = !manifest.includes || manifest.includes.self !== false;
    if (restoreSelf) {
      try {
        if (!window.YJSP || typeof window.YJSP.selfWrite !== 'function') throw new Error('原生桥缺少 selfWrite');
        if (typeof window.YJSP.selfReset === 'function') {
          var rr = JSON.parse(window.YJSP.selfReset() || '{}');
          if (rr.ok === false) throw new Error(rr.error || 'selfReset failed');
        }
        for (var j = 0; j < selfFiles.length; j++) {
          var wr = JSON.parse(window.YJSP.selfWrite(selfFiles[j].path, selfFiles[j].content) || '{}');
          if (!wr || wr.ok === false) throw new Error(selfFiles[j].path + ': ' + ((wr && wr.error) || 'write failed'));
          selfResult.files++;
        }
      } catch (e) { selfResult.ok = false; selfResult.error = String(e && e.message || e); errors.push('self:' + selfResult.error); }
    }
    var prefCount = 0;
    Object.keys(prefs.values).forEach(function (k) {
      try { localStorage.setItem(k, prefs.values[k]); prefCount++; } catch (e) { errors.push('prefs:' + k); }
    });
    try {
      if (typeof termLoadStore === 'function') termLoadStore();
      if (typeof renderTermHistoryChips === 'function') renderTermHistoryChips();
      if (typeof termRefreshStatus === 'function') termRefreshStatus();
      var mq = null; try { mq = localStorage.getItem('yjsp.mapQuality.v1'); } catch (e) {}
      if (mq && typeof setMapQuality === 'function') setMapQuality(mq);
      if (typeof taskAutoOn === 'function' && typeof setTaskAuto === 'function') { var ta = taskAutoOn(); var sw = $('#swTaskAuto'); if (sw) sw.checked = ta; setTaskAuto(ta); }
      if (typeof loadCxStore === 'function') loadCxStore();
      if (typeof window.__yjspApplySelf === 'function') window.__yjspApplySelf();
      if (typeof selfRenderState === 'function') selfRenderState();
    } catch (e) {}
    var result = {
      ok: errors.length === 0,
      version: manifest.version || '',
      at: Date.now(),
      mapLocations: mapObj && Array.isArray(mapObj.locations) ? mapObj.locations.length : 0,
      selfFiles: selfResult.files,
      prefsKeys: prefCount,
      backup: backup && backup.ok ? { count: backup.count, reason: backup.reason } : null,
      errors: errors,
      error: errors.length ? errors.join('；') : ''
    };
    window.__migrationLast = result;
    if (result.ok) {
      var okTxt = '迁移包导入完成：存档 + 地图（' + result.mapLocations + ' 地点） + 自改层（' + result.selfFiles + ' 文件） + 偏好（' + result.prefsKeys + ' 项）；当前设备 API Key 已保留，默认 LOD 与成人包由新机自动重建。';
      migrationSetResult(okTxt, false);
      try { addLog('MIGRATION', '导入迁移包 ' + (manifest.version || '?') + ' · 自改 ' + result.selfFiles + ' · 偏好 ' + result.prefsKeys); } catch (e) {}
    } else {
      var errTxt = '迁移包部分导入：' + result.error;
      migrationSetResult(errTxt, true);
      try { addLog('MIGRATION', errTxt); } catch (e) {}
    }
    return result;
  }
  async function importMigrationPackage(input) {
    if (!window.JSZip) { var je = 'JSZip 尚未加载'; migrationSetResult('导入迁移包失败：' + je, true); return { ok: false, error: je }; }
    var zip;
    try {
      if (typeof input === 'string') zip = await window.JSZip.loadAsync(input, { base64: true });
      else if (input && input.base64) zip = await window.JSZip.loadAsync(input.base64, { base64: true });
      else zip = await window.JSZip.loadAsync(input);
    } catch (e) {
      var msg = '迁移包读取失败：' + String(e && e.message || e);
      migrationSetResult('导入迁移包失败：' + msg, true);
      return { ok: false, error: msg };
    }
    return applyMigrationZip(zip);
  }
  function migrationReadFileBuffer(file) {
    if (!file) return Promise.reject(new Error('没有选择文件'));
    if (typeof file.arrayBuffer === 'function') return file.arrayBuffer();
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(fr.error || new Error('读取失败')); };
      fr.readAsArrayBuffer(file);
    });
  }
  async function importMigrationFile(file) {
    try {
      var buf = await migrationReadFileBuffer(file);
      return await importMigrationPackage(buf);
    } catch (e) {
      var msg = '迁移包读取失败：' + String(e && e.message || e);
      migrationSetResult('导入迁移包失败：' + msg, true);
      return { ok: false, error: msg };
    }
  }
  function bindDataTools() {
    var be = $('#btnSaveExport'); if (be && !be.__dt) { be.__dt = true; be.addEventListener('click', function () { exportSave(); }); }
    var bi = $('#btnSaveImport'); if (bi && !bi.__dt) { bi.__dt = true; bi.addEventListener('click', function () { var ta = $('#saveIoText'); try { createSaveBackup('导入前自动备份'); } catch (e) {} var r = importSave(ta ? ta.value : ''); if (!r.ok) toast('导入失败：' + r.error); else toast('存档已导入'); }); }
    var bn = $('#btnBackupNow'); if (bn && !bn.__dt) { bn.__dt = true; bn.addEventListener('click', function () { var r = createSaveBackup('手动备份'); toast(r.ok ? ('已备份（保留 ' + r.count + '/' + SAVE_BACKUP_MAX + ' 份）') : '备份失败'); }); }
    var br = $('#btnBackupRestore'); if (br && !br.__dt) { br.__dt = true; br.addEventListener('click', function () { var sel = $('#selBackup'); var idx = sel && sel.value !== '' ? Number(sel.value) : 0; var r = restoreSaveBackup(idx); toast(r && r.ok ? '已从备份恢复' : ('恢复失败：' + (r && r.error || '未知'))); }); }
    try { renderSaveBackups(); } catch (e) {}
    var me = $('#btnMapExport'); if (me && !me.__dt) { me.__dt = true; me.addEventListener('click', function () { var r = exportMap(); if (r && r.ok) toast('地图已导出到下方文本框'); }); }
    var mi = $('#btnMapImport'); if (mi && !mi.__dt) { mi.__dt = true; mi.addEventListener('click', function () { var ta = $('#saveIoText'); var r = importMap(ta ? ta.value : ''); if (!r.ok) toast('地图导入失败：' + r.error); else toast('地图已导入'); }); }
    var mge = $('#btnMigrationExport'); if (mge && !mge.__dt) { mge.__dt = true; mge.addEventListener('click', function () {
      if (mge.disabled) return;
      var old = mge.textContent; mge.disabled = true; mge.textContent = '打包中…';
      exportMigrationPackage().then(function (r) { mge.disabled = false; mge.textContent = old; toast(r && r.ok ? '迁移包已导出' : '迁移包导出失败'); }, function (e) { mge.disabled = false; mge.textContent = old; toast('迁移包导出失败：' + String(e && e.message || e)); });
    }); }
    var mgi = $('#btnMigrationImport'); var mgf = $('#migrationFile');
    if (mgi && !mgi.__dt) { mgi.__dt = true; mgi.addEventListener('click', function () { if (mgi.disabled) return; if (mgf) mgf.click(); else toast('文件选择器不可用'); }); }
    if (mgf && !mgf.__dt) { mgf.__dt = true; mgf.addEventListener('change', function () {
      var f = mgf.files && mgf.files[0]; mgf.value = '';
      if (!f) return;
      var old = mgi ? mgi.textContent : ''; if (mgi) { mgi.disabled = true; mgi.textContent = '导入中…'; }
      importMigrationFile(f).then(function (r) {
        if (mgi) { mgi.disabled = false; mgi.textContent = old; }
        toast(r && r.ok ? '迁移包已导入' : '迁移包导入失败');
      }, function (e) {
        if (mgi) { mgi.disabled = false; mgi.textContent = old; }
        toast('迁移包导入失败：' + String(e && e.message || e));
      });
    }); }
    var mh = $('#btnModelHealth'); if (mh && !mh.__dt) { mh.__dt = true; mh.addEventListener('click', function () { if (mh.disabled) return; mh.disabled = true; var old = mh.textContent; mh.textContent = '检查中…'; modelHealthCheck().then(function () { mh.disabled = false; mh.textContent = old; }, function () { mh.disabled = false; mh.textContent = old; }); }); }
  }
  /* ============================================================
   *  3.10.0: interaction flow — next steps, action follow-ups, outfit synergy
   * ============================================================ */
  function setLastActionResult(source, id, label, text, extra) {
    stats.lastActionResult = Object.assign({ at: Date.now(), source: source, id: id, label: label, text: String(text || '').slice(0, 500) }, extra || {});
    save(LS.stats, stats);
  }
  function outfitSceneSynergy(locType, actionId) {
    var cur = currentAvatarId(), outfit = (outfitPartsOf(cur) || {}).outfit || 'casual';
    if (outfit === 'casual' || !locType) return null;
    var map = {
      homewear: { types: ['home', 'apartment'], label: '宅家连体衣', fx: { mood: 1, desire: 2 }, text: '居家放松，拉链就在手边' },
      maid: { types: ['cafe'], label: '女仆装', fx: { mood: 2, trust: 2 }, text: '红茶馆里的女仆装格外合拍' },
      kendo: { types: ['gym', 'school', 'shrine'], label: '剑道服', fx: { energy: 2, trust: 2 }, text: '运动与修行场合恰到好处' },
      bikini: { types: ['beach', 'onsen'], label: '比基尼', fx: { mood: 2, desire: 2 }, text: '水边与阳光正好' },
      bunny: { types: ['lovehotel'], label: '兔女郎', fx: { desire: 2, favor: 1 }, text: 'Love Hotel 的兔女郎正合适' },
      yukata: { types: ['onsen'], label: '温泉浴衣', fx: { mood: 2, trust: 2 }, text: '温泉旅馆的浴衣最合适' }
    };
    var sy = map[outfit]; if (!sy || sy.types.indexOf(locType) < 0) return null;
    return { outfit: outfit, label: sy.label, fx: sy.fx, text: sy.text };
  }
  function applySynergy(sy) {
    if (!sy) return '';
    var fx = sy.fx || {}, parts = [];
    if (fx.favor) { addFavor(fx.favor); parts.push('好感 +' + fx.favor); }
    if (fx.mood) { stats.mood = clampState((Number(stats.mood) || 0) + fx.mood); parts.push('心情 +' + fx.mood); }
    if (fx.trust) { stats.trust = Math.min(100, (Number(stats.trust) || 0) + fx.trust); parts.push('信赖 +' + fx.trust); }
    if (fx.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + fx.desire); parts.push('性欲 +' + fx.desire); }
    if (fx.energy) { stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + fx.energy)); parts.push('精力 +' + fx.energy); }
    save(LS.stats, stats);
    try { addLog('OUTFIT', '服装契合 · ' + sy.label + '：' + sy.text + ' · ' + parts.join(' · ')); } catch (e) {}
    return '（服装契合 · ' + sy.label + '：' + sy.text + ' · ' + parts.join(' · ') + '）';
  }
  function askAboutLastAction() {
    var la = stats.lastActionResult, locName = mapCurrent() ? mapCurrent().name : '街角';
    if (!la) {
      pushContextChat('先輩、今何してる？', '今は' + locName + 'で' + activityDisplayName(stats.activity) + 'してるよ。', '现在在' + locName + activityDisplayName(stats.activity) + '哦。');
      addFavor(1); save(LS.stats, stats); refreshStats();
      return { ok: true, generic: true };
    }
    var map = {
      general: { u: '先輩、さっきの「' + la.label + '」……気持ちよかった？', jp: '……っ、後輩、そんなこと聞くんだ。悪くないよ。もう一回してもいいけど？', zh: '……后辈居然问这种事。感觉不错哦，再来一次也可以？' },
      location: { u: '先輩、「' + la.label + '」楽しかった？', jp: 'うん、' + la.label + '、後輩と一緒だと楽しいね。次はどこ行く？', zh: '嗯，' + la.label + '，和后辈一起很开心。下次去哪里？' },
      ongoing: { u: '先輩、「' + la.label + '」お疲れさま。', jp: '……ありがと、後輩。まだ余韻が残ってるよ。次は何しようか？', zh: '……谢谢后辈。余韵还在呢，接下来做什么？' },
      date: { u: '先輩、デート楽しかった？', jp: '……あたりまえでしょ。後輩と一緒なんだから。', zh: '……那还用说。因为是和后辈一起嘛。' },
      gift: { u: '先輩、プレゼント気に入った？', jp: 'うん、大事にするね。後輩が選んでくれたものだから。', zh: '嗯，会好好珍惜的。因为是后辈选的。' },
      sex: { u: '先輩、さっきは……よかった？', jp: '……もう、後輩ったら。……よかったよ。少し休んだら、またね。', zh: '……真是的，后辈。……很舒服哦。休息一会儿再说吧。' }
    };
    var t = map[la.source] || map.general;
    pushContextChat(t.u, t.jp, t.zh);
    addFavor(1); save(LS.stats, stats); refreshStats();
    return { ok: true, source: la.source, label: la.label };
  }
  function suggestNextSteps() {
    var out = [], lp = lustPlayState();
    if (lp.state === 'pleading') {
      out.push({ id: 'lust_yes', label: '同意，继续往下做', kind: 'lust_yes' });
      out.push({ id: 'lust_no', label: '先让她休息', kind: 'lust_no' });
    } else if (lp.state === 'orgasming' || lp.state === 'resting') {
      out.push({ id: 'lust_gentle', label: '轻柔爱抚 · 5 分', kind: 'lust', action: 'gentle_caress' });
    }
    if (stats.date && stats.date.active) {
      out.push({ id: 'date_next', label: '前往下一站', kind: 'date_next' });
      out.push({ id: 'date_end', label: '结束约会', kind: 'date_end' });
    } else if (stats.ongoing) {
      out.push({ id: 'chat_join', label: '陪她继续' + stats.ongoing.label, kind: 'chat_join' });
      out.push({ id: 'chat_ask', label: '聊聊现在', kind: 'chat_ask' });
    } else if (!out.length) {
      var rec = chatRecommendedActivity();
      out.push({ id: 'chat_invite', label: '邀请' + rec.label, kind: 'chat_invite' });
      out.push({ id: 'date_open', label: '规划 / 开始约会', kind: 'date_open' });
      out.push({ id: 'map_open', label: '去地图逛逛', kind: 'map_open' });
    }
    var f = currentFestival().def;
    if (f && sexAllowedNow()) {
      var fs = festivalState();
      if (!fs.s.giftClaimed) out.push({ id: 'fest_gift', label: '领取' + f.giftName, kind: 'fest_gift' });
      if (!fs.s.dateDone) out.push({ id: 'fest_date', label: f.name + '限定约会', kind: 'fest_date' });
    }
    if (lp.instantUnlocked && lp.state === 'idle' && sexAllowedNow()) {
      lustUnlockedActions(Date.now()).slice(0, 2).forEach(function (a) { out.push({ id: 'lust_' + a.id, label: a.label + ' · 持续', kind: 'lust', action: a.id }); });
    }
    if (stats.lastActionResult && Date.now() - (stats.lastActionResult.at || 0) < 20 * 60000) {
      out.unshift({ id: 'ask_last', label: '聊聊刚才的「' + stats.lastActionResult.label + '」', kind: 'ask_last' });
    }
    out.push({ id: 'gift_open', label: '去礼物店', kind: 'gift_open' });
    return out.slice(0, 5);
  }
  function runNextStep(step) {
    if (!step) return { ok: false };
    if (step.kind === 'lust_yes') return lustRespondContinue(true);
    if (step.kind === 'lust_no') return lustRespondContinue(false);
    if (step.kind === 'lust') return lustStart(step.action);
    if (step.kind === 'date_next') { dateGoNextStop(); return { ok: true }; }
    if (step.kind === 'date_end') { endDate(); return { ok: true }; }
    if (step.kind === 'chat_join') return handleChatContextAction('join');
    if (step.kind === 'chat_ask') return handleChatContextAction('ask');
    if (step.kind === 'chat_invite') return handleChatContextAction('invite');
    if (step.kind === 'date_open') {
      if (localMap && !(Array.isArray(stats.datePlan) && stats.datePlan.length >= 2)) { try { autoPlanDateStops(); } catch (e) {} }
      try { if (!localMap) toast('本地地图尚未建设'); else if (stats.date && stats.date.active) toast('已经在约会中'); else startDate(); } catch (e) {}
      return { ok: true };
    }
    if (step.kind === 'fest_gift') return claimFestivalGift();
    if (step.kind === 'fest_date') return startFestivalDate();
    if (step.kind === 'ask_last') return askAboutLastAction();
    if (step.kind === 'map_open') { try { switchTab('map'); } catch (e) {} return { ok: true }; }
    if (step.kind === 'gift_open') { var g = $('#giftCard'); if (g && g.scrollIntoView) { try { g.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} } return { ok: true }; }
    return { ok: false };
  }
  function renderNextSteps() {
    try {
      var card = $('#nextStepsCard'); if (!card) return;
      var steps = suggestNextSteps(), box = $('#nextStepsActions'), hint = $('#nextStepsHint'), text = $('#nextStepsText');
      var lp = lustPlayState();
      var st = (stats.date && stats.date.active) ? '约会中' : stats.ongoing ? ('进行中：' + stats.ongoing.label) : '空闲';
      if (hint) hint.textContent = st + ' · 推荐 ' + steps.length + ' 项';
      if (text) {
        var parts = [];
        if (stats.date && stats.date.active) parts.push('约会 ' + (Number(stats.date.index) || 0) + '/' + ((stats.date.stops || []).length) + ' 站');
        if (stats.ongoing) parts.push('持续活动：' + stats.ongoing.label);
        if (lp.state !== 'idle') parts.push('性欲阶段：' + ({ orgasming: '高潮中', resting: '余韵休息', pleading: '等待回应' }[lp.state] || lp.state));
        if (stats.lastOngoingDone) parts.push('上次完成：' + stats.lastOngoingDone.label);
        if (stats.lastActionResult) parts.push('最近行动：' + stats.lastActionResult.label);
        parts.push(stats.lastHealth ? ('模型健康：' + (stats.lastHealth.ok ? '通过 ' + stats.lastHealth.latencyMs + 'ms' : '失败')) : '模型健康：未检测');
        text.textContent = parts.join(' · ');
      }
      if (!box) return;
      box.innerHTML = '';
      steps.forEach(function (s) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ' + ((s.kind === 'lust_yes' || s.kind === 'gift_open' || s.kind === 'map_open' || s.kind === 'chat_ask') ? '' : 'y'); b.setAttribute('data-next-step', s.kind); b.setAttribute('data-step-id', s.id); b.textContent = s.label;
        b.addEventListener('click', function () { runNextStep(s); try { renderNextSteps(); } catch (e) {} });
        box.appendChild(b);
      });
    } catch (e) {}
  }
  /* ============================================================
   *  3.11.0: Shimokitazawa music scene — Livehouse shows, record/vintage shops, theater, weather synergy
   * ============================================================ */
  var MUSIC_BANDS = [
    { id: 'shimokita_boys', name: '下北沢ボーイズ', genre: 'ガレージロック', songs: ['午後のストリート', '屋上のギター', '下北沢ブルース'] },
    { id: 'shelter_girls', name: 'シェルター・ガールズ', genre: 'パンク', songs: ['赤いスニーカー', '午前二時のライブ', '叫べ！'] },
    { id: 'chasawa_blues', name: '茶沢ブルースバンド', genre: 'ブルース', songs: ['茶沢の夜', '古着屋の窓', '最後の列車'] },
    { id: 'neon_noise', name: 'ネオン・ノイズ', genre: 'シンセポップ', songs: ['ネオンの海', '午前零時の街', 'アンコール'] }
  ];
  var BAND_ACCENTS = { shimokita_boys: '#ffd400', shelter_girls: '#ff5c96', chasawa_blues: '#7ad0ff', neon_noise: '#b48cff' };
  var MUSIC_LOCATION_ACCENTS = { livehouse: '#b48cff', record: '#ffb347', vintage: '#ff8c69', theater: '#ff6b7f' };
  var LIVE_PHASES = [
    { id: 'enter', label: '入场' },
    { id: 'playing', label: '演出中' },
    { id: 'encore', label: '安可' },
    { id: 'ended', label: '结束' }
  ];
  var THEATER_STEPS = ['第一幕', '第二幕', '第三幕', '谢幕'];
  var STREET_PASS_KINDS = ['record', 'vintage', 'live', 'theater'];
  var STREET_PASS_NAMES = { record: '唱片行试听', vintage: '古着屋试搭', live: 'Livehouse 演出', theater: '小剧场剧目' };
  var BAND_LEVELS = [
    { level: 1, fans: 0, title: '地下新星' },
    { level: 2, fans: 25, title: '下北沢常客' },
    { level: 3, fans: 55, title: 'Livehouse 人气' },
    { level: 4, fans: 100, title: '街区传说' },
    { level: 5, fans: 180, title: '传说乐队' }
  ];
  var LIVE_CHEER_STYLES = {
    rhythm: { id: 'rhythm', label: '节奏应援', desc: '跟着鼓点挥荧光棒，稳定积累气氛', fx: { favor: 2, mood: 2, desire: 2 }, gainBase: 24, gainRange: 9 },
    sing: { id: 'sing', label: '合唱应援', desc: '和先輩一起唱副歌，气氛略低但信赖更高', fx: { favor: 3, trust: 1, mood: 2, desire: 1 }, gainBase: 21, gainRange: 7 },
    jump: { id: 'jump', label: '跳跃应援', desc: '全力起跳带动全场，气氛最高但更耗精力', fx: { favor: 1, mood: 3, desire: 3 }, energy: -1, gainBase: 27, gainRange: 9 }
  };
  var LIVE_CHEER_KEYS = ['rhythm', 'sing', 'jump'];
  var COMMISSION_DEFS = [
    { key: 'record_audition', title: '唱片行试听委托', desc: '在唱片行完成 1 次今日试听', target: 1, reward: { yen: 300, favor: 3 } },
    { key: 'vintage_try', title: '古着试搭委托', desc: '在古着屋完成 1 次今日试搭', target: 1, reward: { yen: 300, favor: 3 } },
    { key: 'live_finish', title: 'Livehouse 演出委托', desc: '完成 1 场 Livehouse 演出', target: 1, reward: { yen: 350, favor: 4 } },
    { key: 'live_hype70', title: '把气氛推到 70%', desc: '完成 1 场气氛达到 70% 的 Livehouse 演出', target: 1, reward: { yen: 400, favor: 4, trust: 1 } },
    { key: 'theater_finish', title: '小剧场谢幕委托', desc: '把 1 部小剧场剧目推进到谢幕', target: 1, reward: { yen: 350, favor: 4 } },
    { key: 'gift_send', title: '心意快递委托', desc: '向先輩送出 1 件礼物', target: 1, reward: { yen: 250, favor: 5 } },
    { key: 'date_finish', title: '街区约会委托', desc: '完成 1 次完整约会行程', target: 1, reward: { yen: 350, favor: 4 } },
    { key: 'street_pass', title: '四店巡礼委托', desc: '集齐今日音乐街 4 枚巡礼印章', target: 1, reward: { yen: 500, favor: 6, trust: 2 } }
  ];
  var THEATER_PLAYS = [
    { id: 'moonlight', name: '月夜のセツナ', genre: '青春群像', accent: '#ff6b7f', desc: '放学后的约定与月夜重逢，三幕青春群像剧。', reward: { favor: 5, trust: 3, mood: 4 },
      acts: [
        { title: '第一幕 · 放課後の約束', text: '放学后的空教室里，夕阳把两个影子拉得很长。转学生把一封没署名的信塞进戏服箱，约对方在月见台下见面。', line: '……後輩、この台詞、ちょっと恥ずかしいね。でも、続きが気になる。' },
        { title: '第二幕 · 雨のバス停', text: '雨突然落下，巴士站的灯一闪一闪。等待的人没有撑伞，只把信纸折成纸飞机，朝着月见台的方向放了出去。', line: '雨の音、舞台装置なのに本当に降ってるみたい。……後輩、隣にいてくれてよかった。' },
        { title: '第三幕 · 月夜の再会', text: '云散开，月光落在舞台中央。两个人隔着一段台阶对视，终于把那句没说完的话说出口，全场安静了一拍。', line: '……月明かりの下、ちゃんと言えたね。後輩も、何か言いたくなった？' }
      ] },
    { id: 'shimokita_blues', name: '下北沢ブルース', genre: '音乐剧场', accent: '#ffb347', desc: '旧唱片行、失落的吉他手与下北泽夜晚的三幕音乐剧。', reward: { favor: 4, trust: 4, mood: 5 },
      acts: [
        { title: '第一幕 · 閉店間際のレコード店', text: '唱片行即将打烊，落魄的吉他手把最后一张黑胶放进唱机。前奏响起，整条街的灯像被音符依次点亮。', line: 'このイントロ、好きだな。古いレコードの匂いまでしてくる。' },
        { title: '第二幕 · 路地裏のセッション', text: '吉他手在巷口遇见三个陌生乐手，没有排练，只靠一个眼神接上节拍。鼓点越走越快，观众的脚尖也跟着打拍子。', line: '……後輩、手、一緒に叩こう。このテンポ、気持ちいいね。' },
        { title: '第三幕 · 夜明けのアンコール', text: '天快亮了，最后一段副歌响起。吉他手终于抬头看向台下，把最后一个和弦留给清晨的街道和仍不愿散去的人。', line: '最後のコード、最高だった。……後輩、またこの劇場に来ようね。' }
      ] },
    { id: 'glass_distance', name: '硝子の距離', genre: '心理剧', accent: '#7ad0ff', desc: '一面看不见的玻璃墙，两个人隔着它试探彼此心意的三幕独角戏。', reward: { favor: 5, trust: 4, mood: 4 },
      acts: [
        { title: '第一幕 · 見えない壁', text: '舞台中央只有一扇透明的玻璃墙。一个人在这边说话，另一个人在那边贴住玻璃，却听不见声音。', line: '……届いてるのかな。舞台の距離なのに、ちょっと切ない。' },
        { title: '第二幕 · 指先の合図', text: '两个人同时抬起手，在玻璃两侧对上指尖。灯光从冷白转成暖橙，玻璃上浮出一层薄薄的雾气。', line: '指、重なったみたいに見える。……後輩、今のシーン、好き。' },
        { title: '第三幕 · 割れないガラス', text: '玻璃没有碎，但两个人终于找到同一句话说出它的角度。幕落之前，他们把额头轻轻贴在玻璃上，安静地笑了。', line: '割れないままでいいんだね。……こういう終わり方、いいな。' }
      ] }
  ];
  var MUSIC_LYRICS = {
    shimokita_boys: ['午後の風に ギターを乗せて', '屋上に響く 僕らのコード', '下北沢の夜を 駆け抜けろ'],
    shelter_girls: ['赤いスニーカー 鳴らして進め', '午前二時のステージ 叫べ！', 'アンコールの声 届くまで'],
    chasawa_blues: ['茶沢の坂道 夕焼けに染めて', '古着屋の窓に 映る僕ら', '最終列車が 遠くで鳴る'],
    neon_noise: ['ネオンの海に 沈む街角', '午前零時の シグナル越えて', 'もう一度だけ アンコールを']
  };
  var MUSIC_SETS = [
    { bandId: 'shimokita_boys', record: 'rec_shimokita_boys', vintage: 'vin_tee_boys', name: '下北沢ボーイズ 套装', desc: '演出完成时 好感 +5 · 信赖 +3 · 粉丝度 +5' },
    { bandId: 'shelter_girls', record: 'rec_shelter_girls', vintage: 'vin_tee_girls', name: 'シェルター・ガールズ 套装', desc: '演出完成时 好感 +5 · 信赖 +3 · 粉丝度 +5' },
    { bandId: 'chasawa_blues', record: 'rec_chasawa_blues', vintage: 'vin_jacket', name: '茶沢ブルースバンド 套装', desc: '演出完成时 好感 +5 · 信赖 +3 · 粉丝度 +5' },
    { bandId: 'neon_noise', record: 'rec_neon_noise', vintage: 'vin_hoodie', name: 'ネオン・ノイズ 套装', desc: '演出完成时 好感 +5 · 信赖 +3 · 粉丝度 +5' }
  ];
  var RECORD_CATALOG = MUSIC_BANDS.map(function (b, i) {
    return { id: 'rec_' + b.id, bandId: b.id, name: b.name + '「' + b.songs[0] + '」LP', band: b.name, genre: b.genre, tracks: b.songs.slice(), price: i === 3 ? 1200 : 1000, fx: { favor: 8, mood: 5, possess: 2 }, line: '……このレコード、下北沢でしか買えないやつだよ。後輩、一緒に聴こう？' };
  });
  var VINTAGE_CATALOG = [
    { id: 'vin_tee_boys', name: '下北沢ボーイズ 巡演 T 恤', era: '90s 巡演款', price: 650, fx: { mood: 6, favor: 6, possess: 2 }, line: '……この古着、昔のライブTだ。後輩、似合う？' },
    { id: 'vin_tee_girls', name: 'シェルター・ガールズ 旧 T 恤', era: '2000s 车库现场', price: 700, fx: { mood: 7, favor: 7, desire: 2 }, line: 'パンクのTシャツ……後輩とお揃いにして着ようかな。' },
    { id: 'vin_jacket', name: '茶沢 古着デニムジャケット', era: '茶沢山古着', price: 980, fx: { mood: 6, trust: 5, possess: 2 }, line: 'いい色に焼けてるね。後輩が選んだなら、着てみよう。' },
    { id: 'vin_hoodie', name: 'ネオン・ノイズ フーディ', era: '夜行演出服', price: 820, fx: { mood: 5, trust: 4, desire: 2 }, line: '夜の街に合いそうだね。……後輩と歩くとき、着るよ。' }
  ];
  function ensureMusicCollection() {
    if (!stats.musicCollection || typeof stats.musicCollection !== 'object') stats.musicCollection = {};
    var mc = stats.musicCollection;
    if (!mc.records || typeof mc.records !== 'object') mc.records = {};
    if (!mc.vintage || typeof mc.vintage !== 'object') mc.vintage = {};
    if (!mc.bandFans || typeof mc.bandFans !== 'object') mc.bandFans = {};
    if (!mc.seenBands || typeof mc.seenBands !== 'object') mc.seenBands = {};
    if (!mc.signed || typeof mc.signed !== 'object') mc.signed = {};
    if (!Array.isArray(mc.photos)) mc.photos = [];
    if (!Array.isArray(mc.listenLog)) mc.listenLog = [];
    if (!mc.vintageMilestones || typeof mc.vintageMilestones !== 'object') mc.vintageMilestones = {};
    if (!mc.bandLevelAwarded || typeof mc.bandLevelAwarded !== 'object') mc.bandLevelAwarded = {};
    if (!mc.theaterPlays || typeof mc.theaterPlays !== 'object') mc.theaterPlays = {};
    if (!mc.streetPass || typeof mc.streetPass !== 'object' || mc.streetPass.date !== today()) mc.streetPass = { date: today(), stamps: {}, claimed: false };
    if (!mc.streetPass.stamps || typeof mc.streetPass.stamps !== 'object') mc.streetPass.stamps = {};
    mc.shows = Number(mc.shows) || 0; mc.theaterShows = Number(mc.theaterShows) || 0;
    mc.theaterTickets = Number(mc.theaterTickets) || 0; mc.theaterFinished = Number(mc.theaterFinished) || 0;
    mc.totalFans = Number(mc.totalFans) || 0; mc.tickets = Number(mc.tickets) || 0;
    return mc;
  }
  function musicBandForToday(offset) {
    var n = (Number(stats.musicCollection && stats.musicCollection.shows) || 0) + (Number(offset) || 0);
    return MUSIC_BANDS[wxHash32(today() + '|band|' + n) % MUSIC_BANDS.length];
  }
  function theaterPlayById(id) {
    for (var i = 0; i < THEATER_PLAYS.length; i++) if (THEATER_PLAYS[i].id === id) return THEATER_PLAYS[i];
    return null;
  }
  function dailyTheaterPlay() {
    var mc = ensureMusicCollection();
    var n = (Number(mc.theaterShows) || 0);
    return THEATER_PLAYS[wxHash32(today() + '|play|' + n) % THEATER_PLAYS.length];
  }
  function livePhaseInfo(ls) {
    var id = (ls && ls.phase) ? ls.phase : ((ls && ls.done) ? 'ended' : 'idle');
    var idx = 0;
    for (var i = 0; i < LIVE_PHASES.length; i++) if (LIVE_PHASES[i].id === id) idx = i;
    var hist = (ls && Array.isArray(ls.phaseHistory)) ? ls.phaseHistory.slice() : [];
    return { id: id, idx: idx, label: (LIVE_PHASES[idx] && LIVE_PHASES[idx].label) || '未开演', history: hist };
  }
  function musicLocationAccent(type, ls) {
    if (type === 'livehouse' && ls && (ls.active || ls.done)) return BAND_ACCENTS[ls.bandId] || MUSIC_LOCATION_ACCENTS.livehouse;
    if (type === 'theater' && stats.theaterRun && stats.theaterRun.active) {
      var p = theaterPlayById(stats.theaterRun.playId); if (p) return p.accent;
    }
    return MUSIC_LOCATION_ACCENTS[type] || '#b48cff';
  }
  function ensureStreetPass(mc) {
    mc = mc || ensureMusicCollection();
    if (!mc.streetPass || typeof mc.streetPass !== 'object' || mc.streetPass.date !== today()) mc.streetPass = { date: today(), stamps: {}, claimed: false };
    if (!mc.streetPass.stamps || typeof mc.streetPass.stamps !== 'object') mc.streetPass.stamps = {};
    return mc.streetPass;
  }
  function streetPassCount(mc) {
    var sp = ensureStreetPass(mc), n = 0;
    STREET_PASS_KINDS.forEach(function (k) { if (sp.stamps[k]) n++; });
    return n;
  }
  function grantStreetStamp(kind) {
    var mc = ensureMusicCollection(), sp = ensureStreetPass(mc);
    if (sp.stamps[kind]) return { ok: true, added: false, bonus: false, count: streetPassCount(mc), text: '' };
    sp.stamps[kind] = Date.now();
    var count = streetPassCount(mc);
    if (count >= STREET_PASS_KINDS.length && !sp.claimed) {
      sp.claimed = true; sp.claimedAt = Date.now();
      stats.yen = (Number(stats.yen) || 0) + 200;
      addFavor(8);
      stats.trust = Math.min(100, (Number(stats.trust) || 0) + 4);
      stats.mood = clampState((Number(stats.mood) || 0) + 5);
      stats.possess = Math.min(100, (Number(stats.possess) || 0) + 2);
      try { commissionIncrement('street_pass', 1); } catch (e) {}
      return { ok: true, added: true, bonus: true, count: count, text: '今日音乐街巡礼 ' + count + '/4 完成：好感 +8 · 信赖 +4 · 心情 +5 · 占有欲 +2 · 零花钱 +200' };
    }
    return { ok: true, added: true, bonus: false, count: count, text: '今日音乐街巡礼 ' + count + '/4（' + (STREET_PASS_NAMES[kind] || kind) + '）' };
  }
  function bandLevelForFans(fans) {
    var n = Number(fans) || 0, idx = 0;
    for (var i = 0; i < BAND_LEVELS.length; i++) if (n >= BAND_LEVELS[i].fans) idx = i;
    return BAND_LEVELS[idx];
  }
  function bandLevelInfo(bandId) {
    var mc = ensureMusicCollection(), fans = Number(mc.bandFans[bandId]) || 0;
    var idx = 0;
    for (var i = 0; i < BAND_LEVELS.length; i++) if (fans >= BAND_LEVELS[i].fans) idx = i;
    var cur = BAND_LEVELS[idx], next = BAND_LEVELS[idx + 1] || null;
    var pct = next ? Math.max(0, Math.min(100, Math.round((fans - cur.fans) / Math.max(1, next.fans - cur.fans) * 100))) : 100;
    return { bandId: bandId, fans: fans, level: cur.level, title: cur.title, nextFans: next ? next.fans : null, nextTitle: next ? next.title : '', progress: pct };
  }
  function awardBandLevel(bandId, oldFans, newFans) {
    var mc = ensureMusicCollection();
    var oldLv = bandLevelForFans(oldFans).level, newLv = bandLevelForFans(newFans).level;
    var out = { levelUp: false, from: oldLv, to: newLv, levels: [], text: '' };
    if (newLv <= oldLv) return out;
    for (var lv = oldLv + 1; lv <= newLv; lv++) {
      var key = String(lv);
      if (mc.bandLevelAwarded[bandId + ':' + key]) continue;
      mc.bandLevelAwarded[bandId + ':' + key] = Date.now();
      var info = BAND_LEVELS[lv - 1] || BAND_LEVELS[BAND_LEVELS.length - 1];
      addFavor(6); stats.yen = (Number(stats.yen) || 0) + 300;
      stats.trust = Math.min(100, (Number(stats.trust) || 0) + 2);
      out.levels.push({ level: lv, title: info.title });
      out.levelUp = true;
    }
    if (out.levelUp) {
      out.text = '乐队等级提升至 Lv.' + newLv + '：' + (BAND_LEVELS[newLv - 1] || BAND_LEVELS[BAND_LEVELS.length - 1]).title + '（好感 +' + (out.levels.length * 6) + ' · 信赖 +' + (out.levels.length * 2) + ' · 零花钱 +' + (out.levels.length * 300) + '）';
      addLog('MUSIC', bandId + ' · ' + out.text);
    }
    return out;
  }
  function commissionDefByKey(key) {
    for (var i = 0; i < COMMISSION_DEFS.length; i++) if (COMMISSION_DEFS[i].key === key) return COMMISSION_DEFS[i];
    return null;
  }
  function ensureCommissions() {
    var d = today();
    if (!stats.commissions || typeof stats.commissions !== 'object' || stats.commissions.date !== d || !Array.isArray(stats.commissions.items) || stats.commissions.items.length !== 3) {
      var order = [];
      for (var i = 0; i < COMMISSION_DEFS.length; i++) order.push(i);
      order.sort(function (a, b) { return wxHash32(d + '|c|' + a) - wxHash32(d + '|c|' + b); });
      stats.commissions = { date: d, items: order.slice(0, 3).map(function (i) { return COMMISSION_DEFS[i].key; }), counters: {}, claimed: {}, allClaimedAt: 0 };
    }
    if (!stats.commissions.counters || typeof stats.commissions.counters !== 'object') stats.commissions.counters = {};
    if (!stats.commissions.claimed || typeof stats.commissions.claimed !== 'object') stats.commissions.claimed = {};
    return stats.commissions;
  }
  function commissionProgressFor(c, key) {
    var def = commissionDefByKey(key) || { key: key, title: key, desc: '', target: 1, reward: {} };
    var count = Number(c.counters[key]) || 0;
    return { key: key, title: def.title, desc: def.desc, count: count, target: def.target || 1, done: count >= (def.target || 1), claimed: !!c.claimed[key], reward: def.reward || {} };
  }
  function commissionIncrement(key, n) {
    var c = ensureCommissions();
    if (c.items.indexOf(key) < 0) return null;
    c.counters[key] = (Number(c.counters[key]) || 0) + (Number(n) || 1);
    try { save(LS.stats, stats); } catch (e) {}
    try { renderCommissionCard(); } catch (e) {}
    return commissionProgressFor(c, key);
  }
  function commissionState() {
    var c = ensureCommissions(), items = c.items.map(function (k) { return commissionProgressFor(c, k); });
    var claimed = items.filter(function (x) { return x.claimed; }).length, done = items.filter(function (x) { return x.done; }).length;
    return { date: c.date, items: items, claimedCount: claimed, doneCount: done, allClaimed: claimed === items.length, allClaimedAt: c.allClaimedAt || 0 };
  }
  function commissionClaim(key) {
    var c = ensureCommissions(), p = commissionProgressFor(c, key);
    if (c.items.indexOf(key) < 0) return { ok: false, error: 'unknown' };
    if (!p.done) return { ok: false, error: 'not_done' };
    if (p.claimed) return { ok: false, error: 'claimed' };
    c.claimed[key] = Date.now();
    var rw = p.reward || {}, parts = [];
    if (rw.yen) { stats.yen = (Number(stats.yen) || 0) + rw.yen; parts.push('零花钱 +' + rw.yen); }
    if (rw.favor) { addFavor(rw.favor); parts.push('好感 +' + rw.favor); }
    if (rw.trust) { stats.trust = Math.min(100, (Number(stats.trust) || 0) + rw.trust); parts.push('信赖 +' + rw.trust); }
    if (rw.mood) { stats.mood = clampState((Number(stats.mood) || 0) + rw.mood); parts.push('心情 +' + rw.mood); }
    var allDone = c.items.every(function (k) { return !!c.claimed[k]; });
    var bonusText = '';
    if (allDone && !c.allClaimedAt) {
      c.allClaimedAt = Date.now();
      addFavor(6); stats.yen = (Number(stats.yen) || 0) + 300;
      bonusText = '今日三条委托全部领取：额外好感 +6 · 零花钱 +300';
      parts.push('全完成额外奖励：好感 +6 · 零花钱 +300');
    }
    stageAndSave();
    showStory('街区委托板 · ' + p.title, '完成委托「' + p.title + '」——' + p.desc + '。\n（领取奖励：' + parts.join(' · ') + '）');
    addLog('COMMISSION', '完成委托「' + p.title + '」：' + parts.join(' · ') + (bonusText ? ' · ' + bonusText : ''));
    refreshStats(); renderMapCard(); try { renderCommissionCard(); } catch (e) {}
    return { ok: true, key: key, reward: rw, allClaimed: !!c.allClaimedAt, bonus: !!bonusText, text: parts.join(' · ') };
  }
  function musicSetForBand(bandId) { for (var i = 0; i < MUSIC_SETS.length; i++) if (MUSIC_SETS[i].bandId === bandId) return MUSIC_SETS[i]; return null; }
  function ownedMusicSets() {
    var mc = ensureMusicCollection();
    return MUSIC_SETS.filter(function (st) { return !!mc.records[st.record] && !!mc.vintage[st.vintage]; }).map(function (st) { return st.bandId; });
  }
  function hasMusicSet(bandId) { return ownedMusicSets().indexOf(bandId) >= 0; }
  function showLyricFor(ls, idx) {
    var arr = MUSIC_LYRICS[ls && ls.bandId] || [];
    return arr[Math.max(0, Math.min(arr.length - 1, Number(idx) || 0))] || '';
  }
  function collectRecordAudition() {
    if (activeCard().id !== 'senpai') return { ok: false, error: 'card' };
    var mc = ensureMusicCollection();
    if (mc.recordAudition && mc.recordAudition.date === today()) return { ok: false, error: 'daily_done' };
    var band = musicBandForToday(0);
    var rec = RECORD_CATALOG.filter(function (x) { return x.bandId === band.id; })[0] || RECORD_CATALOG[0];
    var owned = !!mc.records[rec.id];
    var fansGain = owned ? 4 : 2;
    mc.recordAudition = { date: today(), bandId: band.id, recordId: rec.id, fansGain: fansGain, owned: owned, at: Date.now() };
    mc.bandFans[band.id] = (Number(mc.bandFans[band.id]) || 0) + fansGain;
    mc.totalFans = (Number(mc.totalFans) || 0) + fansGain;
    if (!Array.isArray(mc.listenLog)) mc.listenLog = [];
    mc.listenLog.push({ kind: 'audition', recordId: rec.id, bandId: band.id, at: Date.now() });
    if (mc.listenLog.length > 20) mc.listenLog.shift();
    addFavor(3);
    stats.mood = clampState((Number(stats.mood) || 0) + 4);
    stats.trust = Math.min(100, (Number(stats.trust) || 0) + 1);
    try { commissionIncrement('record_audition', 1); } catch (e) {}
    var pass = grantStreetStamp('record');
    var tracks = (rec.tracks || band.songs || []).join(' / ');
    return {
      ok: true, bandId: band.id, bandName: band.name, recordId: rec.id, recordName: rec.name,
      tracks: tracks, owned: owned, fansGain: fansGain, streetPass: pass,
      text: '试听了「' + rec.name + '」：' + tracks + ' · 好感 +3 · 心情 +4 · 信赖 +1 · 粉丝度 +' + fansGain + (owned ? '（已收藏加成）' : '') + (pass.text ? ' · ' + pass.text : '')
    };
  }
  function recordDailyListen() {
    var r = collectRecordAudition();
    if (!r.ok) { if (r.error === 'daily_done') toast('今日试听已完成，明天再来唱片行'); return r; }
    stageAndSave();
    showStory('下北沢レコード · 今日试听', '先輩把唱针轻轻放下，黑胶的底噪在暖灯下铺开。她跟着旋律轻轻点头，把一只耳机分给你：「……後輩、この曲、一緒に聴こう。今日の下北沢の音だよ。」\n（' + r.text + '）');
    addLog('MUSIC', '唱片行今日试听：' + r.recordName + ' · 粉丝度 +' + r.fansGain + ' · 好感 +3 · 心情 +4 · 信赖 +1' + (r.streetPass && r.streetPass.bonus ? ' · 今日音乐街巡礼完成' : ''));
    refreshStats(); renderMapCard(); try { renderMusicSceneCard(); } catch (e) {}
    return r;
  }
  function collectVintageTryOn() {
    if (activeCard().id !== 'senpai') return { ok: false, error: 'card' };
    var mc = ensureMusicCollection();
    if (mc.vintageTryOn && mc.vintageTryOn.date === today()) return { ok: false, error: 'daily_done' };
    var idx = wxHash32(today() + '|vintage') % VINTAGE_CATALOG.length;
    var item = VINTAGE_CATALOG[idx];
    var owned = !!mc.vintage[item.id];
    var set = MUSIC_SETS.filter(function (st) { return st.vintage === item.id; })[0];
    var band = set ? (MUSIC_BANDS.filter(function (b) { return b.id === set.bandId; })[0] || null) : null;
    var moodGain = owned ? 6 : 4;
    addFavor(3);
    stats.mood = clampState((Number(stats.mood) || 0) + moodGain);
    stats.desire = clampDesire((Number(stats.desire) || 0) + 2);
    stats.possess = Math.min(100, (Number(stats.possess) || 0) + 1);
    if (owned) stats.trust = Math.min(100, (Number(stats.trust) || 0) + 2);
    mc.vintageTryOn = { date: today(), itemId: item.id, owned: owned, moodGain: moodGain, at: Date.now() };
    try { commissionIncrement('vintage_try', 1); } catch (e) {}
    var pass = grantStreetStamp('vintage');
    return {
      ok: true, itemId: item.id, itemName: item.name, era: item.era || '', owned: owned,
      bandId: band ? band.id : '', bandName: band ? band.name : '', moodGain: moodGain, streetPass: pass,
      text: '试搭「' + item.name + '」（' + (item.era || '古着') + '）：好感 +3 · 心情 +' + moodGain + ' · 性欲 +2 · 占有欲 +1' + (owned ? ' · 信赖 +2（已收藏加成）' : '') + (pass.text ? ' · ' + pass.text : '')
    };
  }
  function vintageDailyTry() {
    var r = collectVintageTryOn();
    if (!r.ok) { if (r.error === 'daily_done') toast('今日试搭已完成，明天再来古着屋'); return r; }
    stageAndSave();
    showStory('下北沢古着屋 · 今日试搭', '先輩从衣架上取下「' + r.itemName + '」，对着镜灯比了比肩线，又转身在你面前轻轻晃了晃衣角：「……どう？後輩、似合ってる？今日はこれにしようかな。」\n（' + r.text + '）');
    addLog('MUSIC', '古着屋今日试搭：' + r.itemName + ' · 好感 +3 · 心情 +' + r.moodGain + ' · 性欲 +2 · 占有欲 +1' + (r.streetPass && r.streetPass.bonus ? ' · 今日音乐街巡礼完成' : ''));
    refreshStats(); renderMapCard(); try { renderMusicSceneCard(); } catch (e) {}
    return r;
  }
  function beginTheaterRun(playId, opts) {
    if (activeCard().id !== 'senpai') return { ok: false, error: 'card' };
    var mc = ensureMusicCollection();
    if (stats.theaterRun && stats.theaterRun.active) return { ok: false, error: 'active', run: JSON.parse(JSON.stringify(stats.theaterRun)) };
    var play = theaterPlayById(playId) || dailyTheaterPlay();
    var firstShow = (Number(mc.theaterShows) || 0) === 0;
    mc.theaterShows = (Number(mc.theaterShows) || 0) + 1;
    mc.theaterTickets = (Number(mc.theaterTickets) || 0) + 1;
    var ticketNo = 'TH-' + String(mc.theaterTickets).padStart(4, '0');
    var run = { active: true, playId: play.id, playName: play.name, genre: play.genre, act: 0, actCount: play.acts.length, ticketNo: ticketNo, startedAt: Date.now(), finishedAt: 0, accent: play.accent };
    stats.theaterRun = run;
    mc.lastTheater = { playId: play.id, playName: play.name, ticketNo: ticketNo, date: today(), at: Date.now() };
    mc.theaterPlays[play.id] = (Number(mc.theaterPlays[play.id]) || 0) + 1;
    if (firstShow) { addFavor(5); addLog('MUSIC', '小剧场首演加成：好感 +5'); }
    var pass = grantStreetStamp('theater');
    return { ok: true, run: run, play: play, firstShow: firstShow, streetPass: pass };
  }
  function showTheaterAct(run, extra) {
    var play = theaterPlayById(run && run.playId) || THEATER_PLAYS[0];
    var idx = Math.max(0, Math.min(play.acts.length - 1, Number(run && run.act) || 0));
    var act = play.acts[idx], stageNo = idx + 1;
    showStory('下北沢小劇場 · ' + act.title, act.text + '\n（《' + play.name + '》第 ' + stageNo + '/' + play.acts.length + ' 幕 · 票根 ' + run.ticketNo + (extra ? ' · ' + extra : '') + '）');
    try { vnSayAction('小剧场 · ' + play.name + ' · ' + act.title, act.text + '\n（第 ' + stageNo + '/' + play.acts.length + ' 幕「' + act.title + '」· 票根 ' + run.ticketNo + ' · 先輩小声说：「' + act.line + '」）', [{ who: '先輩', text: act.line }], null); } catch (e) {}
  }
  function startTheaterShow(playId) {
    var r = beginTheaterRun(playId, {});
    if (!r.ok) {
      if (r.error === 'active') toast('已有一场剧目正在上演，请先推进到谢幕');
      else if (r.error === 'card') toast('只有先輩本体可以观看小剧场');
      return r;
    }
    stats.mood = clampState((Number(stats.mood) || 0) + 6);
    stats.trust = Math.min(100, (Number(stats.trust) || 0) + 2);
    addFavor(3);
    try { setSenpaiActivity('看电影'); } catch (e) {}
    try { var wx = weatherPlaceSynergy('theater'); if (wx) applyWeatherSynergy(wx); } catch (e) {}
    stageAndSave();
    showTheaterAct(r.run, '');
    addLog('MUSIC', '小剧场开演《' + r.play.name + '》：' + r.run.ticketNo + ' · 第 1/' + r.run.actCount + ' 幕' + (r.firstShow ? ' · 首演好感 +5' : '') + (r.streetPass && r.streetPass.text ? ' · ' + r.streetPass.text : ''));
    refreshStats(); renderMapCard(); try { renderMusicSceneCard(); } catch (e) {}
    return { ok: true, playId: r.play.id, playName: r.play.name, ticket: r.run.ticketNo, act: 0, actCount: r.run.actCount, firstShow: r.firstShow };
  }
  function advanceTheaterRun() {
    var run = stats.theaterRun;
    if (!run || !run.active) { toast('当前没有正在上演的小剧场剧目'); return { ok: false, error: 'no_run' }; }
    var play = theaterPlayById(run.playId) || THEATER_PLAYS[0];
    if ((Number(run.act) || 0) + 1 >= play.acts.length) {
      run.active = false; run.finished = true; run.finishedAt = Date.now();
      var mc = ensureMusicCollection();
      mc.theaterFinished = (Number(mc.theaterFinished) || 0) + 1;
      try { commissionIncrement('theater_finish', 1); } catch (e) {}
      var rw = play.reward || { favor: 4, trust: 3, mood: 4 };
      addFavor(rw.favor || 0);
      stats.trust = Math.min(100, (Number(stats.trust) || 0) + (rw.trust || 0));
      stats.mood = clampState((Number(stats.mood) || 0) + (rw.mood || 0));
      stageAndSave();
      var finalLine = play.acts[play.acts.length - 1].line || '';
      var msg = '《' + play.name + '》谢幕，红丝绒幕布缓缓合上，全场掌声响起。先輩轻轻拍了拍手，转头看你：「' + finalLine + '」\n（演出完成：第 ' + play.acts.length + '/' + play.acts.length + ' 幕 · 票根 ' + run.ticketNo + ' · 好感 +' + (rw.favor || 0) + ' · 信赖 +' + (rw.trust || 0) + ' · 心情 +' + (rw.mood || 0) + ' · 小剧场已完成 ' + mc.theaterFinished + ' 场）';
      showStory('下北沢小劇場 · 谢幕', msg);
      try { vnSayAction('小剧场 · ' + play.name + ' · 谢幕', msg, [], null); } catch (e) {}
      addLog('MUSIC', '小剧场完成《' + play.name + '》：票根 ' + run.ticketNo + ' · 好感 +' + (rw.favor || 0) + ' · 信赖 +' + (rw.trust || 0) + ' · 心情 +' + (rw.mood || 0));
      refreshStats(); renderMapCard(); try { renderMusicSceneCard(); } catch (e) {}
      return { ok: true, finished: true, playId: play.id, playName: play.name, ticket: run.ticketNo };
    }
    run.act = (Number(run.act) || 0) + 1;
    stageAndSave();
    showTheaterAct(run, '');
    addLog('MUSIC', '小剧场《' + play.name + '》推进至第 ' + (run.act + 1) + '/' + play.acts.length + ' 幕「' + play.acts[run.act].title + '」');
    refreshStats(); renderMapCard(); try { renderMusicSceneCard(); } catch (e) {}
    return { ok: true, finished: false, act: run.act, title: play.acts[run.act].title, playName: play.name, ticket: run.ticketNo };
  }
  function takeShowPhoto() {
    var ls = stats.liveShow;
    if (!ls || !ls.done) return { ok: false, error: 'no_done_show' };
    if (ls.photoTaken) return { ok: false, error: 'photo_taken' };
    var band = MUSIC_BANDS.filter(function (b) { return b.id === ls.bandId; })[0] || MUSIC_BANDS[0];
    var mc = ensureMusicCollection(), setOn = hasMusicSet(band.id);
    var caption = '与先輩在 ' + band.name + ' 演出后的合影（票根 ' + (ls.ticketNo || ('SHM-' + String(mc.tickets || 0).padStart(4, '0'))) + ' · 气氛 ' + ls.hype + '%）';
    ls.photoTaken = true;
    mc.photos.push({ bandId: band.id, bandName: band.name, caption: caption, img: 'gallery/event_livehouse.webp', hype: ls.hype, at: Date.now() });
    stats.mood = clampState((Number(stats.mood) || 0) + 2);
    stats.possess = Math.min(100, (Number(stats.possess) || 0) + 3);
    addFavor(8 + (setOn ? 2 : 0));
    stageAndSave();
    showStory('Livehouse · 合影留念', '演出结束后，先輩把汗湿的额发别到耳后，靠过来看向镜头：「……記念に撮ろう。後輩と一緒に来た、大切な夜だから。」\n（' + caption + ' · 好感 +' + (8 + (setOn ? 2 : 0)) + ' · 占有欲 +3 · 心情 +2 · 已收入合影 ' + mc.photos.length + ' 张）');
    addLog('MUSIC', 'Livehouse 合影：' + band.name + ' · 气氛 ' + ls.hype + '% · 合影 ' + mc.photos.length + ' 张');
    refreshStats(); renderMapCard();
    return { ok: true, bandId: band.id, caption: caption, photos: mc.photos.length };
  }
  function buySignedRecord() {
    if (activeCard().id !== 'senpai') return { ok: false, error: 'card' };
    var ls = stats.liveShow;
    if (!ls || !ls.done) return { ok: false, error: 'no_done_show' };
    var band = MUSIC_BANDS.filter(function (b) { return b.id === ls.bandId; })[0] || MUSIC_BANDS[0];
    var mc = ensureMusicCollection();
    if (mc.signed[band.id]) return { ok: false, error: 'owned' };
    var price = 1400;
    if ((Number(stats.yen) || 0) < price) return { ok: false, error: 'no_money' };
    stats.yen = (Number(stats.yen) || 0) - price;
    mc.signed[band.id] = { at: Date.now(), bandId: band.id, name: band.name + '「' + band.songs[0] + '」签名纪念盘', price: price };
    stats.mood = clampState((Number(stats.mood) || 0) + 8);
    stats.trust = Math.min(100, (Number(stats.trust) || 0) + 4);
    stats.possess = Math.min(100, (Number(stats.possess) || 0) + 4);
    addFavor(18);
    stageAndSave();
    showStory('下北沢レコード · 签名纪念盘', '演出结束后，先輩在唱片行角落找到乐队签过名的纪念盘，指尖在封套上停了停：「……これ、最後の一枚だったって。後輩、聴いてみる？」\n（购入：' + price + ' 円 · 好感 +18 · 心情 +8 · 信赖 +4 · 占有欲 +4 · 已收入签名盘收藏）');
    addLog('MUSIC', '购买签名纪念盘「' + band.name + '」：-1400 円 · 好感 +18 · 信赖 +4 · 占有欲 +4');
    refreshStats(); renderMapCard();
    return { ok: true, bandId: band.id, yen: stats.yen };
  }
  var liveShowAudio = null, liveShowBgmOn = true;
  var recordPreviewAudio = null, recordPreviewId = '', recordPreviewPlaying = false;
  var LIVE_BGM_TRACKS = ['INMU-KING.mp3', 'YAJU-U.mp3'];
  function stopRecordPreview() {
    try { if (recordPreviewAudio) { recordPreviewAudio.pause(); recordPreviewAudio.currentTime = 0; recordPreviewAudio = null; } } catch (e) {}
    recordPreviewId = ''; recordPreviewPlaying = false;
  }
  function toggleRecordPreview(recordId) {
    var mc = ensureMusicCollection();
    if (!mc.records[recordId]) return { ok: false, error: 'not_owned' };
    if (recordPreviewPlaying && recordPreviewId === recordId) {
      stopRecordPreview(); stageAndSave();
      try { renderCollectionWall(); } catch (e) {}
      addLog('MUSIC', '停止播放已收藏唱片');
      return { ok: true, playing: false, recordId: recordId };
    }
    stopRecordPreview();
    try { stopLiveShowBgm(); } catch (e) {}
    var rec = RECORD_CATALOG.filter(function (x) { return x.id === recordId; })[0];
    if (!rec) return { ok: false, error: 'unknown_item' };
    var track = liveShowBgmTrack(rec.bandId);
    recordPreviewId = recordId; recordPreviewPlaying = true;
    try {
      if (typeof Audio !== 'undefined') {
        recordPreviewAudio = new Audio('../audio/' + track);
        recordPreviewAudio.loop = true; recordPreviewAudio.volume = 0.28;
        var p = recordPreviewAudio.play(); if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
    if (!Array.isArray(mc.listenLog)) mc.listenLog = [];
    mc.listenLog.push({ kind: 'play', recordId: rec.id, bandId: rec.bandId, at: Date.now() });
    if (mc.listenLog.length > 20) mc.listenLog.shift();
    mc.lastPlayedRecord = { recordId: rec.id, bandId: rec.bandId, at: Date.now() };
    stageAndSave();
    addLog('MUSIC', '播放已收藏唱片：' + rec.name + ' · BGM ' + track);
    return { ok: true, playing: true, recordId: rec.id, bandId: rec.bandId, track: track };
  }
  function recordPreviewState() {
    return { playing: recordPreviewPlaying, recordId: recordPreviewId, hasAudio: !!recordPreviewAudio };
  }
  var BAND_BGM_TRACKS = {
    shimokita_boys: 'band_shimokita_boys.ogg',
    shelter_girls: 'band_shelter_girls.ogg',
    chasawa_blues: 'band_chasawa_blues.ogg',
    neon_noise: 'band_neon_noise.ogg'
  };
  function liveShowBgmTrack(bandId) {
    if (BAND_BGM_TRACKS[bandId]) return BAND_BGM_TRACKS[bandId];
    var idx = 0; for (var i = 0; i < MUSIC_BANDS.length; i++) if (MUSIC_BANDS[i].id === bandId) idx = i;
    return LIVE_BGM_TRACKS[idx % LIVE_BGM_TRACKS.length];
  }
  function startLiveShowBgm(track) {
    try {
      stopRecordPreview();
      stopLiveShowBgm();
      if (!track || typeof Audio === 'undefined') return;
      liveShowAudio = new Audio('../audio/' + track);
      liveShowAudio.loop = true; liveShowAudio.volume = 0.32;
      if (liveShowBgmOn) { var p = liveShowAudio.play(); if (p && p.catch) p.catch(function () {}); }
    } catch (e) {}
  }
  function stopLiveShowBgm() {
    try { if (liveShowAudio) { liveShowAudio.pause(); liveShowAudio.currentTime = 0; liveShowAudio = null; } } catch (e) {}
  }
  function toggleLiveShowBgm() {
    liveShowBgmOn = !liveShowBgmOn;
    try {
      if (stats.liveShow) stats.liveShow.bgmOn = liveShowBgmOn;
      if (liveShowAudio) { if (liveShowBgmOn) { var p = liveShowAudio.play(); if (p && p.catch) p.catch(function () {}); } else liveShowAudio.pause(); }
      save(LS.stats, stats); refreshStats(); renderMapCard();
    } catch (e) {}
    return { ok: true, on: liveShowBgmOn };
  }
  function startLiveShow() {
    if (!requireModelConnected()) return { ok: false, error: 'model' };
    if (activeCard().id !== 'senpai') return { ok: false, error: 'card' };
    if (stats.liveShow && stats.liveShow.active) return { ok: false, error: 'active' };
    var mc = ensureMusicCollection();
    var band = musicBandForToday(0);
    var bgmTrack = liveShowBgmTrack(band.id);
    stats.liveShow = { active: true, done: false, bandId: band.id, bandName: band.name, genre: band.genre, songs: band.songs.slice(), song: 0, hype: 0, lastLyric: '', bgmTrack: bgmTrack, bgmOn: liveShowBgmOn, phase: 'enter', phaseHistory: [{ phase: 'enter', at: Date.now() }], cheerStyle: 'rhythm', cheerLog: [], bandLevelUp: false, startedAt: Date.now() };
    startLiveShowBgm(bgmTrack);
    save(LS.stats, stats);
    addLog('MUSIC', 'Livehouse 开演：' + band.name + '（' + band.genre + '）· 下北沢ライブハウス · 阶段：入场');
    showStory('Livehouse · ' + band.name, '下北沢ライブハウス的地下空间挤满了人，霓虹灯牌下音箱轰响。今晚是「' + band.name + '」（' + band.genre + '），先輩把荧光棒塞到你手里：「……後輩、ちゃんとついてきてね。この街の音、最高だから！」\n（演出开始：入场 → 演出中 → 安可 → 结束 四阶段 · 共 3 首曲目；每首可从「节奏应援 / 合唱应援 / 跳跃应援」三选一，点击「入场 / 跟着节奏」推进；完成后解锁演出纪念、乐队粉丝等级与后续约会）');
    refreshStats(); renderMapCard();
    return { ok: true, band: band.id, bandName: band.name, genre: band.genre, songs: band.songs.slice(), phase: 'enter' };
  }
  function pushLivePhase(ls, phase) {
    if (!ls) return;
    if (!Array.isArray(ls.phaseHistory)) ls.phaseHistory = [];
    ls.phase = phase;
    ls.phaseHistory.push({ phase: phase, at: Date.now() });
  }
  function setLiveCheerStyle(style) {
    if (!LIVE_CHEER_STYLES[style]) return { ok: false, error: 'unknown_style' };
    var ls = stats.liveShow;
    if (!ls || !ls.active) return { ok: false, error: 'no_show' };
    ls.cheerStyle = style;
    stageAndSave();
    addLog('MUSIC', 'Livehouse 应援方式切换：' + LIVE_CHEER_STYLES[style].label);
    refreshStats(); renderMapCard();
    return { ok: true, style: style, label: LIVE_CHEER_STYLES[style].label, desc: LIVE_CHEER_STYLES[style].desc };
  }
  function advanceLiveShow() {
    var ls = stats.liveShow;
    if (!ls || !ls.active) return { ok: false, error: 'no_show' };
    var band = MUSIC_BANDS.filter(function (b) { return b.id === ls.bandId; })[0] || MUSIC_BANDS[0];
    var songName = band.songs[Math.min(ls.song, band.songs.length - 1)] || band.songs[0];
    if (!ls.phase || ls.phase === 'enter') pushLivePhase(ls, 'playing');
    var style = LIVE_CHEER_STYLES[ls.cheerStyle] || LIVE_CHEER_STYLES.rhythm;
    var seed = wxHash32(today() + '|hype|' + (ls.song || 0) + '|' + (ls.hype || 0));
    var gainHype = style.id === 'rhythm' ? (24 + (seed % 9)) : (style.gainBase + (seed % style.gainRange));
    ls.hype = Math.min(100, (Number(ls.hype) || 0) + gainHype);
    ls.lastLyric = showLyricFor(ls, ls.song);
    if (!Array.isArray(ls.cheerLog)) ls.cheerLog = [];
    ls.cheerLog.push({ song: songName, style: style.id, styleLabel: style.label, gain: gainHype, hype: ls.hype });
    ls.song = (Number(ls.song) || 0) + 1;
    var fx = style.fx || {};
    if (fx.favor) addFavor(fx.favor);
    if (fx.mood) stats.mood = clampState((Number(stats.mood) || 0) + fx.mood);
    if (fx.desire) stats.desire = clampDesire((Number(stats.desire) || 0) + fx.desire);
    if (fx.trust) stats.trust = Math.min(100, (Number(stats.trust) || 0) + fx.trust);
    if (style.energy) stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + style.energy));
    var mc = ensureMusicCollection();
    if (ls.song >= 3) {
      if (ls.phase !== 'encore') pushLivePhase(ls, 'encore');
      ls.encoreAt = Date.now();
      ls.active = false; ls.done = true; ls.finishedAt = Date.now();
      pushLivePhase(ls, 'ended');
      mc.shows = (Number(mc.shows) || 0) + 1;
      mc.lastBand = band.id; mc.lastShowAt = Date.now(); mc.lastShowDate = today();
      mc.seenBands[band.id] = true;
      var setOn = hasMusicSet(band.id);
      var fansGain = Math.max(1, Math.round((Number(ls.hype) || 0) / 5)) + (setOn ? 5 : 0);
      var oldFans = Number(mc.bandFans[band.id]) || 0;
      var newFans = oldFans + fansGain;
      mc.bandFans[band.id] = newFans;
      mc.totalFans = (Number(mc.totalFans) || 0) + fansGain;
      var lvUp = awardBandLevel(band.id, oldFans, newFans);
      ls.bandLevelUp = lvUp.levelUp; ls.bandLevel = lvUp.to; ls.bandLevelTitle = (BAND_LEVELS[lvUp.to - 1] || BAND_LEVELS[0]).title;
      mc.tickets = (Number(mc.tickets) || 0) + 1;
      mc.lastTicket = { no: 'SHM-' + String(mc.tickets).padStart(4, '0'), bandId: band.id, bandName: band.name, date: today(), hype: ls.hype, at: Date.now() };
      ls.ticketNo = mc.lastTicket.no; ls.fansGain = fansGain; ls.photoTaken = false; ls.signedBought = !!mc.signed[band.id];
      stats.trust = Math.min(100, (Number(stats.trust) || 0) + 6 + (setOn ? 3 : 0));
      stats.mood = clampState((Number(stats.mood) || 0) + 10);
      addFavor(12 + (setOn ? 5 : 0));
      try { commissionIncrement('live_finish', 1); } catch (e) {}
      if ((Number(ls.hype) || 0) >= 70) { try { commissionIncrement('live_hype70', 1); } catch (e) {} }
      var pass = grantStreetStamp('live');
      stageAndSave();
      addLog('MUSIC', 'Livehouse 演出结束：' + band.name + ' · 安可！气氛 ' + ls.hype + '% · 票根 ' + mc.lastTicket.no + ' · 粉丝度 +' + fansGain + ' · 好感 +' + (12 + (setOn ? 5 : 0)) + ' · 信赖 +' + (6 + (setOn ? 3 : 0)) + ' · 心情 +10 · 阶段：入场 → 演出中 → 安可 → 结束' + (setOn ? ' · 套装加成生效' : '') + (lvUp.text ? ' · ' + lvUp.text : '') + (pass.text ? ' · ' + pass.text : ''));
      showStory('Livehouse · 安可结束', band.name + ' 的演出在全场安可声中落幕。先輩的额发被汗打湿，眼睛却亮得惊人：「……最高だったね。後輩、このバンドのレコード、下北沢レコードにあったよね？一緒に探そう。」\n（演出完成：气氛 ' + ls.hype + '% · 票根 ' + mc.lastTicket.no + ' · 粉丝度 +' + fansGain + ' · 好感 +' + (12 + (setOn ? 5 : 0)) + ' · 信赖 +' + (6 + (setOn ? 3 : 0)) + ' · 心情 +10 · 共完成 Livehouse 演出 ' + mc.shows + ' 场' + (setOn ? ' · 图鉴套装加成生效' : '') + (lvUp.text ? ' · ' + lvUp.text : '') + (pass.text ? ' · ' + pass.text : '') + '；可合影、买签名纪念盘，或带先輩去约会）');
      refreshStats(); renderMapCard();
      return { ok: true, finished: true, band: band.id, hype: ls.hype, shows: mc.shows, ticket: mc.lastTicket.no, fansGain: fansGain, setBonus: setOn, phase: 'ended', cheerLog: ls.cheerLog.slice(), bandLevelUp: lvUp.levelUp, bandLevel: lvUp.to };
    }
    stageAndSave();
    var phLabel = livePhaseInfo(ls).label;
    var fxText = '好感 +' + (fx.favor || 0) + ' · 心情 +' + (fx.mood || 0) + ' · 性欲 +' + (fx.desire || 0) + (fx.trust ? ' · 信赖 +' + fx.trust : '') + (style.energy ? ' · 精力 ' + style.energy : '');
    try { vnSayAction('Livehouse · ' + band.name + '「' + songName + '」', '舞台灯光扫过人群，音箱震得胸口发烫。歌词：「' + ls.lastLyric + '」\n（阶段：' + phLabel + ' · 应援：' + style.label + ' · 第 ' + ls.song + '/3 首 · 气氛 ' + ls.hype + '% · ' + fxText + '）', [{ who: '先輩', text: '……後輩、今の歌詞、一緒に歌おう！' }], null); } catch (e) {}
    addLog('MUSIC', 'Livehouse 演出中（' + phLabel + ' · ' + style.label + '）：' + band.name + '「' + songName + '」· ' + ls.song + '/3 · 歌词「' + ls.lastLyric + '」· 气氛 ' + ls.hype + '% · ' + fxText);
    refreshStats(); renderMapCard();
    return { ok: true, finished: false, song: ls.song, songName: songName, lyric: ls.lastLyric, hype: ls.hype, phase: ls.phase, style: style.id, styleLabel: style.label };
  }
  function buyMusicItem(kind, id) {
    if (activeCard().id !== 'senpai') return { ok: false, error: 'card' };
    var mc = ensureMusicCollection(), item = null, bucket = kind === 'record' ? mc.records : mc.vintage;
    var list = kind === 'record' ? RECORD_CATALOG : VINTAGE_CATALOG;
    item = list.filter(function (x) { return x.id === id; })[0];
    if (!item) return { ok: false, error: 'unknown_item' };
    if (bucket[id]) return { ok: false, error: 'owned' };
    if ((Number(stats.yen) || 0) < item.price) return { ok: false, error: 'no_money' };
    var setsBefore = ownedMusicSets();
    stats.yen = (Number(stats.yen) || 0) - item.price;
    bucket[id] = { at: Date.now(), name: item.name, price: item.price };
    var fxx = item.fx || {}, parts = [];
    if (fxx.favor) { addFavor(fxx.favor); parts.push('好感 +' + fxx.favor); }
    if (fxx.mood) { stats.mood = clampState((Number(stats.mood) || 0) + fxx.mood); parts.push('心情 +' + fxx.mood); }
    if (fxx.trust) { stats.trust = Math.min(100, (Number(stats.trust) || 0) + fxx.trust); parts.push('信赖 +' + fxx.trust); }
    if (fxx.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + fxx.desire); parts.push('性欲 +' + fxx.desire); }
    if (fxx.possess) { stats.possess = Math.min(100, (Number(stats.possess) || 0) + fxx.possess); parts.push('占有欲 +' + fxx.possess); }
    stageAndSave();
    var newSet = null;
    try {
      var setsAfter = ownedMusicSets();
      for (var si = 0; si < setsAfter.length; si++) if (setsBefore.indexOf(setsAfter[si]) < 0) newSet = musicSetForBand(setsAfter[si]);
    } catch (e) {}
    var setText = '';
    if (newSet) {
      addFavor(10); stats.trust = Math.min(100, (Number(stats.trust) || 0) + 5); stats.mood = clampState((Number(stats.mood) || 0) + 5);
      setText = ' · 图鉴套装完成「' + newSet.name + '」：好感 +10 · 信赖 +5 · 心情 +5（' + newSet.desc + '）';
      addLog('MUSIC', '图鉴套装完成：' + newSet.name + ' · 好感 +10 · 信赖 +5 · 心情 +5');
    }
    var collectionText = '';
    if (kind === 'vintage') {
      var vc = Object.keys(mc.vintage).length;
      if ((vc === 2 || vc === 4) && !mc.vintageMilestones[vc]) {
        mc.vintageMilestones[vc] = Date.now();
        if (vc === 2) {
          addFavor(4); stats.mood = clampState((Number(stats.mood) || 0) + 3);
          collectionText = ' · 古着收藏 2/4 里程碑：好感 +4 · 心情 +3';
        } else {
          addFavor(8); stats.trust = Math.min(100, (Number(stats.trust) || 0) + 4); stats.possess = Math.min(100, (Number(stats.possess) || 0) + 2); stats.mood = clampState((Number(stats.mood) || 0) + 4);
          collectionText = ' · 古着收藏 4/4 里程碑：好感 +8 · 信赖 +4 · 占有欲 +2 · 心情 +4';
        }
        addLog('MUSIC', '古着收藏里程碑 ' + vc + '/4：' + collectionText.replace(/^ · /, ''));
      }
    }
    var title = (kind === 'record' ? '下北沢レコード · ' : '下北沢古着屋 · ') + item.name;
    showStory(title, '先輩拿起「' + item.name + '」看了看，又看向你：「' + item.line + '」\n（购入：' + item.price + ' 円 · ' + parts.join(' · ') + ' · 已收入' + (kind === 'record' ? '唱片图鉴' : '古着图鉴') + setText + collectionText + '）');
    addLog('MUSIC', (kind === 'record' ? '购买唱片' : '购买古着') + '「' + item.name + '」：-' + item.price + ' 円 · ' + parts.join(' · ') + (newSet ? ' · 套装 ' + newSet.name : '') + collectionText);
    refreshStats(); renderMapCard();
    return { ok: true, kind: kind, id: item.id, name: item.name, price: item.price, fx: item.fx, yen: stats.yen };
  }
  function stageAndSave() { try { save(LS.stats, stats); } catch (e) {} }
  function weatherPlaceSynergy(locType) {
    var w = weatherFor(), wid = w.id, out = null;
    if ((locType === 'livehouse' || locType === 'theater') && (wid === 'rain' || wid === 'storm')) out = { label: '雨天室内演出', fx: { favor: 2, trust: 1 }, text: '雨天躲进 Livehouse / 小剧场看演出正合适' };
    else if (locType === 'onsen' && (wid === 'snow' || wid === 'cold')) out = { label: '雪天温泉', fx: { mood: 3, trust: 2 }, text: '雪天泡温泉格外治愈' };
    else if (locType === 'beach' && wid === 'heat') out = { label: '酷暑海滩', fx: { mood: 2, desire: 1 }, text: '酷暑的海滩与比基尼最舒服' };
    else if (locType === 'mountain' && wid === 'sunny') out = { label: '晴天山顶', fx: { mood: 2, favor: 1 }, text: '晴天山顶视野绝佳' };
    else if (locType === 'forest' && (wid === 'sunny' || wid === 'heat')) out = { label: '林间阳光', fx: { energy: 2, mood: 1 }, text: '林间阳光与树荫刚好，森林浴回精力' };
    return out;
  }
  function applyWeatherSynergy(sy) {
    if (!sy) return '';
    var fx = sy.fx || {}, parts = [];
    if (fx.favor) { addFavor(fx.favor); parts.push('好感 +' + fx.favor); }
    if (fx.mood) { stats.mood = clampState((Number(stats.mood) || 0) + fx.mood); parts.push('心情 +' + fx.mood); }
    if (fx.trust) { stats.trust = Math.min(100, (Number(stats.trust) || 0) + fx.trust); parts.push('信赖 +' + fx.trust); }
    if (fx.desire) { stats.desire = clampDesire((Number(stats.desire) || 0) + fx.desire); parts.push('性欲 +' + fx.desire); }
    if (fx.energy) { stats.energy = Math.max(0, Math.min(100, (Number(stats.energy) || 0) + fx.energy)); parts.push('精力 +' + fx.energy); }
    save(LS.stats, stats);
    try { addLog('WEATHER', '天气地点联动 · ' + sy.label + '：' + parts.join(' · ')); } catch (e) {}
    return '（天气联动 · ' + sy.label + '：' + sy.text + ' · ' + parts.join(' · ') + '）';
  }
  function commissionRewardText(rw) {
    var parts = [];
    if (rw && rw.yen) parts.push('零花钱 +' + rw.yen);
    if (rw && rw.favor) parts.push('好感 +' + rw.favor);
    if (rw && rw.trust) parts.push('信赖 +' + rw.trust);
    if (rw && rw.mood) parts.push('心情 +' + rw.mood);
    return parts.join(' · ') || '无';
  }
  function renderCommissionCard() {
    try {
      var card = $('#commissionCard'); if (!card) return;
      if (!localMap || currentTab !== 'map') { card.style.display = 'none'; return; }
      card.style.display = 'block';
      var st = commissionState();
      var hint = $('#commissionHint');
      if (hint) hint.textContent = '已领 ' + st.claimedCount + '/3 · 已完成 ' + st.doneCount + '/3' + (st.allClaimed ? ' · 额外奖励已领' : '');
      var summary = $('#commissionSummary');
      if (summary) summary.textContent = '每日 0 点刷新 · 完成委托后在下方领取奖励；三条全部领取额外奖励：好感 +6 · 零花钱 +300。';
      var list = $('#commissionList'); if (!list) return;
      list.innerHTML = '';
      st.items.forEach(function (it) {
        var row = document.createElement('div');
        row.className = 'commission-row' + (it.done ? ' done' : '') + (it.claimed ? ' claimed' : '');
        row.setAttribute('data-commission-key', it.key);
        var head = document.createElement('div'); head.className = 'commission-head';
        var title = document.createElement('b'); title.className = 'commission-title'; title.textContent = it.title;
        var progress = document.createElement('span'); progress.className = 'commission-progress';
        progress.textContent = it.claimed ? '已领取' : (it.done ? '可领取' : (it.count + '/' + it.target));
        head.appendChild(title); head.appendChild(progress);
        var desc = document.createElement('div'); desc.className = 'commission-desc';
        desc.textContent = it.desc + ' · 奖励：' + commissionRewardText(it.reward);
        row.appendChild(head); row.appendChild(desc);
        var btn = document.createElement('button'); btn.type = 'button';
        btn.className = 'btn small ' + (it.done && !it.claimed ? 'y' : 'ghost');
        btn.setAttribute('data-commission-claim', it.key);
        btn.disabled = !it.done || it.claimed;
        btn.textContent = it.claimed ? '已领取' : (it.done ? '领取奖励' : '未完成');
        row.appendChild(btn);
        list.appendChild(row);
      });
    } catch (e) {}
  }
  function renderCollectionWall() {
    try {
      var card = $('#collectionWallCard'); if (!card) return;
      if (!localMap || currentTab !== 'map') { card.style.display = 'none'; return; }
      card.style.display = 'block';
      var mc = ensureMusicCollection();
      var ownedRecs = Object.keys(mc.records).filter(function (id) { return !!mc.records[id]; });
      var ownedVints = Object.keys(mc.vintage).filter(function (id) { return !!mc.vintage[id]; });
      var hint = $('#wallHint');
      if (hint) hint.textContent = 'LP ' + ownedRecs.length + '/4 · 古着 ' + ownedVints.length + '/4 · 票根 ' + ((mc.tickets || 0) + (mc.theaterTickets || 0)) + ' 张';
      var grid = $('#wallGrid'); if (!grid) return;
      grid.innerHTML = '';
      function section(title, sub) {
        var sec = document.createElement('div'); sec.className = 'wall-section';
        var h = document.createElement('div'); h.className = 'wall-section-head';
        var b = document.createElement('b'); b.textContent = title;
        var sp = document.createElement('span'); sp.textContent = sub || '';
        h.appendChild(b); h.appendChild(sp); sec.appendChild(h); grid.appendChild(sec);
        return sec;
      }
      function empty(sec, text) { var d = document.createElement('div'); d.className = 'wall-empty'; d.textContent = text; sec.appendChild(d); }
      function row(sec, left, sub, btnLabel, attr, id) {
        var r = document.createElement('div'); r.className = 'wall-row';
        var wrap = document.createElement('div'); wrap.className = 'wall-row-text';
        var b = document.createElement('b'); b.textContent = left;
        var sm = document.createElement('small'); sm.textContent = sub || '';
        wrap.appendChild(b); wrap.appendChild(sm); r.appendChild(wrap);
        if (btnLabel) {
          var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn small'; btn.textContent = btnLabel;
          if (attr) btn.setAttribute(attr, id || '');
          r.appendChild(btn);
        }
        sec.appendChild(r); return r;
      }
      var recSec = section('唱片收藏', '已收藏 ' + ownedRecs.length + '/4 · 试听记录 ' + (Array.isArray(mc.listenLog) ? mc.listenLog.length : 0) + ' 次');
      if (!ownedRecs.length) empty(recSec, '还没有收藏 LP，去下北沢レコード淘一张吧。');
      else ownedRecs.forEach(function (id) {
        var rec = RECORD_CATALOG.filter(function (x) { return x.id === id; })[0] || { id: id, name: id, bandId: '', genre: '' };
        var playing = recordPreviewPlaying && recordPreviewId === id;
        row(recSec, rec.name, rec.genre + ' · 点击右侧播放/停止（循环 BGM）', playing ? '停止播放' : '播放', 'data-wall-play', id);
      });
      var vinSec = section('古着收藏', '已收藏 ' + ownedVints.length + '/4 · 里程碑 ' + (Object.keys(mc.vintageMilestones || {}).length ? Object.keys(mc.vintageMilestones).join('/') : '—'));
      if (!ownedVints.length) empty(vinSec, '还没有收藏古着，去下北沢古着屋试搭吧。');
      else ownedVints.forEach(function (id) {
        var v = VINTAGE_CATALOG.filter(function (x) { return x.id === id; })[0] || { name: id, era: '' };
        row(vinSec, v.name, v.era || '古着');
      });
      var liveSec = section('Livehouse 票根', '共 ' + (mc.tickets || 0) + ' 张 · 粉丝度 ' + (mc.totalFans || 0));
      if (mc.lastTicket) row(liveSec, mc.lastTicket.no, mc.lastTicket.bandName + ' · ' + mc.lastTicket.date + ' · 气氛 ' + mc.lastTicket.hype + '%');
      else empty(liveSec, '还没有 Livehouse 票根，去听一场演出吧。');
      var thSec = section('小剧场票根', '共 ' + (mc.theaterTickets || 0) + ' 张 · 完成 ' + (mc.theaterFinished || 0) + ' 场');
      if (mc.lastTheater) row(thSec, mc.lastTheater.ticketNo, '《' + mc.lastTheater.playName + '》 · ' + mc.lastTheater.date + ' · 已开演 ' + (mc.theaterPlays[mc.lastTheater.playId] || 1) + ' 次');
      else empty(thSec, '还没有小剧场票根，去选一部三幕剧目吧。');
      var bandSec = section('乐队粉丝等级', '每场演出积累粉丝度，升级获得好感 / 信赖 / 零花钱');
      MUSIC_BANDS.forEach(function (band) {
        var bi = bandLevelInfo(band.id);
        var next = bi.nextFans != null ? (bi.fans + '/' + bi.nextFans + ' → ' + bi.nextTitle) : (bi.fans + ' · 已满级');
        row(bandSec, band.name + ' · Lv.' + bi.level + ' ' + bi.title, '粉丝度 ' + bi.fans + ' · 下一级 ' + next);
      });
    } catch (e) {}
  }
  function bindDistrictUI() {
    var list = $('#commissionList');
    if (list && !list.__dcBound) {
      list.__dcBound = true;
      list.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button[data-commission-claim]') : null;
        if (!b || b.disabled) return;
        commissionClaim(b.getAttribute('data-commission-claim'));
        try { renderCommissionCard(); } catch (e) {}
      });
    }
    var wall = $('#wallGrid');
    if (wall && !wall.__dbBound) {
      wall.__dbBound = true;
      wall.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button[data-wall-play]') : null;
        if (!b) return;
        var id = b.getAttribute('data-wall-play');
        var r = toggleRecordPreview(id);
        if (r && r.ok) {
          var rec = RECORD_CATALOG.filter(function (x) { return x.id === id; })[0];
          toast(r.playing ? ('开始播放：' + (rec ? rec.name : id)) : '已停止播放');
          try { renderCollectionWall(); renderMusicSceneCard(); } catch (e) {}
        }
      });
    }
  }
  function renderMusicSceneCard() {
    try {
      var card = $('#musicSceneCard'); if (!card) return;
      var loc = mapCurrent(), type = loc ? loc.type : '';
      var show = ['livehouse', 'record', 'vintage', 'theater'].indexOf(type) >= 0;
      card.style.display = show ? 'block' : 'none';
      if (!show) { stopLiveShowBgm(); return; }
      if (type !== 'livehouse') stopLiveShowBgm();
      var title = $('#musicSceneTitle'), hint = $('#musicSceneHint'), text = $('#musicSceneText'), acts = $('#musicSceneActions'), col = $('#musicCollectionLine');
      var phaseStrip = $('#musicPhaseStrip');
      var mc = ensureMusicCollection();
      var ls = stats.liveShow;
      var photoThumb = $('#musicPhotoThumb');
      if (photoThumb) { if (type === 'livehouse' && mc.photos && mc.photos.length) { photoThumb.src = mc.photos[mc.photos.length - 1].img || 'gallery/event_livehouse.webp'; photoThumb.style.display = 'block'; } else { photoThumb.style.display = 'none'; } }
      var setsOwned = ownedMusicSets();
      if (col) col.textContent = '音乐街图鉴：唱片 ' + Object.keys(mc.records).length + '/4 · 古着 ' + Object.keys(mc.vintage).length + '/4 · Livehouse 演出 ' + (mc.shows || 0) + ' 场 · 小剧场 ' + (mc.theaterShows || 0) + ' 场（完成 ' + (mc.theaterFinished || 0) + ' 场） · 票根 ' + (mc.tickets || 0) + ' / TH ' + (mc.theaterTickets || 0) + ' · 粉丝度 ' + (mc.totalFans || 0) + ' · 合影 ' + (mc.photos ? mc.photos.length : 0) + ' · 签名盘 ' + Object.keys(mc.signed || {}).length + '/4 · 套装 ' + setsOwned.length + '/4 · 今日巡礼 ' + streetPassCount(mc) + '/4';
      card.style.setProperty('--band-accent', musicLocationAccent(type, ls));
      card.setAttribute('data-loc', type);
      acts.innerHTML = '';
      function mk(act, id, label, disabled, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn small ' + (cls || 'y'); b.textContent = label; b.disabled = !!disabled; b.setAttribute('data-music-act', act); if (id) b.setAttribute('data-music-id', id); acts.appendChild(b); return b; }
      function renderPhase(steps, current, doneAll) {
        if (!phaseStrip) return;
        phaseStrip.innerHTML = '';
        if (!steps || !steps.length) { phaseStrip.style.display = 'none'; return; }
        phaseStrip.style.display = 'flex';
        steps.forEach(function (label, i) {
          var sp = document.createElement('span'); sp.className = 'music-phase-step';
          var state = (doneAll || i < current) ? 'done' : (i === current ? 'current' : 'todo');
          sp.className += ' ' + state; sp.setAttribute('data-phase-state', state); sp.textContent = label;
          phaseStrip.appendChild(sp);
        });
      }
      if (type === 'livehouse') {
        var accentBand = ls && (ls.active || ls.done) ? ls.bandId : 'neon_noise';
        card.style.setProperty('--band-accent', BAND_ACCENTS[accentBand] || MUSIC_LOCATION_ACCENTS.livehouse);
        if (title) title.textContent = '下北沢ライブハウス · Livehouse';
        if (hint) hint.textContent = (ls && ls.active) ? ('演出中 · ' + ls.bandName) : (ls && ls.done ? ('上一场 · ' + ls.bandName) : '乐队与地下音乐');
        var liveLabels = LIVE_PHASES.map(function (p) { return p.label; });
        if (ls && (ls.active || ls.done)) {
          var lph = livePhaseInfo(ls);
          renderPhase(liveLabels, lph.idx, ls.phase === 'ended');
          card.setAttribute('data-phase', lph.id);
        } else { renderPhase([], 0, false); card.setAttribute('data-phase', 'idle'); }
        if (ls && ls.active) {
          var band = MUSIC_BANDS.filter(function (b) { return b.id === ls.bandId; })[0] || MUSIC_BANDS[0];
          var songName = band.songs[Math.min(ls.song, band.songs.length - 1)];
          var lpi = livePhaseInfo(ls);
          var cheer = LIVE_CHEER_STYLES[ls.cheerStyle] || LIVE_CHEER_STYLES.rhythm;
          var blv = bandLevelInfo(ls.bandId);
          if (text) text.textContent = '阶段 ' + (lpi.idx + 1) + '/4 · ' + lpi.label + ' · 正在演出：' + band.name + '（' + band.genre + '）· 第 ' + (ls.song + 1) + '/3 首「' + songName + '」· 歌词「' + showLyricFor(ls, ls.song) + '」· 气氛 ' + ls.hype + '% · 应援：' + cheer.label + '（' + cheer.desc + '）· 乐队 Lv.' + blv.level + ' ' + blv.title + '（粉丝度 ' + blv.fans + (blv.nextFans != null ? '/' + blv.nextFans : ' · 满级') + '）· BGM ' + (ls.bgmTrack || '—') + '（' + (liveShowBgmOn ? '播放中' : '已静音') + '）· 先輩正跟着鼓点看着你。';
          LIVE_CHEER_KEYS.forEach(function (k) {
            var st = LIVE_CHEER_STYLES[k];
            mk('live_style', k, (ls.cheerStyle === k ? '当前 · ' : '') + st.label, false, ls.cheerStyle === k ? 'y' : '');
          });
          mk('live_next', null, ls.phase === 'enter' ? '入场 / 跟着节奏' : '跟着节奏 / 合唱', false, 'y');
          mk('bgm_toggle', null, liveShowBgmOn ? '音乐：开' : '音乐：静音', false, '');
        } else if (ls && ls.done) {
          var b2 = MUSIC_BANDS.filter(function (b) { return b.id === ls.bandId; })[0] || MUSIC_BANDS[0];
          var setOn2 = hasMusicSet(ls.bandId);
          var blv2 = bandLevelInfo(ls.bandId);
          if (text) text.textContent = '上一场：' + b2.name + ' · 安可结束（气氛 ' + ls.hype + '% · 票根 ' + (ls.ticketNo || '-') + ' · 粉丝度 +' + (ls.fansGain || 0) + ' · 乐队 Lv.' + blv2.level + ' ' + blv2.title + '（' + blv2.fans + (blv2.nextFans != null ? '/' + blv2.nextFans : ' 满级') + '）' + (ls.bandLevelUp ? ' · 升级奖励已发' : '') + (setOn2 ? ' · 套装加成生效' : '') + '）。可以合影、买签名纪念盘，或邀请先輩约会。';
          mk('live_again', null, '再看一场', false, 'y');
          mk('photo', null, ls.photoTaken ? '已合影' : '和先輩合影', ls.photoTaken, ls.photoTaken ? '' : 'y');
          mk('buy_signed', null, (stats.musicCollection && stats.musicCollection.signed && stats.musicCollection.signed[ls.bandId]) ? '已收签名盘' : '买签名纪念盘（1400 円）', !!(stats.musicCollection && stats.musicCollection.signed && stats.musicCollection.signed[ls.bandId]), '');
          mk('live_chat', null, '聊聊刚才的演出', false, '');
          mk('bgm_toggle', null, liveShowBgmOn ? '音乐：开' : '音乐：静音', false, '');
        } else {
          if (text) text.textContent = '下北沢ライブハウス今晚有地下乐队演出。霓虹灯、音箱墙与 3 首曲目，先輩在人群里等你一起跟着节奏（入场 → 演出中 → 安可 → 结束）。';
          mk('live_start', null, '开始看演出', false, 'y');
        }
      } else if (type === 'record') {
        renderPhase([], 0, false);
        card.setAttribute('data-phase', 'store');
        if (title) title.textContent = '下北沢レコード · 唱片行';
        var audDone = !!(mc.recordAudition && mc.recordAudition.date === today());
        var todayBand = musicBandForToday(0);
        var todayRec = RECORD_CATALOG.filter(function (x) { return x.bandId === todayBand.id; })[0] || RECORD_CATALOG[0];
        if (hint) hint.textContent = audDone ? '今日试听已完成' : '今日推荐 · ' + todayBand.name;
        if (text) text.textContent = '黑胶、CD 与独立厂牌堆到天花板；先輩在唱片架间慢慢翻找，偶尔回头看你一眼。今日推荐 LP：' + todayRec.name + '（' + todayRec.genre + ' · ' + (todayRec.tracks || []).join(' / ') + '）。' + (audDone ? '今日试听印记已收集。' : '每日首次试听免费，可积累该乐队粉丝度与巡礼印章。') + '图鉴套装（同乐队 LP + 古着）：已集齐 ' + setsOwned.length + '/4。';
        mk('record_listen', null, audDone ? '今日试听已完成' : '今日试听（免费）', audDone, audDone ? '' : 'y');
        RECORD_CATALOG.forEach(function (r) {
          var owned = !!mc.records[r.id];
          mk('buy_record', r.id, (owned ? '已收藏 · ' : '') + r.name + (owned ? '' : '（' + r.price + ' 円）'), owned, owned ? '' : 'y');
        });
      } else if (type === 'vintage') {
        renderPhase([], 0, false);
        card.setAttribute('data-phase', 'store');
        if (title) title.textContent = '下北沢古着屋 · Vintage';
        var tryDone = !!(mc.vintageTryOn && mc.vintageTryOn.date === today());
        var todayV = VINTAGE_CATALOG[wxHash32(today() + '|vintage') % VINTAGE_CATALOG.length];
        if (hint) hint.textContent = tryDone ? '今日试搭已完成' : '今日试搭 · ' + todayV.name;
        if (text) text.textContent = '旧乐队 T 恤、牛仔与军装外套挤满衣架，先輩挑了几件在身前比了比。今日试搭：' + todayV.name + '（' + (todayV.era || '古着') + '）。' + (tryDone ? '今日试搭印记已收集。' : '每日首次试搭免费，可增加好感、心情、性欲与占有欲。') + '图鉴套装（同乐队 LP + 古着）：已集齐 ' + setsOwned.length + '/4。';
        mk('vintage_try', null, tryDone ? '今日试搭已完成' : '今日试搭（免费）', tryDone, tryDone ? '' : 'y');
        VINTAGE_CATALOG.forEach(function (v) {
          var owned2 = !!mc.vintage[v.id];
          mk('buy_vintage', v.id, (owned2 ? '已收藏 · ' : '') + v.name + (owned2 ? '' : '（' + v.price + ' 円）'), owned2, owned2 ? '' : 'y');
        });
      } else if (type === 'theater') {
        if (title) title.textContent = '下北沢小劇場 · Theater';
        var run = stats.theaterRun;
        var activeRun = run && run.active;
        var finishedRun = run && !run.active && run.finished;
        if (activeRun) {
          var playA = theaterPlayById(run.playId) || THEATER_PLAYS[0];
          card.style.setProperty('--band-accent', playA.accent);
          card.setAttribute('data-phase', 'act-' + run.act);
          renderPhase(THEATER_STEPS, run.act, false);
          if (hint) hint.textContent = '上演中 · 《' + playA.name + '》第 ' + (run.act + 1) + '/' + playA.acts.length + ' 幕';
          var actA = playA.acts[Math.min(run.act, playA.acts.length - 1)];
          if (text) text.textContent = '正在上演《' + playA.name + '》（' + playA.genre + '）· 第 ' + (run.act + 1) + '/' + playA.acts.length + ' 幕「' + actA.title + '」· 票根 ' + run.ticketNo + ' · ' + playA.desc;
          mk('theater_next', null, run.act + 1 >= playA.acts.length ? '谢幕 / 全场鼓掌' : '继续看下一幕', false, 'y');
          mk('theater_backstage', null, '后台探班', false, '');
        } else {
          card.setAttribute('data-phase', finishedRun ? 'ended' : 'idle');
          if (finishedRun) renderPhase(THEATER_STEPS, THEATER_STEPS.length, true); else renderPhase([], 0, false);
          if (finishedRun) card.style.setProperty('--band-accent', run.accent || MUSIC_LOCATION_ACCENTS.theater);
          if (hint) hint.textContent = finishedRun ? ('上一场 · 《' + run.playName + '》') : '剧目与后台';
          if (text) text.textContent = '木质舞台、红丝绒座椅与小剧场特有的热度。已看 ' + (mc.theaterShows || 0) + ' 场 · 完成 ' + (mc.theaterFinished || 0) + ' 场；雨天的室内舞台尤其合适。可选三幕剧目，逐幕推进至谢幕。';
          mk('theater_show', null, '看今日推荐剧目', false, 'y');
          THEATER_PLAYS.forEach(function (p) { mk('theater_start', p.id, '剧目：' + p.name + '（' + p.genre + '）', false, ''); });
          mk('theater_backstage', null, '后台探班', false, '');
        }
      }
    } catch (e) {}
  }
  var LOCATION_SCENE_MAP = {
    forest: { galleryId: 'forest' }, mountain: { galleryId: 'mountain' }, beach: { galleryId: 'beach' },
    livehouse: { galleryId: 'livehouse' }, onsen: { galleryId: 'yukata' }, record: { galleryId: 'record' },
    vintage: { galleryId: 'vintage' }, theater: { galleryId: 'theater_stage' },
    cafe: { galleryId: 'cafe' }, home: { galleryId: 'home' }, park: { galleryId: 'park' }, arcade: { galleryId: 'arcade' }
  };
  function currentLocationScene() {
    var cur = mapCurrent(); if (!cur) return null;
    var m = LOCATION_SCENE_MAP[cur.type]; if (!m) return null;
    for (var i = 0; i < GALLERY_DATA.event.length; i++) {
      if (GALLERY_DATA.event[i].id === m.galleryId) return { idx: i, item: GALLERY_DATA.event[i], loc: cur };
    }
    return null;
  }
  function renderMapScene() {
    try {
      var strip = $('#mapSceneStrip'); if (!strip) return;
      var sc = currentLocationScene();
      if (!sc) { strip.style.display = 'none'; return; }
      strip.style.display = 'block';
      var img = $('#mapSceneImg'), ti = $('#mapSceneTitle'), hint = $('#mapSceneHint');
      if (img) { img.src = sc.item.img; img.alt = sc.item.name; }
      if (ti) ti.textContent = sc.loc.name + ' · ' + sc.item.name;
      if (hint) hint.textContent = '当前地点场景图';
    } catch (e) {}
  }
  function openCurrentScene() {
    var sc = currentLocationScene(); if (!sc) return false;
    try { openGalleryViewer('event', sc.idx); return true; } catch (e) { return false; }
  }
  function bindMusicScene() {
    var acts = $('#musicSceneActions'); if (!acts || acts.__msBound) return; acts.__msBound = true;
    acts.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-music-act]') : null;
      if (!b || b.disabled) return;
      var act = b.getAttribute('data-music-act'), id = b.getAttribute('data-music-id');
      if (act === 'live_start') startLiveShow();
      else if (act === 'live_again') { if (stats.liveShow) stats.liveShow.active = false; startLiveShow(); }
      else if (act === 'live_next') advanceLiveShow();
      else if (act === 'live_style') setLiveCheerStyle(id);
      else if (act === 'live_chat') { handleChatContextAction('ask'); }
      else if (act === 'bgm_toggle') toggleLiveShowBgm();
      else if (act === 'photo') takeShowPhoto();
      else if (act === 'buy_signed') buySignedRecord();
      else if (act === 'buy_record') buyMusicItem('record', id);
      else if (act === 'buy_vintage') buyMusicItem('vintage', id);
      else if (act === 'record_listen') recordDailyListen();
      else if (act === 'vintage_try') vintageDailyTry();
      else if (act === 'theater_start') startTheaterShow(id);
      else if (act === 'theater_next') advanceTheaterRun();
      else if (act === 'theater_show') doLocationAction('theater_show');
      else if (act === 'theater_backstage') doLocationAction('theater_backstage');
      try { renderMusicSceneCard(); } catch (e) {}
    });
  }
  function init() {
    try { setupResourceAndMapViews(); } catch (e) {}
    try { mapQualityLoad(); updateMapPerfLine(); } catch (e) {}
    applySettings();
    initRichSdks();
    applyAiCache();
    applyAvatarUI();
    bindSplash();

    $$('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () { switchTab(tab.getAttribute('data-tab')); });
    });
    try { bindTabContext(); renderTabContext(); } catch (e) {}
    $$('#resSeg .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () { selectResourceTab(b.getAttribute('data-res')); });
    });

    try { selectResourceTab('quotes', true); } catch (e) {}
    loadLocalMap();
    try { if (localMap) markMapVisited(localMap.current); } catch (e) {}
    restoreStory();
    try { restoreActivityDialogue(); } catch (e) {}
    try { bindVnBox(); vnRestoreLatest(); } catch (e) {}
    renderLustPanel();
    renderAchievements();
    renderSexPanel();
    renderSexLibrary();
    try { renderSexGate(); } catch (e) {}
    tickSenpaiState();
    if (stats.desire >= 100 && !canIntimacy() && !(stats.sex && stats.sex.active) && !(stats.lust && stats.lust.phase)) enterLustState();
    refreshStats();
    renderHomeQuote(false);
    renderChat();
    renderGlossary();
    renderQuotes();
    renderPlayerEmpty();
    renderPlaylist();
    addPresetTracks();

    bindHome();
    try { bindChatContext(); bindFestival(); bindDate2(); bindGiftWish(); bindLustProgression(); bindDataTools(); bindMusicScene(); bindDistrictUI(); var bsv = $('#btnMapSceneView'); if (bsv && !bsv.__msv) { bsv.__msv = true; bsv.addEventListener('click', function () { if (!openCurrentScene()) toast('当前地点暂无场景图'); }); } var bmu = $('#btnMapUpgradeLayout'); if (bmu && !bmu.__mub) { bmu.__mub = true; bmu.addEventListener('click', function () { upgradeDefaultMapLayout(); }); } var bme = $('#btnMapExploreNext'); if (bme && !bme.__meb) { bme.__meb = true; bme.addEventListener('click', function () { exploreNextLocation(); }); } var brp = $('#btnMapRoutePreview'); if (brp && !brp.__mrb) { brp.__mrb = true; brp.addEventListener('click', function () { previewMapRoute(); }); } var brg = $('#btnMapRouteGo'); if (brg && !brg.__mrg) { brg.__mrg = true; brg.addEventListener('click', function () { goPreviewedMapRoute(); }); } $$('#generalActions .action-btn').forEach(function (b) { b.setAttribute('data-mode', 'instant'); }); } catch (e) {}
    try { autoBackupOnInit(); } catch (e) {}
    try { renderGiftCard(); applyWeatherUI(); } catch (e) {}
    bindQuotes();
    bindVoiceLibrary();
    bindMusic();
    bindSettings();
    bindModal();
    renderGallery();
    bindGallery();
    bindTools();
    bindDocs();
    bindMelos();
    bindCodex();
    bindHub();
    bindVoiceInput();
    bindOnboarding();
    bindModelGate();
    try { renderRouteState(); renderScheduleLine(); updateCompileNoticeUI(); } catch (e) {}
    setTimeout(function () { try { updateSenpaiSchedulePosition({ speed: 6.0 }); } catch (e) {} }, 900);
    setInterval(function () { try { renderScheduleLine(); updateSenpaiSchedulePosition({ speed: 6.0 }); } catch (e) {} }, 60000);
    if (!adultPackReady()) { if (stats.sex && stats.sex.active) { stats.sex.active = false; save(LS.stats, stats); } }
    if (onboardingNeeded()) {
      showOnboarding();
    } else {
      adultPackReady(); hideOnboarding();
      try { updateModelGateUI(); } catch (e) {}
      var prevVer = ''; try { prevVer = localStorage.getItem('yjsp.app.version') || ''; } catch (e) {}
      if (prevVer !== APP_VERSION) {
        try { localStorage.setItem('yjsp.app.version', APP_VERSION); } catch (e) {}
        setCompilePending({ from: prevVer, to: APP_VERSION, at: Date.now(), message: '需要进行新的编译活动', reason: 'version_update' });
        addLog('CONSTRUCT', '版本更新 ' + (prevVer || '未知') + ' → ' + APP_VERSION + '：需要进行新的编译活动（请在终端处理）');
        try { toast('终端提示：需要进行新的编译活动'); } catch (e) {}
      }
      try { updateCompileNoticeUI(); } catch (e) {}
    }

    setInterval(rotateStatus, 4600);
    setInterval(tickSenpaiState, 30000);
    setInterval(checkSchedules, 15000);
    setInterval(function () { var dd = null; try { dd = refreshDaily(false); } catch (e) {} if (dd && dd.changed) { try { renderGiftCard(); refreshStats(); } catch (e) {} } }, 60000);
    setTimeout(checkSchedules, 2500);
    buildBuiltin();
    addLog('APP', '810 IKSG 3.30.0 初始化完成 · 换机迁移完整包 / 存档地图自改层偏好一键迁移就绪');

    if (settings.notify && Bridge && Bridge.notifyLine) {
      setTimeout(function () {
        Bridge.notifyLine('810 IKSG · 野獣先輩', 'YAJUU IS WATCHING YOU', true);
      }, 900);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
