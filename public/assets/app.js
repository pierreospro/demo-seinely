
/* La puce ouvert/fermé, la case du jour et le curseur de la frise.
   Tout se calcule en Europe/Paris depuis la table #horaires-json : aucune heure
   n'est écrite deux fois dans le fichier. Aucun nom de maison ici — ce fichier
   part en clair, la porte ne protège que index.html. */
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
    return r ? h + 'h' + (r < 10 ? '0' + r : r) : h + 'h';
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
      puce.classList.remove('ouvert');
      puceTxt.textContent = prochain.dans === 0
        ? 'Fermé — ouvre à ' + hh(prochain.a)
        : 'Fermé — ouvre ' + JOURS[(n.jour + prochain.dans) % 7] + ' à ' + hh(prochain.a);
    } else {
      puce.classList.remove('ouvert');
      puceTxt.textContent = 'Fermé';
    }
  }

  /* ---- le curseur de la frise ----------------------------------------- */
  var piste = document.querySelector('.frise-piste');
  var curseur = document.getElementById('curseur');
  var debut = piste ? parseFloat(piste.getAttribute('data-debut')) : NaN;
  var fin = piste ? parseFloat(piste.getAttribute('data-fin')) : NaN;
  var noteCurseur = document.getElementById('curseur-note');
  if (curseur && piste && creneau && !isNaN(debut) && !isNaN(fin) && fin > debut) {
    var pct = Math.max(0, Math.min(100, (n.min - debut) / (fin - debut) * 100));
    curseur.style.left = pct.toFixed(2) + '%';
    curseur.classList.add('on');
    if (noteCurseur) {
      noteCurseur.textContent = 'Le trait marque l’heure qu’il est à Paris : ' +
        hh(n.min) + '.';
    }
  }

  /* ---- la case du jour, dans le tableau des sept jours ----------------- */
  var ligne = document.querySelector('.tableau--jours tr[data-jour="' + n.jour + '"]');
  if (ligne) {
    ligne.classList.add('ici');
    ligne.setAttribute('aria-current', 'date');
  }
  var caseMaison = document.querySelector('.tableau--voisins tr[data-maison]');
  if (caseMaison) caseMaison.classList.add('ici');
})();
