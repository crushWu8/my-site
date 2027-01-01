---
---
// Transition between the Tree Hole and the rest of the site, whichever link is used. The wood grain of the
// Tree Hole page is built up line by line. Going in: one gold line leaves the clicked link; in the middle of the
// window others gather beside it, one after another, and part until the hollow shows its light; on the Tree Hole
// page the finished grain settles into its place. Coming out is the reverse and shorter: the lines go one by one
// until the gold one is left, and it slips back into the Tree Hole tab, or fades on pages without one.
// The gold line is the line of the first entry.
// Loaded by _layouts/default.html on every page. Moving around inside the Tree Hole is not handled here:
// that is the browser's own page transition (see @view-transition in the layout and styles.css).
// The lines are drawn on a small canvas, always on the page being left, which has nothing else to do. Everything
// else is transform and opacity, so the graphics card does the work while the next page is loading.
// Skipped for reduced motion, new tabs, and direct visits.
(function(){
  var LEAVE = 2100, ENTER = 1200;  // milliseconds, going in: gathering the lines, then settling on the Tree Hole page
  var CLOSE = 1300, RETURN = 850;  // coming out: taking the lines away, then the last one goes back to the tab
  var HOLE = document.currentScript.dataset.hole, HOME = document.currentScript.dataset.home;
  var KEY = 'treeholeMove', root = document.documentElement;
  var still = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !root.animate;
  var GRAIN = {% capture grain %}{% include treehole-grain.html %}{% endcapture %}{{ grain | normalize_whitespace | jsonify }}, FIRST = 2;  // the line of the first entry, see treehole-art.html
  var SOFT = 'cubic-bezier(.4,0,.3,1)', GLIDE = 'cubic-bezier(.5,0,.2,1)';

  function add(parent, css, html){
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;' + css;
    if (html) el.innerHTML = html;
    parent.appendChild(el);
    return el;
  }

  // The cover both pages share: a plain sheet in the Tree Hole colour, and in the middle of the window a box as large
  // as the grain. It wears the page's own styles (.hollow-art), so the finished grain is the picture on the page.
  // In the box: the gold line, and "grain", which holds the light and the other lines.
  function cover(lines){
    var box = document.createElement('div'), w = Math.min(innerWidth * .8, innerHeight * .56, 460);
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;overflow:hidden;z-index:1000';
    var sheet = add(box, 'top:0;left:0;width:100%;height:100%;will-change:opacity;background:' + (root.getAttribute('data-theme') === 'light' ? '#f5efeb' : '#14110f'));
    var way = add(box, 'left:50%;top:50%;width:' + w + 'px;height:' + w * 1.25 + 'px;margin:' + w * -.625 + 'px 0 0 ' + w * -.5 + 'px;will-change:transform');
    way.className = 'hollow-art';
    way.style.position = 'absolute';
    var thick = 1.9 * w / 300;
    return {
      box: box, width: w, sheet: sheet, way: way,
      grain: add(way, 'top:0;left:0;width:100%;height:100%;will-change:transform,opacity',
        '<span class="hollow-glow" style="animation:none;opacity:0;will-change:transform,opacity"></span>' + (lines || '')),
      thread: add(way, 'left:50%;top:0;width:' + thick + 'px;height:100%;margin-left:' + thick / -2 + 'px;opacity:0;will-change:transform,opacity;' +
        'background:linear-gradient(transparent 2%,var(--gold) 22%,var(--gold) 78%,transparent 98%)')
    };
  }
  // The finished grain with its first gold line.
  function finished(){
    return '<svg viewBox="0 0 300 375">' + GRAIN.replace(/ id="[^"]*"/g, '') + '<path class="gold" d="' + RegExp('grain-' + FIRST + '" d="([^"]+)').exec(GRAIN)[1] + '"/></svg>';
  }

  // Draws the grain while it gathers: at 0 only the gold line, straight; at 1 all of them, parted round the hollow.
  // "golds" are the numbers of the lines that are gold on the page.
  function gathering(c, golds){
    var el = document.createElement('canvas'), sharp = Math.min(window.devicePixelRatio || 1, 1000 / c.width), unit = c.width / 300 * sharp;
    var g = el.getContext('2d'), style, lines = [];
    el.width = Math.round(300 * unit); el.height = Math.round(375 * unit);
    c.grain.appendChild(el);
    style = getComputedStyle(c.way);
    var brown = style.getPropertyValue('--grain').trim(), gold = style.getPropertyValue('--gold').trim();
    GRAIN.split('<g ').slice(1).forEach(function(group){
      var width = +/stroke-width="([^"]+)/.exec(group)[1], alpha = +/opacity="([^"]+)/.exec(group)[1];
      group.replace(/grain-(\d+)" d="([^"]+)/g, function(_, n, d){
        var p = d.match(/-?[\d.]+/g).map(Number), first = +n === FIRST, lit = first || golds.indexOf(+n) > -1;
        lines.push({ n: +n, p: p, x: first ? 150 : p[0], long: (p[p.length - 1] - p[1]) * 1.08, first: first, color: lit ? gold : brown, width: lit ? 1.9 : width, alpha: lit ? 1 : alpha });
      });
    });
    // the lowest numbers are nearest the hollow, so the grain grows outwards on both sides; the first few come slowly
    lines.sort(function(a, b){ return b.first - a.first || a.n - b.n; }).forEach(function(l, k){ l.start = .72 * Math.pow(k / lines.length, .55); });
    function soft(x){ x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    return function(q){
      var part = soft((q - .08) / .8);
      g.setTransform(unit, 0, 0, unit, 0, 0);
      g.clearRect(0, 0, 300, 375);
      g.lineCap = 'round';
      lines.forEach(function(l){
        var grown = l.first ? 1 : soft((q - l.start) / .28), p = l.p, i;
        if (!grown) return;
        function x(i){ return l.x + (p[i] - l.x) * part; }
        g.beginPath();
        g.moveTo(x(0), p[1]);
        for (i = 2; i < p.length; i += 6) g.bezierCurveTo(x(i), p[i + 1], x(i + 2), p[i + 3], x(i + 4), p[i + 5]);
        g.setLineDash(grown < 1 ? [l.long * grown, 1000] : []);
        g.strokeStyle = l.color; g.lineWidth = l.width; g.globalAlpha = l.alpha;
        g.stroke();
      });
    };
  }
  // Keeps drawing for as long as an animation runs, so the lines stay in step with everything else.
  function follow(motion, draw){
    (function tick(){
      draw(motion.currentTime || 0);
      if (motion.playState !== 'finished' && motion.playState !== 'idle') requestAnimationFrame(tick);
    })();
  }
  function move(el, frames, ms, delay, easing){
    return el.animate(frames, { duration: ms, delay: delay || 0, easing: easing || SOFT, fill: 'both' });
  }

  // From the middle of the window to the middle of an element, and the size of the grain when it lies on that element.
  function to(el){
    var b = el.getBoundingClientRect();
    return 'translate(' + (b.left + b.width / 2 - innerWidth / 2) + 'px,' + (b.top + b.height / 2 - innerHeight / 2) + 'px)';
  }
  function size(c, el){ return 'scale(' + el.getBoundingClientRect().width / c.width + ')'; }
  var MIDDLE = 'translate(0px,0px)', OPEN = 'scale(1)', SHORT = 'scaleY(.08)', LONG = 'scaleY(1)';
  // the light in the hollow, 0 to 1
  function light(c, from, to, ms, delay){
    function at(v){ return { opacity: v * .75, transform: 'scale(' + (.4 + .6 * v) + ')' }; }
    return move(c.grain.querySelector('.hollow-glow'), [at(from), at(to)], ms, delay);
  }
  // The picture on the Tree Hole page, if it is in view. It hides while the grain is travelling.
  function picture(){
    var el = document.querySelector('.hollow-figure .hollow-art'), b = el && el.getBoundingClientRect();
    return b && b.bottom > 0 && b.top < innerHeight ? el : null;
  }

  var inside = root.classList.contains('treehole');  // are we in the Tree Hole (its list or an entry)?

  // Second half, on the page being opened. This runs in <head>, so the cover is up before anything is painted.
  var arrival = ['', 0];
  try { arrival = (sessionStorage.getItem(KEY) || '').split('|'); sessionStorage.removeItem(KEY); } catch(e){}
  if (!still && arrival[0] === (inside ? 'in' : 'out') && Date.now() - arrival[1] < 10000) {
    var c = cover(inside && finished()), opened = false;
    if (inside) light(c, 1, 1, 1); else move(c.thread, [{ opacity: 1 }, { opacity: 1 }], 1);
    root.appendChild(c.box);
    var open = function(){
      if (opened) return;
      opened = true;
      // two frames' wait: the page underneath is laid out and painted before the cover starts to lift
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        var tab = document.querySelector('a[data-treehole]'), pic = inside && picture(), last;
        if (pic) {
          pic.style.visibility = 'hidden';
          move(c.sheet, [{ opacity: 1 }, { opacity: 0 }], ENTER * .6, ENTER * .25);
          move(c.grain, [{ transform: OPEN }, { transform: size(c, pic) }], ENTER * .85, 0, GLIDE);
          move(c.way, [{ transform: MIDDLE }, { transform: to(pic) }], ENTER * .85, 0, GLIDE).onfinish = function(){ pic.style.visibility = ''; };
          last = move(c.grain, [{ opacity: 1 }, { opacity: 0 }], ENTER * .25, ENTER * .87);  // the picture underneath takes over, with its gold lines
        } else if (inside) {
          move(c.grain, [{ opacity: 1, transform: OPEN }, { opacity: 0, transform: 'scale(1.06)' }], ENTER * .6);
          last = move(c.sheet, [{ opacity: 1 }, { opacity: 0 }], ENTER * .7, ENTER * .2);
        } else {
          move(c.sheet, [{ opacity: 1 }, { opacity: 0 }], RETURN * .6, RETURN * .1);
          move(c.way, [{ transform: MIDDLE }, { transform: tab ? to(tab) : MIDDLE }], RETURN * .9, 0, GLIDE);
          move(c.thread, [{ transform: LONG }, { transform: SHORT }], RETURN * .9, 0, GLIDE);
          last = move(c.thread, [{ opacity: 1 }, { opacity: 0 }], RETURN * .25, RETURN * .75);
        }
        last.onfinish = function(){ c.box.remove(); };
      }); });
    };
    window.addEventListener('load', open);
    setTimeout(open, 1500);
  }

  // First half, on the page being left: cover it, then follow the link.
  var leaving = null, hidden = null;
  // Does this link open a page of this site on the other side of the Tree Hole's edge?
  function crosses(a){
    return a.origin === location.origin && a.pathname.indexOf(HOME) === 0 && /(\/|\.html)$/.test(a.pathname) &&
      !a.target && !a.hasAttribute('download') && (a.pathname.indexOf(HOLE) === 0) !== inside;
  }
  function clear(){
    if (leaving) { leaving.remove(); leaving = null; }
    if (hidden) { hidden.style.visibility = ''; hidden = null; }
  }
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
      var pic = picture(), stay = { transform: MIDDLE }, draw;
      move(c.sheet, [{ opacity: 0 }, { opacity: 1 }], CLOSE * .5);
      if (pic) {
        draw = gathering(c, [].map.call(pic.querySelectorAll('.gold'), function(u){ return +u.getAttribute('href').split('-')[1]; }));
        hidden = pic;
        pic.style.visibility = 'hidden';
        light(c, 1, 0, CLOSE * .55, CLOSE * .1);
        move(c.grain, [{ transform: size(c, pic) }, { transform: OPEN }], CLOSE * .7, 0, GLIDE);
        last = move(c.way, [{ transform: to(pic), easing: GLIDE }, { transform: MIDDLE, offset: .7 }, stay], CLOSE, 0, 'linear');
        follow(last, function(t){ draw(1 - t / CLOSE); });
      } else {
        move(c.thread, [{ opacity: 0 }, { opacity: 1 }], CLOSE * .2);
        last = move(c.thread, [{ transform: SHORT }, { transform: LONG }], CLOSE * .5);
      }
    } else {
      var begin = LEAVE * .3, drawn = null;
      move(c.sheet, [{ opacity: 0 }, { opacity: 1 }], LEAVE * .35, LEAVE * .06);
      move(c.way, [{ transform: to(a) }, { transform: MIDDLE }], LEAVE * .36, 0, GLIDE);
      move(c.thread, [{ transform: SHORT }, { transform: LONG }], begin, 0, GLIDE);
      move(c.thread, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1 }], begin, 0, 'linear');
      last = light(c, 0, 1, LEAVE * .35, LEAVE * .65);
      draw = gathering(c, []);
      follow(last, function(t){
        if (t < begin) return;
        draw((t - begin) / (LEAVE - begin));
        if (!drawn) drawn = move(c.thread, [{ opacity: 1 }, { opacity: 0 }], 60);  // the canvas has the gold line from here on
      });
    }
    last.onfinish = function(){
      try { sessionStorage.setItem(KEY, (inside ? 'out|' : 'in|') + Date.now()); } catch(err){}
      location.href = a.href;
      setTimeout(clear, 8000);  // never leave the visitor behind the cover if the page can't load
    };
  });
  window.addEventListener('pageshow', function(e){ if (e.persisted) clear(); });  // came back with the Back button
})();
