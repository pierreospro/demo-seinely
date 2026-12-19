
/* Amorçage : état d'ouverture calculé en Europe/Paris à partir du tableau
   d'horaires embarqué dans la page (jamais de constante ici : ce fichier part
   en clair derrière la porte). */
(function () {
  var form = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
  });
  var dayMap = { lun: 0, mar: 1, mer: 2, jeu: 3, ven: 4, sam: 5, dim: 6 };

  function nowParis() {
    var parts = form.formatToParts(new Date());
    var get = function (t) { for (var i = 0; i < parts.length; i++) { if (parts[i].type === t) return parts[i].value; } return ""; };
    var wd = get("weekday").toLowerCase().replace(".", "").slice(0, 3);
    return { day: dayMap[wd], minutes: parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10) };
  }

  var node = document.getElementById("horaires-data");
  if (!node) return;
  var data = JSON.parse(node.textContent);
  var now = nowParis();
  var days = data.days;

  // état du jour même
  var today = days[now.day] || [];
  var open = today.some(function (s) { return now.minutes >= s[0] && now.minutes < s[1]; });

  // prochaine ouverture, en parcourant 8 jours
  var next = null;
  for (var d = 0; d < 8 && !next; d++) {
    var idx = (now.day + d) % 7;
    var slots = days[idx] || [];
    for (var i = 0; i < slots.length; i++) {
      var start = slots[i][0];
      if (d === 0 && start <= now.minutes) continue;
      if (d === 0 && open) break;
      next = { day: idx, start: start, inDays: d };
      break;
    }
  }

  var chip = document.getElementById("statut");
  if (chip) {
    var label = chip.querySelector("[data-statut-texte]");
    var detail = document.getElementById("statut-detail");
    if (open) {
      chip.classList.add("chip--open");
      label.textContent = "Ouvert maintenant";
      var closes = today.filter(function (s) { return now.minutes >= s[0] && now.minutes < s[1]; })[0][1];
      detail.textContent = "Fermeture à " + hhmm(closes) + ".";
    } else {
      label.textContent = "Fermé";
      if (next) {
        var jour = next.inDays === 0 ? "aujourd'hui" : (next.inDays === 1 ? "demain" : data.names[next.day].toLowerCase());
        detail.textContent = "Ouverture " + jour + " à " + hhmm(next.start) + ".";
      } else {
        detail.textContent = "Ouverture mardi à 10 h.";
      }
    }
  }

  // ligne du jour mise en avant
  var rows = document.querySelectorAll("tr[data-jour]");
  for (var r = 0; r < rows.length; r++) {
    rows[r].setAttribute("data-today", rows[r].getAttribute("data-jour") === String(now.day) ? "1" : "0");
  }

  function hhmm(m) {
    var h = Math.floor(m / 60), mm = m % 60;
    return h + (mm ? " h " + (mm < 10 ? "0" + mm : mm) : " h");
  }

  // révélations au défilement
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    for (var k = 0; k < items.length; k++) items[k].classList.add("in");
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  for (var j = 0; j < items.length; j++) io.observe(items[j]);
})();
