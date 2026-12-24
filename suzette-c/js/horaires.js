/* Souligne le jour courant (heure de Rouen). Pas d'« ouvert / fermé » automatique :
   les horaires de fête diffèrent et la page ne les connaît pas. */
(function () {
  var j = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', weekday: 'short' }).format(new Date());
  var l = document.querySelector('.hor tr[data-jour="' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(j) + '"]');
  if (l) { l.classList.add('auj'); l.setAttribute('aria-current', 'date'); }
})();
