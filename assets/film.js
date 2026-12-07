/* (c) 2026 Webly Mate Sp. z o.o., weblymate.com. Wszelkie prawa zastrzezone. */
/* Megmar - demo, warstwa efektow: mega menu na hover, paralaksa, obrot 3D, hotspoty, filmy, liczniki. */
(function () {
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* Mega menu: na komputerze otwiera sie po najechaniu, klik i klawiatura dzialaja jak dotad */
  var wrap = $('.has-mega'), mega = $('#mega'), btn = $('#mega-btn'), timer;
  if (wrap && mega && btn) {
    var set = function (open) { mega.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    wrap.addEventListener('mouseenter', function () { if (!fine.matches) return; clearTimeout(timer); timer = setTimeout(function () { set(true); }, 200); });
    wrap.addEventListener('mouseleave', function () { if (!fine.matches) return; clearTimeout(timer); timer = setTimeout(function () { set(false); }, 220); });
    wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) set(false); });
  }

  /* Odsłanianie zdjec */
  var wipes = $$('.wipe');
  if (reduce.matches || !('IntersectionObserver' in window)) {
    wipes.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    wipes.forEach(function (el) { io.observe(el); });
  }

  /* Paralaksa: tylko podczas przewijania */
  var layers = $$('[data-parallax]');
  if (layers.length && !reduce.matches) {
    var tick = false;
    var move = function () {
      tick = false;
      layers.forEach(function (el) {
        var box = el.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        var k = parseFloat(el.getAttribute('data-parallax')) || 0.12;
        var mid = box.top + box.height / 2 - innerHeight / 2;
        el.style.transform = 'translate3d(0,' + (-mid * k).toFixed(1) + 'px,0)';
      });
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(move); } }, { passive: true });
    move();
    reduce.addEventListener('change', function (e) { if (e.matches) layers.forEach(function (el) { el.style.transform = ''; }); });
  }

  /* Obrot 3D renderu za kursorem */
  $$('[data-tilt]').forEach(function (root) {
    var obj = $('.obj', root);
    if (!obj) return;
    root.addEventListener('pointermove', function (e) {
      if (reduce.matches || !fine.matches) return;
      var r = root.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      obj.style.transition = 'transform 80ms linear';
      obj.style.transform = 'rotateY(' + (x * 22).toFixed(2) + 'deg) rotateX(' + (-y * 16).toFixed(2) + 'deg)';
    });
    root.addEventListener('pointerleave', function () { obj.style.transition = ''; obj.style.transform = ''; });
  });

  /* Hotspoty z dymkiem: najechanie i fokus obsluguje CSS, tu dotyk, klik i Escape */
  var hots = $$('.hot');
  function closeHots(except) {
    hots.forEach(function (h) {
      if (h !== except) { h.classList.remove('open'); $('.dot', h).setAttribute('aria-expanded', 'false'); }
    });
  }
  hots.forEach(function (h) {
    var b = $('.dot', h);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !h.classList.contains('open');
      closeHots(h);
      h.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
    });
  });
  if (hots.length) {
    doc.addEventListener('click', function () { closeHots(null); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeHots(null); hots.forEach(function (h) { if (h.matches(':hover, :focus-within')) h.classList.add('off'); }); } });
    hots.forEach(function (h) { ['mouseleave', 'focusout'].forEach(function (ev) { h.addEventListener(ev, function () { h.classList.remove('off'); }); }); });
  }

  /* Pliki do pobrania: w demo tylko komunikat */
  var toast = $('#toast'), tt;
  $$('[data-demo-file]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (!toast) return;
      toast.textContent = 'W demo plik nie jest podpięty. Na gotowej stronie pobieranie zacznie się od razu, bez podawania danych.';
      toast.classList.add('show');
      clearTimeout(tt);
      tt = setTimeout(function () { toast.classList.remove('show'); toast.textContent = ''; }, 5000);
    });
  });

  /* Lepki przycisk na telefonie: pojawia sie po hero, znika przy formularzu i stopce */
  var mcta = $('.mcta');
  if (mcta && 'IntersectionObserver' in window) {
    doc.body.classList.add('has-mcta');
    var first = $('main > section, main > div'), pastHero = false, seen = [];
    var upd = function () { mcta.classList.toggle('on', pastHero && seen.length === 0); };
    if (first) new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; upd(); }).observe(first);
    var ho = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var k = seen.indexOf(e.target);
        if (e.isIntersecting && k === -1) seen.push(e.target);
        if (!e.isIntersecting && k !== -1) seen.splice(k, 1);
      });
      upd();
    });
    $$('form[data-validate], .site-footer').forEach(function (el) { ho.observe(el); });
  }

  /* Okno pobierania: plik po podaniu adresu e-mail (w demo bez wysylki) */
  var gate = $('#gate');
  if (gate && gate.showModal) {
    var gName = $('[data-gate-name]', gate), gMail = $('#g-mail', gate), gErr = $('#g-mail-err', gate), gSum = $('.summary', gate), gForm = $('form', gate), opener = null;
    var gReset = function () { gForm.reset(); gMail.removeAttribute('aria-invalid'); gMail.removeAttribute('aria-describedby'); gErr.classList.remove('on'); gSum.textContent = ''; gSum.className = 'summary'; };
    $$('[data-gate]').forEach(function (b) {
      b.addEventListener('click', function () { opener = b; gReset(); gName.textContent = b.getAttribute('data-gate'); gate.showModal(); gMail.focus(); });
    });
    $('.gate-x', gate).addEventListener('click', function () { gate.close(); });
    gate.addEventListener('click', function (e) { if (e.target === gate) gate.close(); });
    gate.addEventListener('close', function () { if (opener) opener.focus(); });
    gMail.addEventListener('input', function () { if (gMail.getAttribute('aria-invalid') === 'true' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gMail.value.trim())) { gMail.setAttribute('aria-invalid', 'false'); gErr.classList.remove('on'); } });
    gForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gMail.value.trim())) {
        gMail.setAttribute('aria-invalid', 'true'); gMail.setAttribute('aria-describedby', 'g-mail-err'); gErr.classList.add('on'); gMail.focus();
        return;
      }
      window.location.href = 'dziekujemy-plik.html?plik=' + encodeURIComponent(gName.textContent);
      return;
      gSum.className = 'summary ok';
      gSum.textContent = 'Dziękujemy. W demo plik nie jest podpięty. Na gotowej stronie pobieranie zacznie się w tym momencie.';
      gSum.focus();
    });
  }

  /* Szuflada: rozwijane pozycje menu, otwarta jedna naraz */
  var toggles = $$('.d-toggle');
  toggles.forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      toggles.forEach(function (x) {
        var on = x === b && open;
        x.setAttribute('aria-expanded', String(on));
        doc.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });

  /* Strona podziekowania za plik: nazwa pliku z adresu */
  var fbox = $('[data-file-box]');
  if (fbox) {
    var fn = new URLSearchParams(location.search).get('plik');
    if (fn) { $('[data-file-name]', fbox).textContent = fn.slice(0, 120); fbox.hidden = false; }
  }

  /* Znacznik Grafika AI na scenie platform: widoczny tylko przy wygenerowanym tle */
  $$('[data-ai-badge]').forEach(function (badge) {
    $$('[data-pick]', badge.parentElement).forEach(function (b) {
      b.addEventListener('click', function () { badge.classList.toggle('on', b.hasAttribute('data-ai')); });
    });
  });

  /* Hotspoty na produkcie */

  /* Film: odtwarzacz YouTube wczytuje sie dopiero po kliknieciu */
  $$('[data-yt]').forEach(function (box) {
    var play = $('.play', box);
    if (!play) return;
    play.addEventListener('click', function () {
      var f = doc.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(box.getAttribute('data-yt')) + '?autoplay=1&rel=0';
      f.title = box.getAttribute('data-title') || 'Film';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.appendChild(f);
      play.remove();
      f.focus();
    });
  });

  /* Liczniki: licza raz, krocej niz 2 s */
  var counts = $$('[data-count]');
  if (counts.length && !reduce.matches && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = parseInt(el.getAttribute('data-count'), 10), suf = el.getAttribute('data-suffix') || '', t0 = performance.now();
        (function step(now) {
          var p = Math.min(1, (now - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
          el.textContent = v + suf;
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { co.observe(el); });
  }
})();
