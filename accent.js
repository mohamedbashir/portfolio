/* Accent colour picker, shared by every page.
   Runs in <head> so the saved colour is there before the first paint. */
(function () {
  var root = document.documentElement, KEY = 'accent';
  var LIST = [
    { id: 'orange', c: '#FF4D00', en: 'Orange', ar: 'برتقالي' },
    { id: 'blue', c: '#2F7BFF', en: 'Blue', ar: 'أزرق' },
    { id: 'green', c: '#00934F', en: 'Green', ar: 'أخضر' },
    { id: 'violet', c: '#8F5BFF', en: 'Violet', ar: 'بنفسجي' },
    { id: 'pink', c: '#F0307A', en: 'Pink', ar: 'وردي' }
  ];
  function find(id) { return LIST.filter(function (a) { return a.id === id; })[0]; }
  function current() { return root.getAttribute('data-accent') || 'orange'; }

  var saved;
  try { saved = localStorage.getItem(KEY); } catch (e) { }
  if (saved && saved !== 'orange' && find(saved)) root.setAttribute('data-accent', saved);

  // Browser-tab icon follows the colour
  var icons = null;
  function paintIcon() {
    if (!icons) icons = [].map.call(document.querySelectorAll('link[rel="icon"]'), function (l) { return { l: l, href: l.getAttribute('href') }; });
    var a = find(current());
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="' + a.c + '"/><path fill="#111" d="M13 50V14h10l9 15 9-15h10v36h-9V30L32 45 22 30v20z"/></svg>';
    icons.forEach(function (i) { i.l.setAttribute('href', a.id === 'orange' ? i.href : 'data:image/svg+xml,' + encodeURIComponent(svg)); });
  }

  function mark() {
    [].forEach.call(document.querySelectorAll('.acc-pop button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-accent-id') === current()));
    });
  }

  function set(id) {
    if (!find(id)) return false;
    if (id === current()) return true;
    function apply() {
      if (id === 'orange') root.removeAttribute('data-accent'); else root.setAttribute('data-accent', id);
      try { localStorage.setItem(KEY, id); } catch (e) { }
      paintIcon(); mark();
    }
    var btn = document.getElementById('accentBtn');
    if (!btn || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return true; }
    var r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(function () {
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () { });
    return true;
  }

  window.__accent = {
    list: LIST, set: set, current: current,
    next: function () { var i = LIST.indexOf(find(current())); set(LIST[(i + 1) % LIST.length].id); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (current() !== 'orange') paintIcon();
    var btn = document.getElementById('accentBtn');
    if (!btn) return;
    var ar = root.lang === 'ar', wrap = btn.parentNode;
    var label = ar ? 'تغيير لون الموقع' : 'Change accent colour';
    btn.setAttribute('aria-label', label); btn.title = label; btn.setAttribute('aria-expanded', 'false');

    var pop = document.createElement('div');
    pop.className = 'acc-pop'; pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', label);
    LIST.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button'; b.style.setProperty('--c', a.c); b.setAttribute('data-accent-id', a.id);
      b.title = ar ? a.ar : a.en; b.setAttribute('aria-label', b.title);
      b.addEventListener('click', function () { set(a.id); });
      pop.appendChild(b);
    });
    wrap.appendChild(pop); mark();

    function toggle(open) { wrap.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function () { toggle(!wrap.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('open')) { toggle(false); btn.focus(); }
    });
    wrap.addEventListener('focusout', function (e) { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) toggle(false); });
  });
})();
