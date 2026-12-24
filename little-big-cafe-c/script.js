/* Little Big Café — démo Seinely (site non officiel)
   Aucun envoi réseau, aucun cookie, aucun stockage : tout reste dans la page. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const euros = (centimes) =>
    new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: centimes % 100 ? 2 : 0 }).format(centimes / 100);

  const copier = async (texte, zone) => {
    try {
      await navigator.clipboard.writeText(texte);
      zone.textContent = "Texte copié. Rien n’a été envoyé.";
    } catch {
      zone.textContent = "La copie est bloquée par ce navigateur. Sélectionnez le texte à la main.";
    }
  };

  /* ---------- Navigation mobile ---------- */
  const menuBouton = $(".menu-bouton");
  const nav = $(".nav");
  if (menuBouton && nav) {
    const basculer = (ouvert) => {
      nav.classList.toggle("ouvert", ouvert);
      menuBouton.setAttribute("aria-expanded", String(ouvert));
      menuBouton.textContent = ouvert ? "Fermer" : "Menu";
    };
    menuBouton.addEventListener("click", () => basculer(!nav.classList.contains("ouvert")));
    nav.addEventListener("click", (e) => e.target.closest("a") && basculer(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("ouvert")) {
        basculer(false);
        menuBouton.focus();
      }
    });
  }

  /* ---------- Jour courant dans les tableaux d'horaires (heure de Paris) ---------- */
  const jour = new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "Europe/Paris" }).format(new Date());
  $$(`.horaires tr[data-jour="${jour}"]`).forEach((ligne) => {
    ligne.classList.add("auj");
    $("th", ligne).append(" (aujourd’hui)");
  });

  /* ---------- Outil 1 : simulateur de tablée ---------- */
  const simu = $("#simulateur");
  const disponibles = { cafe: true, bagel: true, cookie: true, muffin: true };
  let calculer = () => {};
  if (simu) {
    // Prix publics relevés (en centimes) : brunch, rouen.fr ; déjeuner, Tendance Ouest. À confirmer.
    const FORMULES = {
      brunch: { nom: "Brunch du samedi", grand: 2900, petit: 1500 },
      dejeuner: { nom: "Formule déjeuner", grand: 2000, petit: 1400 },
      aucune: null,
    };
    const NOMS = { grand: "grand", petit: "petit", cafe: "Café de spécialité", bagel: "Bagel au butternut rôti", cookie: "Cookie", muffin: "Muffin" };
    const quantites = { grand: 2, petit: 1, cafe: 0, bagel: 0, cookie: 0, muffin: 0 };
    const MAX = 12;

    // Prix saisi pendant la démo : null si vide, NaN si illisible.
    const prixEssai = (id) => {
      const brut = $(`#prix-${id}`).value.trim().replace(/\s|€/g, "").replace(",", ".");
      if (!brut) return null;
      return /^\d{1,3}(\.\d{1,2})?$/.test(brut) ? Math.round(Number(brut) * 100) : NaN;
    };

    calculer = () => {
      const choix = $("input[name=formule]:checked", simu).value;
      const formule = FORMULES[choix];
      const lignes = [];
      let total = 0;
      let sansPrix = 0;
      for (const id in disponibles) if (!disponibles[id]) quantites[id] = 0;

      if (formule) {
        for (const taille of ["grand", "petit"]) {
          const n = quantites[taille];
          if (!n) continue;
          total += n * formule[taille];
          lignes.push([`${n} × ${formule.nom}, ${NOMS[taille]}`, euros(n * formule[taille])]);
        }
      }
      for (const id of Object.keys(disponibles)) {
        const n = quantites[id];
        const champ = $(`#prix-${id}`);
        const prix = prixEssai(id);
        champ.setAttribute("aria-invalid", String(Number.isNaN(prix)));
        $(`#erreur-${id}`).hidden = !Number.isNaN(prix);
        $(`[data-article="${id}"]`).classList.toggle("epuise", !disponibles[id]);
        $(`[data-statut="${id}"]`).textContent = disponibles[id] ? "Vente à l’unité et prix à confirmer" : "Marqué « épuisé » dans l’outil 3";
        if (!n) continue;
        if (prix === null || Number.isNaN(prix)) {
          sansPrix += n;
          lignes.push([`${n} × ${NOMS[id]}`, "prix à confirmer"]);
        } else {
          total += n * prix;
          lignes.push([`${n} × ${NOMS[id]} (prix d’essai)`, euros(n * prix)]);
        }
      }

      $$("[data-pas]", simu).forEach((bloc) => {
        const id = bloc.dataset.pas;
        $("output", bloc).value = quantites[id];
        const [moins, plus] = $$("button", bloc);
        const bloque = (id in disponibles && !disponibles[id]) || (!formule && (id === "grand" || id === "petit"));
        moins.disabled = bloque || quantites[id] === 0;
        plus.disabled = bloque || quantites[id] === MAX;
      });

      const envies = $$("input[name=envie]:checked", simu).map((c) => c.value);
      if (envies.length) lignes.push(["À signaler", envies.join(", ")]);
      if (!lignes.length) lignes.push(["Votre ticket est vide.", ""]);

      $("#ticket-lignes").replaceChildren(
        ...lignes.map(([gauche, droite]) => {
          const li = document.createElement("li");
          for (const texte of [gauche, droite]) {
            const span = document.createElement("span");
            span.textContent = texte;
            li.append(span);
          }
          return li;
        })
      );
      $("#ticket-total").value = euros(total);
      $("#ticket-reserve").textContent = sansPrix
        ? `Hors total : ${sansPrix} article${sansPrix > 1 ? "s" : ""} dont le prix n’est pas publié.`
        : "";
      return { lignes, total };
    };

    simu.addEventListener("click", (e) => {
      const bouton = e.target.closest("[data-pas] button");
      if (!bouton) return;
      const id = bouton.closest("[data-pas]").dataset.pas;
      quantites[id] = Math.min(MAX, Math.max(0, quantites[id] + Number(bouton.dataset.delta)));
      calculer();
    });
    simu.addEventListener("input", () => calculer());
    $("#copier-ticket").addEventListener("click", () => {
      const { lignes, total } = calculer();
      const texte = ["DÉMO Seinely : simulation, commande non transmise", ...lignes.map((l) => l.filter(Boolean).join(" : ")), `Total indicatif : ${euros(total)} (prix à confirmer)`].join("\n");
      copier(texte, $("#ticket-retour"));
    });
    calculer();
  }

  /* ---------- Outil 3 : tableau de bord ---------- */
  const bord = $("#bord");
  if (bord) {
    const onglets = $$("[role=tab]", bord);
    const activer = (onglet, focus) => {
      onglets.forEach((o) => {
        const actif = o === onglet;
        o.setAttribute("aria-selected", String(actif));
        o.tabIndex = actif ? 0 : -1;
        document.getElementById(o.getAttribute("aria-controls")).hidden = !actif;
      });
      if (focus) onglet.focus();
    };
    onglets.forEach((onglet, i) => {
      onglet.addEventListener("click", () => activer(onglet));
      onglet.addEventListener("keydown", (e) => {
        const cible = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: onglets.length - 1 }[e.key];
        if (cible === undefined) return;
        e.preventDefault();
        activer(onglets[(cible + onglets.length) % onglets.length], true);
      });
    });

    // Avis : brouillons de réponse
    const BROUILLONS = {
      positif: "Bonjour,\n\nMerci d’avoir pris le temps d’écrire. [Reprendre un détail précis de l’avis.]\n\nÀ bientôt rue aux Ours,\nMarine et Manon",
      critique: "Bonjour,\n\nMerci de nous l’avoir signalé, et désolées que votre passage n’ait pas été à la hauteur. [Dire ce qui a été vérifié ou corrigé.]\n\nNous aimerions en parler avec vous : passez nous voir ou appelez-nous.\nMarine et Manon",
      question: "Bonjour,\n\nMerci pour votre question. [Répondre en une phrase.]\n\nSi vous avez une allergie, prévenez-nous avant votre venue pour que nous vérifiions ensemble.\nMarine et Manon",
    };
    const type = $("#type-avis");
    const brouillon = $("#brouillon");
    const remplir = () => { brouillon.value = BROUILLONS[type.value]; };
    type.addEventListener("change", remplir);
    $("#copier-brouillon").addEventListener("click", () => copier(brouillon.value, $("#brouillon-retour")));
    remplir();

    // Horaires : aperçu côté client
    const lisible = (h) => h.replace(/^0/, "").replace(":", " h ").replace(" h 00", " h");
    const apercu = () => {
      $("#apercu-horaires").replaceChildren(
        ...$$(".jour-reglage", bord).map((ligne) => {
          const [debut, fin] = $$("input[type=time]", ligne);
          const ouvert = $("input[type=checkbox]", ligne).checked;
          debut.disabled = fin.disabled = !ouvert;
          let texte = "fermé";
          if (ouvert) texte = debut.value && fin.value && debut.value < fin.value ? `${lisible(debut.value)} à ${lisible(fin.value)}` : "horaires à corriger";
          const li = document.createElement("li");
          li.textContent = `${ligne.dataset.nom} : ${texte}`;
          return li;
        })
      );
    };
    $("#volet-horaires").addEventListener("input", apercu);
    apercu();

    // Carte : disponibilité répercutée dans l'outil 1
    $$("[data-dispo]", bord).forEach((c) =>
      c.addEventListener("change", () => {
        disponibles[c.dataset.dispo] = c.checked;
        calculer();
        $("#dispo-retour").textContent = `${c.dataset.nom} : ${c.checked ? "disponible" : "épuisé"}. L’outil 1 est à jour.`;
      })
    );

    // Demandes
    const compter = () => {
      const n = $$(".demande:not(.fait)", bord).length;
      $("#demandes-compte").textContent = n ? `${n} demande${n > 1 ? "s" : ""} d’exemple à traiter` : "Toutes les demandes d’exemple sont traitées";
    };
    $$(".demande button", bord).forEach((b) =>
      b.addEventListener("click", () => {
        const fait = b.closest(".demande").classList.toggle("fait");
        b.textContent = fait ? "Rouvrir" : "Marquer traitée";
        compter();
      })
    );
    compter();
  }

  /* ---------- Formulaire de contact (maquette) ---------- */
  const formulaire = $("#formulaire");
  if (formulaire) {
    $("button[type=submit]", formulaire).disabled = false;
    formulaire.noValidate = true;
    const verifier = (champ) => {
      const ok = champ.checkValidity();
      champ.setAttribute("aria-invalid", String(!ok));
      $(`#${champ.id}-erreur`).textContent = ok ? "" : champ.dataset.erreur;
      return ok;
    };
    const champs = $$("[data-erreur]", formulaire);
    champs.forEach((c) => c.addEventListener("input", () => c.getAttribute("aria-invalid") === "true" && verifier(c)));
    formulaire.addEventListener("submit", (e) => {
      e.preventDefault();
      const fautifs = champs.filter((c) => !verifier(c));
      const zone = $("#formulaire-retour");
      if (fautifs.length) {
        zone.textContent = "";
        fautifs[0].focus();
        return;
      }
      zone.textContent = "Le formulaire est bien rempli, mais rien n’a été envoyé : c’est une maquette de la démo Seinely. Pour joindre le café, utilisez le téléphone.";
    });
  }
})();
