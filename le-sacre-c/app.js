// Menu mobile : aria-expanded synchronisé avec l'état ouvert/fermé.
(function () {
  var btn = document.getElementById('menuBtn');
  var menu = document.getElementById('menuPrincipal');
  if (!btn || !menu) return;
  btn.addEventListener('click', function () {
    var ouvert = menu.classList.toggle('ouvert');
    btn.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      menu.classList.remove('ouvert');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();
