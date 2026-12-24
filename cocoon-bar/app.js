// Côcoon Bar — démo Seinely. Aucune donnée envoyée : tout reste dans le navigateur.
(function () {
  "use strict";

  // Menu mobile
  var burger = document.getElementById("burger");
  var liens = document.getElementById("liens");
  if (burger && liens) {
    burger.addEventListener("click", function () {
      var ouvert = liens.classList.toggle("ouvert");
      burger.setAttribute("aria-expanded", ouvert ? "true" : "false");
    });
  }

  // Surligner le jour courant dans les horaires
  var jour = new Date().getDay();
  document.querySelectorAll(".horaires tr[data-jour]").forEach(function (tr) {
    if (parseInt(tr.getAttribute("data-jour"), 10) === jour) tr.classList.add("aujourdhui");
    var txt = tr.textContent || "";
    if (/Fermé/.test(txt)) tr.classList.add("ferme");
  });

  // Formulaire groupes / privatisation (démo : récapitulatif local, aucun envoi)
  var form = document.getElementById("form-resa");
  if (form) {
    var dateInput = document.getElementById("date");
    if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = document.getElementById("nom").value.trim();
      var tel = document.getElementById("tel").value.trim();
      var type = document.getElementById("type").value;
      var pers = document.getElementById("pers").value.trim();
      var date = document.getElementById("date").value;
      var heure = document.getElementById("heure").value;
      var msg = document.getElementById("msg").value.trim();
      var erreur = document.getElementById("resa-erreur");
      var recap = document.getElementById("recap");
      if (!nom || !tel || !pers || !date) {
        erreur.textContent = "Merci de remplir nom, téléphone, nombre de personnes et date.";
        recap.classList.remove("visible");
        return;
      }
      if (parseInt(pers, 10) < 2) {
        erreur.textContent = "Une demande de groupe commence à 2 personnes.";
        recap.classList.remove("visible");
        return;
      }
      erreur.textContent = "";
      var d = new Date(date + "T12:00:00");
      var dateFr = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      var lignes = [
        "Demande — Côcoon Bar, 46 rue de Fontenelle, Rouen",
        "Type : " + type,
        "Nom : " + nom + " · Tél. : " + tel,
        "Personnes : " + pers,
        "Date : " + dateFr + " · arrivée " + heure
      ];
      if (d.getDay() === 1) lignes.push("Note : le lundi est le jour de fermeture public — privatisation à discuter avec le patron.");
      if (msg) lignes.push("Message : " + msg);
      lignes.push("", "Démo : rien n'a été envoyé. En production, Mathieu reçoit cette demande dans Côté patron et confirme en personne.");
      document.getElementById("recap-texte").textContent = lignes.join("\n");
      recap.classList.add("visible");
      recap.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  // Wallet maquette : tampons simulés
  var zone = document.getElementById("tampons");
  if (zone) {
    var total = 8, pleins = 5;
    var texte = document.getElementById("tampon-texte");
    function dessiner() {
      zone.innerHTML = "";
      for (var i = 0; i < total; i++) {
        var s = document.createElement("span");
        s.className = "tampon" + (i < pleins ? " plein" : "");
        s.textContent = i < pleins ? "✦" : "";
        zone.appendChild(s);
      }
      texte.textContent = pleins >= total
        ? total + " tampons sur " + total + " — récompense à valider avec le patron (exemple)"
        : pleins + " tampons sur " + total + " — plus que " + (total - pleins) + " visite" + (total - pleins > 1 ? "s" : "") + " (exemple)";
    }
    dessiner();
    document.getElementById("btn-tampon").addEventListener("click", function () {
      if (pleins < total) { pleins++; dessiner(); }
    });
    document.getElementById("btn-reset").addEventListener("click", function () {
      pleins = 5; dessiner();
    });
  }

  // Côté patron : onglets
  var boutons = document.querySelectorAll(".patron-menu button[data-panneau]");
  boutons.forEach(function (b) {
    b.addEventListener("click", function () {
      boutons.forEach(function (x) { x.classList.remove("actif"); });
      b.classList.add("actif");
      document.querySelectorAll(".panneau").forEach(function (p) { p.classList.remove("actif"); });
      var cible = document.getElementById(b.getAttribute("data-panneau"));
      if (cible) cible.classList.add("actif");
    });
  });
})();
