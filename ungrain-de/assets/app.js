/* Maquette « bistrot de la rue piétonne » — comportements de la page.
   Quatre choses, aucune dépendance, et rien qui appartienne au contenu :
     1. la pastille ouvert / fermé, calculée à l'heure de Paris ;
     2. la ligne du jour dans le tableau des horaires ;
     3. la barre qui se resserre au défilement (motif 4 du brief : 76 → 56 px, 350 ms) ;
     4. la révélation des sections (un seul IntersectionObserver, 700 ms, une fois) ;
        plus le « pop » de la carte de fidélité quand elle entre dans le champ (220 ms, une fois).
   Aucun prix, aucun nom, aucun numéro ici : ce fichier part en clair, la porte ne
   chiffre que le HTML. */

(function () {
  "use strict";

  /* Créneaux réels : mardi → samedi, 12h–14h et 19h–22h. Dimanche = 0 … samedi = 6. */
  var SERVICES = {
    0: [], 1: [],
    2: [[720, 840], [1140, 1320]], 3: [[720, 840], [1140, 1320]],
    4: [[720, 840], [1140, 1320]], 5: [[720, 840], [1140, 1320]],
    6: [[720, 840], [1140, 1320]]
  };
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

  function nowInParis() {
    var parts;
    try {
      parts = new Intl.DateTimeFormat("fr-FR", {
        timeZone: "Europe/Paris", weekday: "short",
        hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(new Date());
    } catch (e) { return null; }
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var days = { dim: 0, lun: 1, mar: 2, mer: 3, jeu: 4, ven: 5, sam: 6 };
    var d = days[(map.weekday || "").toLowerCase().slice(0, 3)];
    var h = parseInt(map.hour, 10), m = parseInt(map.minute, 10);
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
        return { state: "open", label: "Ouvert", detail: "service jusqu’à " + hhmm(slots[i][1]) };
      }
    }
    for (var k = 0; k < 8; k++) {
      var day = (now.day + k) % 7;
      var s = SERVICES[day] || [];
      for (var j = 0; j < s.length; j++) {
        if (k === 0 && s[j][0] <= now.minutes) { continue; }
        var quand = k === 0 ? "aujourd’hui" : (k === 1 ? "demain" : JOURS[day]);
        return { state: "closed", label: "Fermé", detail: "ouvre " + quand + " à " + hhmm(s[j][0]) };
      }
    }
    return { state: "closed", label: "Fermé", detail: "mardi midi" };
  }

  function paintStatus() {
    var el = document.getElementById("status");
    if (!el) { return; }
    var box = el.querySelector(".status__text");
    var now = nowInParis();
    if (!now) {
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
      rows[i].setAttribute("data-today",
        parseInt(rows[i].getAttribute("data-day"), 10) === now.day ? "1" : "0");
    }
  }

  function paintBar() {
    var bar = document.getElementById("bar");
    if (!bar) { return; }
    var small = false;
    function onScroll() {
      var next = window.scrollY > 28;
      if (next !== small) { small = next; bar.classList.toggle("is-small", small); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function paintReveal() {
    var nodes = document.querySelectorAll(".reveal");
    var i;
    if (!("IntersectionObserver" in window)) {
      for (i = 0; i < nodes.length; i++) { nodes[i].classList.add("in"); }
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        e.target.classList.add("in");
        if (e.target.id === "fidelite" && e.target.classList.contains("fid--pop") === false) {
          e.target.classList.add("fid--pop");
        }
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    for (i = 0; i < nodes.length; i++) { io.observe(nodes[i]); }
  }

  function paintYear() {
    var y = document.getElementById("annee");
    if (y) { y.textContent = String(new Date().getFullYear()); }
  }

  function init() {
    paintStatus();
    paintToday();
    paintBar();
    paintReveal();
    paintYear();
    window.setInterval(paintStatus, 60000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
