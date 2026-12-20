
/* La puce ouvert/fermé, la case du jour, et la révélation des sections.
   Tout se calcule en Europe/Paris depuis la table #horaires-json : aucune heure
   n'est écrite deux fois dans le fichier. Aucun nom de maison ici — ce fichier
   part en clair, la porte ne protège que index.html. */
(function () {
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  function hh(m) {
    return ('0' + Math.floor(m / 60)).slice(-2) + 'h' + (m % 60 ? ('0' + (m % 60)).slice(-2) : '');
  }

  var table = document.getElementById('horaires-json');
  if (!table) return;
  var H = JSON.parse(table.textContent);

  // Heure de Paris, quel que soit le fuseau du visiteur.
  var parts = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit',
    weekday: 'long', hour12: false
  }).formatToParts(new Date());
  var now = {};
  parts.forEach(function (p) { now[p.type] = p.value; });
  var jour = JOURS.indexOf(String(now.weekday || '').toLowerCase());
  if (jour < 0) jour = new Date().getDay();
  var min = (parseInt(now.hour, 10) % 24) * 60 + parseInt(now.minute, 10);

  // Créneau courant et prochaine ouverture, à partir de la table.
  var creneau = null, prochain = null, i, d, s;
  for (i = 0; i < 8; i++) {
    d = (jour + i) % 7;
    s = H[d];
    if (!s || !s.length) continue;
    for (var k = 0; k < s.length; k++) {
      if (i === 0 && min >= s[k][0] && min < s[k][1]) creneau = s[k];
      if (!prochain && (i > 0 || s[k][0] > min)) prochain = { dans: i, a: s[k][0] };
    }
  }

  var puce = document.getElementById('statut');
  if (puce) {
    var txt = puce.querySelector('.puce-txt');
    if (creneau) {
      puce.classList.add('ouvert');
      txt.textContent = 'Ouvert — ferme à ' + hh(creneau[1]);
    } else if (prochain) {
      puce.classList.remove('ouvert');
      txt.textContent = prochain.dans === 0
        ? 'Fermé — ouvre à ' + hh(prochain.a)
        : 'Fermé — ouvre ' + JOURS[(jour + prochain.dans) % 7] + ' à ' + hh(prochain.a);
    } else {
      puce.classList.remove('ouvert');
      txt.textContent = 'Fermé';
    }
  }

  var ligne = document.querySelector('.tableau--jours tr[data-jour="' + jour + '"]');
  if (ligne) {
    ligne.classList.add('ici');
    ligne.setAttribute('aria-current', 'date');
  }
})();

/* Révélation : un seul observateur, jamais au-dessus du premier écran,
   `unobserve` après passage. Coupée par prefers-reduced-motion (CSS). */
(function () {
  var cibles = document.querySelectorAll('.bloc h2, .bloc .eyebrow, .lignes li, .ph, .citation');
  if (!cibles.length) return;
  cibles.forEach(function (el) { el.classList.add('apparait'); });
  if (!('IntersectionObserver' in window)) {
    cibles.forEach(function (el) { el.classList.add('vu'); });
    return;
  }
  var io = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  cibles.forEach(function (el) {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.9) io.observe(el);
    else el.classList.add('vu');
  });
})();
