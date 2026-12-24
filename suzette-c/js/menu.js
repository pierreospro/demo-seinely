(function () {
  var d = document.getElementById('menu'), o = document.getElementById('menu-ouvrir'), f = document.getElementById('menu-fermer');
  if (!d || !o || !d.showModal) return;
  o.addEventListener('click', function () { d.showModal(); document.documentElement.classList.add('fige'); });
  f.addEventListener('click', function () { d.close(); });
  d.addEventListener('close', function () { document.documentElement.classList.remove('fige'); });
})();
