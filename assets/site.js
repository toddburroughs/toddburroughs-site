/* toddburroughs.com — side-scrolling rows, the enlarged view, and the contact link. */
(function () {
  'use strict';

  // Contact link: the address is assembled here so it is not sitting in the page as plain text.
  document.querySelectorAll('.js-mail').forEach(function (a) {
    var addr = a.getAttribute('data-u') + '@' + a.getAttribute('data-d');
    a.href = 'mailto:' + addr;
    a.textContent = addr;
  });

  // Focus outlines are for keyboard use. A tap or click hides them; Tab or an arrow key brings them back.
  var root = document.documentElement;
  ['pointerdown', 'touchstart'].forEach(function (type) {
    window.addEventListener(type, function () { root.setAttribute('data-pointer', ''); }, { capture: true, passive: true });
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' || (e.key && e.key.indexOf('Arrow') === 0)) root.removeAttribute('data-pointer');
  }, true);

  // Rows: arrow buttons and arrow keys move the row sideways.
  document.querySelectorAll('.group').forEach(function (group) {
    var row = group.querySelector('.row');
    var nav = group.querySelector('.row-nav');
    if (!row || !nav) return;
    var prev = nav.querySelector('.js-prev');
    var next = nav.querySelector('.js-next');

    function step(dir) {
      row.scrollBy({ left: dir * Math.max(240, row.clientWidth * 0.7), behavior: 'smooth' });
    }
    function update() {
      var max = row.scrollWidth - row.clientWidth;
      nav.hidden = max <= 4; // everything already fits
      prev.disabled = row.scrollLeft <= 4;
      next.disabled = row.scrollLeft >= max - 4;
    }
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  });

  // Enlarged view.
  var links = Array.prototype.slice.call(document.querySelectorAll('.js-work'));
  var box = document.getElementById('lightbox');
  if (!links.length || !box || typeof box.showModal !== 'function') return; // plain links still open the large image

  var img = box.querySelector('.lb-img');
  var title = box.querySelector('.t');
  var meta = box.querySelector('.m');
  var count = box.querySelector('.n');
  var current = -1;
  var token = 0;

  function setHash(slug) {
    try {
      history.replaceState(null, '', slug ? '#' + slug : location.pathname + location.search);
    } catch (e) { /* some embeds do not allow it */ }
  }

  function show(i) {
    current = (i + links.length) % links.length;
    var a = links[current];
    var w = +a.getAttribute('data-w');
    var h = +a.getAttribute('data-h');
    var cap = +a.getAttribute('data-cap') || Math.max(w, h);
    var scale = Math.min(1, cap / Math.max(w, h));
    var thumb = a.querySelector('img');
    var mine = ++token;

    // Never show a photo larger than the detail it really holds.
    img.style.maxWidth = 'min(100%, ' + Math.round(w * scale) + 'px)';
    img.style.aspectRatio = w + ' / ' + h;
    img.width = w;
    img.height = h;
    img.alt = thumb ? thumb.alt : '';
    img.src = thumb ? (thumb.currentSrc || thumb.src) : a.href;

    var big = new Image();
    big.onload = function () { if (mine === token) img.src = a.href; };
    big.src = a.href;

    title.textContent = a.getAttribute('data-title');
    meta.textContent = a.getAttribute('data-meta');
    count.textContent = (current + 1) + ' / ' + links.length;
    setHash(a.getAttribute('data-slug'));

    new Image().src = links[(current + 1) % links.length].href;
  }

  function open(i) {
    show(i);
    if (!box.open) box.showModal();
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(i);
    });
  });

  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('close', function () {
    token++;
    setHash('');
    // Bring the work just viewed into sight in its row.
    var a = links[current];
    if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });

  // Swipe left or right on a touch screen.
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // A link straight to one work opens it.
  function fromHash() {
    var slug = location.hash.replace(/^#/, '');
    if (!slug) return;
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-slug') === slug) { open(i); return; }
    }
  }
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
