/* suzette-c — calcul de l'addition. Fonctions pures, montants en centimes. */
(function (racine) {
  'use strict';

  /* Formules transmises dans le brief, NON retrouvées sur une source publique.
     Lecture retenue pour « galette + crêpe ou salade + boisson » :
     (galette + crêpe) OU (salade + boisson), la moins avantageuse des deux lectures. */
  var FORMULES = [
    { id: 'duo-crepe', nom: 'Formule à 14,50 € (galette + crêpe)', prix: 1450, prend: ['galette', 'crepe'] },
    { id: 'duo-salade', nom: 'Formule à 14,50 € (salade + boisson)', prix: 1450, prend: ['salade', 'boisson'] },
    { id: 'trio', nom: 'Formule à 17,50 € (galette + crêpe + boisson)', prix: 1750, prend: ['galette', 'crepe', 'boisson'] }
  ];

  /* « 13,50 », « 13.5 », « 13 € » → centimes ; null si vide ou illisible. */
  function lirePrix(texte) {
    var t = String(texte == null ? '' : texte).replace(/[\s\u00a0\u202f€]/g, '').replace(',', '.');
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(t)) return null;
    return Math.round(parseFloat(t) * 100);
  }

  function euros(c) {
    return Math.floor(c / 100) + ',' + ('0' + (c % 100)).slice(-2) + ' €';
  }

  /* lignes : [{cat, prix (centimes|null), qte}]
     Le meilleur découpage est cherché exhaustivement ; une formule remplace
     toujours les articles les plus chers de chaque catégorie. */
  function calculer(lignes, avecFormules) {
    var unites = { galette: [], salade: [], crepe: [], boisson: [], autre: [] };
    var total = 0, sansPrix = 0, articles = 0;
    lignes.forEach(function (l) {
      for (var i = 0; i < l.qte; i++) {
        articles++;
        if (l.prix == null) { sansPrix++; continue; }
        unites[l.cat].push(l.prix);
        total += l.prix;
      }
    });
    Object.keys(unites).forEach(function (k) { unites[k].sort(function (a, b) { return b - a; }); });

    var n = {}, G = unites.galette.length, S = unites.salade.length, C = unites.crepe.length, B = unites.boisson.length;
    var meilleur = { total: total, n: [0, 0, 0] };
    function somme(cat, k) { return unites[cat].slice(0, k).reduce(function (a, b) { return a + b; }, 0); }
    if (avecFormules) {
      for (var t = 0; t <= Math.min(G, C, B); t++) {
        for (var d = 0; d <= Math.min(G, C) - t; d++) {
          for (var s = 0; s <= Math.min(S, B - t); s++) {
            var remplace = somme('galette', t + d) + somme('crepe', t + d) + somme('boisson', t + s) + somme('salade', s);
            var cout = total - remplace + d * 1450 + s * 1450 + t * 1750;
            if (cout < meilleur.total) meilleur = { total: cout, n: [d, s, t] };
          }
        }
      }
    }
    n = FORMULES.map(function (f, i) { return { formule: f, qte: meilleur.n[i] }; }).filter(function (x) { return x.qte > 0; });
    return { carte: total, meilleur: meilleur.total, economie: total - meilleur.total, formules: n, sansPrix: sansPrix, articles: articles };
  }

  function parPersonne(total, convives) {
    return { montant: Math.ceil(total / convives), exact: total % convives === 0 };
  }

  var api = { FORMULES: FORMULES, lirePrix: lirePrix, euros: euros, calculer: calculer, parPersonne: parPersonne };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else racine.SuzetteCalcul = api;
})(this);
