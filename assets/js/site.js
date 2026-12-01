/* 132-134 nömrəli Təhsil Kompleksi - sayt skriptləri (kitabxanasız) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* Sticky header + yuxarı düyməsi */
  var header = $('#header'), toTop = $('#toTop');
  var onScroll = function () {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* Mobil menyu */
  var burger = $('#burger'), nav = $('#nav');
  var setNav = function (open) {
    if (!nav || !burger) return;
    if (open && header) document.documentElement.style.setProperty('--nav-top', header.getBoundingClientRect().bottom + 'px');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('nav-open', open);
  };
  if (burger) burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  $$('.nav__toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.closest('.nav__item'), open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setNav(false); closeSearch(); closeLb(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 1080) setNav(false); });

  /* Axtarış pəncərəsi */
  var so = $('#searchOverlay');
  var closeSearch = function () { if (so && !so.hidden) { so.hidden = true; document.body.style.overflow = ''; } };
  $$('[data-search-open]').forEach(function (b) {
    b.addEventListener('click', function () { so.hidden = false; document.body.style.overflow = 'hidden'; setTimeout(function () { $('input', so).focus(); }, 30); });
  });
  $$('[data-search-close]').forEach(function (b) { b.addEventListener('click', closeSearch); });
  if (so) so.addEventListener('click', function (e) { if (e.target === so) closeSearch(); });

  /* Hero slayder */
  var hero = $('[data-slider]');
  if (hero) {
    var slides = $$('.hero__slide', hero), dots = $$('.hero__dots button', hero), cur = 0, timer = null, DELAY = 7000;
    hero.style.setProperty('--hero-delay', DELAY + 'ms');
    var go = function (n) {
      if (!slides.length) return;
      slides[cur].classList.remove('is-active'); slides[cur].setAttribute('aria-hidden', 'true');
      if (dots[cur]) { dots[cur].classList.remove('is-active'); dots[cur].setAttribute('aria-selected', 'false'); }
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('is-active'); slides[cur].removeAttribute('aria-hidden');
      var img = $('img[loading="lazy"]', slides[cur]); if (img) img.loading = 'eager';
      if (dots[cur]) {
        dots[cur].classList.remove('is-active'); void dots[cur].offsetWidth; // animasiyanı yenidən başlat
        dots[cur].classList.add('is-active'); dots[cur].setAttribute('aria-selected', 'true');
      }
      restart();
    };
    var restart = function () { clearTimeout(timer); if (!reduce && slides.length > 1) timer = setTimeout(function () { go(cur + 1); }, DELAY); };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    var prev = $('.hero__prev', hero), next = $('.hero__next', hero);
    if (prev) prev.addEventListener('click', function () { go(cur - 1); });
    if (next) next.addEventListener('click', function () { go(cur + 1); });
    hero.addEventListener('mouseenter', function () { clearTimeout(timer); hero.classList.add('is-paused'); });
    hero.addEventListener('mouseleave', function () { hero.classList.remove('is-paused'); restart(); });
    var sx = null;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else restart(); });
    restart();
  }

  /* Karusel (rəylər) */
  $$('[data-carousel-nav]').forEach(function (navEl) {
    var track = $('[data-carousel="' + navEl.getAttribute('data-carousel-nav') + '"]');
    if (!track) return;
    $$('button', navEl).forEach(function (b) {
      b.addEventListener('click', function () {
        var card = track.firstElementChild, step = card ? card.getBoundingClientRect().width + 24 : 300;
        var dir = +b.getAttribute('data-dir');
        var max = track.scrollWidth - track.clientWidth - 4;
        if (dir > 0 && track.scrollLeft >= max) track.scrollTo({ left: 0, behavior: 'smooth' });
        else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: max, behavior: 'smooth' });
        else track.scrollBy({ left: dir * step, behavior: 'smooth' });
      });
    });
  });

  /* Görünəndə animasiya + sayğaclar */
  var count = function (el) {
    var end = +el.getAttribute('data-count') || 0, t0 = null, dur = 1600;
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    if (reduce) { el.textContent = fmt(end); return; }
    var step = function (ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = fmt(v);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('[data-count]', en.target).forEach(count);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Formalar - AJAX ilə göndərmə */
  $$('.js-ajax-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      if (!window.fetch || !window.FormData) return;
      e.preventDefault();
      var btn = $('button[type=submit]', f), msg = $('.form__msg', f);
      btn.disabled = true;
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'X-Requested-With': 'fetch' }, credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          msg.className = 'form__msg alert ' + (d.ok ? 'alert--success' : 'alert--error');
          msg.textContent = d.message || '';
          if (d.ok) f.reset();
        })
        .catch(function () { f.submit(); })
        .then(function () { btn.disabled = false; });
    });
  });

  /* Lightbox: [data-lightbox] linkləri (eyni [data-lightbox-group] daxilində və ya prose qalereyaları) */
  var lb = $('#lightbox'), lbImg = lb && $('img', lb), lbCap = lb && $('figcaption', lb), group = [], gi = 0;
  var show = function (i) {
    gi = (i + group.length) % group.length;
    var a = group[gi];
    lbImg.src = a.getAttribute('href');
    lbCap.textContent = (a.getAttribute('data-caption') || '') + (group.length > 1 ? '  ·  ' + (gi + 1) + ' / ' + group.length : '');
  };
  var closeLb = function () { if (lb && !lb.hidden) { lb.hidden = true; lbImg.src = ''; document.body.style.overflow = ''; } };
  // Köhnə məzmundakı şəkil linklərini də lightbox-a qoşuruq
  $$('.prose a').forEach(function (a) {
    if (/\.(jpe?g|png|webp|gif)(\?|$)/i.test(a.getAttribute('href') || '') && a.querySelector('img')) a.setAttribute('data-lightbox', '');
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-lightbox]');
    if (!a || !lb) return;
    e.preventDefault();
    var scope = a.closest('[data-lightbox-group]') || a.closest('.prose') || document;
    group = $$('[data-lightbox]', scope);
    lb.hidden = false; document.body.style.overflow = 'hidden';
    show(group.indexOf(a));
  });
  if (lb) {
    $('.lightbox__close', lb).addEventListener('click', closeLb);
    $('.lightbox__prev', lb).addEventListener('click', function () { show(gi - 1); });
    $('.lightbox__next', lb).addEventListener('click', function () { show(gi + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'ArrowLeft') show(gi - 1);
      if (e.key === 'ArrowRight') show(gi + 1);
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 50) show(gi + (dx < 0 ? 1 : -1));
    });
  }
})();
