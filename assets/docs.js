/* ============================================================================
   docs.js — keeper-ui docs runtime. Vanilla, no framework (§6 perf budget).
   - theme / accent / density toggles (persisted, aria-pressed, applied to <html>)
   - clipboard copy with file:// fallback + manual-copy hint
   - sticky framework tabs (HTML default, persisted across pages)
   - mobile nav drawer
   - swatch click-to-copy + toast
   A tiny inline boot script in each <head> applies saved prefs pre-paint
   (no flash); this file wires the interactions after DOM ready.
   ============================================================================ */
(function () {
  'use strict';
  var PREFS = 'keeper-ui-prefs';
  var FW = 'keeper-ui-fw';

  function getPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS)) || {}; } catch (e) { return {}; }
  }
  function setPref(key, val) {
    var p = getPrefs(); p[key] = val;
    try { localStorage.setItem(PREFS, JSON.stringify(p)); } catch (e) {}
  }

  /* ---- apply + sync a dimension (theme | accent | density) ---- */
  function apply(dim, val) {
    document.documentElement.setAttribute('data-' + dim, val);
    setPref(dim, val);
    syncPressed(dim, val);
  }
  function syncPressed(dim, val) {
    var btns = document.querySelectorAll('[data-set-' + dim + ']');
    btns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-' + dim) === val));
    });
  }

  /* ---- toast ---- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'doc-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
  }

  /* ---- copy with file:// fallback ---- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return execFallback(text); });
    }
    return Promise.resolve(execFallback(text));
  }
  function execFallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.top = '-9999px';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var prefs = getPrefs();

    /* sync pressed state for whatever is already applied */
    ['theme', 'accent', 'density'].forEach(function (dim) {
      var cur = document.documentElement.getAttribute('data-' + dim);
      if (cur) syncPressed(dim, cur);
    });

    /* toggle buttons */
    ['theme', 'accent', 'density'].forEach(function (dim) {
      document.querySelectorAll('[data-set-' + dim + ']').forEach(function (b) {
        b.addEventListener('click', function () { apply(dim, b.getAttribute('data-set-' + dim)); });
      });
    });

    /* framework tabs (sticky default, persisted) */
    var savedFw = null;
    try { savedFw = localStorage.getItem(FW); } catch (e) {}
    function setFw(codeEl, fw) {
      codeEl.querySelectorAll('[data-fw]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-fw') === fw));
      });
      codeEl.querySelectorAll('.doc-code-panel').forEach(function (p) {
        p.classList.toggle('on', p.getAttribute('data-fw-panel') === fw);
      });
    }
    document.querySelectorAll('.doc-code').forEach(function (codeEl) {
      var hasTabs = codeEl.querySelector('[data-fw]');
      if (hasTabs) {
        var initial = savedFw && codeEl.querySelector('[data-fw="' + savedFw + '"]') ? savedFw : 'html';
        setFw(codeEl, initial);
        codeEl.querySelectorAll('[data-fw]').forEach(function (b) {
          b.addEventListener('click', function () {
            var fw = b.getAttribute('data-fw');
            try { localStorage.setItem(FW, fw); } catch (e) {}
            document.querySelectorAll('.doc-code').forEach(function (c) {
              if (c.querySelector('[data-fw="' + fw + '"]')) setFw(c, fw);
            });
          });
        });
      }
    });

    /* copy buttons inside code blocks */
    document.querySelectorAll('.doc-code .doc-copy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var codeEl = btn.closest('.doc-code');
        var panel = codeEl.querySelector('.doc-code-panel.on') || codeEl.querySelector('pre');
        var pre = panel.matches('pre') ? panel : panel.querySelector('pre');
        var text = pre ? pre.innerText : '';
        copyText(text).then(function (ok) {
          var hint = codeEl.parentElement.querySelector('.doc-manual-hint');
          if (ok) { toast('Copied snippet'); if (hint) hint.classList.remove('show'); }
          else if (hint) { hint.classList.add('show'); }
          else { toast('Press ⌘C to copy'); }
        });
      });
    });

    /* generic [data-copy] (swatches, install lines, token values) */
    document.querySelectorAll('[data-copy]').forEach(function (el) {
      el.addEventListener('click', function () {
        var text = el.getAttribute('data-copy');
        copyText(text).then(function (ok) {
          if (ok) toast('Copied ' + text);
          else toast('Press ⌘C to copy');
        });
      });
    });

    /* mobile nav drawer */
    var app = document.querySelector('.doc-app');
    var burger = document.querySelector('.doc-burger');
    if (burger && app) {
      burger.addEventListener('click', function () { app.classList.toggle('nav-open'); });
      var scrim = app.querySelector('.doc-rail-scrim');
      if (scrim) scrim.addEventListener('click', function () { app.classList.remove('nav-open'); });
      app.querySelectorAll('.doc-rail .doc-nav-item').forEach(function (a) {
        a.addEventListener('click', function () { app.classList.remove('nav-open'); });
      });
    }
  });
})();
