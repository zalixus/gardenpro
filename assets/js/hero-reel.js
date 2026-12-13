/* GardenPro — Section-1 photo slider (styles in assets/css/hero-reel.css).
   Positions the slides around the active one and advances every 3.2 s. It
   pauses on hover or keyboard focus, when scrolled off screen and when the
   tab is hidden; with reduced motion it never moves by itself. Adds the
   left/right arrows and one dot per photo; Left/Right keys work while focus
   is inside. Slides not visible at start get their image after the page
   loads (their <img>/<source> carry data-src / data-srcset). */
(function () {
  var PREV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>';
  var NEXT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>';
  var NAMES = ['is-active', 'is-prev', 'is-next', 'is-prev2', 'is-next2', 'is-out-left'];
  var DELAY = 3200;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function button(cls, label, html) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = html;
    return b;
  }

  function load(slide) {
    var img = slide.querySelector('img[data-src]'), src = slide.querySelector('source[data-srcset]');
    if (src) { src.srcset = src.getAttribute('data-srcset'); src.removeAttribute('data-srcset'); }
    if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
  }

  function init(reel) {
    var slides = Array.prototype.slice.call(reel.querySelectorAll('.hero-reel__slide'));
    var n = slides.length, idx = 0, hovering = false, offscreen = false, timer;
    if (!n) return;

    var prev = button('hero-reel__arrow hero-reel__arrow--prev', 'Previous photo', PREV);
    var next = button('hero-reel__arrow hero-reel__arrow--next', 'Next photo', NEXT);
    var dotsWrap = document.createElement('div');
    dotsWrap.className = 'hero-reel__dots';
    var dots = slides.map(function (s, i) {
      var cap = s.querySelector('.hero-reel__cap');
      var d = button('hero-reel__dot', 'Show photo ' + (i + 1) + (cap ? ': ' + cap.textContent : ''), '');
      d.addEventListener('click', function () { go(i); });
      dotsWrap.appendChild(d);
      return d;
    });
    if (n > 1) { reel.appendChild(prev); reel.appendChild(next); reel.appendChild(dotsWrap); }

    function layout(ahead) {
      slides.forEach(function (s, i) {
        var d = ((i - idx) % n + n) % n; if (d > n / 2) d -= n;   // offset from active, -n/2..n/2
        NAMES.forEach(function (c) { s.classList.remove(c); });
        if (d === 0) s.classList.add('is-active');
        else if (d === -1) s.classList.add('is-prev');
        else if (d === 1) s.classList.add('is-next');
        else if (d === -2) s.classList.add('is-prev2');
        else if (d === 2) s.classList.add('is-next2');
        else if (d < 0) s.classList.add('is-out-left');
        if (Math.abs(d) <= ahead) load(s);                        // visible ones now; the next one a step early
        s.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
    }
    function step() {
      if (reduce || hovering || offscreen || document.hidden) return;
      idx = (idx + 1) % n; layout(3);
    }
    function restart() { clearInterval(timer); timer = setInterval(step, DELAY); }
    function go(i) { idx = ((i % n) + n) % n; layout(3); restart(); }

    layout(2);
    restart();
    window.addEventListener('load', function () { setTimeout(function () { slides.forEach(load); }, 800); });
    prev.addEventListener('click', function () { go(idx - 1); });
    next.addEventListener('click', function () { go(idx + 1); });
    reel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    });
    reel.addEventListener('mouseenter', function () { hovering = true; });
    reel.addEventListener('mouseleave', function () { hovering = false; });
    reel.addEventListener('focusin', function () { hovering = true; });
    reel.addEventListener('focusout', function () { hovering = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { offscreen = !e[0].isIntersecting; }).observe(reel);
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll('.hero-reel'), init);
})();
