
/* Nanakô — filtre origine + bascule végétarien (combinables) + état ouvert/fermé. */
(function () {
  var brut = document.getElementById('horaires-json');
  var H = brut ? JSON.parse(brut.textContent) : {};

  /* ---- carte --------------------------------------------------------- */
  var plats = [].slice.call(document.querySelectorAll('.plat'));
  var parOrigine = [].slice.call(document.querySelectorAll('.filtre[data-origine]'));
  var vege = document.getElementById('filtre-vege');
  var compteur = document.getElementById('compteur');
  var reinit = document.getElementById('reinit');
  var origine = 'tout';

  function appliquer() {
    var seuleVege = vege && vege.getAttribute('aria-pressed') === 'true';
    var n = 0;
    plats.forEach(function (p) {
      var okOrigine = origine === 'tout' || p.dataset.origine === origine;
      var okVege = !seuleVege || p.dataset.vege === '1';
      var visible = okOrigine && okVege;
      p.hidden = !visible;
      if (visible) n += 1;
    });
    if (compteur) {
      var total = plats.length;
      compteur.textContent = n + ' plat' + (n > 1 ? 's' : '') + ' affiché' + (n > 1 ? 's' : '')
        + ' sur ' + total;
    }
  }
  parOrigine.forEach(function (b) {
    b.addEventListener('click', function () {
      origine = b.dataset.origine;
      parOrigine.forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      appliquer();
    });
  });
  if (vege) {
    vege.addEventListener('click', function () {
      vege.setAttribute('aria-pressed',
        vege.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      appliquer();
    });
  }
  if (reinit) {
    reinit.addEventListener('click', function () {
      origine = 'tout';
      parOrigine.forEach(function (x) {
        x.setAttribute('aria-pressed', x.dataset.origine === 'tout' ? 'true' : 'false');
      });
      if (vege) vege.setAttribute('aria-pressed', 'false');
      appliquer();
      var c = document.getElementById('carte');
      if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }
  appliquer();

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
    if (creneau) info.textContent = 'Ouvert · jusqu’à ' + hh(creneau[1]);
    else if (ouverture) {
      var q = ouverture.dans === 0 ? 'aujourd’hui' : ouverture.dans === 1 ? 'demain'
            : 'dans ' + ouverture.dans + ' jours';
      info.textContent = 'Fermé · ouvre ' + q + ' à ' + hh(ouverture.a);
    }
  }
  var ligne = document.querySelector('table.h tr[data-jour="' + n.jour + '"]');
  if (ligne) ligne.classList.add('aujourdhui');
})();
