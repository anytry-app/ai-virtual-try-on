/*! AnyTry.app Try-On Button v1.1.0 · https://anytry.app/ · MIT */
/*
 * Adds a "Try it on · AnyTry.app" link to a product page.
 * - No network requests: nothing is loaded or sent until the shopper clicks.
 * - No cookies, no tracking, no dependencies.
 * - Finds the product photo and name from schema.org Product JSON-LD,
 *   Open Graph tags or explicit settings.
 *
 * Settings: window.AnyTryApp = { ... } before the script, or data-* attributes
 * on a placeholder <div data-anytry-button></div>. See README.md.
 */
(function (w, d) {
  'use strict';
  if (w.__anytryAppLoaded) { return; }
  w.__anytryAppLoaded = true;

  var SERVICE = 'https://anytry.app/';
  var VERSION = '1.1.0';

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

  var STYLES = {
    brand: { bg: '', fg: '', sh: '' },
    black: { bg: '#000000', fg: '#ffffff', sh: 'none' },
    white: { bg: '#ffffff', fg: '#13041E', sh: 'inset 0 0 0 1.5px #13041E' },
    custom: { bg: '#000000', fg: '#ffffff', sh: 'none' }
  };

  var DEFAULTS = {
    src: 'widget',          // traffic source marker (platform)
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

  function render(root) {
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
    if (d.querySelector('.anytryapp-vto')) { return 0; }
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
    if (render()) { return; }
    // Product pages built by JS (Wix, Ecwid, SPA themes): retry for a short while.
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (render() || tries > 20) { clearInterval(t); }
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

  if ((w.AnyTryApp || {}).autoStart === false) { return; }
  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', start); } else { start(); }
})(window, document);
