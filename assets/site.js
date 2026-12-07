/* (c) 2026 Webly Mate Sp. z o.o., weblymate.com. Wszelkie prawa zastrzezone. */
/* Megmar - demo koncepcyjne. Bez bibliotek. Cala tresc jest widoczna takze bez tego skryptu. */
(function () {
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Komunikat statusu (aria-live) */
  var toast = $('#toast');
  var toastTimer;
  function say(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); toast.textContent = ''; }, 5000);
  }

  /* Wejscia sekcji */
  var rising = $$('.rise');
  function showAll() { rising.forEach(function (el) { el.classList.add('in'); }); }
  if (reduce.matches || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rising.forEach(function (el) { io.observe(el); });
    reduce.addEventListener('change', function (e) { if (e.matches) showAll(); });
  }

  /* Mega menu "Produkty" */
  var megaBtn = $('#mega-btn');
  var mega = $('#mega');
  function closeMega(focusBack) {
    if (!mega || mega.hidden) return;
    mega.hidden = true;
    megaBtn.setAttribute('aria-expanded', 'false');
    if (focusBack) megaBtn.focus();
  }
  if (megaBtn && mega) {
    megaBtn.addEventListener('click', function (e) {
      /* mysz na komputerze otwiera menu najechaniem, wiec klik mysza go nie zamyka; klawiatura przelacza */
      var open = mega.hidden || (e.detail > 0 && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
      mega.hidden = !open;
      megaBtn.setAttribute('aria-expanded', String(open));
    });
    doc.addEventListener('click', function (e) {
      if (!mega.contains(e.target) && !megaBtn.contains(e.target)) closeMega(false);
    });
    mega.addEventListener('click', function (e) { if (e.target.closest('a')) closeMega(false); });
  }

  /* Szuflada mobilna */
  var drawer = $('#drawer');
  var scrim = $('#scrim');
  var menuBtn = $('#menu-btn');
  var page = $$('body > header, body > main, body > footer, body > .skip, body > .demo-bar, body > .mcta');
  function setDrawer(open, keepFocus) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    page.forEach(function (el) { el.inert = open; });
    doc.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) { $('.close', drawer).focus(); } else if (!keepFocus) { menuBtn.focus(); }
  }
  if (drawer && menuBtn) {
    menuBtn.addEventListener('click', function () { setDrawer(true); });
    $('.close', drawer).addEventListener('click', function () { setDrawer(false); });
    scrim.addEventListener('click', function () { setDrawer(false); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false, true); });
    window.matchMedia('(min-width: 1181px)').addEventListener('change', function (e) {
      if (e.matches && drawer.classList.contains('open')) setDrawer(false);
    });
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (drawer && drawer.classList.contains('open')) setDrawer(false);
    closeMega(true);
  });

  /* Przelacznik jezyka: w demo dziala tylko wersja polska */
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-pressed') === 'true') return;
      say('Wersja angielska powstanie we wdrożeniu. W demo pokazujemy stronę po polsku.');
    });
  });

  /* Wyszukiwarka */
  var INDEX = [
    ['INVISIO X7', 'Douszny zestaw taktyczny, ochrona słuchu do 39 dB SNR', 'invisio-x7.html', 'sluchawki douszne zestaw invisio x7 ochrona sluchu vpu'],
    ['INVISIO X7 - wkładki douszne', 'Piankowe, trójkołnierzowe i CustomFit', 'invisio-x7.html#wkladki', 'wkladki pianka trojkolnierzowe customfit snr nrr'],
    ['INVISIO X7 - dane techniczne', 'Masa, tłumienie, wodoszczelność, norma', 'invisio-x7.html#dane', 'dane techniczne specyfikacja masa mil-std swz'],
    ['INVISIO X7 - zapytaj o testy', 'Formularz zapytania o testy (T&E) i specyfikację do SWZ', 'invisio-x7.html#zapytanie', 'testy t&e zapytanie formularz kontakt swz specyfikacja'],
    ['Łączność i systemy taktyczne', 'Dział: INVISIO, Rolatube, LRAD, Mastsystem, Frequentis', 'lacznosc.html', 'lacznosc systemy taktyczne dzial radio'],
    ['INVISIO T30', 'Taktyczny zestaw nauszny z aktywną redukcją hałasu', 'lacznosc.html#produkty', 'sluchawki nauszne t30 anr invisio helm mocowanie nahelmowe'],
    ['INVISIO T7', 'Wodoszczelny i lekki nauszny zestaw z ochroną słuchu', 'lacznosc.html#produkty', 'sluchawki nauszne t7 invisio wodoszczelny'],
    ['Huby taktyczne INVISIO H4 i H6', 'Zasilanie i dane w jednym hubie', 'lacznosc.html#produkty', 'hub h4 h6 invisio zasilanie dane'],
    ['Systemy interkomowe INVISIO', 'Łączność operatorów z załogą pojazdu, śmigłowca i łodzi', 'lacznosc.html#platformy', 'interkom pojazd smiglowiec lodz link invisio'],
    ['Maszty i statywy Rolatube', 'Lekkie maszty zwijalne i kompaktowy statyw taktyczny', 'lacznosc.html#produkty', 'rolatube maszt statyw antena iam'],
    ['Systemy LRAD', 'Urządzenia akustyczne dużej mocy', 'lacznosc.html#produkty', 'lrad akustyczne naglosnienie ostrzeganie'],
    ['Maszty teleskopowe Mastsystem', 'Lekkie maszty kompozytowe', 'lacznosc.html#produkty', 'mastsystem maszt teleskopowy kompozyt'],
    ['Certyfikaty i uprawnienia', 'Koncesja, NCAGE, AQAP 2110, ISO 9001, WSK', 'o-nas.html#certyfikaty', 'certyfikat koncesja ncage aqap iso wsk trace uprawnienia'],
    ['Materiały eksploatacyjne i zasilanie', 'Obsługa lotnisk, zaopatrzenie techniczne, źródła zasilania', 'materialy.html', 'odladzanie holowniki dzwignik fod boss moskit salkit rurociag zbiorniki akumulatory baterie lotnisko'],
    ['Bezpieczeństwo, ochrona i ratownictwo', 'OPBMR, wyposażenie ratownicze, fortyfikacje HESCO', 'bezpieczenstwo.html', 'opbmr sonics hesco bastion schron tratwa kamizelka kombinezon floodline powodz fortyfikacje survitec'],
    ['Symulatory szkoleniowe', 'Trenażery METS, MASS, ELGTR, system Argon', 'symulatory.html', 'symulator trenazer mets mass elgtr argon szkolenie ewakuacja'],
    ['Uzbrojenie i środki bojowe', 'Torpedy MU90/IMPACT', 'uzbrojenie.html', 'torpeda mu90 mu-90 uzbrojenie morskie'],
    ['Kontakt', 'Megmar Logistics & Consulting, Kutno', 'kontakt.html', 'kontakt adres telefon email kutno'],
    ['O nas', 'Grupa firm rodzinnych z Kutna, dostawy od 2003 roku', 'o-nas.html', 'o nas firma profil zespol historia'],
    ['Aktualności i wiedza', 'Poradniki doboru sprzętu i informacje z życia firmy', 'aktualnosci.html', 'aktualnosci blog poradniki wpisy wiedza'],
    ['SNR i NRR: jak czytać tłumienie ochronników słuchu', 'Poradnik', 'wpis.html', 'snr nrr tlumienie ochronniki sluchu poradnik wpis'],
    ['Fortyfikacje HESCO', 'Zestawy fortyfikacyjne, schrony, bariery', 'bezpieczenstwo.html#fortyfikacje', 'hesco bastion fortyfikacje schron bariery'],
    ['Torpedy MU90/IMPACT', 'Uzbrojenie morskie', 'uzbrojenie.html', 'torpedy torpeda mu90 mu-90'],
    ['Polityka prywatności', 'Dane osobowe i pliki cookies', 'polityka-prywatnosci.html', 'polityka prywatnosci cookies rodo dane'],
    ['Biblioteka komponentów i dostępność', 'Z czego budujemy stronę i jak ją sprawdzamy', 'komponenty.html', 'komponenty dostepnosc wcag kontrast klawiatura formularz']
  ];
  function norm(s) {
    return s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  var dlg = $('#search');
  if (dlg && dlg.showModal) {
    var input = $('input', dlg);
    var list = $('.results', dlg);
    var status = $('.status', dlg);
    var render = function () {
      var q = norm(input.value.trim());
      var hits = q ? INDEX.filter(function (r) { return norm(r[0] + ' ' + r[1] + ' ' + r[3]).indexOf(q) !== -1; }) : INDEX.slice(0, 5);
      list.innerHTML = '';
      hits.forEach(function (r) {
        var li = doc.createElement('li');
        var a = doc.createElement('a');
        a.href = r[2];
        var s = doc.createElement('strong'); s.textContent = r[0];
        var d = doc.createElement('span'); d.textContent = r[1];
        a.appendChild(s); a.appendChild(d); li.appendChild(a); list.appendChild(li);
      });
      status.textContent = q ? (hits.length ? 'Wyniki: ' + hits.length : 'Brak wyników. Spróbuj nazwy produktu albo marki.') : 'Podpowiedzi. Wpisz nazwę produktu, marki albo działu.';
    };
    $$('[data-open-search]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (drawer && drawer.classList.contains('open')) setDrawer(false);
        closeMega(false);
        input.value = ''; render(); dlg.showModal(); input.focus();
      });
    });
    input.addEventListener('input', render);
    $('form', dlg).addEventListener('submit', function (e) {
      e.preventDefault();
      var first = $('a', list); if (first) first.focus();
    });
    $('.close-search', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.results a')) dlg.close(); });
  }

  /* Wybor z listy z podmiana obrazu i opisu (platformy, wkladki) */
  $$('[data-picker]').forEach(function (root) {
    var buttons = $$('[data-pick]', root);
    var imgs = $$('[data-for]', root);
    var outs = $$('[data-out]', root);
    function pick(btn) {
      var key = btn.getAttribute('data-pick');
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      imgs.forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-for') === key); });
      outs.forEach(function (o) {
        o.textContent = btn.getAttribute('data-' + o.getAttribute('data-out'));
      });
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
  });

  /* Filtry marek na stronie dzialu */
  var filters = $$('.filters button');
  if (filters.length) {
    var items = $$('[data-brand]');
    var fstatus = $('.filter-status');
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-filter');
        filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var n = 0;
        items.forEach(function (it) {
          var show = key === 'all' || it.getAttribute('data-brand') === key;
          it.hidden = !show; if (show) { n++; it.classList.add('in'); }
        });
        if (fstatus) fstatus.textContent ='Liczba pozycji: ' + n + (key === 'all' ? ' (wszystkie)' : ' (' + b.textContent.trim() + ')');
      });
    });
  }

  /* Akordeon: jedno pytanie otwarte naraz (zapas dla przegladarek bez details[name]) */
  $$('details.faq').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      $$('details.faq[name="' + d.getAttribute('name') + '"]').forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* Formularz: wstepne wypelnienie z adresu, np. kontakt.html?produkt=INVISIO+T30 */
  (function () {
    var q = new URLSearchParams(location.search), prod = q.get('produkt');
    var msg = doc.getElementById('f-msg'), topic = doc.getElementById('f-topic');
    if (prod && msg && !msg.value) msg.value = 'Dotyczy: ' + prod.slice(0, 120) + '. ';
  })();

  /* Formularz: walidacja przy polu, fokus na pierwszym bledzie */
  $$('form[data-validate]').forEach(function (form) {
    var summary = $('.summary', form);
    function check(field) {
      var el = $('input, select, textarea', field);
      var err = $('.err', field);
      if (!el || !err) return true;
      var ok = true;
      var v = (el.type === 'checkbox') ? el.checked : el.value.trim();
      if (el.required && !v) ok = false;
      if (ok && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) ok = false;
      el.setAttribute('aria-invalid', String(!ok));
      err.classList.toggle('on', !ok);
      var ids = (el.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== err.id; });
      if (!ok) ids.push(err.id);
      if (ids.length) { el.setAttribute('aria-describedby', ids.join(' ')); } else { el.removeAttribute('aria-describedby'); }
      return ok;
    }
    $$('.field', form).forEach(function (f) {
      var el = $('input, select, textarea', f);
      /* Blad znika podczas poprawiania pola, a nie przy wyjsciu z niego: uklad nie przeskakuje w chwili klikniecia Wyslij */
      if (el) ['input', 'change'].forEach(function (ev) { el.addEventListener(ev, function () { if (el.getAttribute('aria-invalid') === 'true') check(f); }); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('.field', form).filter(function (f) { return !check(f); });
      if (bad.length) {
        summary.className = 'summary bad';
        summary.textContent = 'Pola do poprawy: ' + bad.length + '. Kursor jest w pierwszym z nich.';
        $('input, select, textarea', bad[0]).focus();
        return;
      }
      if (form.getAttribute('data-next')) { window.location.href = form.getAttribute('data-next'); return; }
      summary.className = 'summary ok';
      summary.textContent = form.getAttribute('data-ok') || 'Dziękujemy. To wersja demonstracyjna, więc wiadomość nie została wysłana. Na gotowej stronie zapytanie trafi do zespołu Megmar.';
      form.reset();
      summary.focus();
    });
  });
})();
