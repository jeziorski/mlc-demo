/* WM Zgody 1.10.0: okno na srodku (opcja, domyslnie wylaczona). Wczytywany tylko przy wlaczonej opcji, po wm-zgody.js.
   Widocznosc banera zmienia wm-zgody.js (atrybut hidden); ten modul ja obserwuje: przy pokazaniu blokuje przewijanie i reszte strony (inert),
   przenosi fokus do okna i trzyma go w oknie (Tab, Shift+Tab); po ukryciu przywraca strone i fokus. Esc obsluguje wm-zgody.js (bez decyzji nie zamyka). */
(function () {
  var cfg = window.wmZgodyCfg || {};
  // wlasciwosci dokumentu z prototypu (element w tresci z id np. querySelector albo body nie przeslania ich), jak w wm-zgody.js
  function nat(n) { for (var p = Object.getPrototypeOf(document), d; p; p = Object.getPrototypeOf(p)) if ((d = Object.getOwnPropertyDescriptor(p, n))) return d; return { value: document[n] }; }
  function dw(n) { var d = nat(n); return d.get ? d.get.call(document) : d.value; }
  var qs = function (s) { return nat('querySelector').value.call(document, s); };
  var sluchaj = function (t, f) { nat('addEventListener').value.call(document, t, f, true); };
  var ban = cfg.b ? qs('[data-wmz-b="' + cfg.b + '"]') : null;
  if (!ban || !window.MutationObserver) return;
  var html = dw('documentElement'), otwarte = false, wyl = [], przed = null;
  // elementy, na ktore trafia Tab: widoczne i aktywne
  function cele() {
    var l = ban.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])'), w = [];
    for (var i = 0; i < l.length; i++) if (!l[i].disabled && l[i].getClientRects().length) w.push(l[i]);
    return w;
  }
  function wnetrze(e) { return !!e && ban.contains(e); }
  function pokaz() {
    if (otwarte) return;
    otwarte = true;
    html.classList.add('wmz-blok');
    // reszta strony niedostepna: rodzenstwo banera i jego przodkow do body (bez wezlow juz nieaktywnych, te zostaja jak byly)
    for (var e = ban; e && e.parentElement && e !== dw('body'); e = e.parentElement) {
      for (var c = e.parentElement.firstElementChild; c; c = c.nextElementSibling) {
        if (c !== e && !c.hasAttribute('inert') && !/^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE)$/.test(c.tagName)) { c.setAttribute('inert', ''); wyl.push(c); }
      }
    }
    // fokus do okna (kontener bez obwodki); ponowne otwarcie ustawien ustawia fokus na kategorii wewnatrz okna i ten zostaje
    if (!wnetrze(dw('activeElement'))) ban.focus({ preventScroll: true });
  }
  function ukryj() {
    if (!otwarte) return;
    otwarte = false;
    html.classList.remove('wmz-blok');
    for (var i = 0; i < wyl.length; i++) wyl[i].removeAttribute('inert');
    wyl = [];
    // wm-zgody.js oddaje fokus jeszcze przy nieaktywnej stronie: po przywroceniu fokus na element, ktory otworzyl okno, albo na ikone ustawien
    var a = dw('activeElement');
    if (!a || a === dw('body') || wnetrze(a)) {
      var c = przed && przed.isConnected && !wnetrze(przed) ? przed : qs('.wm-zgody-ikona');
      if (c && !c.hidden) c.focus();
    }
  }
  function stan() { if (!ban.hidden && !html.classList.contains('wmz-ok')) pokaz(); else ukryj(); }
  // ostatni fokus poza oknem (link „Ustawienia cookies”, ikona); przy otwartym oknie fokus poza nim wraca do okna (przegladarki bez inert)
  sluchaj('focusin', function (e) {
    if (!otwarte) { if (!wnetrze(e.target)) przed = e.target; return; }
    if (!wnetrze(e.target)) ban.focus({ preventScroll: true });
  });
  sluchaj('keydown', function (e) {
    if (!otwarte || e.key !== 'Tab') return;
    var l = cele(), a = dw('activeElement');
    if (!l.length) { e.preventDefault(); ban.focus(); return; }
    var p = l[0], k = l[l.length - 1];
    if (e.shiftKey ? (a === p || a === ban || !wnetrze(a)) : (a === k || !wnetrze(a))) { e.preventDefault(); (e.shiftKey ? k : p).focus(); }
  });
  new MutationObserver(stan).observe(ban, { attributes: true, attributeFilter: ['hidden'] });
  stan();
})();
