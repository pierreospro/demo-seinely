
/* Tranché — bascule midi / brunch + état ouvert/fermé. */
(function () {
  var brut = document.getElementById('horaires-json');
  var H = brut ? JSON.parse(brut.textContent) : {};

  /* ---- bascule ------------------------------------------------------- */
  var onglets = [].slice.call(document.querySelectorAll('[role="tab"]'));
  var panneaux = [].slice.call(document.querySelectorAll('[role="tabpanel"]'));

  function choisir(id, focus) {
    onglets.forEach(function (o) {
      var on = o.getAttribute('aria-controls') === id;
      o.setAttribute('aria-selected', on ? 'true' : 'false');
      o.tabIndex = on ? 0 : -1;
      if (on && focus) o.focus();
    });
    panneaux.forEach(function (p) {
      var on = p.id === id;
      p.classList.toggle('actif', on);
      p.hidden = !on;
    });
  }
  onglets.forEach(function (o, i) {
    o.addEventListener('click', function () { choisir(o.getAttribute('aria-controls'), false); });
    o.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = (i + d + onglets.length) % onglets.length;
      choisir(onglets[n].getAttribute('aria-controls'), true);
    });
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
    var v = ((m % 1440) + 1440) % 1440;
    var h = Math.floor(v / 60), r = v % 60;
    return h + 'h' + (r ? (r < 10 ? '0' + r : r) : '');
  }
  var n = maintenant(), creneau = null, ouverture = null;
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
  var info = document.getElementById('etat-texte');
  if (info) {
    if (creneau) info.textContent = 'Ouvert jusqu’à ' + hh(creneau[1]) + '.';
    else if (ouverture) {
      var q = ouverture.dans === 0 ? 'aujourd’hui' : ouverture.dans === 1 ? 'demain'
            : 'dans ' + ouverture.dans + ' jours';
      info.textContent = 'Fermé — ouverture ' + q + ' à ' + hh(ouverture.a) + '.';
    }
  }
  var ligne = document.querySelector('table.h tr[data-jour="' + n.jour + '"]');
  if (ligne) ligne.classList.add('aujourdhui');
})();
