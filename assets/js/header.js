/* GardenPro — shared header dropdowns.
   Each .has-drop item has a chevron button that opens its section list.
   Desktop also opens on hover/focus (CSS); this script adds click, Escape and
   click-outside, and keeps aria-expanded truthful. The page's own toggleNav()
   still runs the hamburger. */
(function () {
  /* Arriving from another page at /page.html#section: the browser's own jump
     runs before fonts, images and the JS-built project cards have laid out,
     and the site's smooth scrolling lets it stop short (often at the top).
     Redo the jump once the page has fully loaded, unless the visitor has
     already started scrolling themselves. */
  var userMoved = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
    window.addEventListener(ev, function () { userMoved = true; }, { once: true, passive: true });
  });
  // Pages fade sections in from a 'scroll' listener. Landing on #section can
  // leave the page already in place with no scroll event, so those sections
  // would stay invisible; nudge the pages' own reveal code after any jump.
  function nudgeReveal() { window.dispatchEvent(new Event('scroll')); }

  function jumpToHash() {
    if (!location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    if (!userMoved) {
      // Clear the fixed/sticky header, whatever its height on this page.
      var bar = document.querySelector('body > nav, .bar');
      var offset = bar ? bar.getBoundingClientRect().height + 8 : 72;
      // A header that floats once scrolled (indexv2) says how much room it needs.
      if (bar && bar.dataset.floatOffset && window.matchMedia('(min-width: 1241px)').matches) offset = +bar.dataset.floatOffset;
      var y = el.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
    }
    nudgeReveal();
  }
  // As soon as the content is ready (the Google tag and images can hold the
  // full 'load' back by seconds), then once more at 'load' in case images
  // shifted the layout.
  document.addEventListener('DOMContentLoaded', function () { setTimeout(jumpToHash, 60); });
  window.addEventListener('load', function () { setTimeout(jumpToHash, 60); });
  window.addEventListener('hashchange', function () { setTimeout(nudgeReveal, 400); });

  var items = Array.prototype.slice.call(document.querySelectorAll('.nav-links .has-drop'));
  if (!items.length) return;

  function setOpen(li, open) {
    li.classList.toggle('open', open);
    var btn = li.querySelector('.drop-toggle');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeAll(except) {
    items.forEach(function (li) { if (li !== except) setOpen(li, false); });
  }

  items.forEach(function (li) {
    var btn = li.querySelector('.drop-toggle');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !li.classList.contains('open');
      closeAll(li);
      li.classList.remove('dismissed');
      setOpen(li, open);
    });
    li.addEventListener('mouseleave', function () { li.classList.remove('dismissed'); });
    li.addEventListener('focusout', function (e) {
      if (!li.contains(e.relatedTarget)) li.classList.remove('dismissed');
    });
  });

  // Picking a section closes the dropdown, and drops focus so the desktop
  // :focus-within rule doesn't hold the menu open after the jump.
  document.querySelectorAll('.nav-drop a').forEach(function (a) {
    a.addEventListener('click', function () {
      closeAll();
      a.blur();
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-drop')) closeAll();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openLi = document.querySelector('.has-drop.open');
    var focused = document.activeElement && document.activeElement.closest
      ? document.activeElement.closest('.has-drop') : null;
    closeAll();
    var target = openLi || focused;
    if (target) {
      target.classList.add('dismissed');
      var btn = target.querySelector('.drop-toggle');
      if (btn) btn.focus();
    }
  });
})();

/* Footer copyright year: the HTML carries a fixed year for browsers without
   JavaScript and for search engines; this keeps it current automatically. */
(function () {
  var y = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('.js-year'), function (el) { el.textContent = y; });
})();
