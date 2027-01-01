/* 810 IKSG self-mod layer (2.2.0)
 * filesDir/self: custom.css / custom.html / custom.js + packages.json
 * safe mode: localStorage yjsp.safeMode=1 skips all self-mod layers.
 * packages: enabled packages append css, html, and run js; js errors counted;
 * after 3 errors package is auto-disabled in localStorage yjsp.selfPkgDisabled. */
(function () {
  var B = window.YJSP;
  function readFile(p) {
    try {
      if (!B || typeof B.selfRead !== 'function') return '';
      var r = JSON.parse(B.selfRead(p, 800000) || '{}');
      return r && r.ok ? String(r.content || '') : '';
    } catch (e) { return ''; }
  }
  function readJson(p, def) {
    try { var s = readFile(p); return s ? JSON.parse(s) : def; } catch (e) { return def; }
  }
  function log(level, msg) {
    try { if (window.YJSP_APP && window.YJSP_APP.addLog) window.YJSP_APP.addLog(level, msg); } catch (e) {}
  }
  function getMap(key) { try { var v = JSON.parse(localStorage.getItem(key) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function setMap(key, obj) { try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {} }
  window.__yjspSelfError = function (e) {
    var m = e && e.message ? e.message : String(e);
    log('SELF', 'custom.js error: ' + m);
    try { if (window.YJSP_APP && window.YJSP_APP.toast) window.YJSP_APP.toast('自改脚本出错：' + m); } catch (x) {}
  };
  window.__yjspApplySelf = function () {
    if (!B || typeof B.selfRead !== 'function') return false;
    var mount = document.getElementById('selfMount');
    if (!mount) { mount = document.createElement('div'); mount.id = 'selfMount'; document.body.appendChild(mount); }
    var oldCss = document.getElementById('yjsp-self-css'); if (oldCss && oldCss.parentNode) oldCss.parentNode.removeChild(oldCss);
    var oldJs = document.getElementById('yjsp-self-js'); if (oldJs && oldJs.parentNode) oldJs.parentNode.removeChild(oldJs);
    if (localStorage.getItem('yjsp.safeMode') === '1') {
      mount.innerHTML = '';
      window.__yjspSelfInfo = { safeMode: true, css: false, html: false, js: false, packages: 0, appliedAt: Date.now() };
      log('SELF', '安全模式：已跳过全部自改层');
      return true;
    }
    try {
      var css = readFile('custom.css');
      var html = readFile('custom.html');
      var js = readFile('custom.js');
      var packages = readJson('packages.json', []);
      if (!Array.isArray(packages)) packages = [];
      var disabled = getMap('yjsp.selfPkgDisabled');
      var errors = getMap('yjsp.selfPkgErrors');
      var activePkgs = packages.filter(function (p) { return p && p.id && p.enabled !== false && !disabled[p.id]; });
      var pkgCss = [], pkgHtml = [], pkgJs = [];
      activePkgs.forEach(function (p) {
        if (p.css) pkgCss.push('/* pkg ' + p.id + ' */\n' + p.css);
        if (p.html) pkgHtml.push('<div class="yjsp-pkg" data-pkg="' + String(p.id).replace(/"/g, '') + '">' + p.html + '</div>');
        if (p.js) pkgJs.push({ id: p.id, name: p.name || p.id, code: p.js });
      });
      var fullCss = [css].concat(pkgCss).join('\n');
      if (fullCss) {
        var st = document.createElement('style'); st.id = 'yjsp-self-css'; st.textContent = fullCss; document.head.appendChild(st);
      }
      mount.innerHTML = html + (pkgHtml.length ? '\n' + pkgHtml.join('\n') : '');
      if (js) {
        var sc = document.createElement('script');
        sc.id = 'yjsp-self-js';
        sc.textContent = 'try {\n' + js + '\n} catch (e) { if (window.__yjspSelfError) window.__yjspSelfError(e); }';
        document.body.appendChild(sc);
      }
      var pkgRun = 0, pkgFail = 0;
      pkgJs.forEach(function (p) {
        pkgRun++;
        try {
          var fn = new Function('window', 'document', 'localStorage', p.code + '\n//# sourceURL=yjsp-pkg-' + p.id + '.js');
          fn(window, document, localStorage);
          if (errors[p.id]) { delete errors[p.id]; setMap('yjsp.selfPkgErrors', errors); }
        } catch (e) {
          pkgFail++;
          var n = (Number(errors[p.id]) || 0) + 1;
          errors[p.id] = n; setMap('yjsp.selfPkgErrors', errors);
          log('SELF', '自改包 ' + p.id + ' 执行出错（' + n + '/3）：' + (e && e.message ? e.message : e));
          if (n >= 3) {
            disabled[p.id] = true; setMap('yjsp.selfPkgDisabled', disabled);
            log('SELF', '自改包 ' + p.id + ' 连续出错 3 次，已自动停用（安全模式保护）');
            try { if (window.YJSP_APP && window.YJSP_APP.toast) window.YJSP_APP.toast('自改包 ' + p.id + ' 连续出错，已自动停用'); } catch (x) {}
          }
        }
      });
      window.__yjspSelfInfo = { safeMode: false, css: !!fullCss, html: !!(html || pkgHtml.length), js: !!js, packages: activePkgs.length, pkgRun: pkgRun, pkgFail: pkgFail, appliedAt: Date.now(), cssLen: fullCss.length, jsLen: js.length };
      log('SELF', '自改层已应用：css=' + fullCss.length + 'B html=' + (html.length + pkgHtml.join('').length) + 'B js=' + js.length + 'B 包=' + activePkgs.length + (pkgFail ? ' 包错误=' + pkgFail : ''));
      return true;
    } catch (e) {
      log('SELF', '自改层应用失败：' + (e && e.message ? e.message : e));
      return false;
    }
  };
  window.__yjspSelfStatus = function () { return window.__yjspSelfInfo || { safeMode: false, css: false, html: false, js: false, appliedAt: 0 }; };
  function boot() { setTimeout(function () { window.__yjspApplySelf(); }, 60); }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
