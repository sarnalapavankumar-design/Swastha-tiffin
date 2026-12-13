/* Swastha Tiffins: 3D photo slider for the Unlimited Tiffins box (v57).
   Self-contained and plain ES5 so it also runs on older iPhones. The photos are already in the page as normal HTML;
   if this file never runs, the photos still show as a row you can swipe. */
(function () {
  try {
    var root = document.getElementById('cf');
    if (!root) return;
    var stage = root.querySelector('.cfStage');
    var items = [].slice.call(root.querySelectorAll('.cfItem'));
    var n = items.length;
    if (!stage || n < 3) return;
    var prevBtn = root.querySelector('.cfPrev'), nextBtn = root.querySelector('.cfNext');
    var countEl = root.querySelector('.cfCount'), barEl = root.querySelector('.cfBar i');
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var cur = 0, w = 240, timer = null, hold = 0, onScreen = true, started = false;
    var sx = 0, sy = 0, down = false, moved = false, lastMove = 0, dragDx = 0;

    function measure() { w = items[0].offsetWidth || 240; }

    function place() {
      var i, d, a, s, x, ry, z, o, el;
      for (i = 0; i < n; i++) {
        d = i - cur;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        a = Math.abs(d);
        s = d < 0 ? -1 : 1;
        if (a === 0) { x = 0; ry = 0; z = 70; o = 1; var sc = 1; }
        else {
          var b = a > 3 ? 3 : a;
          x = s * w * (0.60 + 0.30 * (b - 1));
          ry = -s * 46;
          z = -90 * b;
          sc = b === 1 ? 0.86 : 0.72;
          o = a === 1 ? 0.95 : (a === 2 ? 0.55 : 0);
        }
        el = items[i];
        el.style.webkitTransform = el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z + 'px) rotateY(' + ry + 'deg) scale(' + sc + ')';
        el.style.opacity = o;
        el.style.zIndex = String(30 - (a > 3 ? 3 : a));
        el.style.pointerEvents = a > 2 ? 'none' : 'auto';
        if (a === 0) { el.classList.add('act'); el.setAttribute('aria-hidden', 'false'); }
        else { el.classList.remove('act'); el.setAttribute('aria-hidden', 'true'); }
      }
      if (countEl) countEl.textContent = (cur + 1) + ' / ' + n;
      if (barEl) barEl.style.width = (((cur + 1) / n) * 100).toFixed(1) + '%';
    }

    function go(k) { cur = ((k % n) + n) % n; place(); }
    function next() { go(cur + 1); }
    function prev() { go(cur - 1); }

    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function play() {
      if (reduce || timer || !onScreen || document.hidden) return;
      timer = setInterval(function () {
        if (hold > 0 || document.hidden || !onScreen) return;
        next();
      }, 2800);
    }
    function pauseFor(ms) {
      hold++;
      setTimeout(function () { if (hold > 0) hold--; }, ms);
    }

    /* touch, mouse and pen swipe (pointer events), with a touch fallback */
    function pDown(e) {
      if (e.target && e.target.closest && e.target.closest('.cfBtn')) return;
      down = true; moved = false; dragDx = 0;
      sx = e.clientX; sy = e.clientY;
      hold++; stagePaused = true;
    }
    var stagePaused = false;
    function pMove(e) {
      if (!down) return;
      dragDx = e.clientX - sx;
      if (Math.abs(dragDx) > 8) moved = true;
    }
    function pUp(e) {
      if (!down) return;
      down = false;
      if (stagePaused) { stagePaused = false; setTimeout(function () { if (hold > 0) hold--; }, 5000); }
      if (Math.abs(dragDx) > 34 && Math.abs(dragDx) > Math.abs((e.clientY || sy) - sy)) {
        lastMove = Date.now();
        if (dragDx < 0) next(); else prev();
      } else if (moved) { lastMove = Date.now(); }
    }
    if (window.PointerEvent) {
      stage.addEventListener('pointerdown', pDown);
      stage.addEventListener('pointermove', pMove);
      stage.addEventListener('pointerup', pUp);
      stage.addEventListener('pointercancel', function () { down = false; if (stagePaused) { stagePaused = false; if (hold > 0) hold--; } });
    } else {
      stage.addEventListener('touchstart', function (e) { var t = e.touches[0]; pDown({ clientX: t.clientX, clientY: t.clientY, target: e.target }); }, { passive: true });
      stage.addEventListener('touchmove', function (e) { var t = e.touches[0]; pMove({ clientX: t.clientX }); }, { passive: true });
      stage.addEventListener('touchend', function (e) { var t = e.changedTouches[0]; pUp({ clientX: t.clientX, clientY: t.clientY }); }, { passive: true });
    }

    /* Taps are worked out from where the finger lands, not from which photo was hit, because tilted photos are hard
       to hit exactly. Tap the sides to move; tap the middle photo to zoom in on it. */
    root.addEventListener('click', function (e) {
      if (!root.classList.contains('on')) return;
      if (e.target && e.target.closest && e.target.closest('.cfBtn')) return;
      var inStage = e.target && e.target.closest ? e.target.closest('.cfStage') : null;
      if (!inStage) return;
      e.stopPropagation(); e.preventDefault();
      if (Date.now() - lastMove < 350) return;
      var r = stage.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2);
      if (Math.abs(dx) > w * 0.54) {
        if (dx > 0) next(); else prev();
        pauseFor(5000);
      } else {
        var a = root.querySelector('.cfItem.act');
        if (a && window.swViewer && window.swViewer.open) window.swViewer.open(a);
      }
    }, true);

    function arrow(btn, fn) {
      if (!btn) return;
      btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(); pauseFor(5000); });
    }
    arrow(nextBtn, next); arrow(prevBtn, prev);

    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); pauseFor(5000); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); pauseFor(5000); }
    });
    if (window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      stage.addEventListener('mouseenter', function () { hold++; });
      stage.addEventListener('mouseleave', function () { if (hold > 0) hold--; });
    }

    function begin() {
      if (started) return;
      started = true;
      root.classList.add('on', 'cfNoAnim');
      measure(); place();
      var f = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
      f(function () { f(function () { root.classList.remove('cfNoAnim'); }); });
      /* load every photo as soon as the slider is in use */
      items.forEach(function (it) { var im = it.querySelector('img'); if (im && im.getAttribute('loading') === 'lazy') im.setAttribute('loading', 'eager'); });
      play();
    }
    begin();

    window.addEventListener('resize', function () { measure(); place(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { measure(); place(); }, 250); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else play(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        onScreen = !!(es[0] && es[0].isIntersecting);
        if (onScreen) play(); else stop();
      }, { threshold: 0.15 }).observe(root);
    }
  } catch (err) {
    try { (window.__swErr = window.__swErr || []).push('showcase:' + String(err && err.message)); } catch (e2) {}
  }
})();
