/* Keeps a page's data in step with its Google Sheet (backend: <page>_backend.txt).
   opts: url (Apps Script web app), backend (code file to copy), sheet (Google Sheet link), key, get(), set(state),
   merge(local, remote), hasData(), tables(). Returns { changed() } - call it after every edit. */
function sheetSync(o){
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(o.key + k) || ''; localStorage.setItem(o.key + k, v); } catch (e) {} return ''; }
  var bar = document.createElement('div');
  bar.style.cssText = 'margin:8px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12.5px;color:#4C6560';
  var status = document.createElement('span'); status.style.cssText = 'flex-basis:100%;order:1';
  var link = document.createElement('a'); link.href = o.sheet; link.target = '_blank'; link.rel = 'noopener';
  link.className = 'ghost'; link.textContent = 'open google sheet'; link.style.cssText = 'padding:6px 14px;text-decoration:none';
  var copy = document.createElement('button'); copy.type = 'button'; copy.className = 'ghost'; copy.textContent = 'copy backend code'; copy.style.padding = '6px 14px';
  bar.append(status, link, copy);
  document.querySelector('.wrap header').after(bar); // under the title, like the other pages
  function say(t){ status.textContent = t; }

  // fetched ahead of time: iphones only allow copying straight from the tap
  var code = '';
  fetch(o.backend).then(function(r){ return r.ok ? r.text() : ''; }).then(function(t){ code = t; }).catch(function(){});
  copy.onclick = function(){
    if (!code) return say('code not loaded yet - try again online');
    navigator.clipboard.writeText(code).then(function(){ say('backend code copied'); }, function(){ say('could not copy'); });
  };

  var timer, busy = false;
  function later(ms){ clearTimeout(timer); timer = setTimeout(push, ms); }
  function adopt(state, at){ o.set(state); ls('-at', at); ls('-dirty', ''); }
  function push(){
    if (!o.url || !navigator.onLine) return;
    if (!ls('-seen')) return pull(); // never overwrite a sheet this phone hasn't read yet
    if (busy) return later(1000);
    busy = true;
    var at = ls('-at') || new Date().toISOString(); ls('-at', at);
    say('saving to your sheet...');
    fetch(o.url, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify({ action:'save', state:o.get(), updated_at:at, tables:o.tables() }) })
      .then(function(r){ return r.json(); }).then(function(j){
        if (!j.ok) throw new Error(j.error);
        ls('-seen', '1');
        if (ls('-at') !== at) return later(300);
        if (j.ignored && j.state) adopt(j.state, j.updated_at); else ls('-dirty', '');
        say('saved to your sheet ✓');
      })
      .catch(function(){ say('saved on this phone - sheet not reached, will retry'); })
      .then(function(){ busy = false; });
  }
  function pull(){
    if (!o.url) return say('saved on this phone only - sheet not connected yet');
    if (!navigator.onLine) return say('offline - saved on this phone');
    if (busy) return;
    fetch(o.url).then(function(r){ return r.json(); }).then(function(j){
      if (!j.ok) throw new Error(j.error);
      var seen = ls('-seen'), at = ls('-at');
      if (!j.state) { ls('-seen', '1'); if (o.hasData()) push(); else say('connected to your sheet ✓'); return; }
      if (!seen && o.hasData()) { o.set(o.merge(o.get(), j.state)); ls('-seen', '1'); ls('-at', new Date().toISOString()); ls('-dirty', '1'); return push(); }
      ls('-seen', '1');
      if (ls('-dirty') && at > j.updated_at) return push();
      if (!seen || j.updated_at > at) adopt(j.state, j.updated_at);
      say('up to date with your sheet ✓');
    }).catch(function(){ say('could not reach the sheet - using what is saved on this phone'); });
  }
  addEventListener('online', pull);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) pull(); });
  setTimeout(pull, 0);
  return { changed: function(){ ls('-at', new Date().toISOString()); ls('-dirty', '1'); if (o.url) later(1200); } };
}
