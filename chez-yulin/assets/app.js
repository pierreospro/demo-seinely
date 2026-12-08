
/* Chez Yulin — filtres de carte (rangées de colonnes) + état ouvert/fermé. */
(function () {
  var brut = document.getElementById('horaires-json');
  var H = brut ? JSON.parse(brut.textContent) : {};

  /* ---- filtres ------------------------------------------------------- */
  var boutons = [].slice.call(document.querySelectorAll('.filtre'));
  var cols = [].slice.call(document.querySelectorAll('.col'));
  var compteur = document.getElementById('compteur');
  var total = 0;
  cols.forEach(function (c) { total += c.querySelectorAll('li').length; });

  function filtrer(cat) {
    var n = 0;
    boutons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.filtre === cat ? 'true' : 'false');
    });
    cols.forEach(function (c) {
      var montre = cat === 'tout' || c.dataset.cat === cat;
      c.hidden = !montre;
      if (montre) n += c.querySelectorAll('li').length;
    });
    if (compteur) {
      compteur.textContent = cat === 'tout'
        ? total + ' plats sur la carte'
        : n + (n > 1 ? ' plats affichés' : ' plat affiché');
    }
  }
  boutons.forEach(function (b) {
    b.addEventListener('click', function () { filtrer(b.dataset.filtre); });
  });

  /* ---- ouvert / fermé ------------------------------------------------ */
  function maintenant() {
    var p = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris', hour12: false, weekday: 'short',
      hour: '2-digit', minute: '2-digit'
    }).formatToParts(new Date());
    var o = {};
    p.forEach(function (x) { o[x.type] = x.value; });
    return {
      jour: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday],
      min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10)
    };
  }
  function hh(m) {
    var h = ((m % 1440) + 1440) % 1440;
    return Math.floor(h / 60) + 'h' + (h % 60 ? (h % 60 < 10 ? '0' + h % 60 : h % 60) : '');
  }
  var n = maintenant();
  var creneau = null, ouverture = null;

  [0, -1].forEach(function (d) {
    (H[String((n.jour + d + 7) % 7)] || []).forEach(function (s) {
      var a = s[0] + d * 1440, b = s[1] + d * 1440;
      if (n.min >= a && n.min < b) creneau = [a, b];
    });
  });
  if (!creneau) {
    for (var d = 0; d < 8 && !ouverture; d++) {
      var jour = (n.jour + d) % 7;
      var slots = H[String(jour)] || [];
      for (var i = 0; i < slots.length; i++) {
        if (d > 0 || slots[i][0] > n.min) { ouverture = { dans: d, a: slots[i][0] }; break; }
      }
    }
  }

  var badge = document.getElementById('statut');
  var txt = badge && badge.querySelector('.statut-txt');
  if (badge) {
    badge.classList.toggle('ouvert', !!creneau);
    if (txt) txt.textContent = creneau ? 'Ouvert' : 'Fermé';
  }
  var info = document.getElementById('etat-texte');
  if (info) {
    if (creneau) {
      info.textContent = 'Service en cours — jusqu’à ' + hh(creneau[1]) + '.';
    } else if (ouverture) {
      var q = ouverture.dans === 0 ? 'aujourd’hui' : ouverture.dans === 1 ? 'demain'
            : 'dans ' + ouverture.dans + ' jours';
      info.textContent = 'Fermé — ouverture ' + q + ' à ' + hh(ouverture.a) + '.';
    }
  }
  var ligne = document.querySelector('table.h tr[data-jour="' + n.jour + '"]');
  if (ligne) ligne.classList.add('aujourdhui');

  filtrer('tout');
})();
