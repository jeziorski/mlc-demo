/* Megmar - demo koncepcyjne. Skrypty design systemu, etap 1:
   karuzela, okno powiekszenia, galeria, przypieta opowiesc, konfigurator, pasek produktu.
   (c) 2026 Webly Mate Sp. z o.o. */
(function () {
  'use strict';
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Karuzela: tylko reczne przewijanie */
  $$('[data-car]').forEach(function (car) {
    var track = $('.car-track', car), prev = $('.car-prev', car), next = $('.car-next', car);
    var pos = $('.car-pos', car), bar = $('.car-bar i', car);
    var items = Array.prototype.slice.call(track.children);
    if (!items.length || !prev || !next) return;
    function step() { return items[1] ? items[1].offsetLeft - items[0].offsetLeft : items[0].offsetWidth; }
    function sync() {
      var max = track.scrollWidth - track.clientWidth, x = track.scrollLeft;
      car.classList.toggle('fit', max < 8);
      prev.disabled = x < 4;
      next.disabled = x > max - 4;
      var per = Math.max(1, Math.round((track.clientWidth - parseFloat(getComputedStyle(track).paddingRight)) / step()));
      var last = Math.min(items.length, Math.round(x / step()) + per);
      if (pos) pos.textContent = last + ' / ' + items.length;
      if (bar) {
        bar.style.width = (track.clientWidth / track.scrollWidth * 100) + '%';
        bar.style.transform = 'translateX(' + (x / track.clientWidth * 100) + '%)';
      }
    }
    function go(dir) { track.scrollBy({ left: dir * step(), behavior: calm ? 'auto' : 'smooth' }); }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    var tick = 0;
    track.addEventListener('scroll', function () {
      if (tick) return;
      tick = requestAnimationFrame(function () { tick = 0; sync(); });
    }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  /* Okno powiekszenia: jedno na strone, budowane przy pierwszym uzyciu.
     Szablon okna to staly tekst, bez danych z zewnatrz. Podpisy trafiaja przez textContent. */
  var lb, lbFig, lbImg, lbCap, lbPos, lbPrev, lbNext, lbStrip, set = [], at = 0, opener = null;
  function lbZoom(on, e) {
    lb.classList.toggle('zoom', on);
    if (on && e) lbPan(e);
    if (!on) lbImg.style.transformOrigin = '';
  }
  function lbPan(e) {
    var r = lbFig.getBoundingClientRect();
    lbImg.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
  }
  function lbBuild() {
    if (lb) return;
    lb = doc.createElement('dialog');
    lb.className = 'lb';
    lb.setAttribute('aria-label', 'Powiększenie obrazu');
    lb.innerHTML = '<div class="lb-in">' +
      '<figure><img alt=""></figure>' +
      '<p class="lb-pos" aria-live="polite"></p>' +
      '<button class="lb-x" type="button" aria-label="Zamknij powiększenie"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>' +
      '<button class="car-btn car-prev" type="button" aria-label="Poprzedni obraz"></button>' +
      '<button class="car-btn car-next" type="button" aria-label="Następny obraz"></button>' +
      '<div class="lb-foot"><p class="lb-cap"></p><div class="lb-strip"></div><p class="lb-hint">Kliknij obraz, żeby przybliżyć.</p></div></div>';
    doc.body.appendChild(lb);
    lbFig = $('figure', lb); lbImg = $('img', lb); lbCap = $('.lb-cap', lb); lbPos = $('.lb-pos', lb);
    lbPrev = $('.car-prev', lb); lbNext = $('.car-next', lb); lbStrip = $('.lb-strip', lb);
    $('.lb-x', lb).addEventListener('click', function () { lb.close(); });
    lbPrev.addEventListener('click', function () { lbShow(at - 1); });
    lbNext.addEventListener('click', function () { lbShow(at + 1); });
    lbImg.addEventListener('click', function (e) { lbZoom(!lb.classList.contains('zoom'), e); });
    lbFig.addEventListener('mousemove', function (e) { if (lb.classList.contains('zoom')) lbPan(e); });
    lbFig.addEventListener('click', function (e) { if (e.target === lbFig) { if (lb.classList.contains('zoom')) lbZoom(false); else lb.close(); } });
    var sx = null;
    lbFig.addEventListener('pointerdown', function (e) { sx = e.pointerType === 'touch' ? e.clientX : null; });
    lbFig.addEventListener('pointerup', function (e) {
      if (sx === null || lb.classList.contains('zoom') || set.length < 2) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) lbShow(at + (dx < 0 ? 1 : -1));
    });
    lb.addEventListener('keydown', function (e) {
      if (set.length < 2) return;
      if (e.key === 'ArrowRight') lbShow(at + 1);
      if (e.key === 'ArrowLeft') lbShow(at - 1);
    });
    lb.addEventListener('close', function () {
      doc.documentElement.classList.remove('lock');
      if (opener && opener.focus) opener.focus();
    });
  }
  function lbShow(i) {
    at = (i + set.length) % set.length;
    var it = set[at];
    lbZoom(false);
    lbImg.src = it.src;
    lbImg.alt = it.alt || '';
    lbCap.textContent = it.cap || '';
    lbPos.textContent = set.length > 1 ? (at + 1) + ' / ' + set.length : '';
    lb.classList.toggle('paper', !!it.paper);
    lb.classList.toggle('render', !it.paper);
    lbPrev.hidden = lbNext.hidden = set.length < 2;
    $$('button', lbStrip).forEach(function (b, k) { if (k === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function lbOpen(items, i, from) {
    lbBuild();
    set = items; opener = from;
    lbStrip.textContent = '';
    if (items.length > 1) items.forEach(function (it, k) {
      var b = doc.createElement('button'), im = doc.createElement('img');
      b.type = 'button'; b.className = 'gal-th' + (it.paper ? ' paper' : '');
      b.setAttribute('aria-label', 'Obraz ' + (k + 1) + ': ' + (it.cap || it.alt || ''));
      im.src = it.src; im.alt = '';
      b.appendChild(im);
      b.addEventListener('click', function () { lbShow(k); });
      lbStrip.appendChild(b);
    });
    lbShow(i);
    doc.documentElement.classList.add('lock');
    lb.showModal();
  }
  function lbItem(a) {
    var im = $('img', a);
    return { src: a.getAttribute('href'), alt: a.getAttribute('data-alt') || (im ? im.alt : ''), cap: a.getAttribute('data-cap') || '', paper: a.hasAttribute('data-paper') };
  }
  $$('a[data-lb]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var group = $$('a[data-lb="' + a.getAttribute('data-lb') + '"]');
      lbOpen(group.map(lbItem), group.indexOf(a), a);
    });
  });

  /* 5. Przypieta opowiesc */
  $$('[data-story]').forEach(function (st) {
    var steps = $$('.story-steps > li', st), dots = $$('.sdot', st), prog = $('.story-prog i', st);
    if (!steps.length || !('IntersectionObserver' in window)) { steps.forEach(function (s) { s.classList.add('on'); }); return; }
    function act(i) {
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      var want = steps[i].getAttribute('data-dot');
      dots.forEach(function (d) { d.classList.toggle('on', d.getAttribute('data-for') === want); });
      if (prog) prog.style.setProperty('--p', (i + 1) / steps.length);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) act(steps.indexOf(en.target)); });
    }, { rootMargin: '-48% 0px -48% 0px' });
    steps.forEach(function (s) { io.observe(s); });
    act(0);
  });

  /* 7. Konfigurator zestawu */
  $$('form[data-cfg]').forEach(function (form) {
    var list = $('[data-cfg-list]', form), sum = $('[data-cfg-sum]', form), prod = form.elements.produkt;
    function picked(name) { return form.querySelector('input[name="' + name + '"]:checked'); }
    function pair(s) { var p = (s || '').split('|'); return p[0] ? { name: p[0], role: p[1] || '' } : null; }
    function render() {
      var p = picked('platforma'), z = picked('zestaw'), s = picked('stanowiska');
      if (!p || !z || !s) return;
      var out = [];
      var head = pair(z.value === 'nauszny' && p.getAttribute('data-nauszny') ? p.getAttribute('data-nauszny') : z.getAttribute('data-item'));
      out.push(head);
      if (z.value === 'douszny' && p.getAttribute('data-douszny-plus')) out.push(pair(p.getAttribute('data-douszny-plus')));
      out.push(pair(form.getAttribute('data-base')));
      if (p.getAttribute('data-item')) out.push(pair(p.getAttribute('data-item')));
      list.textContent = '';
      out.forEach(function (it) {
        if (!it) return;
        var li = doc.createElement('li'), b = doc.createElement('strong'), sp = doc.createElement('span');
        b.textContent = it.name; sp.textContent = it.role;
        li.appendChild(b); li.appendChild(sp); list.appendChild(li);
      });
      var text = head.name + ', ' + p.getAttribute('data-label') + ', ' + s.getAttribute('data-label');
      if (sum) sum.textContent = 'Zapytanie: ' + text + '.';
      if (prod) prod.value = text;
    }
    form.addEventListener('change', render);
    render();
  });

  /* 15. Przyklejony pasek produktu: po hero, znika przy formularzu */
  $$('.pbar[data-after]').forEach(function (bar) {
    var hero = $(bar.getAttribute('data-after')), end = $(bar.getAttribute('data-until'));
    if (!hero || !('IntersectionObserver' in window)) return;
    var past = false, atEnd = false;
    function sync() { bar.classList.toggle('on', past && !atEnd); }
    new IntersectionObserver(function (en) { past = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; sync(); }).observe(hero);
    if (end) new IntersectionObserver(function (en) { atEnd = en[0].isIntersecting || en[0].boundingClientRect.top < 0; sync(); }, { rootMargin: '0px 0px -20% 0px' }).observe(end);
  });
  /* Wideo w tle hero: tylko gdy uzytkownik nie ogranicza ruchu ani danych, zawsze z pauza */
  $$('video[data-bgv]').forEach(function (v) {
    var btn = $('[data-bgv-toggle]', v.parentNode), label = btn && $('.vh', btn);
    var conn = navigator.connection || {};
    if (calm || conn.saveData || !btn) return;
    function state(paused) {
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      label.textContent = paused ? 'Włącz ruch w tle' : 'Zatrzymaj ruch w tle';
    }
    v.addEventListener('playing', function () { v.classList.add('on'); btn.hidden = false; state(false); });
    v.addEventListener('pause', function () { state(true); });
    btn.addEventListener('click', function () { if (v.paused) v.play(); else v.pause(); });
    if ('IntersectionObserver' in window) {
      var user = false;
      btn.addEventListener('click', function () { user = v.paused; });
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { if (!user) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }
        else if (!v.paused) { v.pause(); user = false; }
      }, { threshold: 0.15 }).observe(v.parentNode);
    } else { v.play(); }
  });
  /* Przejscie na karte produktu: zdjecie z kliknietej karty dostaje te sama nazwe co render w hero,
     wiec przegladarka przesuwa je plynnie na nowe miejsce. */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="invisio-x7.html"]');
    if (!a || a.getAttribute('href').indexOf('#') > -1 || doc.querySelector('.phero .tilt')) return;
    var sec = a.closest('section, .mega');
    var img = a.querySelector('img[src*="x7"]') || (sec && sec.querySelector('img[src*="x7-pianka"], img[src*="x7.webp"]'));
    if (img && img.getBoundingClientRect().width > 0) img.style.viewTransitionName = 'produkt';
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) $$('img').forEach(function (i) { i.style.viewTransitionName = ''; });
  });
})();
