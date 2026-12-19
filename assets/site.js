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
  var title = { en: document.title, ar: 'محمد بشير، مهندس Backend أول' };
  function setLang(l) {
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = title[l];
    items.forEach(function (i) { i.el.innerHTML = i[l]; });
    alts.forEach(function (i) { i.el.alt = i[l]; });
    $('#name').setAttribute('aria-label', l === 'ar' ? 'محمد بشير' : 'Mohamed Bashir');
    $('#lang').textContent = l === 'ar' ? 'English' : 'العربية';
    $('#theme').setAttribute('aria-label', l === 'ar' ? 'الوضع الداكن' : 'Dark mode'); $('#theme').title = l === 'ar' ? 'الوضع الداكن' : 'Dark mode';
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

  /* ---------- hero: the name fills the width ---------- */
  var hero = $('.hero'), name = $('#name');
  var small = matchMedia('(max-width:820px)');
  function splitName() {
    if (!motion || ar()) return;              // Arabic letters join, so the name is never split
    $$('.w', name).forEach(function (w) {
      w.innerHTML = w.textContent.split('').map(function (c) { return '<span class="c" data-c="' + c + '">' + c + '</span>'; }).join('');
    });
  }
  // the name glides up out of the line it stands on, one letter after the other, while the plane passes under it
  var played = false;
  function board() {
    if (played) return;
    played = true;
    name.classList.add('up');
    var cs = $$('.c', name);
    if (!cs.length || scrollY > innerHeight) return;
    name.classList.add('rising');
    cs.forEach(function (c, i) {
      c.animate([{ transform: 'translateY(112%) rotate(7deg)' }, { transform: 'none' }], { duration: 1500, delay: i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
    setTimeout(function () { name.classList.remove('rising'); }, 1500 + cs.length * 70);
  }
  // headings rise word by word
  function dress() {
    if (!motion) return;
    $$('h2, main h3').forEach(function (h) {
      var n = 0, text = h.textContent;
      h.textContent = '';
      var say = document.createElement('span'), box = document.createElement('span');
      say.className = 'sr'; say.textContent = text; box.setAttribute('aria-hidden', 'true');
      text.split(' ').forEach(function (w, i) {
        if (i) box.appendChild(document.createTextNode(' '));
        var o = document.createElement('span'); o.className = 'wd';
        var c = document.createElement('span');
        c.className = 'up1'; c.style.setProperty('--n', n++); c.textContent = w; o.appendChild(c);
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
    flights.forEach(function (f) { f.fit(); });
    bar.style.setProperty('--barh', small.matches ? '60px' : $('h3', plates[0]).parentNode.offsetHeight + 'px');
    var sum = 0;
    offs = plates.map(function (pl) { var o = sum; sum += pl.offsetHeight; return o; });
    place();
  }

  /* ---------- the flight: each .fly box holds a piece of the route; the plane draws the line behind it ---------- */
  var NS = 'http://www.w3.org/2000/svg', tookOff = motion ? 0 : 1;
  function node(tag, cls, to) { var n = document.createElementNS(NS, tag); n.setAttribute('class', cls); to.appendChild(n); return n; }
  function Flight(box) {
    var kind = box.getAttribute('data-fly'), svg = node('svg', '', box), trail = node('path', 'trail', svg), plane = node('g', 'plane', svg), len = 0, size = 1;
    [['p2', 'M0 0L-120 46L-92 0Z'], ['p3', 'M0 0L-112 13L-92 0Z'], ['p1', 'M0 0L-120 -46L-92 0Z']].forEach(function (f) { node('path', f[0], plane).setAttribute('d', f[1]); });
    this.fit = function () {
      var src = box.getAttribute(small.matches ? 'data-m' : 'data-d').match(/^(\S+) (\S+) (.*)$/), w = box.clientWidth, h = box.clientHeight, i = 0;
      trail.setAttribute('d', src[3].replace(/-?\d+(\.\d+)?/g, function (v) { var x = i++ % 2 === 0; return x ? (ar() ? w - v * w / src[1] : v * w / src[1]).toFixed(1) : (v * h / src[2]).toFixed(1); }));
      len = trail.getTotalLength(); size = small.matches ? 0.62 : Math.max(0.8, Math.min(1.5, w / 1200)) * (kind === 'hero' ? 1 : 0.8);
      this.at(this.t || 0);
    };
    this.at = function (t) {
      this.t = t;
      var l = len * t, a = trail.getPointAtLength(Math.max(0, l - 8)), b = trail.getPointAtLength(Math.max(8, l)), back = Math.max(0, l - 80 * size);
      trail.setAttribute('stroke-dasharray', back.toFixed(1) + ' ' + (len + 99).toFixed(0));
      plane.setAttribute('transform', 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + (Math.atan2(b.y - a.y, b.x - a.x) * 57.2958).toFixed(1) + ') scale(' + size.toFixed(2) + (ar() ? ' -' : ' ') + size.toFixed(2) + ')');
    };
    this.go = function (vh) {
      if (kind === 'hero') {                                   // it waits in front of the name, and leaves with the first scroll
        var stop = small.matches ? 0.83 : 0.845;
        if (scrollY < vh * 1.3) this.at(motion ? stop * tookOff + (1 - stop) * tookOff * clamp(scrollY / (vh * 0.65)) : stop);
        return;
      }
      if (!motion) { this.at(kind === 'land' ? 1 : 0.62); return; }
      var r = box.getBoundingClientRect();
      if (r.top > vh * 1.1 || r.bottom < -vh * 0.1) { if (r.top > vh && this.t) this.at(0); return; }
      this.at(kind === 'land' ? clamp((vh * 0.95 - r.top) / (vh * 0.6)) : clamp((vh * 0.96 - r.top) / (vh * 0.78 + r.height * 0.3)));
    };
  }
  var flights = $$('.fly').map(function (b) { return new Flight(b); });
  function takeOff() {
    var t0 = performance.now();
    (function step(t) { var k = clamp((t - t0) / 2300); tookOff = 1 - Math.pow(1 - k, 3); flights[0].go(innerHeight); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  /* ---------- the pad in the corner: each question folds itself and flies to be answered ---------- */
  var pad = $('#sheets'), sheets = $$('p', pad), thrown = 0, busy = false;
  function deal() {
    sheets.forEach(function (p, i) { var d = (i - thrown + sheets.length) % sheets.length; p.style.setProperty('--d', Math.min(d, 3)); p.classList.toggle('hid', d > 2); });
  }
  function toss() {
    if (busy || !motion || small.matches) return;
    var p = sheets[thrown]; busy = true; p.classList.add('folding');
    setTimeout(function () {                                   // the pad closes up while the plane is still in the air
      thrown = (thrown + 1) % sheets.length;
      sheets.forEach(function (q, i) { if (q === p) return; var d = (i - thrown + sheets.length) % sheets.length; q.style.setProperty('--d', Math.min(d, 3)); q.classList.toggle('hid', d > 2); });
      p.style.zIndex = 12;
    }, 620);
    setTimeout(function () { p.classList.add('hid'); p.classList.remove('folding'); p.style.zIndex = ''; deal(); busy = false; }, 2150);
  }
  deal();
  pad.addEventListener('click', toss);
  if (motion) setTimeout(function () { setInterval(function () { if (!document.hidden && scrollY < innerHeight * 0.6) toss(); }, 4200); toss(); }, 4200);

  /* ---------- the fold: a real paper plane in four creases, driven by reading ---------- */
  var fold = $('#fold'), F = {};
  'all l r a b c d t trail'.split(' ').forEach(function (k) { F[k] = $('.f-' + k, fold); });
  function tri(pts, side) { return 'M' + pts.map(function (p) { return (p[0] * side).toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z'; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function ease(k) { return k * k * (3 - 2 * k); }
  function crease(p) {
    var one = ease(clamp(p / 0.3)), two = ease(clamp((p - 0.3) / 0.28)), fly = ease(clamp((p - 0.6) / 0.4));
    var wing = [-150, 162], side = two > 0 ? mix([-150, -50], wing, Math.min(1, two * 2)) : [-150, -50 - 150 * (1 - Math.min(1, one * 2))];
    var sheet = [[0, -200], side, [-150, 200], [0, 200]];
    if (two > 0.5) sheet = [[0, -200], wing, [-150, 200], [0, 200]];
    var nose = mix([-150, -200], [0, -50], one), inner = mix([-150, -50], [0, 12], two);
    var flapA = two > 0 ? [[0, -200], mix([-150, -50], [0, 12], two), mix([0, -50], [0, 12], two)] : [[0, -200], [-150, -50], nose];
    var flapB = two > 0 ? [[0, -200], wing, inner] : [[0, -200], [0, -200], [0, -200]];
    [['l', sheet, 1], ['r', sheet, -1], ['a', flapA, 1], ['b', flapA, -1], ['c', flapB, 1], ['d', flapB, -1]].forEach(function (x) { F[x[0]].setAttribute('d', tri(x[1], x[2])); });
    F.t.style.opacity = 1 - clamp((p - 0.12) / 0.3);
    var flip = ar() ? -1 : 1;
    F.all.setAttribute('transform', 'translate(' + 62 * fly * flip + ' ' + -70 * fly + ') rotate(' + 48 * fly * flip + ') scale(' + (1 - 0.36 * fly).toFixed(3) + ' ' + (1 - 0.1 * fly).toFixed(3) + ')');
    F.trail.setAttribute('d', 'M' + -300 * flip + ' 240C' + -190 * flip + ' 150 ' + -60 * flip + ' 170 ' + -40 * flip + ' 230S' + -130 * flip + ' 300 ' + -140 * flip + ' 220S' + -90 * flip + ' 90 ' + -50 * flip + ' 30');
    var n = F.trail.getTotalLength(), shown = n * clamp((fly - 0.35) / 0.65);
    F.trail.setAttribute('stroke-dasharray', shown.toFixed(1) + ' ' + (n + 50).toFixed(0));
  }

  /* ---------- where you are: the bar, and the scrollbar with a plane for a handle ---------- */
  var links = $$('#nav a[href^="#"]'), spots = links.map(function (a) { return $(a.getAttribute('href')); });
  var railOn = matchMedia('(min-width:821px) and (hover:hover) and (pointer:fine)'), rail = document.createElement('div'), tag = document.createElement('span');
  var lastY = scrollY, here = -1, rw = {};
  $$('.mark, #nav a, #theme, #menu', bar).forEach(function (el, i) { el.classList.add('lift'); el.style.setProperty('--i', i); });
  menu.style.setProperty('--i', 2);
  rail.className = 'rail'; rail.setAttribute('aria-hidden', 'true');       // a picture of the scroll position; the links are in the menu
  var rsvg = node('svg', '', rail), way = node('path', 'way', rsvg), gone = node('path', 'trail', rsvg), kite = node('g', '', rsvg);
  [['p2', 'M0 0L-30 12L-23 0Z'], ['p3', 'M0 0L-28 3.4L-23 0Z'], ['p1', 'M0 0L-30 -12L-23 0Z']].forEach(function (f) { node('path', f[0], kite).setAttribute('d', f[1]); });
  var ticks = links.map(function (a) {
    var t = document.createElement('a'); t.href = a.getAttribute('href'); t.tabIndex = -1; t.draggable = false;
    t.appendChild(document.createElement('span')); rail.appendChild(t); return t;
  });
  rail.appendChild(tag); document.body.appendChild(rail);
  function trip() { return Math.max(1, root.scrollHeight - innerHeight); }
  function fitRail() {
    root.classList.toggle('railed', railOn.matches);
    if (railOn.matches) {
      var h = innerHeight, d = 'M14 0', y = 0, side = 1, step = 44;
      while (y < h) { d += 'Q' + (14 + 9 * side) + ' ' + (y + step / 2) + ' 14 ' + (y + step); y += step; side = -side; }
      way.setAttribute('d', d); gone.setAttribute('d', d);
      rw = { h: h, len: way.getTotalLength(), end: y };
      ticks.forEach(function (t, i) {
        t.style.top = (30 + clamp((spots[i].getBoundingClientRect().top + scrollY) / trip()) * (h - 48)).toFixed(1) + 'px';
        t.firstChild.textContent = links[i].textContent;
      });
    }
    whereAmI();
  }
  function whereAmI() {
    var y = scrollY, now = -1, p = clamp(y / trip());
    spots.forEach(function (s, i) { if (s.getBoundingClientRect().top <= innerHeight * 0.45) now = i; });
    if (p > 0.995) now = links.length - 1;
    if (now !== here) {
      here = now;
      links.forEach(function (a, i) { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    // it leaves with the first move down from the top; further down it takes a real move of the hand, not the page settling by itself
    if (y < 3 || y < lastY - 12) { bar.classList.remove('away'); lastY = y; }
    else if (y > lastY + (bar.classList.contains('on') ? 24 : 2)) { bar.classList.add('away'); lastY = y; }
    else if (bar.classList.contains('away') ? y > lastY : y < lastY) lastY = y;
    bar.classList.toggle('on', y >= 3);
    if (!rw.len || !railOn.matches) return;
    var at = 30 + p * (rw.h - 48), l = rw.len * at / rw.end, a = way.getPointAtLength(Math.max(0, l - 5)), b = way.getPointAtLength(l);
    gone.setAttribute('stroke-dasharray', Math.max(0, l - 20).toFixed(1) + ' ' + (rw.len + 9).toFixed(0));
    kite.setAttribute('transform', 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + (Math.atan2(b.y - a.y, b.x - a.x) * 57.2958).toFixed(1) + ')');
    tag.style.top = b.y - 12 + 'px'; tag.textContent = now < 0 ? (ar() ? 'البداية' : 'Top') : links[now].textContent;
    ticks.forEach(function (t) { t.classList.toggle('past', parseFloat(t.style.top) <= b.y); });
  }
  function grab(e) { scrollTo({ top: clamp((e.clientY - 30) / (rw.h - 48)) * trip(), behavior: 'instant' }); }
  rail.addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('a')) return;
    e.preventDefault(); rail.setPointerCapture(e.pointerId); rail.classList.add('drag'); grab(e);
  });
  rail.addEventListener('pointermove', function (e) { if (rail.classList.contains('drag')) grab(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { rail.addEventListener(n, function () { rail.classList.remove('drag'); }); });
  railOn.addEventListener('change', fitRail);
  if (window.ResizeObserver) new ResizeObserver(fitRail).observe(document.body);
  addEventListener('resize', fitRail);

  /* ---------- scroll ---------- */
  var plates = $$('.plate'), more = $('.more'), track = $('#track'), rows = $$('#questions > li'), ticking = false, hovered = null;
  var offs = [];
  // entrances: anything that has reached the screen, or has been scrolled past, is shown
  if (motion) {
    $$('.crop').forEach(function (c, i) { c.classList.add('wipe'); if (i % 2) c.classList.add('alt'); });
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
    whereAmI();
    flights.forEach(function (f) { f.go(vh); });
    if (!motion) crease(1);
    else if (small.matches) crease(clamp((vh * 0.72 - fold.getBoundingClientRect().top) / (vh * 0.62)));
    else { var fw = fold.parentNode.getBoundingClientRect(); crease(clamp((vh * 0.36 - fw.top) / (vh * 0.36 + Math.max(0, fw.height - vh * 0.85)))); }
    if (small.matches) track.style.transform = '';             // phones: no pinning
    else if (motion) {
      var top = plates[0].parentNode.getBoundingClientRect().top;
      plates.forEach(function (pl, i) {
        var t = top + offs[i];
        if (t < vh * 1.2 && t > -vh * 1.6) pl.style.setProperty('--k', clamp(1 - t / vh).toFixed(3));
      });
      var m = more.getBoundingClientRect(), q = clamp(-m.top / (m.height - vh));
      track.style.transform = 'translate3d(' + (ar() ? 1 : -1) * q * (track.offsetWidth - document.body.clientWidth) + 'px,0,0)';
    }
    if (waiting.length) enter();                               // again, now that the cards have moved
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

  /* ---------- the message, shown large as it is written ---------- */
  var form = $('#cform'), out = $('#sText'), prev = [];
  var EXAMPLE = {
    en: { 'Full-time role': 'Open role. Can we talk?', 'Contract / freelance': 'System to build. Are you free?', 'Something else': 'Saw your work. Had to write.' },
    ar: { 'Full-time role': 'لدينا وظيفة مناسبة لك. متى نتحدث؟', 'Contract / freelance': 'لدينا نظام نريد بناءه. هل لديك وقت؟', 'Something else': 'رأيت أعمالك. فكتبت لك.' }
  };
  function wire(text) { return text.trim().split(/\s+/).filter(Boolean); }
  function slip() {
    var raw = form.elements.message.value.trim(), topic = form.querySelector('input[name=topic]:checked').value;
    var sample = EXAMPLE[ar() ? 'ar' : 'en'][topic], words = wire(raw || sample);
    var total = words.length;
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
     EmailJS delivers the message. These three ids are public by design; the private key never belongs here.
     If it fails, the visitor's mail app opens with the message ready. */
  var MAIL = { service: 'service_2e8gnab', template: 'template_1bvxj7l', key: 'eHGADC0HDDxYuxFHq' }, EMAIL = 'mohamed.basher.daoud@gmail.com';
  var MSG = {
    en: { name: 'Please add your name.', email: 'Please add a valid email so I can reply.', message: 'Please write at least 10 characters.', sending: 'Sending…', sent: 'Thank you. Your message arrived and I will reply soon.', fail: 'It did not go through. Your mail app should open with the message ready, or write to ' + EMAIL + '.', copied: 'Copied' },
    ar: { name: 'من فضلك اكتب اسمك.', email: 'من فضلك اكتب بريدًا صحيحًا لأتمكن من الرد.', message: 'من فضلك اكتب 10 أحرف على الأقل.', sending: 'جارٍ الإرسال…', sent: 'شكرًا لك. وصلت رسالتك وسأرد قريبًا.', fail: 'تعذّر الإرسال. سيفتح تطبيق البريد والرسالة جاهزة، أو راسلني على ' + EMAIL + '.', copied: 'تم النسخ' }
  };
  var L = function () { return MSG[ar() ? 'ar' : 'en']; };
  var fields = ['message', 'name', 'email'];
  // the written message leaves the sheet
  function sendOff() {
    if (!motion || !out.animate) return;
    out.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.9) rotate(-3deg)', opacity: 1, offset: 0.25 }, { transform: 'translate(' + (ar() ? '-' : '') + '70%,-90%) rotate(' + (ar() ? 24 : -24) + 'deg) scale(.15)', opacity: 0, offset: 0.8 }, { transform: 'none', opacity: 0, offset: 0.81 }, { transform: 'none', opacity: 1 }], { duration: 1500, easing: 'cubic-bezier(.5,0,.3,1)' });
  }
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
    sendOff();
    btn.disabled = true; status.textContent = L().sending;
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 15000);
    fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop ? stop.signal : undefined,
      body: JSON.stringify({ service_id: MAIL.service, template_id: MAIL.template, user_id: MAIL.key, template_params: {
        name: v.name, email: v.email, topic: v.topic, message: v.message,
        time: new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short' }) } })
    }).then(function (r) {
      if (!r.ok) throw new Error('failed');
      form.reset();
      try { localStorage.removeItem('cform_draft'); } catch (x) { }
      slip(); status.textContent = L().sent;
    }).catch(function () {                                     // nothing is lost: the same message opens in the visitor's mail app
      status.textContent = L().fail;
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(v.message + '\n\n' + v.name + ' (' + v.email + ')');
    }).then(function () { clearTimeout(timer); btn.disabled = false; });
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
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { if (!$('.c[style*=width]', name)) measure(); });
  if (motion) setTimeout(takeOff, 500);
  if (motion) setTimeout(board, 1500);
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
})();
