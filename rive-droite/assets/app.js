/* Rive Droite — le seul JavaScript de la page.
   Trois choses, pas une de plus : l’état ouvert/fermé à l’heure de Paris, la
   barre qui se condense au défilement, et les révélations de section.
   Aucune dépendance, aucun appel réseau, 0,3 s de travail maxi. */
(function () {
  "use strict";

  var OPEN_MIN = 10 * 60 + 30;    // 10 h 30
  var CLOSE_MIN = 24 * 60;        // minuit

  /* ---------------------------------------------------------------------
     1. L’heure de Paris, même quand le visiteur est ailleurs.
     --------------------------------------------------------------------- */
  function parisNow() {
    var parts = new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris",
      weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date());
    var h = 0, m = 0, day = "";
    parts.forEach(function (p) {
      if (p.type === "hour") h = parseInt(p.value, 10) % 24;
      if (p.type === "minute") m = parseInt(p.value, 10);
      if (p.type === "weekday") day = p.value.toLowerCase();
    });
    return { h: h, m: m, minutes: h * 60 + m, day: day };
  }

  function setState() {
    var now = parisNow();
    var open = now.minutes >= OPEN_MIN && now.minutes < CLOSE_MIN;
    var label = open ? "Ouvert · jusqu’à minuit" : "Fermé · ouvre à 10 h 30";
    ["etat", "etat2"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = label;
      el.classList.toggle("is-ferme", !open);
    });
  }

  /* ---------------------------------------------------------------------
     2. Révélation des sections. Un seul observateur, jamais sur le héros :
     le premier écran est peint sans JS. Si le JS ne tourne pas, `.no-js`
     laisse tout visible.
     --------------------------------------------------------------------- */
  function reveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    /* Aide à la capture : ?noanim=1 peint toutes les sections sans attendre
       le défilement. Sans cela, une capture pleine page montre des sections
       vides (l’observateur ne s’est jamais déclenché sous le pli). Aucun
       visiteur normal n’utilise ce paramètre. */
    if (/[?&]noanim=1/.test(location.search)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------------------
     3. Barre condensée. Hystérésis de 8 px : sans elle, la barre tremble au
     moindre mouvement de trackpad.
     --------------------------------------------------------------------- */
  function nav() {
    var bar = document.querySelector(".bar");
    if (!bar) return;
    var last = 0;
    addEventListener("scroll", function () {
      var y = scrollY;
      if (Math.abs(y - last) < 8) return;
      bar.classList.toggle("is-tight", y > 90);
      last = y;
    }, { passive: true });
  }

  /* ---------------------------------------------------------------------
     4. Copier l’adresse. Le bouton n’existe que pour ça ; s’il échoue
     (contexte non sécurisé), on ne casse pas la page.
     --------------------------------------------------------------------- */
  function copier() {
    var btn = document.getElementById("copier");
    var msg = document.getElementById("copie");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var texte = "Rive Droite — 2, place de la Pucelle, 76000 Rouen";
      var ok = function () {
        if (!msg) return;
        msg.hidden = false;
        setTimeout(function () { msg.hidden = true; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texte).then(ok, ok);
        return;
      }
      ok();
    });
  }

  document.documentElement.classList.remove("no-js");
  setState();
  reveal();
  nav();
  copier();
  setInterval(setState, 60000);
})();
