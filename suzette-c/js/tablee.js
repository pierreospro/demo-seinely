(function () {
  var K = window.SuzetteCalcul, $ = function (i) { return document.getElementById(i); };
  var lignes = [].slice.call(document.querySelectorAll('.ch li')).map(function (li) {
    return { li: li, nom: li.dataset.nom, cat: li.dataset.cat, fixe: li.dataset.prix ? K.lirePrix(li.dataset.prix) : null,
      brief: li.dataset.brief || null, qte: 0, out: li.querySelector('output'), champ: li.querySelector('input'), lab: li.querySelector('.saisie') };
  });
  var convives = 1, barre = document.querySelector('.barre-total'), texte = '';
  function prix(l) { return l.fixe != null ? l.fixe : K.lirePrix(l.champ.value); }
  function p(txt, cls) { var e = document.createElement('p'); if (cls) e.className = cls; e.textContent = txt; return e; }
  function pl(n, s, q) { return n + ' ' + (n > 1 ? q : s); }

  function rendre() {
    var f = $('formules').checked, r = K.calculer(lignes.map(function (l) { return { cat: l.cat, prix: prix(l), qte: l.qte }; }), f);
    var z = $('ard-lignes'), t = ['Suzette, ' + document.querySelector('input[name=ou]:checked').value]; z.innerHTML = '';
    lignes.forEach(function (l) {
      l.out.textContent = l.qte; l.li.classList.toggle('pris', l.qte > 0);
      l.li.querySelector('[data-d="-1"]').disabled = l.qte === 0;
      if (l.lab) { l.lab.hidden = l.qte === 0; l.champ.setAttribute('aria-invalid', l.champ.value.trim() !== '' && prix(l) == null ? 'true' : 'false'); }
      if (!l.qte) return;
      var c = prix(l), m = c == null ? 'prix à lire' : K.euros(c * l.qte), d = document.createElement('p');
      d.className = 'ard-l'; d.appendChild(document.createElement('span')).textContent = l.qte + ' × ' + l.nom;
      d.appendChild(document.createElement('b')).textContent = m; z.appendChild(d); t.push(l.qte + ' × ' + l.nom + ' : ' + m);
    });
    if (!r.articles) z.appendChild(p('Rien pour l’instant. Commence par une galette.', 'vide'));
    $('ard-total').textContent = K.euros(r.meilleur);
    var info = [];
    if (r.sansPrix) info.push('Total partiel : il manque le prix de ' + pl(r.sansPrix, 'article', 'articles') + '.');
    if (f && r.articles) {
      if (r.formules.length) info.push('Le plus avantageux : ' + r.formules.map(function (x) { return x.qte + ' × ' + x.formule.nom; }).join(', ') + '. À la carte : ' + K.euros(r.carte) + ', soit ' + K.euros(r.economie) + ' de moins (formules à vérifier).');
      else info.push('Pour ce choix, la carte reste au même prix ou moins chère que les formules.');
    }
    $('ard-info').textContent = info.join(' ');
    var q = K.parPersonne(r.meilleur, convives); $('conv').textContent = convives; $('conv-m').disabled = convives === 1; $('conv-p').disabled = convives === 20;
    var part = convives > 1 && r.meilleur ? (q.exact ? 'Soit ' : 'Soit, arrondi au centime supérieur, ') + K.euros(q.montant) + ' par personne.' : '';
    $('ard-part').textContent = part;
    t.push('Total : ' + K.euros(r.meilleur)); info.concat(part || []).forEach(function (x) { t.push(x); });
    texte = t.join('\n'); $('copier').disabled = !r.articles;
    barre.hidden = !r.articles; barre.querySelector('b').textContent = K.euros(r.meilleur) + (r.sansPrix ? ' + …' : '');
  }
  lignes.forEach(function (l) {
    l.li.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      l.qte = Math.min(20, Math.max(0, l.qte + +b.dataset.d)); rendre();
      if (b.disabled) l.li.querySelector('[data-d="1"]').focus();
    });
    if (l.champ) l.champ.addEventListener('input', rendre);
  });
  $('conv-m').onclick = function () { convives--; rendre(); if (convives === 1) $('conv-p').focus(); };
  $('conv-p').onclick = function () { convives++; rendre(); };
  $('formules').onchange = function () {
    var on = this.checked;
    lignes.forEach(function (l) { if (!l.brief) return; if (on && !l.champ.value) l.champ.value = l.brief; else if (!on && l.champ.value === l.brief) l.champ.value = ''; });
    rendre();
  };
  document.querySelectorAll('input[name=ou]').forEach(function (r) { r.onchange = rendre; });
  $('vider').onclick = function () { lignes.forEach(function (l) { l.qte = 0; if (l.champ) l.champ.value = $('formules').checked && l.brief ? l.brief : ''; }); convives = 1; rendre(); };
  $('copier').onclick = function () {
    var b = this, dit = function (m) { b.textContent = m; setTimeout(function () { b.textContent = 'Copier l’ardoise'; }, 2500); };
    if (navigator.clipboard) navigator.clipboard.writeText(texte).then(function () { dit('Ardoise copiée'); }, function () { dit('Copie refusée par le navigateur'); });
    else dit('Copie indisponible ici');
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { barre.classList.toggle('cache', e[0].isIntersecting); }).observe(document.querySelector('.ardoise'));
  rendre();
})();
