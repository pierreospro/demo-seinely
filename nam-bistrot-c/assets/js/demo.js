/* Démonstration : tout reste dans ce navigateur (localStorage), rien n'est envoyé. */
(function () {
  'use strict';
  var memoire = {};
  function lire(cle, defaut) {
    try { var v = localStorage.getItem('nam.' + cle); return v ? JSON.parse(v) : defaut; }
    catch (e) { return cle in memoire ? memoire[cle] : defaut; }
  }
  function ecrire(cle, v) {
    memoire[cle] = v;
    try { localStorage.setItem('nam.' + cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ }
  }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(nom, texte, classe) {
    var n = document.createElement(nom);
    if (texte != null) n.textContent = texte;
    if (classe) n.className = classe;
    return n;
  }
  function jour(iso) {
    var p = iso.split('-');
    return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function isoDans(n) {
    var d = new Date(); d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function resume(r) {
    return jour(r.date) + ', ' + r.service + (r.heure ? ' vers ' + r.heure.replace(':', '\u00a0h\u00a0') : '');
  }
  function personnes(n) { return n === '1' ? '1 personne' : n + ' personnes'; }
  var ETATS = { attente: 'À confirmer', confirmee: 'Confirmée', refusee: 'Refusée' };
  function etat(r) { return el('span', ETATS[r.etat], 'etat ' + r.etat); }

  /* Tablée : demande */
  var form = $('#form-resa');
  function montrerSuivi() {
    var r = lire('resas', []).filter(function (x) { return x.id === lire('derniere', null); })[0];
    form.hidden = !!r; $('#suivi').hidden = !r;
    if (!r) return;
    var e = $('#suivi-etat'); e.textContent = ''; e.appendChild(etat(r));
    $('#suivi-titre').textContent = { attente: 'Demande reçue, ' + r.nom, confirmee: 'C’est confirmé, ' + r.nom, refusee: 'Pas de table cette fois, ' + r.nom }[r.etat];
    $('#suivi-texte').textContent = {
      attente: 'Votre table n’est pas encore réservée : la maison doit confirmer votre demande.',
      confirmee: 'La maison a accepté votre demande. À bientôt rue Beauvoisine.',
      refusee: 'La maison ne peut pas vous recevoir à ce moment-là. Essayez une autre date.'
    }[r.etat];
    $('#s-quand').textContent = resume(r); $('#s-combien').textContent = personnes(r.couverts);
  }
  if (form) {
    form.date.min = isoDans(0); form.date.value = isoDans(1);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.nom.value.trim()) { form.nom.value = ''; form.reportValidity(); return; }
      var r = { id: Date.now(), date: form.date.value, service: form.service.value, heure: form.heure.value,
        couverts: form.couverts.value, nom: form.nom.value.trim(), mot: form.mot.value.trim(), etat: 'attente' };
      ecrire('resas', [r].concat(lire('resas', []))); ecrire('derniere', r.id);
      montrerSuivi(); $('#suivi').focus(); $('#suivi').scrollIntoView({ block: 'center' });
    });
    $('#nouvelle').addEventListener('click', function () { ecrire('derniere', null); montrerSuivi(); form.nom.focus(); });
    montrerSuivi();
  }

  /* Ardoise */
  var RUBRIQUES = ['Entrées', 'Plats', 'Desserts'];
  function ardoise() {
    return lire('ardoise', RUBRIQUES.map(function () { return [{ n: '', p: '', f: 0 }, { n: '', p: '', f: 0 }]; }));
  }
  function peindre() {
    $$('[data-ardoise]').forEach(function (z) {
      z.textContent = '';
      ardoise().forEach(function (lignes, i) {
        z.appendChild(el('h3', RUBRIQUES[i]));
        var ul = el('ul');
        lignes.forEach(function (l) {
          var li = el('li', null, l.f ? 'fini' : '');
          li.appendChild(el('span', l.n || 'À écrire par la maison'));
          li.appendChild(el('span', l.f ? 'épuisé' : l.p ? l.p + '\u00a0€' : 'prix'));
          ul.appendChild(li);
        });
        z.appendChild(ul);
      });
    });
  }
  function editeurs() {
    $$('[data-editeur]').forEach(function (z) {
      z.textContent = '';
      ardoise().forEach(function (lignes, i) {
        var g = el('fieldset'); g.appendChild(el('legend', RUBRIQUES[i]));
        lignes.forEach(function (l, j) {
          var d = el('div', null, 'ligne-edit'), n = el('input'), p = el('input'), b = el('button', null, 'bouton clair');
          var quoi = RUBRIQUES[i].slice(0, -1) + ' ' + (j + 1);
          n.value = l.n; n.maxLength = 60; n.placeholder = quoi; n.setAttribute('aria-label', quoi + ', intitulé');
          p.value = l.p; p.maxLength = 6; p.inputMode = 'decimal'; p.placeholder = 'Prix'; p.setAttribute('aria-label', quoi + ', prix en euros');
          b.type = 'button'; 
          function libelle(f) { b.textContent = f ? 'Remettre à la carte' : 'Marquer épuisé'; b.setAttribute('aria-label', b.textContent + ' : ' + quoi); }
          libelle(l.f);
          function sauver(f) {
            var a = ardoise(); a[i][j] = { n: n.value.trim(), p: p.value.replace(/[^\d.,]/g, ''), f: f == null ? a[i][j].f : f };
            ecrire('ardoise', a); peindre();
          }
          n.addEventListener('input', function () { sauver(); }); p.addEventListener('input', function () { sauver(); });
          b.addEventListener('click', function () { var f = ardoise()[i][j].f ? 0 : 1; sauver(f); libelle(f); });
          d.appendChild(n); d.appendChild(p); d.appendChild(b); g.appendChild(d);
        });
        z.appendChild(g);
      });
    });
  }
  peindre(); editeurs();

  /* Fidélité */
  function peindreCarte() {
    var but = lire('but', 10), n = Math.min(lire('tampons', 3), but);
    $$('[data-tampons]').forEach(function (ul) {
      ul.textContent = '';
      for (var i = 0; i < but; i++) ul.appendChild(el('li', null, i < n ? 'oui' : ''));
    });
    $$('[data-compte]').forEach(function (p) {
      p.textContent = n >= but ? 'Carte complète : la récompense est à offrir.' : n + (n > 1 ? ' passages' : ' passage') + ' sur ' + but;
    });
    $$('[data-tamponner]').forEach(function (b) { b.textContent = n >= but ? 'Recommencer une carte' : 'Tamponner un passage'; });
    $$('input[name=but]').forEach(function (r) { r.checked = +r.value === but; });
  }
  $$('[data-tamponner]').forEach(function (b) {
    b.addEventListener('click', function () {
      var but = lire('but', 10), n = lire('tampons', 3);
      ecrire('tampons', n >= but ? 0 : n + 1); peindreCarte();
    });
  });
  $$('input[name=but]').forEach(function (r) {
    r.addEventListener('change', function () { ecrire('but', +r.value); ecrire('tampons', Math.min(lire('tampons', 3), +r.value)); peindreCarte(); });
  });
  peindreCarte();

  /* La Boucle : aperçu de message */
  var MESSAGES = {
    avis: 'Bonjour, merci d’être passé chez Nam Bistrot. Si vous avez deux minutes, racontez votre repas sur Google\u00a0: votre avis aide le quartier à nous trouver.',
    ardoise: 'Bonjour, l’ardoise de Nam Bistrot vient de changer. Venez la lire, et demandez votre table en ligne si le cœur vous en dit.'
  };
  $$('input[name=message]').forEach(function (r) {
    r.addEventListener('change', function () { $('#apercu').textContent = MESSAGES[r.value]; });
    if (r.checked) $('#apercu').textContent = MESSAGES[r.value];
  });
  var imp = $('#imprimer'); if (imp) imp.addEventListener('click', function () { window.print(); });

  /* Côté patron */
  var liste = $('#demandes');
  function peindreDemandes() {
    var rs = lire('resas', []), attente = rs.filter(function (r) { return r.etat === 'attente'; }).length;
    liste.textContent = '';
    $('#combien').textContent = attente ? attente + (attente > 1 ? ' demandes à traiter' : ' demande à traiter') : 'Rien à traiter';
    $('#vide').hidden = rs.length > 0;
    rs.forEach(function (r) {
      var d = el('li', null, 'demande');
      d.appendChild(el('h3', r.nom + ', ' + personnes(r.couverts)));
      d.appendChild(el('p', resume(r)));
      if (r.mot) d.appendChild(el('p', '«\u00a0' + r.mot + '\u00a0»'));
      if (r.etat === 'attente') {
        var bs = el('div', null, 'boutons');
        [['Confirmer', 'confirmee', ''], ['Refuser', 'refusee', ' clair']].forEach(function (a) {
          var b = el('button', a[0], 'bouton' + a[2]); b.type = 'button'; b.setAttribute('aria-label', a[0] + ' la demande de ' + r.nom);
          b.addEventListener('click', function () {
            ecrire('resas', lire('resas', []).map(function (x) { if (x.id === r.id) x.etat = a[1]; return x; }));
            peindreDemandes(); $('#combien').focus();
          });
          bs.appendChild(b);
        });
        d.appendChild(bs);
      } else { var p = el('p'); p.appendChild(etat(r)); d.appendChild(p); }
      liste.appendChild(d);
    });
  }
  if (liste) {
    peindreDemandes();
    $('#exemple').addEventListener('click', function () {
      ecrire('resas', [{ id: Date.now(), date: isoDans(2), service: 'le soir', heure: '', couverts: '4', nom: 'Client fictif', mot: 'Une assiette végétarienne, si possible.', etat: 'attente' }].concat(lire('resas', [])));
      peindreDemandes();
    });
    $('#effacer').addEventListener('click', function () {
      ['resas', 'derniere', 'ardoise', 'tampons', 'but'].forEach(function (c) { delete memoire[c]; try { localStorage.removeItem('nam.' + c); } catch (e) { /* rien */ } });
      peindreDemandes(); peindre(); editeurs(); peindreCarte();
      $('#efface').textContent = 'Démonstration remise à zéro.';
    });
    var onglets = $$('[role=tab]');
    function ouvrir(o) {
      onglets.forEach(function (x) {
        var oui = x === o; x.setAttribute('aria-selected', oui); x.tabIndex = oui ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !oui;
      });
    }
    onglets.forEach(function (o, i) {
      o.addEventListener('click', function () { ouvrir(o); });
      o.addEventListener('keydown', function (ev) {
        var s = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (s) { var n = onglets[(i + s + onglets.length) % onglets.length]; ouvrir(n); n.focus(); }
      });
    });
  }
  /* Deux onglets ouverts : tout se met à jour en direct */
  window.addEventListener('storage', function () { peindre(); peindreCarte(); if (form) montrerSuivi(); if (liste) peindreDemandes(); });
})();
