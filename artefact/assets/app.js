/* La maison — logique de page.
   Deux responsabilités seulement : le badge ouvert/fermé calculé à l'heure de
   Paris, et la mise en évidence du jour courant. La table des horaires vient du
   HTML (elle y est chiffrée avec le reste), ce script ne fait que la lire. */
(function () {
  "use strict";

  var DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

  function parisNow() {
    // Intl donne l'heure locale de Paris sans dépendre du fuseau de la machine.
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var idx = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      day: idx[map.weekday.slice(0, 3)],
      minutes: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10)
    };
  }

  function toMin(hhmm) {
    var p = hhmm.split(":");
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }

  function hhmm(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return (h < 10 ? "0" + h : h) + ":" + (m < 10 ? "0" + m : m);
  }

  function badge() {
    var data = document.getElementById("hours-data");
    var chip = document.getElementById("chip");
    if (!data || !chip) return;
    var hours = JSON.parse(data.textContent);
    var now = parisNow();
    var today = hours[now.day];
    var label, open = false;

    if (today && now.minutes >= toMin(today[0]) && now.minutes < toMin(today[1])) {
      open = true;
      label = "Ouvert · jusqu’à " + today[1];
    } else {
      // Prochaine ouverture : aujourd'hui d'abord, puis les six jours suivants.
      var next = null;
      if (today && now.minutes < toMin(today[0])) {
        next = { day: now.day, at: today[0] };
      } else {
        for (var i = 1; i < 8; i++) {
          var d = (now.day + i) % 7;
          if (hours[d]) { next = { day: d, at: hours[d][0] }; break; }
        }
      }
      label = next
        ? "Fermé · ouvre " + (next.day === now.day ? "à " + next.at : DAYS[next.day] + " à " + next.at)
        : "Fermé";
    }
    chip.className = "chip " + (open ? "chip--open" : "chip--closed");
    chip.innerHTML = "<i></i>" + label;
    chip.setAttribute("data-state", open ? "open" : "closed");
  }

  function markToday() {
    var rows = document.querySelectorAll(".hours__row");
    if (!rows.length) return;
    // Les lignes du tableau sont numérotées 0 = lundi ; parisNow() renvoie
    // l'index JavaScript (0 = dimanche). Sans cette conversion, samedi
    // surligne la ligne « dimanche ».
    var d = (parisNow().day + 6) % 7;
    for (var i = 0; i < rows.length; i++) {
      if (parseInt(rows[i].getAttribute("data-day"), 10) === d) {
        rows[i].setAttribute("data-today", "");
      }
    }
  }

  function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add("in");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  function init() {
    badge();
    markToday();
    reveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
