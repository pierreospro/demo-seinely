/* Interactions des pages d'outils. Fichier servi EN CLAIR : aucune donnée métier
   ici (pas de nom de maison, pas de prix, pas de téléphone). Tout ce qui est
   métier vit dans le HTML chiffré et arrive par les attributs data-*. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- Tablée */
  var plan = document.querySelector('.plan');
  if (plan) {
    var choix = document.getElementById('choix');
    var retour = document.getElementById('retour');
    var selection = null;

    function choisir(g) {
      if (selection) selection.classList.remove('choisie');
      selection = g;
      g.classList.add('choisie');
      var cv = g.getAttribute('data-couverts');
      choix.textContent = 'Table ' + g.getAttribute('data-table') + ' · ' + cv + ' couverts';
      if (retour) retour.textContent = '';
    }

    plan.addEventListener('click', function (ev) {
      var g = ev.target.closest('.table');
      if (g) choisir(g);
    });
    plan.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var g = ev.target.closest('.table');
      if (!g) return;
      ev.preventDefault();
      choisir(g);
    });

    var envoyer = document.getElementById('envoyer');
    if (envoyer) {
      envoyer.addEventListener('click', function () {
        var nom = (document.getElementById('nom') || {}).value || '';
        var jour = (document.getElementById('jour') || {}).value || '';
        var heure = (document.getElementById('heure') || {}).value || '';
        if (!selection) {
          retour.textContent = 'Choisissez une table sur le plan.';
          retour.style.color = 'var(--stop)';
          return;
        }
        if (!nom.trim()) {
          retour.textContent = 'Indiquez un nom pour la réservation.';
          retour.style.color = 'var(--stop)';
          return;
        }
        // Démonstration : rien n'est envoyé, on accuse réception localement.
        retour.style.color = 'var(--flash)';
        retour.textContent = 'Demande enregistrée (démo) : table ' +
          selection.getAttribute('data-table') + ', ' + jour + ' à ' + heure +
          ', au nom de ' + nom.trim() + '.';
      });
    }
  }

  /* ---------------------------------------------------------------- Patron */
  var boite = document.getElementById('notifs');
  if (boite) {
    var compteur = document.getElementById('compteur');

    function maj() {
      var restants = boite.querySelectorAll('.notif:not(.lu)').length;
      compteur.textContent = restants === 0
        ? 'Tout est traité.'
        : restants + (restants === 1 ? ' élément à traiter' : ' éléments à traiter');
    }

    boite.addEventListener('click', function (ev) {
      var n = ev.target.closest('.notif');
      if (!n) return;
      n.classList.toggle('lu');
      maj();
    });
    boite.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var n = ev.target.closest('.notif');
      if (!n) return;
      ev.preventDefault();
      n.classList.toggle('lu');
      maj();
    });
    maj();
  }
})();
