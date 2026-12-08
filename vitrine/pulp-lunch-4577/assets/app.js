
(function () {
  var el = document.getElementById('horaires-json');
  var H = el ? JSON.parse(el.textContent) : {};
  function now() {
    var p = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris', hour12: false, weekday: 'short',
      hour: '2-digit', minute: '2-digit'
    }).formatToParts(new Date());
    var o = {};
    p.forEach(function (x) { o[x.type] = x.value; });
    var j = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    return { jour: j, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  var n = now(), creneau = null, ouverture = null, j;
  [0, -1].forEach(function (d) {
    var jour = (n.jour + d + 7) % 7;
    (H[String(jour)] || []).forEach(function (s) {
      var a = s[0] + d * 1440, b = s[1] + d * 1440;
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
  var b = document.getElementById('statut');
  if (b) {
    b.classList.toggle('ouvert', !!creneau);
    var tx = b.querySelector('.statut-txt');
    if (tx) tx.textContent = creneau ? 'Ouvert' : 'Fermé';
  }
  var d = document.getElementById('etat');
  if (d) {
    if (creneau) d.textContent = 'Service en cours';
    else if (ouverture) d.textContent = 'Réouverture ' +
      (ouverture.dans === 0 ? 'aujourd’hui' : ouverture.dans === 1 ? 'demain' : 'dans ' + ouverture.dans + ' jours');
  }
  var ligne = document.querySelector('table.h tr[data-jour="' + n.jour + '"]');
  if (ligne) ligne.classList.add('aujourdhui');
})();
