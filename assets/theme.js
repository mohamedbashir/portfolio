/* Day and night. The choice is kept on this device; the page opens light until the visitor asks for dark. */
(function () {
  var root = document.documentElement, btn = document.getElementById('theme'), meta = document.querySelector('meta[name=theme-color]');
  if (!btn) return;
  var dark = function () { return root.getAttribute('data-theme') === 'dark'; };
  function set(on) {
    if (on) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    btn.setAttribute('aria-pressed', on);
    if (meta) meta.content = on ? '#141b2e' : '#ffffff';
  }
  set(dark());
  btn.addEventListener('click', function () {
    var on = !dark(), b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    try { localStorage.setItem('theme', on ? 'dark' : 'light'); } catch (e) { }
    if (!document.startViewTransition || !root.classList.contains('motion')) { set(on); return; }
    var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(function () { set(on); }).ready.then(function () {
      root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + far + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 750, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () { });
  });
  // another open tab, or the page brought back from history, follows the latest choice
  function sync() { try { var on = localStorage.getItem('theme') === 'dark'; if (on !== dark()) set(on); } catch (e) { } }
  addEventListener('storage', sync); addEventListener('pageshow', sync);
})();
