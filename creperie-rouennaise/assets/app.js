
/* La Crêperie Rouennaise — onglets de carte + état ouvert/fermé (Europe/Paris). */
(function () {
  var brut = document.getElementById('horaires-json');
  var H = brut ? JSON.parse(brut.textContent) : {};

  /* ---- onglets ------------------------------------------------------- */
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
    var j = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    return { jour: j, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function hh(m) {
    var h = Math.floor(m / 60), r = m % 60;
    return (h >= 24 ? (h - 24) + 'h' : h + 'h') + (r ? (r < 10 ? '0' + r : r) : '');
  }

  var n = maintenant();
  var creneau = null, ouverture = null, j = 0;
  /* aujourd’hui, puis la veille (service qui dépasse minuit) */
  [0, -1].forEach(function (delta) {
    var jour = (n.jour + delta + 7) % 7;
    (H[String(jour)] || []).forEach(function (s) {
      var a = s[0] + delta * 1440, b = s[1] + delta * 1440;
      if (n.min >= a && n.min < b) creneau = [a, b];
    });
  });
  if (!creneau) {
    for (j = 0; j < 8 && !ouverture; j++) {
      var jour = (n.jour + j) % 7;
      (H[String(jour)] || []).forEach(function (s) {
        if (!ouverture && (j > 0 || s[0] > n.min)) ouverture = { dans: j, a: s[0] };
      });
    }
  }

  var badge = document.getElementById('statut');
  var txt = badge && badge.querySelector('.statut-txt');
  var detail = document.getElementById('ardoise-etat');
  if (badge) {
    badge.classList.toggle('ouvert', !!creneau);
    if (txt) txt.textContent = creneau ? 'Ouvert' : 'Fermé';
  }
  if (detail) {
    if (creneau) {
      detail.innerHTML = 'Service en cours, jusqu’à <b>' + hh(creneau[1]) + '</b>.';
    } else if (ouverture) {
      var quand = ouverture.dans === 0 ? 'aujourd’hui' : ouverture.dans === 1 ? 'demain'
                 : 'dans ' + ouverture.dans + ' jours';
      detail.innerHTML = 'Fermé — réouverture <b>' + quand + ' à ' + hh(ouverture.a) + '</b>.';
    }
  }

  var ligne = document.querySelector('table.h tr[data-jour="' + n.jour + '"]');
  if (ligne) ligne.classList.add('aujourdhui');
})();
