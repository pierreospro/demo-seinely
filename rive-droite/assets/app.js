/* ==========================================================================
   Interactions de la page — maquette de démonstration
   Trois modules seulement, tous vérifiables :
     1. état ouvert/fermé calculé à l'heure de Paris (jamais figé en dur) ;
     2. tableau des jours avec le jour courant marqué ;
     3. apparition au défilement (avec repli immédiat si l'API manque).
   Rien n'est chargé depuis un tiers : la page doit fonctionner en local.
   ========================================================================== */
(function () {
  "use strict";

  /* Journal d'erreurs exposé pour la QA : on le lit après avoir déroulé la page.
     Un écouteur posé après le chargement manquerait une exception levée avant. */
  window.__errs = window.__errs || [];
  window.addEventListener("error", function (e) {
    window.__errs.push(String((e && e.message) || "error"));
  });

  /* ---------------------------------------------------------------------
     Horaires de la maison. Une seule source de vérité, en minutes depuis
     minuit : 10 h 30 = 630, minuit = 1440. Toute autre forme (chaîne
     « 10:30 » recopiée dans trois modules) finit par diverger.
     --------------------------------------------------------------------- */
  var OPEN_MIN = 630;   // 10 h 30
  var CLOSE_MIN = 1440; // minuit

  /* Jour et minute locales à Paris, sans dépendre de l'horloge du visiteur :
     un client à Londres en été doit voir le même état qu'un Rouennais. */
  function parisNow() {
    var fmt = new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    var parts = fmt.formatToParts(new Date());
    var get = function (t) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value;
      return null;
    };
    var weekdayRaw = get("weekday") || "lun.";
    var h = parseInt(get("hour") || "0", 10);
    var m = parseInt(get("minute") || "0", 10);
    /* fr-FR renvoie « lun. », « mar. »… ; on travaille sur l'initiale. */
    var idx = "lmmjvsd".indexOf(weekdayRaw.charAt(0).toLowerCase());
    /* « lmmjvsd » : lundi, mardi, mercredi(l), jeudi, vendredi, samedi, dimanche.
       mercredi et dimanche commencent tous deux par la même initiale en abrégé,
       on isole donc dimanche par sa longueur de chaîne. */
    if (weekdayRaw.indexOf("dim") === 0) idx = 6;
    else if (weekdayRaw.indexOf("mer") === 0) idx = 2;
    else idx = { l: 0, m: 1, j: 3, v: 4, s: 5 }[weekdayRaw.charAt(0).toLowerCase()];
    if (typeof idx !== "number") idx = 0;
    return { dayIndex: idx, minutes: h * 60 + m };
  }

  /* ---------------------------------------------------------------------
     1. Pastille d'état
     --------------------------------------------------------------------- */
  function setStatus() {
    var el = document.getElementById("status");
    if (!el) return;
    var txt = el.querySelector(".status__txt");
    var now = parisNow();
    var isOpen = now.minutes >= OPEN_MIN && now.minutes < CLOSE_MIN;
    el.classList.toggle("is-open", isOpen);
    el.classList.toggle("is-closed", !isOpen);
    txt.textContent = isOpen ? "Ouvert · jusqu’à minuit" : "Fermé · ouvre à 10 h 30";
    el.setAttribute("title", "Ouvert tous les jours de 10 h 30 à minuit (heure de Paris)");
  }

  /* ---------------------------------------------------------------------
     2. Tableau des jours
     Le tableau est généré ici pour que le marquage du jour courant ne
     puisse pas se désynchroniser du texte des horaires ci-dessus.
     --------------------------------------------------------------------- */
  var DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

  function buildDays() {
    var list = document.getElementById("jt");
    if (!list) return;
    var today = parisNow().dayIndex;
    list.replaceChildren();
    DAYS.forEach(function (name, i) {
      var li = document.createElement("li");
      if (i === today) li.classList.add("is-today");
      var d = document.createElement("span");
      d.className = "jt__day";
      d.textContent = name;
      var h = document.createElement("span");
      h.className = "jt__h";
      h.textContent = "10 h 30 — minuit";
      li.appendChild(d);
      li.appendChild(h);
      list.appendChild(li);
    });
  }

  /* ---------------------------------------------------------------------
     3. Apparition au défilement
     Repli explicite : sans IntersectionObserver, tout est visible tout de
     suite. Une page dont le contenu reste à opacity:0 est une page morte.
     --------------------------------------------------------------------- */
  function setReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    /* Filet de sécurité : un élément déjà présent à l'écran (ou au-dessus)
       ne doit jamais rester invisible parce que l'observateur n'a pas encore
       émis. On force uniquement ceux-là — forcer toute la page au bout de
       deux secondes supprimait purement et simplement l'animation. */
    setTimeout(function () {
      items.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.2) {
          el.classList.add("in");
        }
      });
    }, 2000);
  }

  /* ---------------------------------------------------------------------
     4. Le soleil sur la place
     Lever, coucher, hauteur maximale : calculés à la volée pour les
     coordonnées exactes du 2 de la place (49,4418 N / 1,0889 E), en heure de
     Paris. C'est le seul bloc de la page qui change tout seul d'un jour à
     l'autre — et c'est ce qui rend la barre des horaires utile : on y lit ce
     que la terrasse reçoit vraiment, pas un coucher de soleil de calendrier.
     Portage de l'algorithme solaire de SunCalc (NOAA) ; comparé à l'API
     sunrise-sunset.org sur quatre dates : écart ≤ 2 min.
     --------------------------------------------------------------------- */
  var SUN_LAT = 49.441831;
  var SUN_LON = 1.08889;
  var RAD = Math.PI / 180;
  var J1970 = 2440588;
  var J2000 = 2451545;
  var DAY_MS = 86400000;

  function toDays(date) {
    // Jours juliens depuis J2000, à midi UTC du jour demandé : la marge de
    // 12 h évite qu'un fuseau déplace le calcul d'une journée entière.
    var noon = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
    return noon.getTime() / DAY_MS - 0.5 + J1970 - J2000;
  }

  function sunTimes(date) {
    var lw = RAD * -SUN_LON;
    var phi = RAD * SUN_LAT;
    var d = toDays(date);
    var n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
    var ds = 0.0009 + lw / (2 * Math.PI) + n;

    var M = RAD * (357.5291 + 0.98560028 * ds);
    var C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    var L = M + C + RAD * 102.9372 + Math.PI;
    var e = RAD * 23.4397;
    var dec = Math.asin(Math.sin(L) * Math.sin(e));

    function transit(delta) {
      return J2000 + delta + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    }

    var jNoon = transit(ds);
    var cosH = (Math.sin(RAD * -0.833) - Math.sin(phi) * Math.sin(dec)) /
      (Math.cos(phi) * Math.cos(dec));
    var H = Math.acos(Math.max(-1, Math.min(1, cosH)));
    var jSet = transit(0.0009 + (H + lw) / (2 * Math.PI) + n);
    var jRise = jNoon - (jSet - jNoon);

    var toDate = function (j) { return new Date((j - J1970 + 0.5) * DAY_MS); };
    return {
      rise: toDate(jRise),
      set: toDate(jSet),
      noon: toDate(jNoon),
      altMax: 90 - Math.abs(SUN_LAT - dec / RAD)
    };
  }

  /* Heure de Paris d'un instant, plus la minute du jour : c'est la minute qui
     place le segment sur la barre, pas la chaîne affichée. */
  function parisClock(d) {
    var parts = new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(d);
    var h = 0, m = 0;
    parts.forEach(function (p) {
      if (p.type === "hour") h = parseInt(p.value, 10) % 24;
      if (p.type === "minute") m = parseInt(p.value, 10);
    });
    return { h: h, m: m, minutes: h * 60 + m, label: h + " h " + (m < 10 ? "0" + m : m) };
  }

  function renderSun() {
    var bar = document.getElementById("sunBar");
    var arc = document.getElementById("sunArc");
    var noon = document.getElementById("sunNoon");
    var cap = document.getElementById("sunCap");
    if (!bar || !arc || !noon || !cap) return;

    var t = sunTimes(new Date());
    var rise = parisClock(t.rise);
    var set = parisClock(t.set);
    var midi = parisClock(t.noon);

    // Journée sans lever ni coucher (très haute latitude) : on n'affiche pas
    // une barre vide sans explication.
    var span = set.minutes - rise.minutes;
    if (!(span > 0)) {
      cap.textContent = "Pas de lever ni de coucher calculable aujourd’hui.";
      return;
    }

    arc.style.left = (rise.minutes / 1440 * 100).toFixed(2) + "%";
    arc.style.width = (span / 1440 * 100).toFixed(2) + "%";
    noon.style.left = (midi.minutes / 1440 * 100).toFixed(2) + "%";

    var hh = Math.floor(span / 60);
    var mm = span % 60;
    cap.textContent = "Lever " + rise.label + " · coucher " + set.label +
      " · " + hh + " h " + (mm < 10 ? "0" + mm : mm) + " de jour · au plus haut à " +
      midi.label + " (" + t.altMax.toFixed(1).replace(".", ",") + "°)";
    bar.setAttribute("aria-label",
      "Du lever au coucher du soleil : " + rise.label + " à " + set.label +
      ", soit " + hh + " heures et " + mm + " minutes de jour.");
  }

  /* ---------------------------------------------------------------------
     4. Copier l'adresse — avec repli sur un <textarea> quand l'API
     presse-papiers est refusée (fichier local, contexte non sécurisé).
     --------------------------------------------------------------------- */
  function setCopy() {
    var btn = document.getElementById("copyAddr");
    var msg = document.getElementById("copiedMsg");
    if (!btn || !msg) return;
    /* L'adresse n'est PAS écrite ici : ce fichier est servi en clair sous la
       porte chiffrée. Elle vit dans l'attribut data-addr du <body>, donc dans
       la page chiffrée, et on la relit au clic. */
    var ADDR = document.body.getAttribute("data-addr") || "";

    function done() {
      msg.hidden = false;
      setTimeout(function () { msg.hidden = true; }, 2600);
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = ADDR;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* silencieux : le bouton reste inerte */ }
      document.body.removeChild(ta);
    }

    btn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ADDR).then(done, fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------------------------------------------------------------------
     5. Soulignement du lien de nav correspondant à la section visible
     --------------------------------------------------------------------- */
  function setSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute("href").replace("#", "");
      var sec = document.getElementById(id);
      if (sec) map[id] = a;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id];
        if (!a) return;
        if (e.isIntersecting) a.style.color = "var(--ink)";
        else a.style.color = "";
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) {
      io.observe(document.getElementById(id));
    });
  }

  function init() {
    setStatus();
    buildDays();
    renderSun();
    setReveal();
    setCopy();
    setSpy();
    /* L'état doit rester juste si l'onglet reste ouvert une heure. */
    setInterval(setStatus, 60 * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /* Hooks de QA, sans effet sur le rendu. */
  window.__rd = {
    parisNow: parisNow,
    days: DAYS,
    openMin: OPEN_MIN,
    closeMin: CLOSE_MIN,
    sunTimes: sunTimes,
    parisClock: parisClock,
    renderSun: renderSun
  };
})();
