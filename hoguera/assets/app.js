
/* Hoguera — frise de la nuit (phase courante), état ouvert/fermé. */
(function () {
  var brut = document.getElementById('horaires-json');
  var H = brut ? JSON.parse(brut.textContent) : {};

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
    var v = ((m % 1440) + 1440) % 1440;
    var h = Math.floor(v / 60), r = v % 60;
    if (h === 0 && r === 0) return 'minuit';
    return h + 'h' + (r ? (r < 10 ? '0' + r : r) : '');
  }

  var n = maintenant();
  var creneau = null, ouverture = null, jourSlots = H[String(n.jour)] || [];

  [0, -1].forEach(function (d) {
    (H[String((n.jour + d + 7) % 7)] || []).forEach(function (s) {
      var a = s[0] + d * 1440, b = s[1] + d * 1440;
      if (n.min >= a && n.min < b) creneau = [a, b];
    });
  });
  if (!creneau) {
    for (var d = 0; d < 8 && !ouverture; d++) {
      var slots = H[String((n.jour + d) % 7)] || [];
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

  /* ---- frise : la phase courante ------------------------------------- */
  var temps = [].slice.call(document.querySelectorAll('.temps'));
  var marque = document.getElementById('frise-maintenant');

  if (creneau && temps.length === 5) {
    var debut = creneau[0], fin = creneau[1];
    var f = (n.min - debut) / Math.max(60, fin - debut);
    var bornes = [0.12, 0.34, 0.62, 0.86];
    var idx = 0;
    while (idx < bornes.length && f >= bornes[idx]) idx += 1;
    temps[idx].classList.add('actif');
    if (marque) marque.textContent = 'Il est ' + hh(n.min) + ' — ' + temps[idx].querySelector('h3').textContent;
  } else if (marque) {
    if (ouverture) {
      var q = ouverture.dans === 0 ? 'aujourd’hui' : ouverture.dans === 1 ? 'demain'
            : 'dans ' + ouverture.dans + ' jours';
      marque.textContent = 'Fermé — on rallume ' + q + ' à ' + hh(ouverture.a);
    } else {
      marque.textContent = 'Fermé';
    }
  }

  /* ---- ligne du jour -------------------------------------------------- */
  var ligne = document.querySelector('table.h tr[data-jour="' + n.jour + '"]');
  if (ligne) ligne.classList.add('aujourdhui');

  /* ---- informations pratiques du soir --------------------------------- */
  var info = document.getElementById('etat-texte');
  if (info && creneau) info.textContent = 'Service jusqu’à ' + hh(creneau[1]) + '.';
  else if (info && ouverture) {
    info.textContent = 'Fermé — ouverture ' +
      (ouverture.dans === 1 ? 'demain' : ouverture.dans ? 'dans ' + ouverture.dans + ' jours'
        : 'aujourd’hui') + ' à ' + hh(ouverture.a) + '.';
  }
})();
