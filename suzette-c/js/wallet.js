(function () {
  var c = document.getElementById('pass-c'), n = document.getElementById('pass-n'), p = document.getElementById('pass');
  function dessine(t) {
    c.innerHTML = '';
    for (var i = 0; i < t; i++) { var s = document.createElement('i'); if (i < 3) s.className = 'on'; c.appendChild(s); }
    c.dataset.n = t;
    n.textContent = 'Exemple : 3 sur ' + t;
    p.setAttribute('aria-label', 'Maquette de carte de fidélité Suzette : 3 crêpes tamponnées sur ' + t + ', à titre d’exemple');
  }
  document.querySelectorAll('input[name=seuil]').forEach(function (r) { r.addEventListener('change', function () { dessine(+r.value); }); });
  dessine(+document.querySelector('input[name=seuil]:checked').value);
})();
