/* Simulateur d'aides à l'achat d'un vélo — Métropole Rouen Normandie + État.
   Aucun crédit ici : on calcule des subventions, telles que publiées par la Métropole.
   Barèmes : règlement des aides à l'achat de vélos, version du 15 mai 2026 ;
             aide ZFE-m personnes physiques (fiche 2026) ;
             État : plus aucune aide à l'achat depuis le 14 février 2025. */
(function () {
  var priceEl = document.getElementById('aid-price');
  if (!priceEl) return;

  var TYPES = {
    vae:      { cap: 4000,  lowPct: .50, lowCap: 500,  highPct: .30, highCap: 300,  zfe: true,  love: true  },
    cargo:    { cap: 9000,  lowPct: .50, lowCap: 1000, highPct: .30, highCap: 600,  zfe: true,  love: true  },
    pmr:      { cap: 11000, lowPct: .50, lowCap: 1500, highPct: .30, highCap: 800,  zfe: false, love: false },
    remorque: { cap: 1250,  lowPct: .50, lowCap: 250,  highPct: .30, highCap: 150,  zfe: false, love: false }
  };
  /* Aide ZFE-m (VAE / vélo cargo), par part fiscale :
     jusqu'à 7 100 € · 7 101–15 400 € · 15 401–22 000 € · au-delà */
  var ZFE = [1000, 750, 500, 0];
  var FMD_MAX = 700;

  var state = { type: 'vae', rfr: 1, lovelo: true, rebut: false, zone: true, fmd: 0 };

  var el = {
    priceOut: document.getElementById('aid-price-out'),
    big:      document.getElementById('aid-total'),
    sub:      document.getElementById('aid-sub'),
    achat:    document.getElementById('aid-row-achat'),
    zfe:      document.getElementById('aid-row-zfe'),
    fmd:      document.getElementById('aid-row-fmd'),
    reste:    document.getElementById('aid-reste'),
    why:      document.getElementById('aid-why'),
    fmdOut:   document.getElementById('aid-fmd-out'),
    fmdRange: document.getElementById('aid-fmd-range'),
    zfeField: document.getElementById('aid-zfe-field')
  };

  function eur(n) {
    return Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0') + '\u00a0€';
  }

  function render() {
    var price = Math.max(0, parseInt(priceEl.value, 10) || 0);
    var t = TYPES[state.type];
    var low = state.rfr <= 1;   /* seuil de ressources de l'aide à l'achat : 15 400 € par part */

    /* --- Métropole : aide à l'achat --- */
    var achat = 0, why = '';
    if (t.love && !state.lovelo) {
      why = 'Sans abonnement Lovélo location longue durée de plus d\u2019un mois, l\u2019aide à l\u2019achat tombe à zéro. C\u2019est la condition qui bloque le plus de dossiers.';
    } else if (price >= t.cap) {
      why = 'Le règlement exclut les vélos de ' + eur(t.cap) + ' et plus : au-dessus, aucune aide à l\u2019achat.';
    } else {
      achat = Math.min(price * (low ? t.lowPct : t.highPct), low ? t.lowCap : t.highCap);
    }

    /* --- Métropole : véhicule polluant mis au rebut (ZFE-m) --- */
    var zfe = 0;
    if (state.rebut && t.zfe) {
      zfe = ZFE[state.rfr] * (state.zone ? 1.25 : 1);
      zfe = Math.min(zfe, price * 0.8);   /* cumul plafonné à 80 % du prix du véhicule */
      if (zfe > 0) why = '';
    }

    /* --- les deux aides métropolitaines ne se cumulent pas --- */
    var metro = Math.max(achat, zfe);
    var fmd = Math.min(state.fmd, FMD_MAX);
    var total = metro + fmd;
    var reste = Math.max(0, price - total);

    el.big.textContent = '+' + eur(total);
    el.sub.textContent = price
      ? 'sur un vélo à ' + eur(price) + ' · reste à payer ' + eur(reste)
      : 'indiquez le prix du vélo';
    el.achat.textContent = achat ? eur(achat) : '0\u00a0€';
    el.achat.parentNode.className = (achat > 0 && achat >= zfe) ? 'is-on' : '';
    el.zfe.textContent = zfe ? eur(zfe) : '—';
    el.zfe.parentNode.className = (zfe > achat) ? 'is-on' : '';
    el.fmd.textContent = fmd ? eur(fmd) : '0\u00a0€';
    el.reste.textContent = eur(reste);
    el.priceOut.textContent = eur(price);
    el.fmdOut.textContent = eur(fmd);
    el.why.textContent = why || (zfe > achat
      ? 'C\u2019est l\u2019aide « véhicule au rebut » qui est retenue : elle n\u2019est pas cumulable avec l\u2019aide à l\u2019achat. Versée après la destruction du véhicule et l\u2019achat du vélo.'
      : metro > 0
        ? 'Versée par la Métropole après l\u2019achat, sur facture acquittée. Une seule demande tous les cinq ans.'
        : 'Aucune aide métropolitaine dans cette situation.');
    el.why.className = 'sim__hint' + (why ? ' is-warn' : '');

    if (el.zfeField) el.zfeField.hidden = !(t.zfe && state.rebut);

    press('.sim__chip[data-type]', function (b) { return b.dataset.type === state.type; });
    press('.sim__chip[data-rfr]', function (b) { return +b.dataset.rfr === state.rfr; });
    press('.sim__chip[data-lovelo]', function (b) { return (b.dataset.lovelo === '1') === state.lovelo; });
    press('.sim__chip[data-rebut]', function (b) { return (b.dataset.rebut === '1') === state.rebut; });
    press('.sim__chip[data-zone]', function (b) { return (b.dataset.zone === '1') === state.zone; });
    press('.sim__chip[data-price]', function (b) { return +b.dataset.price === price; });
  }

  function press(sel, test) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (b) {
      b.setAttribute('aria-pressed', String(test(b)));
    });
  }

  function on(sel, apply) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (b) {
      b.addEventListener('click', function () { apply(b); render(); });
    });
  }

  priceEl.addEventListener('input', render);
  if (el.fmdRange) el.fmdRange.addEventListener('input', function () {
    state.fmd = parseInt(el.fmdRange.value, 10) || 0;
    render();
  });

  on('.sim__chip[data-type]', function (b) { state.type = b.dataset.type; });
  on('.sim__chip[data-rfr]', function (b) { state.rfr = +b.dataset.rfr; });
  on('.sim__chip[data-lovelo]', function (b) { state.lovelo = b.dataset.lovelo === '1'; });
  on('.sim__chip[data-rebut]', function (b) { state.rebut = b.dataset.rebut === '1'; });
  on('.sim__chip[data-zone]', function (b) { state.zone = b.dataset.zone === '1'; });
  on('.sim__chip[data-price]', function (b) { priceEl.value = b.dataset.price; });

  render();
})();
