(function () {
  var $ = function (i) { return document.getElementById(i); }, L = [].slice.call(document.querySelectorAll('#bat > li'));
  function choix(li) { var r = li.querySelector('input[type=radio]:checked'); return r ? r.value : ''; }
  function maj() {
    L.forEach(function (li) { var c = choix(li); li.dataset.etat = c; li.querySelector('.bat-n').hidden = c !== 'non'; });
    $('bat-n').textContent = L.filter(choix).length;
  }
  L.forEach(function (li) { li.addEventListener('change', maj); });
  $('bat-copier').onclick = function () {
    var t = ['Relecture Suzette (maquette suzette-c)'].concat(L.map(function (li) {
      var c = choix(li), n = li.querySelector('.bat-n input').value.trim();
      return '- ' + li.dataset.k + ' : ' + li.dataset.v + ' → ' + (c === 'ok' ? 'juste' : c === 'non' ? 'à corriger : ' + (n || 'version à préciser') : 'non relu');
    })).join('\n');
    $('bat-texte').value = t; $('bat-texte').parentNode.hidden = false;
    var m = $('bat-m');
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { m.textContent = 'Copié. Il reste à le coller dans un message.'; }, function () { m.textContent = 'Le navigateur refuse la copie : sélectionnez le texte ci-dessous.'; });
    else m.textContent = 'Sélectionnez le texte ci-dessous.';
  };
  $('bat-vider').onclick = function () { L.forEach(function (li) { li.querySelectorAll('input').forEach(function (i) { if (i.type === 'radio') i.checked = false; else i.value = ''; }); }); $('bat-m').textContent = ''; $('bat-texte').parentNode.hidden = true; maj(); };
  function jour() {
    $('a-nom').textContent = $('j-nom').value.trim() || 'à écrire'; $('a-comp').textContent = $('j-comp').value.trim();
    var v = $('j-prix').value.replace(/[\s€]/g, '').replace('.', ','), ok = /^\d{1,3}(,\d{1,2})?$/.test(v);
    $('a-prix').textContent = ok ? (v.indexOf(',') < 0 ? v + ',00' : v.replace(/,(\d)$/, ',$10')) + ' €' : '';
    $('j-prix').setAttribute('aria-invalid', v && !ok ? 'true' : 'false');
  }
  ['j-nom', 'j-comp', 'j-prix'].forEach(function (i) { $(i).addEventListener('input', jour); });
  maj();
})();
