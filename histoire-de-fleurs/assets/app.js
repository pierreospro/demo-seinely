/* Logique de la page — aucune donnée métier ici : nom, téléphone, adresse et
   horaires vivent dans index.html, que la porte chiffre.
   Aucune dépendance, aucun appel réseau, aucun stockage.

   Règle centrale : les horaires ne vivent QUE dans la table SLOTS ci-dessous
   (clés 1=lundi … 7=dimanche, valeurs en minutes depuis minuit). La pastille
   « ouvert / fermé », le bandeau « aujourd'hui », le tableau des sept jours et
   le surlignage du jour courant passent tous par slotsFor(date) : une seule
   source, donc aucune contradiction possible entre les modules.
   build.py relit cette constante et refuse de construire si elle s'écarte de
   la table du dossier. */
(function () {
  'use strict';

  var PARIS = 'Europe/Paris';

  var SLOTS = {
    "1": [],
    "2": [[540, 780], [840, 1140]],
    "3": [[540, 780], [840, 1140]],
    "4": [[540, 780], [840, 1140]],
    "5": [[540, 1170]],
    "6": [[540, 1170]],
    "7": []
  };

  var DAYS = ['', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  var DAYS_LC = ['', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var CODE_JOUR = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

  var fmtJour = new Intl.DateTimeFormat('en-US', { timeZone: PARIS, weekday: 'short' });
  var fmtHeure = new Intl.DateTimeFormat('en-GB', {
    timeZone: PARIS, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  var fmtDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: PARIS, year: 'numeric', month: '2-digit', day: '2-digit'
  });

  /* --- Temps de Paris ---------------------------------------------------- */

  function jourParis(date) {
    return CODE_JOUR[fmtJour.format(date)] || 1;
  }

  function minutesParis(date) {
    var p = fmtHeure.format(date).split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }

  function ymdParis(date) {
    var p = fmtDate.format(date).split('-');
    return [parseInt(p[0], 10), parseInt(p[1], 10), parseInt(p[2], 10)];
  }

  function avecDecalage(date, jours) {
    var b = ymdParis(date);
    var t = new Date(Date.UTC(b[0], b[1] - 1, b[2] + jours));
    var wd = t.getUTCDay();
    return wd === 0 ? 7 : wd;
  }

  /* --- La seule fonction d'horaires -------------------------------------- */

  function slotsFor(date) {
    var s = SLOTS[String(jourParis(date))];
    return s ? s : [];
  }

  function fmt(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function formatSlots(slots) {
    if (!slots || !slots.length) return 'Fermé';
    var out = [];
    for (var i = 0; i < slots.length; i++) out.push(fmt(slots[i][0]) + ' – ' + fmt(slots[i][1]));
    return out.join(' · ');
  }

  function prochaineOuverture(date) {
    for (var i = 1; i <= 8; i++) {
      var wd = avecDecalage(date, i);
      var s = SLOTS[String(wd)];
      if (s && s.length) return { decalage: i, jour: wd, minute: s[0][0] };
    }
    return null;
  }

  /* état à un instant donné : c'est ce qui alimente la pastille */
  function stateAt(date) {
    var m = minutesParis(date);
    var slots = slotsFor(date);
    var i;
    for (i = 0; i < slots.length; i++) {
      if (m >= slots[i][0] && m < slots[i][1]) {
        return { etat: 'ouvert', jusqua: slots[i][1], aujourdhui: slots };
      }
    }
    for (i = 0; i < slots.length; i++) {
      if (m < slots[i][0]) {
        return { etat: 'ferme', ouvreAujourdhui: slots[i][0], aujourdhui: slots };
      }
    }
    return { etat: 'ferme', prochaine: prochaineOuverture(date), aujourdhui: slots };
  }

  function motsEtat(st) {
    if (st.etat === 'ouvert') return ['Ouvert', ' · ferme à ' + fmt(st.jusqua)];
    if (typeof st.ouvreAujourdhui === 'number') return ['Fermé', ' · ouvre à ' + fmt(st.ouvreAujourdhui)];
    if (st.prochaine) {
      var j = st.prochaine.decalage === 1 ? 'demain' : DAYS_LC[st.prochaine.jour];
      return ['Fermé', ' · ' + j + ' à ' + fmt(st.prochaine.minute)];
    }
    return ['Fermé', ''];
  }

  /* --- Rendu ------------------------------------------------------------- */

  var tableRows = [];

  function rendrePastilles(date) {
    var st = stateAt(date);
    var mots = motsEtat(st);
    var pastilles = document.querySelectorAll('[data-statut]');
    for (var i = 0; i < pastilles.length; i++) {
      var p = pastilles[i];
      p.dataset.etat = st.etat;
      var mot = p.querySelector('.badge__mot');
      var det = p.querySelector('.badge__det');
      if (mot) mot.textContent = mots[0];
      if (det) det.textContent = mots[1];
      p.title = mots[0] + mots[1];
    }
    return st;
  }

  function rendreFaits(date, st) {
    var cible = document.querySelector('[data-aujourdhui]');
    if (!cible) return;
    var slots = slotsFor(date);
    var valeur = cible.querySelector('.faits__v-txt');
    var detail = cible.querySelector('.faits__v small');
    if (valeur) valeur.textContent = formatSlots(slots);
    if (detail) {
      if (st.etat === 'ouvert') detail.textContent = 'ouvert · ferme à ' + fmt(st.jusqua);
      else if (typeof st.ouvreAujourdhui === 'number') detail.textContent = 'ouvre à ' + fmt(st.ouvreAujourdhui);
      else if (st.prochaine) {
        detail.textContent = 'ouvre ' + (st.prochaine.decalage === 1 ? 'demain' : DAYS_LC[st.prochaine.jour]) +
          ' à ' + fmt(st.prochaine.minute);
      } else detail.textContent = 'fermé';
    }
  }

  function rendreTableau(date) {
    var wd = jourParis(date);
    for (var i = 0; i < tableRows.length; i++) {
      var tr = tableRows[i];
      var jour = parseInt(tr.getAttribute('data-day'), 10);
      var slots = SLOTS[String(jour)] || [];
      var cellule = tr.querySelector('td');
      if (cellule) cellule.textContent = formatSlots(slots);
      tr.classList.toggle('ferme', slots.length === 0);
      var estAujourdhui = jour === wd;
      tr.classList.toggle('is-today', estAujourdhui);
      if (estAujourdhui) tr.setAttribute('aria-current', 'date');
      else tr.removeAttribute('aria-current');
      var th = tr.querySelector('th');
      var tag = th ? th.querySelector('.tag') : null;
      if (estAujourdhui && th && !tag) {
        var s = document.createElement('span');
        s.className = 'tag';
        s.textContent = "aujourd’hui";
        th.appendChild(s);
      } else if (!estAujourdhui && tag) {
        tag.parentNode.removeChild(tag);
      }
    }
  }

  function render(date) {
    var d = date instanceof Date ? date : new Date();
    var st = rendrePastilles(d);
    rendreFaits(d, st);
    rendreTableau(d);
    return st;
  }

  /* --- Formulaire : un mailto: composé à la volée, aucun serveur --------- */

  function brancherFormulaire() {
    var form = document.getElementById('demande');
    if (!form) return;
    var statut = form.querySelector('.demande__statut');

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var val = function (nom) {
        var el = form.elements[nom];
        return el && el.value ? String(el.value).trim() : '';
      };
      var lignes = ['Nom : ' + val('nom')];
      if (val('tel')) lignes.push('Téléphone : ' + val('tel'));
      lignes.push('Occasion : ' + val('occasion'));
      if (val('date')) lignes.push('Date souhaitée : ' + val('date'));
      lignes.push('', val('message'));
      var lien = 'mailto:' + (form.getAttribute('data-mail') || '') +
        '?subject=' + encodeURIComponent(form.getAttribute('data-sujet') || 'Demande de composition') +
        '&body=' + encodeURIComponent(lignes.join('\r\n'));

      if (statut) {
        statut.textContent = 'Votre logiciel de messagerie s’ouvre avec le message prérempli. ';
        var tel = form.getAttribute('data-tel');
        var telTexte = form.getAttribute('data-tel-texte');
        if (tel && telTexte) {
          statut.appendChild(document.createTextNode('S’il ne s’ouvre pas, appelez la boutique au '));
          var a = document.createElement('a');
          a.href = tel;
          a.textContent = telTexte;
          statut.appendChild(a);
          statut.appendChild(document.createTextNode('.'));
        }
      }
      window.location.href = lien;
    });
  }

  /* --- Révélations au défilement ---------------------------------------- */

  function brancherRevelations() {
    var cibles = document.querySelectorAll('[data-reveal]');
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || reduit) {
      for (var i = 0; i < cibles.length; i++) cibles[i].classList.add('is-in');
      return;
    }
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.04 });
    for (var j = 0; j < cibles.length; j++) io.observe(cibles[j]);
  }

  /* --- Démarrage --------------------------------------------------------- */

  tableRows = Array.prototype.slice.call(document.querySelectorAll('.horaires__table tbody tr'));
  render(new Date());
  brancherFormulaire();
  brancherRevelations();
  window.setInterval(function () { render(new Date()); }, 60000);

  /* Point d'entrée pour la QA : permet de rendre la page à une date imposée
     (les sept jours) sans toucher au HTML ni à l'URL. */
  window.__hdf = {
    render: render,
    stateAt: stateAt,
    slotsFor: slotsFor,
    formatSlots: formatSlots,
    jourParis: jourParis,
    SLOTS: SLOTS,
    DAYS: DAYS
  };
})();
