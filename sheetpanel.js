/* Google Sheet pop-up: any element with data-backend="/x_backend.txt" opens a panel with
   the sheet link (data-sheet, or the element's own href) and the whole backend code to copy. */
(function(){
  function el(tag, css, text){ var n = document.createElement(tag); n.style.cssText = css; if (text) n.textContent = text; return n; }
  var BTN = 'font:600 14px Poppins,sans-serif;padding:10px 16px;border-radius:999px;border:1.5px solid #E0C3AE;background:#F1D6C2;color:#16302E;text-decoration:none;cursor:pointer';
  function open(sheet, backend){
    var d = el('dialog', 'width:min(560px,92vw);max-height:86vh;border:none;border-radius:16px;padding:18px;background:#F8E6CE;color:#16302E;box-sizing:border-box');
    var row = el('div', 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px');
    var link = el('a', BTN, 'Open Google Sheet'); link.href = sheet; link.target = '_blank'; link.rel = 'noopener';
    var copy = el('button', BTN, 'Copy backend code'); copy.type = 'button';
    var close = el('button', BTN, 'Close'); close.type = 'button';
    var pre = el('pre', 'margin:0;max-height:55vh;overflow:auto;background:#fff;border-radius:10px;padding:12px;font:11.5px/1.45 monospace;text-align:left;white-space:pre', 'Loading code...');
    row.append(link, copy, close); d.append(row, pre); document.body.appendChild(d);
    // fetched before the tap: iphones only allow copying straight from a tap
    var code = '';
    fetch(backend, { cache: 'no-store' }).then(function(r){ if (!r.ok) throw 0; return r.text(); })
      .then(function(t){ code = t; pre.textContent = t; })
      .catch(function(){ pre.textContent = 'Could not load the code. Check your internet and open this again.'; });
    copy.onclick = function(){
      if (!code) return;
      navigator.clipboard.writeText(code).then(function(){ copy.textContent = 'Copied ✓'; }, function(){ copy.textContent = 'Could not copy'; });
    };
    close.onclick = function(){ d.close(); };
    d.addEventListener('close', function(){ d.remove(); });
    d.showModal();
  }
  // capture phase, so it replaces whatever the button did before
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('[data-backend]');
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    open(t.getAttribute('data-sheet') || t.href, t.getAttribute('data-backend'));
  }, true);
})();
