
/* L’arrêt Pains — état ouvert/fermé calculé en Europe/Paris, ligne du jour,
   révélations. Aucune dépendance. Toute erreur non rattrapée atterrit dans
   window.__errs, que la QA lit après un défilement complet. */
(function () {
  'use strict';
  window.__errs = [];
  window.addEventListener('error', function (e) {
    window.__errs.push(String((e && e.message) || 'error'));
  });
  window.addEventListener('unhandledrejection', function (e) {
    window.__errs.push('rejection: ' + String(e && e.reason));
  });
  document.documentElement.classList.add('js');

  var reduit = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- jour et minute de Rouen ----------------------------------------- */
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
    if (h >= 24) { h = h - 24; }
    return h + 'h' + (r ? (r < 10 ? '0' + r : r) : '');
  }

  /* ---- la table des horaires, servie par le HTML ----------------------- */
  var brut = document.getElementById('horaires-json');
  var H = {};
  try { H = brut ? JSON.parse(brut.textContent) : {}; } catch (err) { H = {}; }

  var n = maintenant();
  var creneau = null, ouverture = null;

  [0, -1].forEach(function (delta) {
    var jour = (n.jour + delta + 7) % 7;
    (H[String(jour)] || []).forEach(function (s) {
      var a = s[0] + delta * 1440, b = s[1] + delta * 1440;
      if (n.min >= a && n.min < b) { creneau = [a, b]; }
    });
  });
  if (!creneau) {
    for (var j = 0; j < 8 && !ouverture; j++) {
      var jr = (n.jour + j) % 7;
      (H[String(jr)] || []).forEach(function (s) {
        if (!ouverture && (j > 0 || s[0] > n.min)) { ouverture = { dans: j, a: s[0] }; }
      });
    }
  }

  var etat = document.getElementById('etat');
  var etatTxt = document.getElementById('etat-txt');
  var detail = document.getElementById('etat-detail');
  if (etat) { etat.classList.toggle('ouvert', !!creneau); }
  if (etatTxt) { etatTxt.textContent = creneau ? 'Ouvert' : 'Fermé'; }
  if (detail) {
    if (creneau) {
      detail.innerHTML = 'Le comptoir est ouvert, jusqu’à <b>' + hh(creneau[1]) + '</b>.';
    } else if (ouverture) {
      var quand = ouverture.dans === 0 ? 'aujourd’hui'
                : ouverture.dans === 1 ? 'demain'
                : 'dans ' + ouverture.dans + ' jours';
      detail.innerHTML = 'Fermé — réouverture <b>' + quand + ' à '
        + hh(ouverture.a) + '</b>.';
    } else {
      detail.textContent = 'Horaires relevés en ligne, à confirmer par la maison.';
    }
  }

  /* ---- la ligne du jour dans le tableau des horaires ------------------- */
  var ligne = document.querySelector('table.h tr[data-day="' + n.jour + '"]');
  if (ligne) { ligne.classList.add('aujourdhui'); }

  /* ---- révélations au défilement --------------------------------------- */
  var cibles = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduit) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    cibles.forEach(function (c) { io.observe(c); });
  } else {
    cibles.forEach(function (c) { c.classList.add('vu'); });
  }
})();
