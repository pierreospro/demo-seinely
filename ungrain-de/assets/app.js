/* Maquette « bistrot de la rue piétonne » — comportements de la page.
   Trois choses seulement, et aucune dépendance :
     1. la pastille ouvert / fermé, calculée à l'heure de Paris ;
     2. la ligne du jour dans le tableau des horaires ;
     3. l'apparition des blocs au défilement, désactivée si l'utilisateur
        a demandé moins d'animation.
   Aucun prix, aucun nom, aucun numéro dans ce fichier : il part en clair,
   la porte ne chiffre que le HTML. */

(function () {
  "use strict";

  /* Créneaux réels de la maison : mardi → samedi, 12h–14h et 19h–22h.
     Dimanche = 0 … samedi = 6, comme Date.getDay() à Paris. */
  var SERVICES = {
    0: [],
    1: [],
    2: [[720, 840], [1140, 1320]],
    3: [[720, 840], [1140, 1320]],
    4: [[720, 840], [1140, 1320]],
    5: [[720, 840], [1140, 1320]],
    6: [[720, 840], [1140, 1320]]
  };

  /* Heure locale de Paris, même si l'appareil est réglé ailleurs. */
  function nowInParis() {
    var parts;
    try {
      parts = new Intl.DateTimeFormat("fr-FR", {
        timeZone: "Europe/Paris",
        weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(new Date());
    } catch (e) {
      return null;
    }
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var days = { dim: 0, lun: 1, mar: 2, mer: 3, jeu: 4, ven: 5, sam: 6 };
    var d = days[(map.weekday || "").toLowerCase().slice(0, 3)];
    var h = parseInt(map.hour, 10);
    var m = parseInt(map.minute, 10);
    if (d === undefined || isNaN(h) || isNaN(m)) { return null; }
    if (h === 24) { h = 0; }
    return { day: d, minutes: h * 60 + m };
  }

  function hhmm(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h + "h" + (m < 10 ? "0" + m : m);
  }

  function stateFor(now) {
    var slots = SERVICES[now.day] || [];
    for (var i = 0; i < slots.length; i++) {
      if (now.minutes >= slots[i][0] && now.minutes < slots[i][1]) {
        return { state: "open", label: "Ouvert maintenant", detail: "service jusqu’à " + hhmm(slots[i][1]) };
      }
    }
    /* Prochain service : on balaie les 7 jours suivants. */
    for (var k = 0; k < 8; k++) {
      var day = (now.day + k) % 7;
      var s = SERVICES[day] || [];
      for (var j = 0; j < s.length; j++) {
        var start = s[j][0];
        if (k === 0 && start <= now.minutes) { continue; }
        var quand = k === 0 ? "aujourd’hui" : (k === 1 ? "demain" : ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"][day]);
        return { state: "closed", label: "Fermé", detail: "ouvre " + quand + " à " + hhmm(start) };
      }
    }
    return { state: "closed", label: "Fermé", detail: "mardi midi" };
  }

  function paintStatus() {
    var el = document.getElementById("status");
    if (!el) { return; }
    var now = nowInParis();
    var box = el.querySelector(".status__text");
    if (!now) {
      /* Sans Intl, on n'invente pas un état : on affiche les horaires. */
      el.setAttribute("data-state", "closed");
      if (box) { box.textContent = "Mardi – samedi · 12h–14h et 19h–22h"; }
      return;
    }
    var s = stateFor(now);
    el.setAttribute("data-state", s.state);
    if (box) { box.textContent = s.label + " · " + s.detail; }
  }

  function paintToday() {
    var now = nowInParis();
    if (!now) { return; }
    var rows = document.querySelectorAll(".hours tr[data-day]");
    for (var i = 0; i < rows.length; i++) {
      var isToday = parseInt(rows[i].getAttribute("data-day"), 10) === now.day;
      rows[i].setAttribute("data-today", isToday ? "1" : "0");
      var tag = rows[i].querySelector(".tag");
      if (tag) { tag.hidden = !isToday; }
    }
  }

  function paintReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < nodes.length; i++) { nodes[i].classList.add("in"); }
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    for (var j = 0; j < nodes.length; j++) { io.observe(nodes[j]); }
  }

  function paintYear() {
    var y = document.getElementById("annee");
    if (y) { y.textContent = String(new Date().getFullYear()); }
  }

  function init() {
    paintStatus();
    paintToday();
    paintReveal();
    paintYear();
    /* La pastille se rafraîchit toute seule : une page laissée ouverte passe
       de « fermé » à « ouvert » sans rechargement. */
    window.setInterval(paintStatus, 60000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
