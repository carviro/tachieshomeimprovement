(function () {
  'use strict';
  // Add an analytics script address here only after updating the cookie and privacy policies.
  var ANALYTICS_SRC = '';
  var KEY = 'tachies-consent', YEAR = 365 * 864e5;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.add('js');

  var menu = $('.menu'), nav = $('#nav');
  function setMenu(open) { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  // Consent
  var box = $('.consent'), an = $('#c-an'), mp = $('#c-map'), opener = null;
  var signal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  function read() {
    try { var c = JSON.parse(localStorage.getItem(KEY)); return c && Date.now() - c.at < YEAR ? c : null; }
    catch (e) { return null; }
  }
  var choice = read();
  function loadMap() {
    var m = $('.map');
    if (!m || m.classList.contains('on')) return;
    var f = document.createElement('iframe');
    f.src = m.getAttribute('data-src'); f.title = 'Google map showing 3518 Germin Street, Devland';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    m.setAttribute('data-off', m.innerHTML); m.innerHTML = ''; m.appendChild(f); m.classList.add('on');
  }
  function unloadMap() {
    var m = $('.map.on');
    if (m) { m.innerHTML = m.getAttribute('data-off'); m.classList.remove('on'); }
  }
  function apply() {
    if (!choice) return;
    if (choice.maps) loadMap(); else unloadMap();
    if (choice.analytics && !signal && ANALYTICS_SRC && !$('#an-js')) {
      var s = document.createElement('script'); s.id = 'an-js'; s.src = ANALYTICS_SRC; document.head.appendChild(s);
    }
  }
  function save(a, m) {
    var reload = !a && !!$('#an-js');
    choice = { analytics: a && !signal, maps: m, at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch (e) {}
    box.hidden = true; apply();
    if (opener) opener.focus();
    if (reload) location.reload();
  }
  function details(show) {
    $('fieldset', box).hidden = !show;
    $('[data-c=save]', box).hidden = !show;
    var b = $('[data-c=choose]', box); b.hidden = show; b.setAttribute('aria-expanded', String(show));
  }
  function openBox(show) {
    an.checked = !!(choice && choice.analytics); mp.checked = !!(choice && choice.maps);
    an.disabled = signal; details(show); box.hidden = false;
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-c]'); if (!b) return;
    var k = b.getAttribute('data-c');
    if (k === 'all') save(true, true);
    else if (k === 'none') save(false, false);
    else if (k === 'save') save(an.checked, mp.checked);
    else { details(true); an.focus(); }
  });
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-cookie-settings]');
    if (s) { opener = s; openBox(true); (signal ? mp : an).focus(); }
    if (e.target.closest('[data-map]')) { loadMap(); var f = $('.map iframe'); if (f) f.focus(); }
  });
  if (choice) apply(); else openBox(false);

  // Gallery
  var items = $$('.gallery li'), lb = $('#lb'), idx = 0, list = [], from = null;
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f'), n = 0;
      $$('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      items.forEach(function (li) { li.hidden = f !== 'all' && li.getAttribute('data-cat') !== f; if (!li.hidden) n++; });
      $('#count').textContent = n + ' photos shown';
    });
  });
  function show(i) {
    idx = (i + list.length) % list.length;
    var src = $('img', list[idx]), im = $('img', lb);
    im.src = src.src; im.alt = src.alt;
    $('p', lb).textContent = $('p', list[idx]).textContent + ' (' + (idx + 1) + ' of ' + list.length + ')';
  }
  items.forEach(function (li) {
    $('button', li).addEventListener('click', function () {
      list = items.filter(function (x) { return !x.hidden; }); from = this; show(list.indexOf(li));
      if (lb.showModal) lb.showModal(); else window.open($('img', li).src, '_blank', 'noopener');
    });
  });
  if (lb) {
    lb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (!b) { if (e.target === lb) lb.close(); return; }
      var d = +b.getAttribute('data-lb'); if (d) show(idx + d); else lb.close();
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    lb.addEventListener('close', function () { if (from) from.focus(); });
  }

  // Quote form: builds a WhatsApp message, stores nothing
  var form = $('#qf');
  if (form) {
    var rules = [['f-name', 'e-name', 'Enter your name.'], ['f-area', 'e-area', 'Enter your area or suburb.'],
      ['f-msg', 'e-msg', 'Tell us what you need done.'], ['f-ok', 'e-ok', 'Tick the box so we may reply to you.']];
    var check = function (r) {
      var el = $('#' + r[0]), ok = el.type === 'checkbox' ? el.checked : !!el.value.trim();
      $('#' + r[1]).textContent = ok ? '' : r[2]; el.setAttribute('aria-invalid', String(!ok)); return ok;
    };
    form.addEventListener('input', function (e) {
      rules.forEach(function (r) { if (r[0] === e.target.id && e.target.getAttribute('aria-invalid') === 'true') check(r); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = rules.filter(function (r) { return !check(r); });
      if (bad.length) { $('#' + bad[0][0]).focus(); return; }
      var text = 'Hello Tachies, I would like a quote.\nName: ' + $('#f-name').value.trim() + '\nArea: ' + $('#f-area').value.trim() +
        '\nWork: ' + $('#f-svc').value + '\nDetails: ' + $('#f-msg').value.trim();
      var url = 'https://wa.me/27829617369?text=' + encodeURIComponent(text);
      window.open(url, '_blank', 'noopener');
      var st = $('#f-status'); st.textContent = 'Press send in WhatsApp to finish. If it did not open, use this link: ';
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = 'Open WhatsApp'; st.appendChild(a);
    });
  }
})();
