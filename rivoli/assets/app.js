
/* La puce ouvert/fermé, le curseur de la frise et la case du jour.
   Tout est calculé en Europe/Paris depuis la table #horaires-json : aucune heure
   n'est écrite deux fois. La puce est aussi le témoin du rejeu des sept jours.
   Pas de nom de maison ici : ce fichier part en clair, la porte ne protège que
   index.html. */
(function () {
  var brut = document.getElementById('horaires-json');
  var H = brut ? JSON.parse(brut.textContent) : {};
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  function creneaux(j) { return H[String(j)] || []; }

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
    return r ? h + ' h ' + (r < 10 ? '0' + r : r) : h + ' h';
  }

  var n = maintenant();

  /* Créneau en cours : celui du jour, ou celui de la veille s'il passe minuit. */
  var creneau = null;
  [0, -1].forEach(function (d) {
    creneaux((n.jour + d + 7) % 7).forEach(function (s) {
      var a = s[0] + d * 1440, b = s[1] + d * 1440;
      if (n.min >= a && n.min < b) creneau = [a, b];
    });
  });

  /* Prochaine ouverture, cherchée sur huit jours. */
  var prochain = null;
  for (var d = 0; d < 8 && !prochain; d++) {
    var slots = creneaux((n.jour + d) % 7);
    for (var i = 0; i < slots.length; i++) {
      if (d > 0 || slots[i][0] > n.min) { prochain = { dans: d, a: slots[i][0] }; break; }
    }
  }

  /* ---- la puce --------------------------------------------------------- */
  var puce = document.getElementById('statut');
  var puceTxt = puce && puce.querySelector('.puce-txt');
  if (puce && puceTxt) {
    if (creneau) {
      puce.classList.add('ouvert');
      puceTxt.textContent = 'Ouvert — ferme à ' + hh(creneau[1]);
    } else if (prochain) {
      puceTxt.textContent = prochain.dans === 0
        ? 'Fermé — ouvre à ' + hh(prochain.a)
        : 'Fermé — ouvre ' + JOURS[(n.jour + prochain.dans) % 7] + ' à ' + hh(prochain.a);
    } else {
      puceTxt.textContent = 'Fermé';
    }
  }

  /* ---- le curseur de la frise ------------------------------------------ */
  var ref = creneaux(1)[0] || [480, 1260];
  var duree = ref[1] - ref[0];
  var curseur = document.getElementById('curseur');
  var etat = document.getElementById('journee-etat');

  if (curseur && creneau) {
    var pct = Math.max(0, Math.min(100, (n.min - creneau[0]) / duree * 100));
    curseur.style.left = pct.toFixed(2) + '%';
    curseur.classList.add('on');
  }
  if (etat) {
    if (creneau) {
      etat.textContent = 'Il est ' + hh(n.min) + ' : ' + (n.min - creneau[0]) +
        ' minutes après l’ouverture, ' + (creneau[1] - n.min) + ' avant la fermeture.';
    } else if (prochain) {
      etat.textContent = 'La maison est fermée — la journée reprend ' +
        (prochain.dans === 0 ? 'ce matin' : JOURS[(n.jour + prochain.dans) % 7]) +
        ' à ' + hh(prochain.a) + '.';
    }
  }

  /* ---- la case du jour -------------------------------------------------- */
  var caseJour = document.querySelector('.case[data-jour="' + n.jour + '"]');
  if (caseJour) caseJour.classList.add('ici');
})();
