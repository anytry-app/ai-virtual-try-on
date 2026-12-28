/*! AnyTry.app Try-On Button v1.2.0 · https://anytry.app/ · MIT */
/*
 * Adds a "Try it on · AnyTry.app" link to a product page.
 * - No network requests: nothing is loaded or sent until the shopper clicks.
 * - No cookies, no tracking, no dependencies.
 * - Finds the product photo and name from schema.org Product JSON-LD,
 *   Open Graph tags or explicit settings.
 *
 * Three layouts: "button" next to add to cart, "photo" on the product photo,
 * "floating" helper in the corner of the page. They can be combined.
 *
 * Settings: data-anytry-* attributes on the script tag, window.AnyTryApp = { ... }
 * before the script, or data-anytry-* on a placeholder
 * <div data-anytry-button></div>. See README.md.
 */
(function (w, d) {
  'use strict';
  if (w.__anytryAppLoaded) { return; }
  w.__anytryAppLoaded = true;

  var SCRIPT = d.currentScript;
  var SERVICE = 'https://anytry.app/';
  var VERSION = '1.2.0';

  var LABELS = {
    en: 'Try it on',
    pl: 'Przymierz',
    de: 'Anprobieren',
    fr: 'Essayer',
    es: 'Pruébatelo',
    it: 'Provalo',
    nl: 'Pas het aan',
    pt: 'Experimentar',
    sv: 'Prova',
    da: 'Prøv den',
    cs: 'Vyzkoušet',
    uk: 'Приміряти',
    ru: 'Примерить'
  };
  var NEW_TAB = {
    en: 'opens in a new tab', pl: 'otwiera się w nowej karcie', de: 'öffnet in neuem Tab',
    fr: "s'ouvre dans un nouvel onglet", es: 'se abre en una pestaña nueva',
    it: 'si apre in una nuova scheda', nl: 'opent in een nieuw tabblad'
  };

  var CLOSE = {
    en: 'Close', pl: 'Zamknij', de: 'Schließen', fr: 'Fermer', es: 'Cerrar', it: 'Chiudi',
    nl: 'Sluiten', pt: 'Fechar', sv: 'Stäng', da: 'Luk', cs: 'Zavřít', uk: 'Закрити', ru: 'Закрыть'
  };

  var STYLES = {
    brand: { bg: '', fg: '', sh: '' },
    black: { bg: '#000000', fg: '#ffffff', sh: 'none' },
    white: { bg: '#ffffff', fg: '#13041E', sh: 'inset 0 0 0 1.5px #13041E' },
    custom: { bg: '#000000', fg: '#ffffff', sh: 'none' }
  };

  var DEFAULTS = {
    src: 'widget',          // traffic source marker (platform)
    layout: 'button',       // button | photo | floating, or several: 'button,photo'
    photo: '',              // layout=photo: CSS selector of the product photo; empty = auto
    corner: '',             // photo: bottom-left (default), bottom-right, top-left, top-right
                            // floating: bottom-right (default), bottom-left
    offset: 16,             // distance from the edge in px (photo and floating)
    target: '',             // CSS selector: insert the button after this element
    position: 'after',      // after | before | append | prepend (relative to target)
    label: '',              // custom label; empty = auto by page language
    lang: '',               // force language code
    style: 'brand',         // brand (AnyTry.app pink→violet) | black | white | custom
    bg: '',                 // custom background (style=custom or any colour set)
    fg: '',
    radius: '999px',
    fullWidth: 'mobile',    // mobile | always | never
    credit: false,          // opt-in "Powered by AnyTry.app" (rel="nofollow")
    image: '',              // force product image URL
    name: '',               // force product name
    productOnly: true,      // show only when a product is detected
    newTab: true,
    url: '',                // product page URL for "from" (default: current page without query)
    autoStart: true         // false = platform adapter calls AnyTryAppWidget.refresh() itself
  };

  function merge(a, b) {
    var o = {}, k;
    for (k in a) { if (Object.prototype.hasOwnProperty.call(a, k)) { o[k] = a[k]; } }
    for (k in b) { if (Object.prototype.hasOwnProperty.call(b, k) && b[k] !== undefined && b[k] !== null && b[k] !== '') { o[k] = b[k]; } }
    return o;
  }

  function bool(v) { return v === true || v === 'true' || v === '1' || v === 1; }

  function absUrl(u) {
    if (Object.prototype.toString.call(u) === '[object Array]') { u = u[0]; }
    if (u && typeof u === 'object') { u = u.url || u.contentUrl || u['@id'] || ''; }
    u = String(u || '').trim();
    if (!u) { return ''; }
    try {
      var r = new URL(u, d.baseURI).href;
      return /^https?:/i.test(r) ? r : '';
    } catch (e) { return ''; }
  }

  function meta(name) {
    var el = d.querySelector('meta[property="' + name + '"],meta[name="' + name + '"]');
    return el ? el.getAttribute('content') || '' : '';
  }

  /* Find a schema.org Product in JSON-LD (handles @graph and arrays). */
  function findLdProduct() {
    var nodes = d.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < nodes.length; i++) {
      var data;
      try { data = JSON.parse(nodes[i].textContent); } catch (e) { continue; }
      var stack = [data];
      while (stack.length) {
        var n = stack.shift();
        if (!n || typeof n !== 'object') { continue; }
        if (Object.prototype.toString.call(n) === '[object Array]') { stack = stack.concat(n); continue; }
        var t = n['@type'];
        var types = Object.prototype.toString.call(t) === '[object Array]' ? t : [t];
        for (var j = 0; j < types.length; j++) {
          if (types[j] === 'Product' || types[j] === 'ProductGroup') { return n; }
        }
        if (n['@graph']) { stack = stack.concat(n['@graph']); }
        if (n.mainEntity) { stack.push(n.mainEntity); }
      }
    }
    return null;
  }

  function detectProduct(cfg) {
    var p = findLdProduct();
    var image = cfg.image || (p && p.image ? p.image : '');
    var name = cfg.name || (p && p.name ? p.name : '');
    var isProduct = !!p || /product/i.test(meta('og:type'));
    if (!image && (isProduct || !cfg.productOnly)) { image = meta('og:image:secure_url') || meta('og:image'); }
    if (!name && (isProduct || !cfg.productOnly)) { name = meta('og:title') || d.title; }
    if (cfg.image) { isProduct = true; }
    return { image: absUrl(image), name: String(name || '').replace(/\s+/g, ' ').trim().slice(0, 200), isProduct: isProduct };
  }

  function lang(cfg) {
    var l = String(cfg.lang || d.documentElement.lang || navigator.language || 'en').toLowerCase().slice(0, 2);
    return LABELS[l] ? l : 'en';
  }

  function buildUrl(cfg, prod) {
    // Format read by anytry.app today: item (photo URL), title, from (product page), utm_* (source).
    var q = {
      item: prod.image,
      title: prod.name,
      from: cfg.url || (location.origin + location.pathname),
      utm_source: cfg.src,
      utm_medium: 'plugin',
      utm_campaign: location.hostname
    };
    var parts = [];
    for (var k in q) { if (q[k]) { parts.push(k + '=' + encodeURIComponent(q[k])); } }
    return SERVICE + '?' + parts.join('&');
  }

  var CSS =
    '.anytryapp-vto{clear:both;display:block;width:100%;margin:12px 0 16px;font-family:inherit}' +
    '.anytryapp-vto a.anytryapp-vto__btn,.anytryapp-vto a.anytryapp-vto__btn:visited{display:inline-flex;align-items:center;justify-content:center;gap:.55em;box-sizing:border-box;min-height:44px;padding:0 1.5em;border:0;border-radius:var(--anytryapp-r,999px);background:var(--anytryapp-bg,linear-gradient(100deg,#FF3EA5,#9B3BFF));color:var(--anytryapp-fg,#fff);font-size:15px;font-weight:600;line-height:1.2;letter-spacing:.01em;text-decoration:none;box-shadow:var(--anytryapp-sh,0 6px 20px -8px rgba(155,59,255,.65));transition:opacity .15s ease,transform .15s ease;cursor:pointer}' +
    '.anytryapp-vto a.anytryapp-vto__btn:hover,.anytryapp-vto a.anytryapp-vto__btn:focus{color:var(--anytryapp-fg,#fff);text-decoration:none;opacity:.9;transform:translateY(-1px)}' +
    '.anytryapp-vto a.anytryapp-vto__btn:focus-visible{outline:2px solid #9B3BFF;outline-offset:3px}' +
    '.anytryapp-vto svg{flex:0 0 auto;width:20px;height:20px}' +
    '.anytryapp-vto--full a.anytryapp-vto__btn{display:flex;width:100%}' +
    '.anytryapp-vto__credit{margin:6px 0 0;font-size:12px;line-height:1.4;opacity:.7}' +
    '.anytryapp-vto__credit a{color:inherit;text-decoration:underline}' +
    '.anytryapp-vto__sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
    '.anytryapp-vto.anytryapp-vto--photo{position:absolute;z-index:5;width:auto;margin:0;clear:none}' +
    '.anytryapp-vto.anytryapp-vto--photo a.anytryapp-vto__btn{min-height:40px;padding:0 1.1em;font-size:14px;white-space:nowrap}' +
    '.anytryapp-vto.anytryapp-vto--floating{position:fixed;z-index:9990;display:flex;align-items:center;width:auto;max-width:calc(100vw - 32px);margin:0;clear:none}' +
    '.anytryapp-vto.anytryapp-vto--floating a.anytryapp-vto__btn{min-height:56px;padding:0 1.3em 0 6px}' +
    '.anytryapp-vto__thumb{flex:0 0 auto;width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top;background:#fff}' +
    '.anytryapp-vto button.anytryapp-vto__x{position:absolute;top:-10px;right:-10px;box-sizing:border-box;width:28px;height:28px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:#fff;color:#13041E;font:400 18px/28px Arial,sans-serif;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}' +
    '@media print{.anytryapp-vto--photo,.anytryapp-vto--floating{display:none!important}}' +
    '@media (max-width:768px){.anytryapp-vto--m a.anytryapp-vto__btn{display:flex;width:100%}.anytryapp-vto__credit{text-align:center}}';

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M9.6 7.2a2.4 2.4 0 1 1 3.4 2.2c-.6.3-1 .8-1 1.5v.9m0 0-8.4 5.6c-.8.5-.4 1.6.5 1.6h15.8c.9 0 1.3-1.1.5-1.6L12 11.8"/><path fill="currentColor" d="M19 2.6l.55 1.35L20.9 4.5l-1.35.55L19 6.4l-.55-1.35L17.1 4.5l1.35-.55z"/></svg>';

  function injectCss() {
    if (d.getElementById('anytryapp-vto-css')) { return; }
    var s = d.createElement('style');
    s.id = 'anytryapp-vto-css';
    s.textContent = CSS;
    (d.head || d.documentElement).appendChild(s);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function makeButton(cfg, prod) {
    var l = lang(cfg);
    var label = cfg.label || (LABELS[l] + ' · AnyTry.app');
    var wrap = d.createElement('div');
    var full = cfg.fullWidth === 'always' ? ' anytryapp-vto--full' : (cfg.fullWidth === 'never' ? '' : ' anytryapp-vto--m');
    wrap.className = 'anytryapp-vto' + full;
    wrap.setAttribute('data-anytryapp', VERSION);
    var st = STYLES[cfg.bg ? 'custom' : cfg.style] || STYLES.brand;
    var bg = cfg.bg || st.bg, fg = cfg.fg || st.fg;
    if (bg) { wrap.style.setProperty('--anytryapp-bg', bg); }
    if (fg) { wrap.style.setProperty('--anytryapp-fg', fg); }
    if (st.sh) { wrap.style.setProperty('--anytryapp-sh', st.sh); }
    wrap.style.setProperty('--anytryapp-r', cfg.radius);
    var tab = bool(cfg.newTab);
    var html = '<a class="anytryapp-vto__btn" href="' + esc(buildUrl(cfg, prod)) + '"' +
      (tab ? ' target="_blank" rel="noopener"' : '') + '>' + ICON +
      '<span>' + esc(label) + '</span>' +
      (tab ? '<span class="anytryapp-vto__sr"> (' + esc(NEW_TAB[l] || NEW_TAB.en) + ')</span>' : '') + '</a>';
    if (bool(cfg.credit)) {
      html += '<p class="anytryapp-vto__credit"><a href="' + SERVICE + '?utm_source=' + encodeURIComponent(cfg.src) +
        '&utm_medium=credit" target="_blank" rel="nofollow noopener">Powered by AnyTry.app</a></p>';
    }
    wrap.innerHTML = html;
    return wrap;
  }

  function dataCfg(el) {
    var o = {}, a = el.attributes;
    for (var i = 0; i < a.length; i++) {
      var m = /^data-anytry-(.+)$/.exec(a[i].name);
      if (m && m[1] !== 'button') {
        o[m[1].replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = a[i].value;
      }
    }
    return o;
  }

  function place(btn, target, pos) {
    if (pos === 'before') { target.parentNode.insertBefore(btn, target); }
    else if (pos === 'append') { target.appendChild(btn); }
    else if (pos === 'prepend') { target.insertBefore(btn, target.firstChild); }
    else { target.parentNode.insertBefore(btn, target.nextSibling); }
  }

  /* Common "add to cart" areas on popular platforms; first match wins. */
  var AUTO_TARGETS = [
    'form[action*="/cart/add"] [type="submit"]',              // Shopify-like
    '.single_add_to_cart_button',                               // WooCommerce
    '#add-to-cart-or-refresh .product-add-to-cart',             // PrestaShop
    '.product-details-module__add-to-bag, .form-control--primary', // Ecwid
    '#form-action-addToCart',                                   // BigCommerce Stencil
    '[data-hook="add-to-cart"]',                                // Wix
    '.product-buy-box, .basket_add, .addtobasket',              // Shoper & others
    'button[name="add"], button[name="add-to-cart"]',
    '[class*="add-to-cart"], [class*="addToCart"], [id*="add-to-cart"]'
  ];

  /* File name of an image without size suffixes: "dress_800x.jpg?v=1" -> "dress". */
  function imageKey(u) {
    var f = String(u || '').split(/[?#]/)[0].split('/').pop();
    try { f = decodeURIComponent(f); } catch (e) { /* keep as is */ }
    return f.replace(/\.[a-z0-9]+$/i, '').replace(/[-_](\d+x\d*|x\d+|scaled|large|medium|small|grande)$/i, '').toLowerCase();
  }

  function area(img) {
    var b = img.getBoundingClientRect();
    return b.width >= 160 && b.height >= 160 ? b.width * b.height : 0;
  }

  function biggest(list, test) {
    var best = null, max = 0;
    for (var i = 0; i < list.length; i++) {
      var a = (!test || test(list[i])) ? area(list[i]) : 0;
      if (a > max) { max = a; best = list[i]; }
    }
    return best;
  }

  /* The product photo as it is shown on the page. */
  function findPhoto(cfg, prod) {
    if (cfg.photo) {
      try {
        var el = d.querySelector(cfg.photo);
        if (el && el.tagName !== 'IMG') { el = el.querySelector('img') || el; }
        return el && area(el) ? el : null;
      } catch (e) { return null; }
    }
    var key = imageKey(prod.image);
    return biggest(d.images, function (img) {
      return key && (imageKey(img.currentSrc || img.src) === key || imageKey(img.getAttribute('data-src')) === key);
    }) || biggest(d.querySelectorAll(
      '.woocommerce-product-gallery img,.product__media img,.product-gallery img,.product-images img,' +
      '.product-cover img,.productView-image img,.fotorama__stage img,[itemprop="image"]'));
  }

  function renderPhoto(cfg, prod) {
    var img = findPhoto(cfg, prod);
    if (!img) { return 0; }
    var host = img.parentNode;
    while (host && /^(PICTURE|A|BUTTON)$/.test(host.tagName) && host.parentNode) { host = host.parentNode; }
    if (w.getComputedStyle(host).position === 'static') { host.style.position = 'relative'; }
    var btn = makeButton(merge(cfg, { fullWidth: 'never', credit: false }), prod);
    btn.className += ' anytryapp-vto--photo';
    // The photo itself often opens a zoom or a slider: keep the click for the button.
    ['click', 'mousedown', 'touchstart', 'pointerdown'].forEach(function (n) {
      btn.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true });
    });
    host.appendChild(btn);
    var corner = String(cfg.corner || 'bottom-left'), gap = parseInt(cfg.offset, 10) || 0;
    function move() {
      if (!btn.parentNode) { return; }
      var i = img.getBoundingClientRect(), h = host.getBoundingClientRect();
      btn.style.visibility = i.width ? '' : 'hidden';
      var x = i.left - h.left - host.clientLeft + host.scrollLeft, y = i.top - h.top - host.clientTop + host.scrollTop;
      btn.style.left = (/right/.test(corner) ? x + i.width - btn.offsetWidth - gap : x + gap) + 'px';
      btn.style.top = (/top/.test(corner) ? y + gap : y + i.height - btn.offsetHeight - gap) + 'px';
    }
    move();
    img.addEventListener('load', move);
    if (w.ResizeObserver) { new w.ResizeObserver(move).observe(img); } else { w.addEventListener('resize', move); }
    return 1;
  }

  function renderFloating(cfg, prod) {
    var btn = makeButton(merge(cfg, { fullWidth: 'never', credit: false }), prod);
    btn.className += ' anytryapp-vto--floating';
    var gap = (parseInt(cfg.offset, 10) || 0) + 'px';
    btn.style.bottom = 'calc(' + gap + ' + env(safe-area-inset-bottom, 0px))';
    btn.style[/left/.test(cfg.corner) ? 'left' : 'right'] = gap;
    var svg = btn.querySelector('svg'), thumb = d.createElement('img');
    thumb.className = 'anytryapp-vto__thumb';
    thumb.alt = '';
    thumb.src = prod.image;
    svg.parentNode.replaceChild(thumb, svg);
    var x = d.createElement('button');
    x.type = 'button';
    x.className = 'anytryapp-vto__x';
    x.setAttribute('aria-label', CLOSE[lang(cfg)]);
    x.textContent = '\u00d7';
    x.addEventListener('click', function () { btn.style.display = 'none'; });
    btn.appendChild(x);
    d.body.appendChild(btn);
    return 1;
  }

  function layouts(cfg) {
    var l = String(cfg.layout).toLowerCase().split(/[\s,]+/).filter(function (n) { return /^(button|photo|floating)$/.test(n); });
    return l.length ? l : ['button'];
  }

  function shown(name) {
    return d.querySelector(name === 'button' ? '.anytryapp-vto:not(.anytryapp-vto--photo):not(.anytryapp-vto--floating)' : '.anytryapp-vto--' + name);
  }

  function complete() {
    return layouts(merge(DEFAULTS, w.AnyTryApp || {})).every(shown);
  }

  function render(root) {
    var cfg = merge(DEFAULTS, w.AnyTryApp || {}), list = layouts(cfg), done = 0;
    if (list.indexOf('button') >= 0 || (root || d).querySelector('[data-anytry-button]')) { done += renderButtons(root); }
    var prod = detectProduct(cfg);
    if (!prod.image || (bool(cfg.productOnly) && !prod.isProduct)) { return done; }
    if (list.indexOf('photo') >= 0 && !shown('photo')) { done += renderPhoto(cfg, prod); }
    if (list.indexOf('floating') >= 0 && !shown('floating')) { done += renderFloating(cfg, prod); }
    return done;
  }

  function renderButtons(root) {
    var global = merge(DEFAULTS, w.AnyTryApp || {});
    var holders = (root || d).querySelectorAll('[data-anytry-button]');
    var done = 0;
    for (var i = 0; i < holders.length; i++) {
      var h = holders[i];
      if (h.getAttribute('data-anytry-done')) { continue; }
      var cfg = merge(global, dataCfg(h));
      var prod = detectProduct(cfg);
      if (!prod.image || (bool(cfg.productOnly) && !prod.isProduct)) { continue; }
      h.setAttribute('data-anytry-done', '1');
      h.innerHTML = '';
      h.appendChild(makeButton(cfg, prod));
      done++;
    }
    if (done || holders.length) { return done; }

    // No placeholder on the page: auto-place near "add to cart" (or the configured target).
    if (shown('button')) { return 0; }
    var prod2 = detectProduct(global);
    if (!prod2.image || (bool(global.productOnly) && !prod2.isProduct)) { return 0; }
    var target = null, list = global.target ? [global.target] : AUTO_TARGETS;
    for (var j = 0; j < list.length && !target; j++) {
      try { target = d.querySelector(list[j]); } catch (e) { target = null; }
    }
    if (!target) { return 0; }
    place(makeButton(global, prod2), target, global.target ? global.position : 'after');
    return 1;
  }

  function start() {
    injectCss();
    render();
    if (complete()) { return; }
    // Product pages built by JS (Wix, Ecwid, SPA themes): retry for a short while.
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      render();
      if (complete()) { clearInterval(t); return; }
      if (tries > 20) {
        clearInterval(t);
        // The photo was not found: show the usual button, so the shopper still has one.
        if (!d.querySelector('.anytryapp-vto')) { renderButtons(); }
      }
    }, 500);
  }

  // Public API for platform adapters (Ecwid, SPA routers): AnyTryAppWidget.refresh(cfg)
  w.AnyTryAppWidget = {
    version: VERSION,
    refresh: function (cfg) {
      if (cfg) { w.AnyTryApp = merge(w.AnyTryApp || {}, cfg); }
      var old = d.querySelectorAll('.anytryapp-vto');
      for (var i = 0; i < old.length; i++) {
        var p = old[i].parentNode;
        if (p && p.hasAttribute && p.hasAttribute('data-anytry-button')) { p.removeAttribute('data-anytry-done'); }
        if (p) { p.removeChild(old[i]); }
      }
      injectCss();
      return render();
    },
    buildUrl: function (cfg, product) { return buildUrl(merge(DEFAULTS, cfg || {}), product); }
  };

  if (SCRIPT) { w.AnyTryApp = merge(w.AnyTryApp || {}, dataCfg(SCRIPT)); }
  if (String((w.AnyTryApp || {}).autoStart) === 'false') { return; }
  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', start); } else { start(); }
})(window, document);
