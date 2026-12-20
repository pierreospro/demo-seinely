
/* Suzette — état d'ouverture (horaires réels, Europe/Paris), jour courant,
   et une seule révélation de section. Aucune dépendance, < 4 Ko. */
(function () {
  'use strict';
  window.__errs = [];
  window.addEventListener('error', function (e) {
    window.__errs.push(String((e && e.message) || 'error'));
  });

  var H = {};
  try { H = JSON.parse(document.getElementById('horaires-json').textContent); } catch (e) {}

  // Heure locale de Rouen, quel que soit le fuseau du visiteur.
  function paris() {
    var d = new Date();
    var f = new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(d);
    var o = {};
    f.forEach(function (p) { o[p.type] = p.value; });
    var jours = { dim: 0, lun: 1, mar: 2, mer: 3, jeu: 4, ven: 5, sam: 6 };
    var j = jours[(o.weekday || '').toLowerCase().slice(0, 3)];
    return { day: (j === undefined ? d.getDay() : j), h: +o.hour * 60 + +o.minute };
  }

  function hh(m) { return Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : ''); }

  function etat() {
    var now = paris();
    var plages = H[String(now.day)] || [];
    for (var i = 0; i < plages.length; i++) {
      if (now.h >= plages[i][0] && now.h < plages[i][1]) {
        return { o: true, t: 'Ouvert · jusqu’à ' + hh(plages[i][1]) };
      }
    }
    for (var k = 0; k < plages.length; k++) {
      if (now.h < plages[k][0]) return { o: false, t: 'Fermé · ouvre à ' + hh(plages[k][0]) };
    }
    var noms = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    for (var d = 1; d <= 7; d++) {
      var p = H[String((now.day + d) % 7)] || [];
      if (p.length) {
        return { o: false, t: 'Fermé · ouvre ' + noms[(now.day + d) % 7] + ' à ' + hh(p[0][0]) };
      }
    }
    return { o: false, t: 'Fermé' };
  }

  var puce = document.getElementById('etat');
  if (puce) {
    var e = etat();
    var txt = document.getElementById('etat-txt');
    if (txt) txt.textContent = e.t;
    puce.setAttribute('data-ouvert', e.o ? '1' : '0');
  }

  // Jour courant dans le tableau des horaires (la liste commence au lundi).
  var ligne = document.querySelector('.h tr[data-day="' + paris().day + '"]');
  if (ligne) ligne.className += ' aujourdhui';

  // Une seule révélation, une seule fois, jamais au-dessus du premier écran.
  var cibles = [].slice.call(document.querySelectorAll('.reveal'));
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduit) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    cibles.forEach(function (c) { io.observe(c); });
    // Filet de sécurité : un navigateur dont l'observateur ne se déclenche pas
    // (onglet jamais peint, capture pleine page) ne doit pas laisser de sections
    // invisibles. Passé 3 s, tout est visible, sans animation.
    setTimeout(function () {
      cibles.forEach(function (c) { c.classList.add('vu'); });
      io.disconnect();
    }, 3000);
  } else {
    cibles.forEach(function (c) { c.classList.add('vu'); });
  }
})();
