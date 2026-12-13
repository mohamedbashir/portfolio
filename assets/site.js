(function () {
  'use strict';
  var root = document.documentElement, motion = root.classList.contains('motion');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var ar = function () { return root.lang === 'ar'; };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  /* ---------- language: English lives in the markup, Arabic in data-ar ---------- */
  var items = $$('[data-ar]').map(function (el) { return { el: el, en: el.innerHTML, ar: el.getAttribute('data-ar') }; });
  var alts = $$('[data-ar-alt]').map(function (el) { return { el: el, en: el.alt, ar: el.getAttribute('data-ar-alt') }; });
  var title = { en: document.title, ar: 'محمد بشير، مهندس Backend أول في القاهرة' };
  function setLang(l) {
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = title[l];
    items.forEach(function (i) { i.el.innerHTML = i[l]; });
    alts.forEach(function (i) { i.el.alt = i[l]; });
    $('#name').setAttribute('aria-label', l === 'ar' ? 'محمد بشير' : 'Mohamed Bashir');
    $('#lang').textContent = l === 'ar' ? 'English' : 'العربية';
    $('#lang').lang = l === 'ar' ? 'en' : 'ar';
    splitName(); dress(); measure(); slip(); clock();
  }
  $('#lang').addEventListener('click', function () {
    var l = ar() ? 'en' : 'ar';
    if (bar.classList.contains('open')) toggle(false);
    setLang(l);
  });

  /* ---------- menu ---------- */
  var bar = $('#bar'), menu = $('#menu');
  function toggle(open) {
    bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? (ar() ? 'إغلاق' : 'Close') : (ar() ? 'القائمة' : 'Menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menu.addEventListener('click', function () { toggle(!bar.classList.contains('open')); });
  $$('a', bar).forEach(function (a) { a.addEventListener('click', function () { if (bar.classList.contains('open')) toggle(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { toggle(false); menu.focus(); } });

  /* ---------- hero: the name fills the width, the station stands on it ---------- */
  var hero = $('.hero'), stage = $('.stage'), name = $('#name');
  var small = matchMedia('(max-width:820px)');
  function splitName() {
    if (!motion || ar()) return;              // Arabic letters join, so the name is never split
    $$('.w', name).forEach(function (w) {
      w.innerHTML = w.textContent.split('').map(function (c) { return '<span class="c" data-c="' + c + '">' + c + '</span>'; }).join('');
    });
  }
  // the name arrives the way a train does on a station board: every letter turns over a few times, then stays
  var played = false;
  function flip(c, left) {
    c.textContent = left && c.getAttribute('data-c') !== 'I' ? 'ABDEHNORS'.charAt(Math.random() * 9 | 0) : c.getAttribute('data-c');
    c.animate([{ transform: 'rotateX(-92deg)' }, { transform: 'rotateX(0)' }], { duration: left ? 95 : 420, easing: left ? 'linear' : 'cubic-bezier(.2,1.5,.4,1)' })
      .onfinish = function () { if (left) flip(c, left - 1); };
  }
  function board() {
    if (played) return;
    played = true;
    var cs = $$('.c', name);
    if (!cs.length || scrollY > innerHeight) { name.classList.add('up'); return; }
    var size = parseFloat(getComputedStyle(name).fontSize), wide = cs.map(function (c) { return c.offsetWidth / size; });
    cs.forEach(function (c, i) { c.style.width = wide[i] + 'em'; });
    name.classList.add('up');
    cs.forEach(function (c, i) { flip(c, 3 + i); });
    setTimeout(function () { cs.forEach(function (c) { c.textContent = c.getAttribute('data-c'); c.style.width = ''; }); }, 2600);
  }
  // headings rise word by word, project names turn over letter by letter (whole words in Arabic, whose letters join)
  function dress() {
    if (!motion) return;
    $$('h2, main h3').forEach(function (h) {
      var flap = h.tagName === 'H3' && !ar(), n = 0, text = h.textContent;
      h.textContent = '';
      var say = document.createElement('span'), box = document.createElement('span');
      say.className = 'sr'; say.textContent = text; box.setAttribute('aria-hidden', 'true');
      text.split(' ').forEach(function (w, i) {
        if (i) box.appendChild(document.createTextNode(' '));
        var o = document.createElement('span'); o.className = 'wd';
        (flap ? w.split('') : [w]).forEach(function (t) {
          var c = document.createElement('span');
          c.className = flap ? 'fl' : 'up1'; c.style.setProperty('--n', n++); c.textContent = t; o.appendChild(c);
        });
        box.appendChild(o);
      });
      h.appendChild(say); h.appendChild(box); h.classList.add('dressed');
    });
  }
  function measure() {
    name.style.fontSize = '';
    var room = name.clientWidth, ws = $$('.w', name), size = parseFloat(getComputedStyle(name).fontSize), used;
    if (small.matches) used = Math.max(ws[0].offsetWidth, ws[1].offsetWidth);
    else {
      var a = ws[0].getBoundingClientRect(), b = ws[1].getBoundingClientRect();
      used = Math.max(a.right, b.right) - Math.min(a.left, b.left);
    }
    if (used) name.style.fontSize = Math.min(size * room / used * 0.995, innerHeight * (ar() ? 0.3 : 0.24)) + 'px';
    hero.style.setProperty('--nb', (stage.offsetHeight - name.offsetTop + (ar() ? 0 : 18)) + 'px');   // the photograph ends just above the name
    var sum = 0;
    offs = plates.map(function (pl) { var o = sum; sum += pl.offsetHeight; return o; });
    place();
  }

  /* ---------- scroll ---------- */
  var plates = $$('.plate'), more = $('.more'), track = $('#track'), rows = $$('#questions > li'), ticking = false, hovered = null;
  var offs = [];
  // entrances: anything that has reached the screen, or has been scrolled past, is shown
  if (motion) {
    $$('.crop, .wire figure').forEach(function (c, i) { c.classList.add('wipe'); if (i % 2) c.classList.add('alt'); });
    $$('.card, .tags, .bashir').forEach(function (c) { c.classList.add('come'); });
  }
  var waiting = $$('[data-in], .wipe, .come, h2, main h3');
  function count(el) {
    var end = el.textContent, to = parseInt(end, 10), t0 = performance.now();
    (function step(t) {
      var k = clamp((t - t0) / 1300), e = 1 - Math.pow(1 - k, 4);
      el.textContent = k < 1 ? Math.round(to * e) : end;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  function enter() {
    waiting = waiting.filter(function (el) {
      if (motion) {
        var b = el.getBoundingClientRect();
        if (b.top > innerHeight * 0.9 || b.left > innerWidth * 0.97 || b.right < innerWidth * 0.03) return true;
        var num = el.parentNode.className === 'nums' && $('dd bdi, dd', el);
        if (num) count($('bdi', num) || num);
      }
      el.classList.add('in');
      return false;
    });
  }
  function place() {
    ticking = false;
    if (waiting.length) enter();
    var vh = innerHeight;
    if (small.matches) { hero.classList.remove('opened'); hero.style.setProperty('--p', 0); track.style.transform = '';
      if (motion) hero.style.setProperty('--go', clamp(scrollY / stage.offsetHeight).toFixed(4)); }   // phones: no zooming, no pinning
    else if (motion) {
      var r = hero.getBoundingClientRect();
      if (r.bottom > -50) {
        var p = clamp(-r.top / (vh * 0.85)), e = p * p * (3 - 2 * p);
        hero.style.setProperty('--p', e.toFixed(4));
        hero.style.setProperty('--s', clamp((-r.top - vh * 0.8) / (vh * 0.3)).toFixed(3));
        hero.classList.toggle('opened', p > 0.3);
      }
      var top = plates[0].parentNode.getBoundingClientRect().top;
      plates.forEach(function (pl, i) {
        var t = top + offs[i];
        if (t < vh * 1.2 && t > -vh * 1.6) pl.style.setProperty('--k', clamp(1 - t / vh).toFixed(3));
      });
      var m = more.getBoundingClientRect(), q = clamp(-m.top / (m.height - vh));
      track.style.transform = 'translate3d(' + (ar() ? 1 : -1) * q * (track.offsetWidth - root.clientWidth) + 'px,0,0)';
    }
    var best = null, gap = vh * 0.4;
    rows.forEach(function (li) {
      var b = li.getBoundingClientRect(), g = Math.abs(b.top + b.height / 2 - vh / 2);
      if (g < gap) { gap = g; best = li; }
    });
    rows.forEach(function (li) { li.classList.toggle('on', li === (hovered || best)); });
  }
  rows.forEach(function (li) {
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovered = li; place(); } });
    li.addEventListener('pointerleave', function () { hovered = null; place(); });
  });
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(place); } }, { passive: true });
  var lastW = innerWidth;
  addEventListener('resize', function () {
    if (small.matches && innerWidth === lastW) return;   // only the address bar moved or the page was pinched
    lastW = innerWidth; measure();
  });

  /* ---------- the telegram: plain writing in, telegram style out ---------- */
  var form = $('#cform'), out = $('#sText'), prev = [];
  var EXAMPLE = {
    en: { 'Full-time role': 'Backend role open. Can we talk?', 'Contract / freelance': 'System to build. Are you free?', 'Something else': 'Saw your work. Had to write.' },
    ar: { 'Full-time role': 'لدينا وظيفة مناسبة لك. متى نتحدث؟', 'Contract / freelance': 'لدينا نظام نريد بناءه. هل لديك وقت؟', 'Something else': 'رأيت أعمالك. فكتبت لك.' }
  };
  function wire(text) {
    var stop = /[؀-ۿ]/.test(text) ? ' قف ' : ' STOP ';
    return text
      .replace(/(\S)\.(?=\S)/g, '$1․').replace(/(^|\s)\.(?=\w)/g, '$1․')   // keep the dot in .NET, 2.5 and addresses
      .replace(/\s*[.!?؟…\n]+(\s+|$)/g, stop).replace(/[,،;؛"“”«»]/g, '').replace(/․/g, '.')
      .trim().split(/\s+/).filter(Boolean);
  }
  function slip() {
    var raw = form.elements.message.value.trim(), topic = form.querySelector('input[name=topic]:checked').value;
    var sample = EXAMPLE[ar() ? 'ar' : 'en'][topic], words = wire(raw || sample);
    var total = words.filter(function (w) { return w !== 'STOP' && w !== 'قف'; }).length;
    var shown = words.slice(0, 60);
    if (words.length > 60) shown.push('…');
    out.textContent = '';
    out.dir = /[\u0600-\u06FF]/.test(words.join('')) ? 'rtl' : 'ltr';
    shown.forEach(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w; s.dir = 'auto';
      if (prev[i] !== w) s.className = 'new';
      out.appendChild(s); out.appendChild(document.createTextNode(' '));
    });
    prev = shown;
    var n = shown.join(' ').length;
    out.style.fontSize = 'clamp(' + (n < 70 ? 1.5 : 1.125) + 'rem,' + (n < 70 ? 3 : n < 110 ? 2.4 : n < 190 ? 1.9 : 1.4) + 'vw,' + (n < 70 ? 3 : n < 110 ? 2.4 : 1.8) + 'rem)';
    $('#sWords').textContent = total;
    $('#sTitle').textContent = raw ? (ar() ? 'هكذا ستصل' : 'How it will arrive') : (ar() ? 'مثال' : 'For example');
    out.classList.toggle('sample', !raw);
    form.elements.message.placeholder = sample;
    var who = form.elements.name.value.trim();
    $('#sFrom').textContent = who ? (ar() ? 'من: ' : 'From: ') + who : '';
  }
  function clock() {
    var s = new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), h = +s.slice(0, 2);
    $('#sTime').textContent = s;
    $('#sRead').textContent = h < 8 ? (ar() ? 'هذا الصباح' : 'This morning') : h < 22 ? (ar() ? 'اليوم' : 'Today') : (ar() ? 'صباح الغد' : 'Tomorrow morning');
  }
  setInterval(clock, 20000);

  /* ---------- sending ----------
     Paste a Web3Forms access key here to receive messages directly (web3forms.com, "Create Access Key").
     Without one, the visitor's mail app opens with the message ready. */
  var FORM_KEY = '', EMAIL = 'mohamed.basher.daoud@gmail.com';
  var MSG = {
    en: { name: 'Please add your name.', email: 'Please add a valid email so I can reply.', message: 'Please write at least 10 characters.', mail: 'Your mail app should open with the message ready to send.', sending: 'Sending…', sent: 'Thank you. Your telegram arrived and I will reply soon.', fail: 'It did not go through. Please write to ' + EMAIL + '.', copied: 'Copied' },
    ar: { name: 'من فضلك اكتب اسمك.', email: 'من فضلك اكتب بريدًا صحيحًا لأتمكن من الرد.', message: 'من فضلك اكتب 10 أحرف على الأقل.', mail: 'سيفتح تطبيق البريد والرسالة جاهزة للإرسال.', sending: 'جارٍ الإرسال…', sent: 'شكرًا لك. وصلت برقيتك وسأرد قريبًا.', fail: 'تعذّر الإرسال. راسلني على ' + EMAIL + '.', copied: 'تم النسخ' }
  };
  var L = function () { return MSG[ar() ? 'ar' : 'en']; };
  var fields = ['message', 'name', 'email'];
  function check(n) {
    var el = form.elements[n], ok = el.checkValidity() && el.value.trim().length >= (n === 'message' ? 10 : 1);
    $('#e-' + n).textContent = ok ? '' : L()[n];
    el.setAttribute('aria-invalid', !ok);
    return ok;
  }
  fields.forEach(function (n) {
    var el = form.elements[n];
    el.addEventListener('blur', function () { if (el.value) check(n); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(n); });
  });
  try {
    var d = JSON.parse(localStorage.getItem('cform_draft') || 'null');
    if (d) fields.forEach(function (n) { if (d[n]) form.elements[n].value = d[n]; });
  } catch (e) { }
  form.addEventListener('input', function () {
    slip();
    try { localStorage.setItem('cform_draft', JSON.stringify({ name: form.elements.name.value, email: form.elements.email.value, message: form.elements.message.value })); } catch (e) { }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.elements.botcheck.value) return;
    var bad = fields.filter(function (n) { return !check(n); });
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    var v = { name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), message: form.elements.message.value.trim(), topic: form.querySelector('input[name=topic]:checked').value };
    var subject = 'Portfolio: ' + v.topic + ', ' + v.name, status = $('#cstatus'), btn = $('#cbtn');
    if (!FORM_KEY) {
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(v.message + '\n\n' + v.name + ' (' + v.email + ')');
      status.textContent = L().mail;
      return;
    }
    btn.disabled = true; status.textContent = L().sending;
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: FORM_KEY, subject: subject, from_name: v.name, email: v.email, topic: v.topic, message: v.message, botcheck: '' })
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.success) throw new Error('failed');
      form.reset();
      try { localStorage.removeItem('cform_draft'); } catch (x) { }
      slip(); status.textContent = L().sent;
    }).catch(function () { status.textContent = L().fail; }).then(function () { btn.disabled = false; });
  });
  var copy = $('#copy');
  copy.addEventListener('click', function () {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(EMAIL).then(function () {
      copy.textContent = L().copied;
      setTimeout(function () { copy.textContent = ar() ? 'نسخ البريد الإلكتروني' : 'Copy email address'; }, 1800);
    });
  });

  // pictures further down load quietly once the first screen is ready, so fast scrolling never meets a blank
  addEventListener('load', function () { setTimeout(function () { $$('img[loading=lazy]').forEach(function (i) { i.decoding = 'sync'; i.loading = 'eager'; }); }, 600); });

  setLang(ar() ? 'ar' : 'en');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); if (motion) board(); });
  if (motion) setTimeout(board, 1500);
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
})();
