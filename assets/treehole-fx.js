// Transition from the blog into the Tree Hole. The idea, "The Whisper Aperture", is Gemini's:
// warmth spreads from the clicked tab until it covers the page, a few rings appear, and on the
// Tree Hole page they breathe out and fade. Loaded by _layouts/default.html on both pages.
// Only transform and opacity are animated, so the graphics card does the work and a busy page
// can't make it stutter. Skipped for reduced motion, new tabs, and direct visits.
(function(){
  var LEAVE = 1350, ENTER = 1300;  // milliseconds: covering the blog, then opening the Tree Hole
  var KEY = 'treeholeArriving', root = document.documentElement;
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

  // Tree Hole page: this runs in <head>, so the cover is up before anything is painted.
  var arriving = 0;
  try { arriving = +sessionStorage.getItem(KEY) || 0; sessionStorage.removeItem(KEY); } catch(e){}
  if (root.classList.contains('treehole')) {
    if (still || Date.now() - arriving > 10000) return;
    var c = cover(), opened = false;
    root.appendChild(c.box);
    var open = function(){
      if (opened) return;
      opened = true;
      // two frames' wait: the page underneath is laid out and painted before the cover starts to lift
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        move(c.rings, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.12)' }], ENTER * .7);
        move(c.sheet, [{ opacity: 1 }, { opacity: 0 }], ENTER * .8, ENTER * .2).onfinish = function(){ c.box.remove(); };
      }); });
    };
    window.addEventListener('load', open);
    setTimeout(open, 1500);
    return;
  }

  // Blog page: play the first half, then follow the link.
  var leaving = null;
  function clear(){ if (leaving) { leaving.remove(); leaving = null; } }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[data-treehole]');
    if (!a || still || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (leaving) return;
    var b = a.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var c = cover();
    leaving = c.box;
    // a small soft disc, scaled up until its solid part reaches the farthest corner
    var wave = add(c.box, 'left:' + x + 'px;top:' + y + 'px;width:400px;height:400px;margin:-200px 0 0 -200px;border-radius:50%;' +
      'will-change:transform;background:radial-gradient(circle closest-side,' + c.bg + ' 70%,rgba(' + c.ac + ',.3) 86%,rgba(' + c.ac + ',0))');
    c.box.insertBefore(wave, c.sheet);
    document.body.appendChild(c.box);
    if (window.fetch) fetch(a.href).catch(function(){});  // the page loads while the first half plays
    move(wave, [{ transform: 'scale(.02)' }, { transform: 'scale(' + far / 138 + ')' }], LEAVE * .95, 0, 'cubic-bezier(.6,0,.6,1)');  // slow start, so the eye can follow
    move(c.sheet, [{ opacity: 0 }, { opacity: 1 }], LEAVE * .4, LEAVE * .55);
    move(c.rings, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], LEAVE * .55, LEAVE * .45).onfinish = function(){
      try { sessionStorage.setItem(KEY, Date.now()); } catch(err){}
      location.href = a.href;
      setTimeout(clear, 8000);  // never leave the visitor behind the cover if the page can't load
    };
  });
  window.addEventListener('pageshow', function(e){ if (e.persisted) clear(); });  // came back with the Back button
})();
