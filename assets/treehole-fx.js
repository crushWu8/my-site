// Transition from the blog into the Tree Hole. "The Whisper Aperture", designed by Gemini:
// warmth spreads from the clicked tab until it covers the page, a few rings appear, and on the
// Tree Hole page they breathe out and fade. Loaded by _layouts/default.html on both pages.
// Skipped for reduced motion, new tabs, and direct visits. To turn it off, delete that script tag.

window.TreeholeFx = {
  leaveMs: 780,
  enterMs: 700,

  draw: function (ctx, w, h, phase, t, light, origin) {
    ctx.clearRect(0, 0, w, h);

    // 颜色配置
    var bg = light ? { r: 245, g: 239, b: 235, hex: '#f5efeb' } : { r: 20, g: 17, b: 15, hex: '#14110f' };
    var ac = light ? { r: 158, g: 88, b: 40, hex: '#9e5828' } : { r: 212, g: 155, b: 91, hex: '#d49b5b' };

    // 缓动曲线
    var easeInOutCubic = function (p) {
      return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    };
    var easeOutQuad = function (p) {
      return 1 - (1 - p) * (1 - p);
    };

    // 绘制中央私语之环（树洞核心）
    function drawAperture(cx, cy, scale, alpha) {
      if (alpha <= 0.001) return;

      var baseR = Math.min(w, h) * 0.11;
      var rx = Math.max(36, Math.min(84, baseR)) * scale;
      var ry = rx * 1.45;

      // 核心微光暖晕
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 1.45);

      var coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      var innerAlpha = (light ? 0.38 : 0.44) * alpha;
      var midAlpha = (light ? 0.14 : 0.16) * alpha;
      coreGrad.addColorStop(0, 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',' + innerAlpha + ')');
      coreGrad.addColorStop(0.5, 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',' + midAlpha + ')');
      coreGrad.addColorStop(1, 'rgba(' + bg.r + ',' + bg.g + ',' + bg.b + ',0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 同心椭圆声学回纹（呼应树洞印章）
      var ringProps = [
        { s: 0.46, a: 0.50 },
        { s: 0.68, a: 0.38 },
        { s: 0.92, a: 0.26 },
        { s: 1.18, a: 0.18 },
        { s: 1.48, a: 0.09 }
      ];

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 1.45);
      ctx.lineWidth = 1;

      for (var i = 0; i < ringProps.length; i++) {
        var ring = ringProps[i];
        var r = rx * ring.s;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',' + (ring.a * alpha) + ')';
        ctx.stroke();
      }
      ctx.restore();
    }

    // 绝对不透明基准帧 (Leave t=1 与 Enter t=0 完全一致)
    function drawRestingFrame() {
      ctx.fillStyle = bg.hex;
      ctx.fillRect(0, 0, w, h);
      drawAperture(w * 0.5, h * 0.45, 1.0, 1.0);
    }

    if (phase === 'leave') {
      if (t >= 0.999) {
        drawRestingFrame();
        return;
      }
      if (t <= 0.001) {
        return;
      }

      var ep = easeInOutCubic(t);
      var ox = (origin && typeof origin.x === 'number') ? origin.x : w * 0.5;
      var oy = (origin && typeof origin.y === 'number') ? origin.y : h * 0.12;

      // 计算覆盖整个视口所需的最大半径与羽化宽度
      var maxDist = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
      var feather = Math.max(w, h) * 0.32;
      var maxR = maxDist + feather;
      var r = maxR * ep;

      if (r > 0) {
        var rInner = Math.max(0, r - feather);

        // 柔和径向暖流漫延
        var waveGrad = ctx.createRadialGradient(ox, oy, rInner, ox, oy, r);
        waveGrad.addColorStop(0, bg.hex);
        waveGrad.addColorStop(0.72, 'rgba(' + bg.r + ',' + bg.g + ',' + bg.b + ',0.96)');
        waveGrad.addColorStop(0.9, 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.35)');
        waveGrad.addColorStop(1, 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0)');

        ctx.fillStyle = waveGrad;
        ctx.fillRect(0, 0, w, h);

        // 中央私语光环在波浪推过时缓缓凝聚
        var aptAlpha = Math.max(0, Math.min(1, (ep - 0.28) / 0.72));
        var aptScale = 0.92 + 0.08 * aptAlpha;
        drawAperture(w * 0.5, h * 0.45, aptScale, aptAlpha);
      }
    } else {
      // ENTER 阶段
      if (t <= 0.001) {
        drawRestingFrame();
        return;
      }
      if (t >= 0.999) {
        return;
      }

      var progress = easeOutQuad(t);
      var fadeAlpha = 1 - progress;

      // 背景底色柔和淡出
      ctx.fillStyle = 'rgba(' + bg.r + ',' + bg.g + ',' + bg.b + ',' + fadeAlpha + ')';
      ctx.fillRect(0, 0, w, h);

      // 光环如深呼吸般向外微扩并隐去
      var enterScale = 1.0 + 0.08 * progress;
      var aptAlphaEnter = Math.pow(1 - t, 1.8);
      drawAperture(w * 0.5, h * 0.45, enterScale, aptAlphaEnter);
    }
  }
};

(function(){
  var fx = window.TreeholeFx, KEY = 'treeholeArriving', root = document.documentElement;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A full screen canvas; frame(t) draws one moment of the phase, play(done) runs it.
  function stage(phase, ms, origin){
    var c = document.createElement('canvas'), ctx = c.getContext('2d'), light = root.getAttribute('data-theme') === 'light';
    if (!ctx) return null;
    var w = window.innerWidth, h = window.innerHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(w * d); c.height = Math.round(h * d);
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:1000';
    ctx.scale(d, d);
    function frame(t){ fx.draw(ctx, w, h, phase, t, light, origin); }
    frame(0);
    root.appendChild(c);
    return {
      remove: function(){ c.remove(); },
      play: function(done){
        var start = null;
        requestAnimationFrame(function tick(now){
          if (start === null) start = now;
          var t = Math.min(1, (now - start) / ms);
          frame(t);
          if (t < 1) requestAnimationFrame(tick); else done();
        });
      }
    };
  }

  // Tree Hole page: this runs in <head>, so the cover is up before anything is painted.
  var arriving = 0;
  try { arriving = +sessionStorage.getItem(KEY) || 0; sessionStorage.removeItem(KEY); } catch(e){}
  if (root.classList.contains('treehole')) {
    if (!still && Date.now() - arriving < 10000) {
      var cover = stage('enter', fx.enterMs);
      if (cover) {
        var opened = false, open = function(){ if (!opened) { opened = true; cover.play(cover.remove); } };
        document.addEventListener('DOMContentLoaded', open);
        setTimeout(open, 2500);
      }
    }
    return;
  }

  // Blog page: play the first half, then follow the link.
  var leaving = null;
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[data-treehole]');
    if (!a || still || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (leaving) { e.preventDefault(); return; }
    var b = a.getBoundingClientRect();
    leaving = stage('leave', fx.leaveMs, { x: b.left + b.width / 2, y: b.top + b.height / 2 });
    if (!leaving) return;
    e.preventDefault();
    if (window.fetch) fetch(a.href).catch(function(){});  // the page loads while the first half plays
    leaving.play(function(){
      try { sessionStorage.setItem(KEY, Date.now()); } catch(err){}
      location.href = a.href;
      setTimeout(clear, 8000);  // never leave the visitor behind the cover if the page can't load
    });
  });
  function clear(){ if (leaving) { leaving.remove(); leaving = null; } }
  window.addEventListener('pageshow', function(e){ if (e.persisted) clear(); });  // came back with the Back button
})();
