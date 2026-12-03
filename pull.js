/* Pull down a long way from the top of a page to reload it (installed app has no refresh button). */
(function(){
  var NEED = 160, y0 = null, x0 = 0, dist = 0, tip = null;
  var css = document.createElement('style');
  css.textContent = 'html,body{overscroll-behavior-y:contain}';
  document.head.appendChild(css);

  // Don't react inside pop-ups, or inside a box that still has its own content to scroll up.
  function blocked(el){
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.scrollTop > 0 || el.tagName === 'DIALOG') return true;
      var s = getComputedStyle(el);
      if (s.position === 'fixed' && el.id !== 'pinLockScreen') return true;
    }
    return false;
  }
  function reset(){ y0 = null; dist = 0; if (tip) { tip.remove(); tip = null; } }
  addEventListener('touchstart', function(e){
    reset();
    if (e.touches.length !== 1 || window.scrollY > 0 || blocked(e.target)) return;
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX;
  }, { passive: true });
  addEventListener('touchmove', function(e){
    if (y0 === null) return;
    var dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (e.touches.length !== 1 || window.scrollY > 0 || (!tip && dx > Math.abs(dy))) return reset();
    dist = dy;
    if (dy < 30) { if (tip) tip.style.display = 'none'; return; }
    if (!tip) {
      tip = document.createElement('div');
      tip.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);z-index:99999;background:#FDB3A4;color:#16302E;border-radius:999px;padding:8px 16px;font:600 13px Poppins,sans-serif;white-space:nowrap;pointer-events:none;box-shadow:0 4px 12px rgba(22,48,46,.2)';
      document.body.appendChild(tip);
    }
    tip.style.display = 'block';
    tip.style.top = Math.min(dy / 3, 60) + 'px';
    tip.textContent = dy >= NEED ? '↻ release to refresh' : '↓ pull to refresh';
  }, { passive: true });
  addEventListener('touchend', function(){
    if (y0 !== null && dist >= NEED) { tip.textContent = 'refreshing…'; y0 = null; location.reload(); return; }
    reset();
  });
  addEventListener('touchcancel', reset);
})();
