
/* Maquette : le formulaire ne poste rien. On l'annonce dans l'interface plutôt
   que de laisser croire à une commande réelle. */
(function () {
  "use strict";

  var SITE = JSON.parse(document.getElementById("site-data").textContent);

  /* --- 1. Badge ouvert / fermé, en heure de Paris, sans dépendre du fuseau du
         visiteur (un patron peut ouvrir la page depuis un téléphone mal réglé). */
  function parisNow() {
    var fmt = new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris", weekday: "short", hour: "2-digit",
      minute: "2-digit", hour12: false
    });
    var parts = fmt.formatToParts(new Date()), out = {};
    parts.forEach(function (p) { out[p.type] = p.value; });
    return { day: out.weekday, minutes: parseInt(out.hour, 10) * 60 + parseInt(out.minute, 10) };
  }

  var DAYS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
  var OPEN = 7 * 60, CLOSE = 19 * 60 + 30;

  function renderStatus() {
    var now = parisNow();
    var i = DAYS.indexOf(now.day);           // -1 si le navigateur renvoie un libellé inattendu
    var isSunday = i === 6;
    var open = i >= 0 && !isSunday && now.minutes >= OPEN && now.minutes < CLOSE;
    var badge = document.getElementById("status");
    var detail = document.getElementById("status-detail");
    if (!badge) { return; }
    badge.classList.toggle("open", open);
    badge.querySelector(".badge-txt").textContent = open ? "Ouvert" : "Fermé";
    if (detail) {
      detail.textContent = open
        ? "Ferme à 19 h 30"
        : (isSunday ? "Le dimanche, la boutique est fermée" : "Ouvre à 7 h");
    }
  }

  /* --- 2. Surligner la ligne du jour dans le tableau des horaires. */
  function markToday() {
    var now = parisNow();
    var i = DAYS.indexOf(now.day);
    if (i < 0) { return; }
    var row = document.querySelector('.hours tr[data-day="' + i + '"]');
    if (row) { row.classList.add("today"); }
  }

  /* --- 3. Formulaire de précommande : on empêche l'envoi et on explique. */
  function wireMockForm() {
    var form = document.getElementById("mock-order");
    if (!form) { return; }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var out = document.getElementById("mock-msg");
      out.textContent = "Maquette : aucune commande n'a été envoyée. Sur le site réel, "
        + "la demande partirait vers le comptoir et vous recevriez une confirmation.";
      out.hidden = false;
    });
  }

  /* --- 4. Année du pied de page. */
  function year() {
    var el = document.getElementById("year");
    if (el) { el.textContent = String(new Date().getFullYear()); }
  }

  renderStatus();
  markToday();
  wireMockForm();
  year();
  setInterval(renderStatus, 60000);   // le badge suit l'heure pendant la visite
  window.__ok = true;                 // sonde de QA : le script est allé au bout
})();
