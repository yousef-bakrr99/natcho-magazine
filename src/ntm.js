/*! Natcho shoppable magazine viewer v1. Page flip (wide screens): StPageFlip 2.0.7 (MIT, vendor/). Icons: Lucide (ISC). Font: Tajawal (OFL).
 * No cart calls: every product action is a plain link to the product page on natchostore.com. */
(function () {
  'use strict';
  if (window.__ntmMag) return; window.__ntmMag = 1;
  var CFG = window.NTM_CONFIG || {};
  if (/^(soon|hide)$/.test(new URLSearchParams(location.search).get('ntm_pending') || '')) CFG.pending = new URLSearchParams(location.search).get('ntm_pending');   // owner preview of both options
  var QS = new URLSearchParams(location.search);
  var DEBUG = QS.get('ntm_debug') === '1';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FRAMED = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  var ON_STORE = /(^|\.)natchostore\.com$/.test(location.hostname);
  var NOW = (function () { var q = QS.get('ntm_now'); var d = q ? new Date(q + 'T12:00:00+03:00') : new Date(); return isNaN(d) ? new Date() : d; })();
  var ENTRY = { source: QS.get('utm_source') || (document.referrer ? 'referral' : 'direct'), medium: QS.get('utm_medium') || '' };
  var WIDE_MQ = window.matchMedia('(min-width: 900px)');
  var ED = null, OFFERS = [], BYID = {}, SECS = [], app = document.getElementById('ntm-app');

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sar(v) { if (v == null || isNaN(v)) return ''; var r = Math.round(v * 100) / 100; return r % 1 ? r.toFixed(2).replace(/0$/, '') : String(r); }
  function img(src, w) { return src && /^https:\/\/media\.zid\.store\//.test(src) ? 'https://img.zid.store/img/fit=scale-down,width=' + w + ',height=' + w + '/' + src : (src || ''); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  /* Lucide icons (ISC License, https://lucide.dev) */
  function lu(inner, cls) { return '<svg class="ntm-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>'; }
  var I = {
    left: lu('<path d="m15 18-6-6 6-6"/>'), right: lu('<path d="m9 18 6-6-6-6"/>'), x: lu('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    grid: lu('<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'),
    share: lu('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>'),
    search: lu('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    bag: lu('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
    cal: lu('<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>'),
    info: lu('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'),
    pkg: lu('<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'),
    book: lu('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
    tap: lu('<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>'),
    receipt: lu('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>')
  };
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dayMonth(iso) { var p = iso.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1]; }
  function fullDate(iso) { var p = iso.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }

  /* ---------- tracking: dataLayer only (IDs not wired until the owner confirms them) ---------- */
  window.dataLayer = window.dataLayer || [];
  var dbgBox = null;
  function track(ev, p) {
    try {
      var o = { event: ev, magazine_id: ED && ED.id, magazine_view: WIDE_MQ.matches ? 'flip' : 'pager', magazine_host: ON_STORE ? 'store' : 'standalone', magazine_entry_source: ENTRY.source };
      for (var k in p) o[k] = p[k];
      if (o.ecommerce) window.dataLayer.push({ ecommerce: null });
      window.dataLayer.push(o);
      if (typeof window.gtag === 'function' && CFG.ga4Id) { var g = {}; for (var j in o) if (j !== 'event') g[j] = o[j]; window.gtag('event', ev, g); }
      if (DEBUG) {
        if (!dbgBox) { dbgBox = el('div', 'ntm-dbg'); dbgBox.setAttribute('aria-hidden', 'true'); document.body.appendChild(dbgBox); }
        dbgBox.insertBefore(el('div', '', esc(ev + ' ' + JSON.stringify(p || {}))), dbgBox.firstChild);
        console.log('[ntm]', ev, o);
      }
    } catch (e) {}
  }
  function gaItem(o) {
    return { item_id: o.kind === 'single' ? o.hk_sku : o.id, item_name: o.title, item_category: secOf(o).title, item_variant: o.kind, price: o.price,
      discount: o.old ? Math.round((o.old - o.price) * 100) / 100 : 0, promotion_id: ED.id, promotion_name: ED.name, creative_slot: o.id };
  }
  function withUtm(u, content) {
    if (ON_STORE || !u) return u;
    try { var x = new URL(u); x.searchParams.set('utm_source', ENTRY.source === 'direct' || ENTRY.source === 'referral' ? 'magazine' : ENTRY.source);
      x.searchParams.set('utm_medium', ENTRY.medium || 'magazine'); x.searchParams.set('utm_campaign', 'magazine_' + ED.id); if (content) x.searchParams.set('utm_content', content); return x.toString(); } catch (e) { return u; }
  }
  function leave(u) { if (FRAMED) { var w = window.open(u, '_blank', 'noopener'); if (!w) location.href = u; } else location.href = u; }

  /* ---------- state ---------- */
  function phase() {
    var from = new Date(ED.valid_from + 'T00:00:00+03:00'), to = new Date(ED.valid_to + 'T23:59:59+03:00');
    if (NOW < from) return { k: 'soon', days: Math.ceil((from - NOW) / 864e5) };
    if (NOW > to) return { k: 'over' };
    return { k: 'on', left: Math.ceil((to - NOW) / 864e5) };
  }
  function chipHTML() {
    var p = phase();
    if (p.k === 'soon') return '<span class="ntm-chip"><i></i>عروض 2027 من <bdi>' + dayMonth(ED.valid_from) + '</bdi> لحد <bdi>' + dayMonth(ED.valid_to) + '</bdi></span>';
    if (p.k === 'over') return '<span class="ntm-chip"><i></i>انتهت عروض هذا العدد</span>';
    if (p.left <= 3) return '<span class="ntm-chip ntm-urgent"><i></i>' + (p.left <= 1 ? 'آخر يوم للعروض' : 'باقي <bdi>' + p.left + '</bdi> أيام على نهاية العروض') + '</span>';
    return '<span class="ntm-chip"><i></i>العروض سارية لحد <bdi>' + dayMonth(ED.valid_to) + '</bdi></span>';
  }
  function isLive(o) { return o.status === 'live' && !!o.url; }
  function secOf(o) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === o.section) return SECS[i]; return SECS[0]; }
  function secOffers(id) { return OFFERS.filter(function (o) { return o.section === id && (isLive(o) || CFG.pending !== 'hide'); }).sort(function (a, b) { return (isLive(b) - isLive(a)) || (OFFERS.indexOf(a) - OFFERS.indexOf(b)); }); }
  function nOffers(n) { return n === 1 ? 'عرض واحد' : n === 2 ? 'عرضين' : n <= 10 ? n + ' عروض' : n + ' عرض'; }
  function visibleCount() { return OFFERS.filter(function (o) { return isLive(o) || CFG.pending !== 'hide'; }).length; }
  function liveCount() { return OFFERS.filter(isLive).length; }

  /* ---------- shared fragments ---------- */
  function collage(o, w) {
    var cs = (o.comps || []).filter(function (c) { return c.img; });
    if (!cs.length) return '<div class="ntm-col ntm-c1"><span><span class="ntm-noimg"></span></span></div>';
    cs = cs.slice(0, 4);
    return '<div class="ntm-col ntm-c' + cs.length + '">' + cs.map(function (c) {
      return '<span><img src="' + esc(img(c.img, w)) + '" alt="" loading="lazy" decoding="async">' + (c.qty > 1 ? '<em>×<bdi>' + c.qty + '</bdi></em>' : '') + '</span>';
    }).join('') + '</div>';
  }
  function photo(o, w, eager) {
    if (o.img) return '<img src="' + esc(img(o.img, w)) + '" alt="" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
    return collage(o, Math.round(w / 1.6));
  }
  function priceHTML(o) {
    return '<span class="ntm-prc"><span class="ntm-now"><bdi>' + sar(o.price) + '</bdi><small>ر.س</small></span>' +
      (o.old ? '<del class="ntm-old"><span class="ntm-sr">بدل </span><bdi>' + sar(o.old) + '</bdi><small>ر.س</small></del>' : '') + '</span>';
  }
  function cardHTML(o, w) {
    var live = isLive(o), tag = live ? 'button' : 'div';
    var label = o.title + '، ' + sar(o.price) + ' ريال' + (o.old ? ' بدل ' + sar(o.old) : '') + (o.save_pct >= 5 ? '، خصم ' + o.save_pct + '%' : '') + (live ? '' : '، قريبًا على المتجر');
    return '<' + tag + (live ? ' type="button" data-offer="' + o.id + '"' : ' role="group"') + ' class="ntm-card' + (live ? '' : ' ntm-soon') + '" aria-label="' + esc(label) + '">' +
      (o.save_pct >= 5 ? '<span class="ntm-badge" aria-hidden="true">خصم <bdi>' + o.save_pct + '%</bdi></span>' : '') +
      (o.kind === 'bundle' ? '<span class="ntm-kind" aria-hidden="true">باقة</span>' : '') +
      '<span class="ntm-ph" aria-hidden="true">' + photo(o, w) + '</span>' +
      '<span class="ntm-nm" aria-hidden="true">' + esc(o.title) + '</span><span aria-hidden="true">' + priceHTML(o) + '</span>' +
      (live ? '<span class="ntm-tapme" aria-hidden="true">' + I.tap + 'التفاصيل والطلب</span>' : '<span class="ntm-soonlbl" aria-hidden="true">قريبًا على المتجر</span>') +
      '</' + tag + '>';
  }
  function coverTiles(w) {
    var pick = OFFERS.filter(function (o) { return o.img; }).sort(function (a, b) { return b.save_pct - a.save_pct; }).slice(0, 4);
    return pick.map(function (o) { return '<span><img src="' + esc(img(o.img, w)) + '" alt="" decoding="async"></span>'; }).join('');
  }
  function maxSave() { return OFFERS.reduce(function (m, o) { return Math.max(m, isLive(o) || CFG.pending !== 'hide' ? o.save_pct : 0); }, 0); }
  function tocItems(thumbW) {
    return SECS.map(function (s) {
      var os = secOffers(s.id), lv = os.filter(isLive).length, top = os.slice().sort(function (a, b) { return b.save_pct - a.save_pct; })[0];
      return '<button type="button" class="ntm-toc-i" data-sec="' + s.id + '"><span class="ntm-thumb" aria-hidden="true">' + (top ? photo(top, thumbW) : '') + '</span>' +
        '<span><b>' + esc(s.title) + '</b><small><bdi>' + nOffers(os.length) + '</bdi>' + (top && top.save_pct ? ' · <span class="ntm-nw">خصم لحد <bdi>' + top.save_pct + '%</bdi></span>' : '') + '</small>' + (lv === 0 ? '<small class="ntm-avl">قريبًا على المتجر</small>' : lv < os.length ? '<small class="ntm-avl ntm-avl-on">' + (lv === 1 ? 'عرض واحد' : '<bdi>' + lv + '</bdi>') + ' متاح للطلب الآن</small>' : '') + '</span>' +
        '<span class="ntm-go" aria-hidden="true">صفحة <bdi>' + s.page + '</bdi>' + I.left + '</span></button>';
    }).join('');
  }
  var HOWTO = '<div class="ntm-howto"><h3>إزاي تطلب؟</h3><ol><li>اضغط على المنتج اللي عاجبك.</li><li>شوف السعر والتوفير ومدة العرض.</li><li>اضغط «اطلبه من ناتشو» وكمّل الطلب في المتجر.</li></ol></div>';

  /* ---------- model of pages (designed edition pages) ---------- */
  function pagesModel() {
    return ED.pages.map(function (p) {
      var s = p.section ? SECS.filter(function (x) { return x.id === p.section; })[0] : null;
      return { n: p.n, type: p.type, sec: s, label: p.type === 'cover' ? 'الغلاف' : p.type === 'contents' ? 'الفهرس' : p.type === 'back' ? 'الخاتمة' : s.title };
    });
  }

  /* ================= shell ================= */
  function shell() {
    app.innerHTML =
      '<header class="ntm-top"><div class="ntm-bar">' +
        '<a class="ntm-brand" href="' + esc(withUtm(ED.store + '/', 'header_logo')) + '" data-out="header_logo"><img src="assets/logo-green-128.png" alt="ناتشو — الذهاب للمتجر" width="36" height="36">' +
        '<span class="ntm-brand-t"><b><span class="ntm-narrow-only">مجلة ناتشو</span><span class="ntm-wide-only">مجلة ناتشو · ' + esc(ED.name) + '</span></b>' + chipHTML() + '</span></a>' +
        '<button type="button" class="ntm-btn ntm-pri ntm-allbtn" data-a="all" aria-haspopup="dialog">' + I.grid + '<span class="ntm-alltxt">كل العروض</span><span class="ntm-count"><bdi>' + OFFERS.filter(function (o) { return isLive(o) || CFG.pending !== 'hide'; }).length + '</bdi></span></button>' +
        '<button type="button" class="ntm-btn ntm-icon" data-a="share" aria-label="مشاركة المجلة">' + I.share + '</button>' +
      '</div><nav class="ntm-tabs" aria-label="أقسام المجلة"></nav></header>' +
      '<main id="ntm-stage" class="ntm-stage" tabindex="-1" aria-label="صفحات المجلة"></main>' +
      '<div class="ntm-foot"><div class="ntm-foot-in">' +
        '<button type="button" class="ntm-btn ntm-icon" data-a="prev" aria-label="الصفحة السابقة">' + I.right + '</button>' +
        '<div class="ntm-pos" aria-live="polite"></div>' +
        '<button type="button" class="ntm-btn ntm-icon" data-a="next" aria-label="الصفحة التالية">' + I.left + '</button>' +
      '</div></div>' +
      '<div class="ntm-sr" role="status" aria-live="polite" id="ntm-live"></div>';
    app.removeAttribute('aria-busy');
    $('[data-a="all"]', app).onclick = function () { openDrawer(this); };
    $('[data-a="share"]', app).onclick = function () { share(null); };
    $$('[data-out]', app).forEach(outLink);
  }
  function outLink(a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href'); track('magazine_store_click', { link_id: a.getAttribute('data-out'), link_url: href });
      if (FRAMED) { e.preventDefault(); leave(href); }
    });
  }
  function announce(t) { var r = $('#ntm-live'); if (r) { r.textContent = ''; setTimeout(function () { r.textContent = t; }, 40); } }
  function stageHeight() {
    var top = $('.ntm-top', app), foot = $('.ntm-foot', app), vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var h = vh - (top ? top.offsetHeight : 0) - (foot && getComputedStyle(foot).display !== 'none' ? foot.offsetHeight : 0);
    document.documentElement.style.setProperty('--ntm-stage-h', Math.max(380, Math.round(h)) + 'px');
    return Math.max(380, Math.round(h));
  }

  /* ================= mobile pager ================= */
  var view = null;   // { kind, screens, go(i), cur(), destroy() }
  function buildPager() {
    var stage = $('#ntm-stage'), H = stageHeight(), W = stage.clientWidth || window.innerWidth;
    var cols = W >= 600 ? 3 : 2, headH = W >= 600 ? 60 : 54, cardMin = W < 360 ? 160 : W >= 600 ? 200 : 168;
    var rows = Math.max(1, Math.floor((H - 18 - headH - 30) / cardMin)), per = rows * cols, thumbW = W >= 600 ? 360 : 280;
    var screens = [], model = pagesModel();
    model.forEach(function (pg) {
      if (pg.type === 'section') {
        var os = secOffers(pg.sec.id), chunks = Math.max(1, Math.ceil(os.length / per)), size = Math.min(per, Math.ceil(os.length / chunks / cols) * cols);
        for (var c = 0; c < chunks; c++) screens.push({ pg: pg, items: os.slice(c * size, (c + 1) * size), part: c + 1, parts: chunks });
      } else screens.push({ pg: pg });
    });
    var pager = el('div', 'ntm-pager'); pager.setAttribute('dir', 'rtl');
    screens.forEach(function (s, i) {
      var sc = el('section', 'ntm-screen'); sc.id = 'ntm-s' + i; sc.setAttribute('aria-roledescription', 'صفحة');
      sc.setAttribute('aria-label', s.pg.label + (s.parts > 1 ? ' (' + s.part + ' من ' + s.parts + ')' : '') + ' — صفحة ' + (i + 1) + ' من ' + screens.length);
      if (s.pg.type === 'cover') sc.innerHTML = coverScreen(thumbW);
      else if (s.pg.type === 'contents') sc.innerHTML = '<div class="ntm-sheetpg"><div class="ntm-sh"><div><h2>في هذا العدد</h2><p>' + nOffers(visibleCount()) + ' في ' + (SECS.length === 1 ? 'قسم واحد' : SECS.length === 2 ? 'قسمين' : SECS.length + ' أقسام') + ' — اختار القسم اللي يهمك</p></div><img src="assets/logo-green-128.png" alt="" width="36" height="36" class="ntm-shlogo"></div><div class="ntm-toc">' + tocItems(120) + HOWTO + '</div></div>';
      else if (s.pg.type === 'back') sc.innerHTML = backScreen();
      else {
        var rowsHere = Math.max(1, Math.ceil(s.items.length / cols));
        sc.innerHTML = '<div class="ntm-sheetpg"><div class="ntm-sh"><div><h2>' + esc(s.pg.sec.title) + (s.parts > 1 ? ' <small style="font-size:.7em;opacity:.85">(' + s.part + '/' + s.parts + ')</small>' : '') + '</h2><p>' + esc(s.pg.sec.sub) + '</p></div>' +
          '<img src="assets/logo-green-128.png" alt="" width="36" height="36" class="ntm-shlogo"></div><div class="ntm-grid" style="--ntm-cols:' + cols + ';--ntm-rows:' + rowsHere + '">' +
          s.items.map(function (o) { return cardHTML(o, thumbW); }).join('') + '</div><div class="ntm-vat">' + esc(ED.note) + ' · natchostore.com</div></div>';
      }
      if (i > 0) sc.classList.add('ntm-away');
      pager.appendChild(sc);
    });
    stage.innerHTML = ''; stage.appendChild(pager);
    var cur = 0, raf = 0;
    function idx() { return Math.max(0, Math.min(screens.length - 1, Math.round(Math.abs(pager.scrollLeft) / (pager.clientWidth || 1)))); }
    function onScroll() { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { var i = idx(); if (i !== cur) { cur = i; changed('swipe'); } }); }
    pager.addEventListener('scroll', onScroll, { passive: true });
    function changed(via) {
      $$('.ntm-screen', pager).forEach(function (n, k) { n.classList.toggle('ntm-away', k !== cur); n.toggleAttribute('inert', Math.abs(k - cur) > 0 && false); });
      var s = screens[cur]; setPos(cur + 1, screens.length, s.pg); seen(s.pg, cur + 1, via);
    }
    function go(i, via) {
      i = Math.max(0, Math.min(screens.length - 1, i));
      var target = pager.children[i];
      // RTL scroll offsets are negative in current engines: i-th screen sits at -(i * width)
      pager.scrollTo({ left: -i * pager.clientWidth, behavior: RM ? 'auto' : 'smooth' });
      setTimeout(function () { if (idx() !== i) pager.scrollLeft = -i * pager.clientWidth; }, RM ? 30 : 600);
      if (i !== cur) { cur = i; changed(via || 'nav'); }
    }
    changed('open');
    // one-time swipe hint on the cover (skipped with reduced motion or after the first visit)
    try { if (!RM && !sessionStorage.getItem('ntm_hint')) { sessionStorage.setItem('ntm_hint', '1');
      setTimeout(function () { if (cur !== 0 || !pager.animate) return; pager.firstChild.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(28px)' }, { transform: 'translateX(0)' }], { duration: 700, easing: 'ease-in-out' }); }, 1400); } } catch (e) {}
    return { kind: 'pager', count: screens.length, go: go, cur: function () { return cur; },
      pageOf: function (n) { for (var k = 0; k < screens.length; k++) if (screens[k].pg.n === n) return k; return 0; },
      offerScreen: function (id) { for (var k = 0; k < screens.length; k++) if ((screens[k].items || []).some(function (o) { return o.id === id; })) return k; return -1; },
      destroy: function () { pager.removeEventListener('scroll', onScroll); } };
  }
  function coverScreen(w) {
    var p = phase();
    return '<div class="ntm-cover"><img class="ntm-logo" src="assets/logo-green-128.png" alt="ناتشو" width="64" height="64"><div class="ntm-k">مجلة ناتشو</div>' +
      '<h1>' + esc(ED.name).replace(' العام', ' <br>العام') + '</h1><span class="ntm-pill">خصومات لحد <bdi>' + maxSave() + '%</bdi></span>' +
      '<div class="ntm-dates">' + I.cal + '<span>' + (p.k === 'soon' ? 'العروض من <bdi>' + dayMonth(ED.valid_from) + '</bdi> لحد <bdi>' + fullDate(ED.valid_to) + '</bdi>' : p.k === 'over' ? 'انتهت عروض هذا العدد' : 'العروض سارية لحد <bdi>' + fullDate(ED.valid_to) + '</bdi>') + '</span></div>' +
      '<div class="ntm-tiles" aria-hidden="true">' + coverTiles(w) + '</div>' +
      '<button type="button" class="ntm-start" data-a="start">' + I.book + 'تصفّح المجلة' + I.left + '</button>' +
      '<div class="ntm-site"><span>' + esc(ED.note) + '</span><b>natchostore.com</b></div></div>';
  }
  function backScreen() {
    return '<div class="ntm-back"><img src="assets/logo-green-128.png" alt="" width="84" height="84"><h2>كل العروض في مكان واحد</h2>' +
      '<p>' + esc(ED.note) + '. العروض من <bdi>' + dayMonth(ED.valid_from) + '</bdi> لحد <bdi>' + fullDate(ED.valid_to) + '</bdi> أو حتى نفاد الكمية.</p>' +
      '<button type="button" class="ntm-btn ntm-pri" data-a="all2">' + I.grid + 'شوف كل العروض</button>' +
      '<a class="ntm-btn" href="' + esc(withUtm(ED.store + '/', 'back_store')) + '" data-out="back_store">' + I.bag + 'تسوّق من natchostore.com</a></div>';
  }

  /* ================= wide screens: flipbook ================= */
  function pageHTML(pg, total) {
    var foot = '<div class="ntm-pg-f"><span>' + esc(ED.note) + ' · <b>natchostore.com</b></span><span class="ntm-pgn">صفحة <bdi>' + pg.n + '</bdi> من <bdi>' + total + '</bdi></span></div>';
    if (pg.type === 'cover') {
      var p = phase();
      return '<div class="ntm-pg ntm-pg-cover"><img class="ntm-logo" src="assets/logo-green-256.png" alt="ناتشو"><div class="ntm-k">مجلة ناتشو</div><h1>' + esc(ED.name).replace(' العام', ' <br>العام') + '</h1>' +
        '<span class="ntm-pill">خصومات لحد <bdi>' + maxSave() + '%</bdi></span><div class="ntm-dates">' + I.cal + (p.k === 'soon' ? 'العروض من <bdi>' + dayMonth(ED.valid_from) + '</bdi> لحد <bdi>' + fullDate(ED.valid_to) + '</bdi>' : 'العروض سارية لحد <bdi>' + fullDate(ED.valid_to) + '</bdi>') + '</div>' +
        '<div class="ntm-tiles" aria-hidden="true">' + coverTiles(400) + '</div><div class="ntm-site"><span>' + esc(ED.note) + '</span><b>natchostore.com</b></div></div>';
    }
    if (pg.type === 'contents') return '<div class="ntm-pg ntm-pg-toc"><div class="ntm-pg-h"><div><h2>في هذا العدد</h2><p>اختار القسم اللي يهمك</p></div><img src="assets/logo-green-128.png" alt=""></div><div class="ntm-toc">' + tocItems(200) + HOWTO + '</div>' + foot + '</div>';
    if (pg.type === 'back') return '<div class="ntm-pg ntm-pg-back"><img src="assets/logo-green-256.png" alt=""><h2>كل العروض في مكان واحد</h2><p>' + esc(ED.note) + '. العروض من <bdi>' + dayMonth(ED.valid_from) + '</bdi> لحد <bdi>' + fullDate(ED.valid_to) + '</bdi> أو حتى نفاد الكمية.</p>' +
      '<button type="button" class="ntm-btn ntm-pri" data-a="all2">' + I.grid + 'شوف كل العروض</button><a class="ntm-btn" href="' + esc(withUtm(ED.store + '/', 'back_store')) + '" data-out="back_store">' + I.bag + 'تسوّق من natchostore.com</a></div>';
    var os = secOffers(pg.sec.id), n = os.length;
    var L = { 1: [1, 1, 4.4, 9.6], 2: [1, 2, 3.8, 8.4], 3: [2, 2, 3.2, 6.6], 4: [2, 2, 3.2, 6.6], 5: [2, 3, 2.7, 5.4], 6: [2, 3, 2.7, 5.4], 7: [3, 3, 2.5, 4.8], 8: [3, 3, 2.5, 4.8], 9: [3, 3, 2.5, 4.8] }[Math.min(9, Math.max(1, n))];
    return '<div class="ntm-pg"><div class="ntm-pg-h"><div><h2>' + esc(pg.sec.title) + '</h2><p>' + esc(pg.sec.sub) + '</p></div><img src="assets/logo-green-128.png" alt=""></div>' +
      '<div class="ntm-pg-g" style="grid-template-columns:repeat(' + L[0] + ',minmax(0,1fr));grid-template-rows:repeat(' + L[1] + ',minmax(0,1fr));--ntm-nm:' + L[2] + 'em;--ntm-np:' + L[3] + 'em">' +
      os.map(function (o) { return cardHTML(o, 420); }).join('') + '</div>' + foot + '</div>';
  }
  function buildFlip() {
    var stage = $('#ntm-stage'), H = stageHeight(), model = pagesModel(), N = model.length;
    var avail = Math.min(stage.clientWidth || window.innerWidth, 1500) - 2 * 52 - 60;
    var ph = Math.min(H - 40, 1000), pw = Math.round(ph / 1.25);
    if (pw * 2 > avail) { pw = Math.floor(avail / 2); ph = Math.round(pw * 1.25); }
    document.documentElement.style.setProperty('--ntm-pw', pw + 'px');
    stage.innerHTML = '<div class="ntm-desk"><button type="button" class="ntm-arrow" data-a="dprev" aria-label="الصفحة السابقة">' + I.right + '</button>' +
      '<div class="ntm-book" role="region" aria-roledescription="كتاب" aria-label="المجلة"></div><button type="button" class="ntm-arrow" data-a="dnext" aria-label="الصفحة التالية">' + I.left + '</button></div>';
    var book = $('.ntm-book', stage), flip = null, cur = 0;   // cur = index into model (0 = cover)
    book.style.width = 2 * pw + 'px'; book.style.height = ph + 'px';   // reserve the spread's box: no layout shift while the flip library loads
    // RTL book: the library reads left-to-right, so pages go in reversed (back cover first) and it opens on the last index.
    for (var i = N - 1; i >= 0; i--) {
      var wrap = el('div', 'ntm-flippage', pageHTML(model[i], N)); wrap.setAttribute('data-density', i === 0 || i === N - 1 ? 'hard' : 'soft'); wrap.setAttribute('data-n', model[i].n); book.appendChild(wrap);
    }
    function spreadOf(i) { if (i === 0) return [0]; if (i === N - 1 && N % 2 === 0) return [N - 1]; var a = i % 2 ? i : i - 1; return [a, a + 1].filter(function (k) { return k < N; }); }
    function sync(via) {
      var sp = spreadOf(cur);
      $('[data-a="dnext"]', stage).disabled = sp[sp.length - 1] >= N - 1; $('[data-a="dprev"]', stage).disabled = sp[0] <= 0;
      setPos(sp.map(function (k) { return k + 1; }).join('–'), N, model[sp[0]]);
      // Only the visible spread is focusable: the library keeps hidden pages in the DOM.
      $$('.ntm-flippage', book).forEach(function (n) { var k = +n.getAttribute('data-n') - 1; var vis = sp.indexOf(k) > -1; n.setAttribute('aria-hidden', vis ? 'false' : 'true'); n.toggleAttribute('inert', !vis); });
      sp.forEach(function (k) { seen(model[k], k + 1, via); });
    }
    function fallback() {   // no flip library: show the spread side by side
      book.innerHTML = ''; book.className = 'ntm-book ntm-flipfallback ntm-ready';
      var sp = spreadOf(cur).slice().reverse();
      sp.forEach(function (k) { var w = el('div', 'ntm-flippage', pageHTML(model[k], N)); w.setAttribute('data-n', model[k].n); book.appendChild(w); });
      bindPages(book); sync('fallback');
    }
    function go(i, via) {
      i = Math.max(0, Math.min(N - 1, i));
      if (flip) { flip.turnToPage(N - 1 - i); cur = i; sync(via || 'nav'); }
      else { cur = i; fallback(); }
    }
    $('[data-a="dnext"]', stage).onclick = function () { if (flip) flip.flipPrev(); else go(spreadOf(cur).pop() + 1, 'arrow'); track('magazine_nav', { via: 'arrow', dir: 'next' }); };
    $('[data-a="dprev"]', stage).onclick = function () { if (flip) flip.flipNext(); else go(spreadOf(cur)[0] - 1, 'arrow'); track('magazine_nav', { via: 'arrow', dir: 'prev' }); };
    var api = { kind: 'flip', count: N, go: go, cur: function () { return cur; }, pageOf: function (n) { return n - 1; },
      offerScreen: function (id) { var o = BYID[id]; return o ? secOf(o).page - 1 : -1; }, destroy: function () { try { flip && flip.destroy(); } catch (e) {} } };
    loadFlipLib().then(function () {
      if (!window.St || !window.St.PageFlip) throw new Error('no lib');
      flip = new St.PageFlip(book, { width: pw, height: ph, size: 'fixed', showCover: true, usePortrait: false, mobileScrollSupport: false, maxShadowOpacity: .35,
        startPage: N - 1, clickEventForward: true, disableFlipByClick: true, flippingTime: RM ? 1 : 750, useMouseEvents: true, showPageCorners: !RM });
      flip.loadFromHTML($$('.ntm-flippage', book));
      flip.on('flip', function (e) { cur = N - 1 - e.data; sync('flip'); });
      bindPages(book); book.classList.add('ntm-ready'); sync('open');
    }).catch(function () { book.classList.add('ntm-ready'); fallback(); });
    return api;
  }
  var flipLib = null;
  function loadFlipLib() {
    if (window.St && window.St.PageFlip) return Promise.resolve();
    if (!flipLib) flipLib = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'vendor/page-flip.browser.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    return flipLib;
  }

  /* ================= shared navigation ================= */
  var seenSet = {};
  function seen(pg, idx, via) { var key = (view ? view.kind : '') + idx; if (seenSet[key]) return; seenSet[key] = 1; track('magazine_page_view', { magazine_page: idx, magazine_page_label: pg.label, magazine_section: pg.sec ? pg.sec.id : pg.type, via: via }); }
  function setPos(label, total, pg) {
    var pos = $('.ntm-pos', app);
    if (pos) pos.innerHTML = '<b>' + esc(pg.label) + '</b> · <bdi>' + label + '</bdi> / <bdi>' + total + '</bdi><div class="ntm-dots" aria-hidden="true">' +
      Array.apply(null, Array(Math.min(total, 14))).map(function (_, k) { return '<span' + (k + 1 === +String(label).split('–')[0] ? ' class="ntm-on"' : '') + '></span>'; }).join('') + '</div>';
    $$('.ntm-tab', $('.ntm-tabs', app)).forEach(function (t) {
      var on = t.getAttribute('data-sec') === (pg.sec ? pg.sec.id : pg.type);
      t.setAttribute('aria-current', on ? 'true' : 'false');
      if (on && t.scrollIntoView && !RM) { var nav = t.parentNode; var r = t.getBoundingClientRect(), nr = nav.getBoundingClientRect(); if (r.left < nr.left || r.right > nr.right) nav.scrollBy({ left: r.left - nr.left - 20, behavior: 'smooth' }); }
    });
    if (view) { var pv = $('[data-a="prev"]', app), nx = $('[data-a="next"]', app); if (pv) pv.disabled = view.cur() === 0; if (nx) nx.disabled = view.cur() >= view.count - 1; }
  }
  function tabs() {
    var nav = $('.ntm-tabs', app);
    nav.innerHTML = '<button type="button" class="ntm-tab" data-sec="cover">الغلاف</button><button type="button" class="ntm-tab" data-sec="contents">الفهرس</button>' +
      SECS.map(function (s) { return '<button type="button" class="ntm-tab" data-sec="' + s.id + '">' + esc(s.short) + '</button>'; }).join('');
    nav.onclick = function (e) { var t = e.target.closest('.ntm-tab'); if (!t) return; goSection(t.getAttribute('data-sec'), 'tab'); };
  }
  function goSection(id, via) {
    var n = id === 'cover' ? 1 : id === 'contents' ? 2 : (SECS.filter(function (s) { return s.id === id; })[0] || {}).page || 1;
    view.go(view.pageOf(n), via); track('magazine_nav', { via: via, target: id }); announce('انتقلت إلى ' + (pagesModel()[n - 1] || {}).label);
  }
  function bindPages(root) {
    root.addEventListener('click', function (e) {
      var c = e.target.closest('[data-offer]'); if (c) { openSheet(BYID[c.getAttribute('data-offer')], c); return; }
      var s = e.target.closest('[data-sec]'); if (s && s.classList.contains('ntm-toc-i')) { goSection(s.getAttribute('data-sec'), 'toc'); return; }
      var a = e.target.closest('[data-a]');
      if (a && a.getAttribute('data-a') === 'start') { view.go(1, 'start'); track('magazine_start_click', {}); }
      if (a && a.getAttribute('data-a') === 'all2') openDrawer(a);
    });
    $$('[data-out]', root).forEach(outLink);
  }

  function render() {
    if (view) view.destroy();
    var keep = view ? currentPageN() : 1;
    view = WIDE_MQ.matches ? buildFlip() : buildPager();
    if (view.kind === 'pager') bindPages($('#ntm-stage'));
    if (keep > 1) view.go(view.pageOf(keep), 'resize');
  }
  function currentPageN() { try { return pagesModel()[view.kind === 'flip' ? view.cur() : 0].n; } catch (e) { return 1; } }

  /* ================= product sheet ================= */
  var sheetEl = null, scrim = null, lastFocus = null, openOffer = null;
  function trapKeys(root, e) {
    if (e.key !== 'Tab') return;
    var f = $$('a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])', root).filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return; var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  function openSheet(o, trigger) {
    if (!o || !isLive(o)) return;
    closeAll(true);
    lastFocus = trigger || document.activeElement; openOffer = o;
    var p = phase(), s = secOf(o), url = withUtm(o.url, o.id);
    scrim = el('div', 'ntm-scrim'); sheetEl = el('div', 'ntm-sheet');
    sheetEl.setAttribute('role', 'dialog'); sheetEl.setAttribute('aria-modal', 'true'); sheetEl.setAttribute('aria-labelledby', 'ntm-sheet-t');
    var facts = '<li>' + I.cal + '<span>' + (p.k === 'soon' ? 'العرض يبدأ <bdi>' + fullDate(ED.valid_from) + '</bdi> ويستمر لحد <bdi>' + fullDate(ED.valid_to) + '</bdi>' : p.k === 'over' ? 'انتهى العرض في <bdi>' + fullDate(ED.valid_to) + '</bdi>' : 'العرض سارٍ لحد <bdi>' + fullDate(ED.valid_to) + '</bdi> أو حتى نفاد الكمية') + '</span></li>' +
      '<li>' + I.receipt + '<span>' + esc(ED.note) + '</span></li>' + (o.kind === 'bundle' ? '<li>' + I.pkg + '<span>باقة بسعر واحد — المنتجات تحت</span></li>' : '');
    var note = '';
    if (p.k === 'soon') note = '<div class="ntm-note">' + I.info + ' سعر العرض يبدأ <bdi>' + dayMonth(ED.valid_from) + '</bdi>. قبل كده السعر في المتجر ممكن يكون مختلف — السعر النهائي هو اللي يظهر في صفحة المنتج.</div>';
    else if (p.k === 'over') note = '<div class="ntm-note">' + I.info + ' العرض انتهى. تقدر تشوف السعر الحالي في صفحة المنتج.</div>';
    sheetEl.innerHTML = '<div class="ntm-grab" aria-hidden="true"></div><button type="button" class="ntm-btn ntm-icon ntm-sheet-x" data-a="close" aria-label="إغلاق">' + I.x + '</button>' +
      '<div class="ntm-sheet-b"><div class="ntm-sheet-img">' + (o.save_pct >= 5 ? '<span class="ntm-badge">خصم <bdi>' + o.save_pct + '%</bdi></span>' : '') + photo(o, (WIDE_MQ.matches ? 420 : window.innerWidth >= 600 ? 360 : 280), true) + '</div><div>' +
      '<div class="ntm-sheet-sec">' + esc(s.title) + (o.kind === 'bundle' ? ' · باقة' : '') + '</div><h2 id="ntm-sheet-t">' + esc(o.title) + '</h2>' + priceHTML(o) +
      (o.save_amt > 0 ? '<div style="margin-top:8px"><span class="ntm-save">وفّر <bdi>' + sar(o.save_amt) + '</bdi> ر.س · خصم <bdi>' + o.save_pct + '%</bdi></span></div>' : '') +
      '<div class="ntm-live-price"></div>' +
      '<ul class="ntm-facts">' + facts + '</ul>' + note +
      (o.kind === 'bundle' && o.comps && o.comps.length ? '<ul class="ntm-comps" aria-label="محتويات الباقة">' + o.comps.map(function (c) { return '<li>' + (c.img ? '<img src="' + esc(img(c.img, 120)) + '" alt="" loading="lazy">' : '') + '<span>' + esc(c.name) + '</span><b>×<bdi>' + c.qty + '</bdi></b></li>'; }).join('') + '</ul>' : '') +
      '</div></div>' +
      '<div class="ntm-sheet-a"><a class="ntm-cta" href="' + esc(url) + '" data-cta="' + o.id + '">' + I.bag + (p.k === 'over' ? 'شوف المنتج في ناتشو' : 'اطلبه من ناتشو') + '</a>' +
      '<button type="button" class="ntm-btn ntm-icon" data-a="sshare" aria-label="مشاركة العرض">' + I.share + '</button></div>';
    document.body.appendChild(scrim); document.body.appendChild(sheetEl);
    if (o.img) { var big = new Image(), tgt = $('.ntm-sheet-img img', sheetEl); big.onload = function () { if (tgt) tgt.src = big.src; }; big.src = img(o.img, 700); }
    document.body.style.overflow = 'hidden'; app.setAttribute('aria-hidden', 'true'); app.inert = true;
    requestAnimationFrame(function () { scrim.classList.add('ntm-open'); sheetEl.classList.add('ntm-open'); });
    setTimeout(function () { var x = $('[data-a="close"]', sheetEl); x && x.focus({ preventScroll: true }); }, 60);
    scrim.onclick = function () { closeSheet(); };
    $('[data-a="close"]', sheetEl).onclick = function () { closeSheet(); };
    $('[data-a="sshare"]', sheetEl).onclick = function () { share(o); };
    sheetEl.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); trapKeys(sheetEl, e); });
    $('.ntm-cta', sheetEl).addEventListener('click', function (e) {
      track('magazine_product_click', { offer_id: o.id, link_url: o.url, item_id: gaItem(o).item_id });
      track('select_item', { ecommerce: { item_list_id: ED.id, item_list_name: ED.name, items: [gaItem(o)] } });
      if (FRAMED) { e.preventDefault(); leave(this.href); }
    });
    swipeToClose(sheetEl);
    track('select_promotion', { ecommerce: { promotion_id: ED.id, promotion_name: ED.name, creative_slot: o.id, items: [gaItem(o)] } });
    track('view_item', { ecommerce: { currency: 'SAR', value: o.price, items: [gaItem(o)] } });
    try { history.replaceState(null, '', '#' + o.id); } catch (e) {}
    if (ON_STORE && o.pid) livePrice(o);
  }
  function livePrice(o) {   // same-origin only (natchostore.com): show the store's live price when it differs from the magazine
    fetch('/api/v1/products/' + encodeURIComponent(o.pid), { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
      if (!p || openOffer !== o || !sheetEl) return; p = p.data || p.product || p;
      var now = p.sale_price != null ? +p.sale_price : +p.price; if (isNaN(now) || Math.abs(now - o.price) < .01) return;
      var box = $('.ntm-live-price', sheetEl); if (box) box.innerHTML = '<div class="ntm-note">' + I.info + ' السعر في المتجر الآن: <b><bdi>' + sar(now) + '</bdi> ر.س</b></div>';
    }).catch(function () {});
  }
  function swipeToClose(sh) {
    var y0 = null, dy = 0, body = $('.ntm-sheet-b', sh);
    sh.addEventListener('touchstart', function (e) { if (body.scrollTop > 0 && !e.target.closest('.ntm-grab')) return; y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; }, { passive: true });
    sh.addEventListener('touchmove', function (e) { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 0) sh.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    sh.addEventListener('touchend', function () { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) closeSheet(); y0 = null; });
  }
  function closeSheet(silent) {
    if (!sheetEl) return; var s = sheetEl, sc = scrim; sheetEl = scrim = null; openOffer = null;
    s.classList.remove('ntm-open'); sc.classList.remove('ntm-open');
    setTimeout(function () { s.remove(); sc.remove(); }, RM ? 0 : 320);
    if (!$('.ntm-drawer.ntm-open')) { document.body.style.overflow = ''; app.removeAttribute('aria-hidden'); app.inert = false; }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ================= all offers drawer ================= */
  var drawer = null, drawerFocus = null;
  function openDrawer(trigger) {
    drawerFocus = trigger || document.activeElement;
    if (!drawer) {
      drawer = el('div', 'ntm-drawer'); drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-labelledby', 'ntm-dr-t');
      drawer.innerHTML = '<div class="ntm-dr-h"><div class="ntm-dr-row"><h2 id="ntm-dr-t">كل عروض العدد</h2><button type="button" class="ntm-btn ntm-icon" data-a="dclose" aria-label="إغلاق">' + I.x + '</button></div>' +
        '<div class="ntm-dr-row"><label class="ntm-search">' + I.search + '<span class="ntm-sr">ابحث في العروض</span><input type="search" placeholder="ابحث: سيروم، عسل، شامبو…" autocomplete="off" enterkeyhint="search"></label></div>' +
        '<div class="ntm-dr-row ntm-filters" role="group" aria-label="ترتيب وتصفية"><button type="button" class="ntm-tab" data-f="all" aria-pressed="true">الكل</button>' +
        '<button type="button" class="ntm-tab" data-f="live" aria-pressed="false">متاح الآن</button><button type="button" class="ntm-tab" data-f="save" aria-pressed="false">الأكبر خصمًا</button>' +
        '<button type="button" class="ntm-tab" data-f="bundle" aria-pressed="false">الباقات</button><button type="button" class="ntm-tab" data-f="cheap" aria-pressed="false">الأقل سعرًا</button></div></div>' +
        '<div class="ntm-dr-b"><div class="ntm-dr-in"></div></div>';
      document.body.appendChild(drawer);
      var f = 'all', q = '', input = $('input', drawer), t = 0;
      function paint() {
        var norm = function (s) { return String(s).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); };
        var list = OFFERS.filter(function (o) { return isLive(o) || CFG.pending !== 'hide'; }).filter(function (o) {
          if (f === 'live' && !isLive(o)) return false; if (f === 'bundle' && o.kind !== 'bundle') return false;
          if (q) { var hay = norm(o.title + ' ' + secOf(o).title + ' ' + (o.comps || []).map(function (c) { return c.name; }).join(' ')); return norm(q).split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; }); }
          return true;
        });
        var box = $('.ntm-dr-in', drawer), html = '';
        if (f === 'save' || f === 'cheap') {
          list.sort(function (a, b) { return f === 'save' ? b.save_pct - a.save_pct : a.price - b.price; });
          html = '<div class="ntm-list">' + list.map(function (o) { return cardHTML(o, 300); }).join('') + '</div>';
        } else {
          SECS.forEach(function (s) { var g = list.filter(function (o) { return o.section === s.id; }).sort(function (a, b) { return isLive(b) - isLive(a); }); if (g.length) html += '<h3>' + esc(s.title) + ' <small>(<bdi>' + g.length + '</bdi>)</small></h3><div class="ntm-list">' + g.map(function (o) { return cardHTML(o, 300); }).join('') + '</div>'; });
        }
        box.innerHTML = list.length ? html : '<p class="ntm-empty">مفيش عروض بالاسم ده. جرّب كلمة تانية.</p>';
        announce(list.length + ' عرض');
      }
      drawer.__paint = paint; paint();
      input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q = input.value.trim(); paint(); if (q.length > 1) track('search', { search_term: q.slice(0, 40) }); }, 220); });
      $('.ntm-filters', drawer).onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b) return; f = b.getAttribute('data-f'); $$('[data-f]', drawer).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); paint(); track('magazine_list_filter', { filter: f }); };
      $('[data-a="dclose"]', drawer).onclick = closeDrawer;
      drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheetEl) closeDrawer(); trapKeys(drawer, e); });
      $('.ntm-dr-b', drawer).addEventListener('click', function (e) { var c = e.target.closest('[data-offer]'); if (c) openSheet(BYID[c.getAttribute('data-offer')], c); });
    }
    drawer.classList.add('ntm-open'); document.body.style.overflow = 'hidden'; app.setAttribute('aria-hidden', 'true'); app.inert = true;
    setTimeout(function () { $('[data-a="dclose"]', drawer).focus({ preventScroll: true }); }, 60);
    track('magazine_list_open', {});
  }
  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('ntm-open')) return;
    drawer.classList.remove('ntm-open'); document.body.style.overflow = ''; app.removeAttribute('aria-hidden'); app.inert = false;
    if (drawerFocus && drawerFocus.focus) drawerFocus.focus({ preventScroll: true });
  }
  function closeAll(keepDrawer) { closeSheet(true); if (!keepDrawer) closeDrawer(); }
  /* sheet opened from inside the drawer: the drawer stays open underneath */
  var _open = openSheet; openSheet = function (o, t) { _open(o, t); if (drawer && drawer.classList.contains('ntm-open') && sheetEl) drawer.inert = true; };
  var _close = closeSheet; closeSheet = function (s) { if (drawer) drawer.inert = false; _close(s); if (drawer && drawer.classList.contains('ntm-open')) { document.body.style.overflow = 'hidden'; app.inert = true; } };

  /* ================= share ================= */
  function toast(t) { var x = $('.ntm-toast'); if (x) x.remove(); x = el('div', 'ntm-toast', esc(t)); document.body.appendChild(x); announce(t); setTimeout(function () { x.remove(); }, 2600); }
  function share(o) {
    var base = location.origin + location.pathname, url = base + '?utm_source=share&utm_medium=magazine_share&utm_campaign=magazine_' + ED.id + (o ? '#' + o.id : '');
    var text = o ? o.title + ' بـ ' + sar(o.price) + ' ر.س بدل ' + sar(o.old) + ' — مجلة ناتشو' : 'مجلة ناتشو — ' + ED.name;
    track('share', { method: navigator.share ? 'native' : 'copy', content_type: o ? 'offer' : 'magazine', item_id: o ? o.id : ED.id });
    if (navigator.share) { navigator.share({ title: 'مجلة ناتشو', text: text, url: url }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast('تم نسخ الرابط'); }).catch(function () { window.prompt('انسخ الرابط', url); });
  }

  /* ================= boot ================= */
  function keys() {
    document.addEventListener('keydown', function (e) {
      if (sheetEl || (drawer && drawer.classList.contains('ntm-open'))) return;
      if (/input|textarea/i.test((e.target || {}).tagName || '')) return;
      if (e.key === 'ArrowLeft') { next(); e.preventDefault(); } else if (e.key === 'ArrowRight') { prev(); e.preventDefault(); }
    });
  }
  function next() { if (view.kind === 'flip') $('[data-a="dnext"]').click(); else { view.go(view.cur() + 1, 'arrow'); track('magazine_nav', { via: 'arrow', dir: 'next' }); } }
  function prev() { if (view.kind === 'flip') $('[data-a="dprev"]').click(); else { view.go(view.cur() - 1, 'arrow'); track('magazine_nav', { via: 'arrow', dir: 'prev' }); } }
  function deepLink() {
    var h = location.hash.replace('#', '');
    if (BYID[h]) { var k = view.offerScreen(h); if (k > -1) view.go(k, 'deeplink'); setTimeout(function () { openSheet(BYID[h], null); }, 450); }
    else if (/^p\d+$/.test(h)) view.go(view.pageOf(+h.slice(1)), 'deeplink');
  }
  function start(d) {
    ED = d; OFFERS = d.offers || []; SECS = d.sections || [];
    OFFERS.forEach(function (o) { BYID[o.id] = o; });
    // Sections with nothing to show (pending offers hidden) drop out; pages are renumbered from the data.
    SECS = SECS.filter(function (s) { return secOffers(s.id).length > 0; });
    var pgs = [{ n: 1, type: 'cover' }, { n: 2, type: 'contents' }];
    SECS.forEach(function (s) { pgs.push({ n: pgs.length + 1, type: 'section', section: s.id }); s.page = pgs.length; });
    pgs.push({ n: pgs.length + 1, type: 'back' }); ED.pages = pgs;
    document.title = 'مجلة ناتشو | ' + d.name;
    shell(); tabs(); render(); keys();
    $('[data-a="prev"]', app).onclick = prev; $('[data-a="next"]', app).onclick = next;
    var rt = 0, lastW = window.innerWidth, lastWide = WIDE_MQ.matches;
    window.addEventListener('resize', function () {
      clearTimeout(rt); rt = setTimeout(function () {
        if (WIDE_MQ.matches !== lastWide || Math.abs(window.innerWidth - lastW) > 40) { lastWide = WIDE_MQ.matches; lastW = window.innerWidth; render(); }
        else stageHeight();
      }, 200);
    });
    track('magazine_open', { magazine_live_offers: liveCount(), magazine_offers: OFFERS.length, magazine_phase: phase().k });
    deepLink();
  }
  fetch(CFG.dataUrl || 'data/edition.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(start).catch(function (e) {
    app.removeAttribute('aria-busy');
    app.innerHTML = '<div class="ntm-fail" role="alert"><p>تعذّر تحميل المجلة. جرّب تحدّث الصفحة.</p><p><a href="https://natchostore.com/">تسوّق من natchostore.com</a></p></div>';
    track('magazine_error', { error: String(e && e.message || e).slice(0, 80) });
  });
})();
