/* 662 대표님 '아주 작은 거 하나 고쳐도 자동 저장, 다시 열면 이어서 고치기' — 싸바 전체 글쓰기 화면 공통
   쓰는 법: <script src="/js/autosave.js" defer></script>  (그 화면 주소마다 따로 저장, 이 폰에만)
   - 칸에 쓸 때마다 저절로 저장 (비밀번호·파일 칸은 저장 안 함)
   - 다시 열면 비어 있는 칸에만 쓰던 내용을 채움 (화면이 이미 불러온 내용은 안 덮음)
   - 보내기(submit)하면 지움 · 7일 지나면 지움 · 화면에서 SavaAuto.clear() 로 지울 수 있음 */
(function () {
  var KEY = 'sava-as-' + location.pathname + location.search, DAY = 864e5, t = null, ready = false;
  function ok(el) {
    if (!el || !el.tagName || el.closest('[data-noauto]')) return false;
    var tg = el.tagName, ty = (el.type || '').toLowerCase();
    if (tg !== 'INPUT' && tg !== 'TEXTAREA' && tg !== 'SELECT') return false;
    if (/^(password|file|hidden|submit|button|reset|image)$/.test(ty)) return false;
    return !!(el.id || el.name);
  }
  function kOf(el) { return el.id ? '#' + el.id : el.name + (el.type === 'radio' ? '=' + el.value : ''); }
  function all() { return Array.prototype.filter.call(document.querySelectorAll('input,textarea,select'), ok); }
  function val(el) { return el.type === 'checkbox' || el.type === 'radio' ? (el.checked ? '1' : '0') : el.value; }
  function save() {
    if (!ready) return;
    try {
      var o = {}, any = false;
      all().forEach(function (el) { var v = val(el); if (v !== el.__asInit) { o[kOf(el)] = v; any = true; } });
      if (any) localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), f: o })); else localStorage.removeItem(KEY);
    } catch (e) {}
  }
  function later() { clearTimeout(t); t = setTimeout(save, 300); }
  function toast(m) {
    var d = document.createElement('div');
    d.textContent = m;
    d.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:99999;background:#1A1A1A;color:#FFE58A;font:700 15px/1.4 system-ui,sans-serif;padding:12px 18px;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:88vw;text-align:center';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200);
  }
  function restore() {
    var o; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; }
    all().forEach(function (el) { el.__asInit = val(el); });
    ready = true;
    if (!o || !o.f) return;
    if (Date.now() - (o.at || 0) > 7 * DAY) { try { localStorage.removeItem(KEY); } catch (e) {} return; }
    var n = 0;
    all().forEach(function (el) {
      var k = kOf(el); if (!(k in o.f)) return;
      var v = o.f[k];
      if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== (v === '1')) { el.checked = v === '1'; n++; el.dispatchEvent(new Event('change', { bubbles: true })); } return; }
      if (el.value && el.value !== el.defaultValue) return; // 화면이 이미 채운 칸은 그대로
      if (el.value === v) return;
      if (el.tagName === 'SELECT' && !Array.prototype.some.call(el.options, function (op) { return op.value === v; })) return;
      el.value = v; n++;
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    if (n) toast('✓ 이어서 고치기 — 쓰던 내용을 그대로 불러왔어요');
  }
  document.addEventListener('input', function (e) { if (ok(e.target)) later(); }, true);
  document.addEventListener('change', function (e) { if (ok(e.target)) later(); }, true);
  document.addEventListener('submit', function () { setTimeout(function () { try { localStorage.removeItem(KEY); } catch (e) {} }, 0); }, true);
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
  window.SavaAuto = { clear: function () { clearTimeout(t); try { localStorage.removeItem(KEY); } catch (e) {} all().forEach(function (el) { el.__asInit = val(el); }); }, save: save };
  // 화면이 저장된 내용(서버·폰)을 먼저 불러오도록 조금 기다렸다가
  function go() { setTimeout(restore, 1200); }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
