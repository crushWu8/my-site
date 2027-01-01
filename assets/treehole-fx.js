// Transition between the Tree Hole and the rest of the site, whichever link is used. The idea, "The Whisper Aperture", is Gemini's.
// Going in: warmth spreads from the clicked link until it covers the page, a few rings appear, and on
// the Tree Hole page they breathe out and fade. Coming out is the reverse and shorter: the rings
// gather, and the warmth draws back into the Tree Hole tab, or simply lifts on pages without one.
// Loaded by _layouts/default.html on every page. Moving around inside the Tree Hole is not handled here:
// that is the browser's own page transition (see @view-transition in the layout and styles.css).
// Only transform and opacity are animated, so the graphics card does the work and a busy page
// can't make it stutter. Skipped for reduced motion, new tabs, and direct visits.
(function(){
  var LEAVE = 1350, ENTER = 1300;  // milliseconds, going in: covering the blog, then opening the Tree Hole
  var CLOSE = 600, RETURN = 1000;  // coming out: covering the Tree Hole, then drawing back to the tab
  var HOLE = document.currentScript.dataset.hole, HOME = document.currentScript.dataset.home;
  var KEY = 'treeholeMove', root = document.documentElement;
  var still = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !root.animate;
  var SOFT = 'cubic-bezier(.4,0,.3,1)';

  function add(parent, css, html){
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;' + css;
    if (html) el.innerHTML = html;
    parent.appendChild(el);
    return el;
  }

  // The cover both pages share: a plain sheet in the Tree Hole colour with the rings in the middle.
  function cover(){
    var light = root.getAttribute('data-theme') === 'light';
    var bg = light ? '#f5efeb' : '#14110f', ac = light ? '158,88,40' : '212,155,91', rings = '';
    [[.46,.5],[.68,.38],[.92,.26],[1.18,.18],[1.48,.09]].forEach(function(r){
      rings += '<ellipse cx="100" cy="145" rx="' + r[0] * 64 + '" ry="' + r[0] * 93 + '" fill="none" stroke="rgba(' + ac + ',' + r[1] + ')"/>';
    });
    var box = document.createElement('div');
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;overflow:hidden;z-index:1000';
    return {
      box: box, bg: bg, ac: ac,
      sheet: add(box, 'top:0;left:0;width:100%;height:100%;will-change:opacity;background:' + bg),
      rings: add(box, 'left:50%;top:45%;width:200px;height:290px;margin:-145px 0 0 -100px;will-change:transform,opacity;' +
        'background:radial-gradient(64px 93px at center,rgba(' + ac + ',.42),rgba(' + ac + ',.15) 50%,rgba(' + ac + ',0))',
        '<svg width="200" height="290" viewBox="0 0 200 290" style="display:block">' + rings + '</svg>')
    };
  }
  function move(el, frames, ms, delay, easing){
    return el.animate(frames, { duration: ms, delay: delay || 0, easing: easing || SOFT, fill: 'both' });
  }

  // The spreading warmth: a small soft disc centred on a link. "full" is the scale at which
  // its solid part reaches the farthest corner of the window.
  function wave(c, tab){
    var b = tab.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    var el = add(c.box, 'left:' + x + 'px;top:' + y + 'px;width:400px;height:400px;margin:-200px 0 0 -200px;border-radius:50%;' +
      'will-change:transform;background:radial-gradient(circle closest-side,' + c.bg + ' 70%,rgba(' + c.ac + ',.3) 86%,rgba(' + c.ac + ',0))');
    c.box.insertBefore(el, c.sheet);
    return { el: el, full: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 138 };
  }

  var inside = root.classList.contains('treehole');  // are we in the Tree Hole (its list or an entry)?

  // Second half, on the page being opened. This runs in <head>, so the cover is up before anything is painted.
  var arrival = ['', 0];
  try { arrival = (sessionStorage.getItem(KEY) || '').split('|'); sessionStorage.removeItem(KEY); } catch(e){}
  if (!still && arrival[0] === (inside ? 'in' : 'out') && Date.now() - arrival[1] < 10000) {
    var c = cover(), opened = false;
    root.appendChild(c.box);
    var open = function(){
      if (opened) return;
      opened = true;
      // two frames' wait: the page underneath is laid out and painted before the cover starts to lift
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        var tab = document.querySelector('a[data-treehole]'), last;
        if (inside || !tab) {
          move(c.rings, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.12)' }], ENTER * .7);
          last = move(c.sheet, [{ opacity: 1 }, { opacity: 0 }], ENTER * .8, ENTER * .2);
        } else {
          var w = wave(c, tab);
          move(c.rings, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.85)' }], RETURN * .35);
          move(c.sheet, [{ opacity: 1 }, { opacity: 0 }], RETURN * .2);  // the full-size disc is already underneath
          last = move(w.el, [{ transform: 'scale(' + w.full + ')' }, { transform: 'scale(0)' }], RETURN * .9, RETURN * .1, 'cubic-bezier(.5,0,.4,1)');
        }
        last.onfinish = function(){ c.box.remove(); };
      }); });
    };
    window.addEventListener('load', open);
    setTimeout(open, 1500);
  }

  // First half, on the page being left: cover it, then follow the link.
  var leaving = null;
  // Does this link open a page of this site on the other side of the Tree Hole's edge?
  function crosses(a){
    return a.origin === location.origin && a.pathname.indexOf(HOME) === 0 && /(\/|\.html)$/.test(a.pathname) &&
      !a.target && !a.hasAttribute('download') && (a.pathname.indexOf(HOLE) === 0) !== inside;
  }
  function clear(){ if (leaving) { leaving.remove(); leaving = null; } }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || still || !crosses(a) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (leaving) return;
    var c = cover(), last;
    leaving = c.box;
    document.body.appendChild(c.box);
    if (window.fetch) fetch(a.href).catch(function(){});  // the page loads while the first half plays
    if (inside) {
      move(c.sheet, [{ opacity: 0 }, { opacity: 1 }], CLOSE * .8);
      last = move(c.rings, [{ opacity: 0, transform: 'scale(1.12)' }, { opacity: 1, transform: 'scale(1)' }], CLOSE);
    } else {
      var w = wave(c, a);
      move(w.el, [{ transform: 'scale(.02)' }, { transform: 'scale(' + w.full + ')' }], LEAVE * .95, 0, 'cubic-bezier(.6,0,.6,1)');  // slow start, so the eye can follow
      move(c.sheet, [{ opacity: 0 }, { opacity: 1 }], LEAVE * .4, LEAVE * .55);
      last = move(c.rings, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], LEAVE * .55, LEAVE * .45);
    }
    last.onfinish = function(){
      try { sessionStorage.setItem(KEY, (inside ? 'out|' : 'in|') + Date.now()); } catch(err){}
      location.href = a.href;
      setTimeout(clear, 8000);  // never leave the visitor behind the cover if the page can't load
    };
  });
  window.addEventListener('pageshow', function(e){ if (e.persisted) clear(); });  // came back with the Back button
})();
