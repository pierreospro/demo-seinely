/* Little Big Café — démo Seinely (site non officiel)
   Aucun envoi réseau, aucun cookie. Les essais (demande Tablée, articles épuisés)
   restent dans l’onglet du navigateur (sessionStorage) et s’effacent à sa fermeture. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EN = document.documentElement.lang === "en";
  const t = (fr, en) => (EN ? en : fr);

  /* ---------- Mémoire de l'onglet : relie Tablée et Côté patron ---------- */
  const CLE = "lbc-demo";
  let memoire = { epuises: [], demande: null };
  try { memoire = { ...memoire, ...JSON.parse(sessionStorage.getItem(CLE)) }; } catch { /* stockage indisponible */ }
  const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(memoire)); } catch { /* idem */ } };
  const creer = (balise, texte, classe) => {
    const e = document.createElement(balise);
    e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  };
  const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
  const groupe = (d) => [d.grand && pluriel(d.grand, t("grand", "big one"), t("grands", "big ones")), d.petit && pluriel(d.petit, t("petit", "little one"), t("petits", "little ones"))].filter(Boolean).join(t(" et ", " and "));
  const moment = (d) => `${new Intl.DateTimeFormat(t("fr-FR", "en-GB"), { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${d.date}T12:00`))}${t(" à ", " at ")}${EN ? d.heure.replace(":", ".") : d.heure.replace(":", " h ").replace(" h 00", " h")}`;
  const ENVIES = { vegan: "vegan", gluten: t("sans gluten", "gluten-free"), lactose: t("sans lactose", "lactose-free"), poussette: t("avec poussette", "with a pushchair") };
  const NOMS_FORMULE = { brunch: t("Brunch du samedi", "Saturday brunch"), dejeuner: t("Formule déjeuner", "Set lunch"), aucune: t("Sans formule", "No set menu") };

  const euros = (centimes) =>
    new Intl.NumberFormat(t("fr-FR", "en-GB"), { style: "currency", currency: "EUR", minimumFractionDigits: centimes % 100 ? 2 : 0 }).format(centimes / 100);

  const copier = async (texte, zone) => {
    try {
      await navigator.clipboard.writeText(texte);
      zone.textContent = t("Texte copié. Rien n’a été envoyé.", "Text copied. Nothing was sent.");
    } catch {
      zone.textContent = t("La copie est bloquée par ce navigateur. Sélectionnez le texte à la main.", "This browser blocks copying. Select the text by hand.");
    }
  };

  /* ---------- Navigation mobile ---------- */
  const menuBouton = $(".menu-bouton");
  const nav = $(".nav");
  if (menuBouton && nav) {
    const basculer = (ouvert) => {
      nav.classList.toggle("ouvert", ouvert);
      menuBouton.setAttribute("aria-expanded", String(ouvert));
      menuBouton.textContent = ouvert ? t("Fermer", "Close") : "Menu";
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
    $("th", ligne).append(t(" (aujourd’hui)", " (today)"));
  });

  /* ---------- Outil 1 : Tablée, demande à confirmer ---------- */
  const simu = $("#simulateur");
  if (simu) {
    // Prix publics relevés (en centimes) : brunch, rouen.fr ; déjeuner, Tendance Ouest. À confirmer.
    const FORMULES = { brunch: { grand: 2900, petit: 1500 }, dejeuner: { grand: 2000, petit: 1400 }, aucune: null };
    const TAILLES = { grand: t("grand", "big one"), petit: t("petit", "little one") };
    const ARTICLES = { cafe: t("Café de spécialité", "Speciality coffee"), bagel: t("Bagel au butternut rôti", "Roasted butternut bagel"), cookie: "Cookie", muffin: "Muffin" };
    const quantites = { grand: 2, petit: 1, cafe: 0, bagel: 0, cookie: 0, muffin: 0 };
    const MAX = 12;
    const epuise = (id) => memoire.epuises.includes(id);
    const choix = () => $("input[name=formule]:checked", simu).value;
    const envies = () => $$("input[name=envie]:checked", simu).map((c) => c.value);

    // Prix saisi pendant la démo : null si vide, NaN si illisible.
    const prixEssai = (id) => {
      const brut = $(`#prix-${id}`).value.trim().replace(/\s|€/g, "").replace(",", ".");
      if (!brut) return null;
      return /^\d{1,3}(\.\d{1,2})?$/.test(brut) ? Math.round(Number(brut) * 100) : NaN;
    };

    const calculer = () => {
      const nom = NOMS_FORMULE[choix()];
      const formule = FORMULES[choix()];
      const lignes = [];
      let total = 0;
      let sansPrix = 0;
      for (const taille of ["grand", "petit"]) {
        const n = quantites[taille];
        if (!n) continue;
        if (formule) total += n * formule[taille];
        lignes.push([`${n} × ${nom}, ${TAILLES[taille]}`, formule ? euros(n * formule[taille]) : ""]);
      }
      for (const id of Object.keys(ARTICLES)) {
        if (epuise(id)) quantites[id] = 0;
        const n = quantites[id];
        const prix = prixEssai(id);
        $(`#prix-${id}`).setAttribute("aria-invalid", String(Number.isNaN(prix)));
        $(`#erreur-${id}`).hidden = !Number.isNaN(prix);
        $(`[data-article="${id}"]`).classList.toggle("epuise", epuise(id));
        $(`[data-statut="${id}"]`).textContent = epuise(id) ? t("Marqué « épuisé » dans Côté patron", "Marked “sold out” on the owner’s side") : t("Vente à l’unité et prix à confirmer", "Sold singly and price: to be confirmed");
        if (!n) continue;
        if (prix === null || Number.isNaN(prix)) {
          sansPrix += n;
          lignes.push([`${n} × ${ARTICLES[id]}`, t("prix à confirmer", "price to be confirmed")]);
        } else {
          total += n * prix;
          lignes.push([`${n} × ${ARTICLES[id]} ${t("(prix d’essai)", "(trial price)")}`, euros(n * prix)]);
        }
      }
      $$("[data-pas]", simu).forEach((bloc) => {
        const id = bloc.dataset.pas;
        $("output", bloc).value = quantites[id];
        const [moins, plus] = $$("button", bloc);
        moins.disabled = epuise(id) || quantites[id] === 0 || (id in TAILLES && quantites.grand + quantites.petit === 1);
        plus.disabled = epuise(id) || quantites[id] === MAX;
      });
      if (envies().length) lignes.push([t("À signaler", "Please note"), envies().map((e) => ENVIES[e]).join(", ")]);
      $("#ticket-lignes").replaceChildren(
        ...lignes.map(([gauche, droite]) => {
          const li = document.createElement("li");
          li.append(creer("span", gauche), creer("span", droite));
          return li;
        })
      );
      $("#ticket-total").value = euros(total);
      $("#ticket-reserve").textContent = sansPrix
        ? t(`Hors total : ${pluriel(sansPrix, "article", "articles")} dont le prix n’est pas publié.`, `Not in the total: ${pluriel(sansPrix, "item", "items")} with no published price.`)
        : "";
    };

    /* Date et heure : jours et horaires publiés (mardi dès 11 h 30, fermé dimanche et lundi) */
    const date = $("#date-t");
    const heure = $("#heure-t");
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const jourDe = (v) => new Date(`${v}T12:00`).getDay();
    const demain = new Date();
    demain.setDate(demain.getDate() + 1);
    date.min = iso(demain);
    const samedi = new Date(demain);
    samedi.setDate(samedi.getDate() + ((6 - samedi.getDay() + 7) % 7));
    date.value = iso(samedi);
    const heures = () => {
      const avant = heure.value;
      const options = [];
      for (let m = date.value && jourDe(date.value) === 2 ? 690 : 600; m <= 1020; m += 30) {
        const h = Math.floor(m / 60);
        const mm = String(m % 60).padStart(2, "0");
        options.push(new Option(EN ? `${h}.${mm}` : `${h} h${m % 60 ? ` ${mm}` : ""}`, `${String(h).padStart(2, "0")}:${mm}`));
      }
      heure.replaceChildren(...options);
      heure.value = options.some((o) => o.value === avant) ? avant : "12:00";
    };
    const verifierDate = () => {
      let erreur = "";
      if (!date.value) erreur = t("Choisissez une date.", "Choose a date.");
      else if (date.value < date.min) erreur = t("Choisissez une date à partir de demain.", "Choose a date from tomorrow onwards.");
      else if ([0, 1].includes(jourDe(date.value))) erreur = t("Le café est fermé le dimanche et le lundi.", "The café is closed on Sundays and Mondays.");
      else if (choix() === "brunch" && jourDe(date.value) !== 6) erreur = t("Le brunch est servi le samedi. Changez de date ou de formule.", "Brunch is served on Saturdays. Change the date or the set menu.");
      $("#date-t-erreur").textContent = erreur;
      date.setAttribute("aria-invalid", String(!!erreur));
      return !erreur;
    };

    const suivre = () => {
      const d = memoire.demande;
      const zone = $("#suivi");
      zone.hidden = !d;
      if (!d) return;
      zone.className = `suivi ${d.statut === "attente" ? "" : d.statut}`;
      const TITRES = { attente: t("Demande à confirmer", "Request awaiting confirmation"), oui: t("Demande confirmée", "Request accepted"), non: t("Demande refusée", "Request declined") };
      const TEXTES = {
        attente: t("La table n’est pas encore réservée : le café doit répondre.", "The table is not booked yet: the café has to reply."),
        oui: t("Confirmée dans Côté patron, pour la démo.", "Accepted on the owner’s side, for the demo."),
        non: t("Refusée dans Côté patron, pour la démo.", "Declined on the owner’s side, for the demo."),
      };
      const lien = creer("a", t("Répondre dans Côté patron", "Reply on the owner’s side"), "bouton");
      lien.href = "patron.html";
      zone.replaceChildren(creer("strong", TITRES[d.statut]), creer("p", `${groupe(d)}, ${moment(d)}. ${TEXTES[d.statut]}`), lien);
    };

    simu.addEventListener("click", (e) => {
      const bouton = e.target.closest("[data-pas] button");
      if (!bouton) return;
      const id = bouton.closest("[data-pas]").dataset.pas;
      quantites[id] = Math.min(MAX, Math.max(0, quantites[id] + Number(bouton.dataset.delta)));
      calculer();
    });
    simu.addEventListener("input", calculer);
    simu.addEventListener("change", (e) => {
      if (e.target === date) heures();
      if (e.target === date || e.target.name === "formule") verifierDate();
    });
    simu.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!verifierDate()) {
        date.focus();
        return;
      }
      memoire.demande = { grand: quantites.grand, petit: quantites.petit, formule: choix(), date: date.value, heure: heure.value, prenom: $("#prenom-t").value.trim(), envies: envies(), statut: "attente" };
      garder();
      suivre();
      $("#suivi").scrollIntoView({ block: "nearest" });
    });
    heures();
    calculer();
    suivre();
    // Retour arrière du navigateur : la page peut revenir d'un cache avec un ancien état.
    window.addEventListener("pageshow", (e) => e.persisted && location.reload());
  }

  /* ---------- Outil 3 : Côté patron ---------- */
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
    const signature = t("Marine et Manon", "Marine and Manon");
    const BROUILLONS = {
      positif: t("Bonjour,\n\nMerci d’avoir pris le temps d’écrire. [Reprendre un détail précis de l’avis.]\n\nÀ bientôt rue aux Ours,\n", "Hello,\n\nThank you for taking the time to write. [Mention a specific detail from the review.]\n\nSee you soon on rue aux Ours,\n") + signature,
      critique: t("Bonjour,\n\nMerci de nous l’avoir signalé, et désolées que votre passage n’ait pas été à la hauteur. [Dire ce qui a été vérifié ou corrigé.]\n\nNous aimerions en parler avec vous : passez nous voir ou appelez-nous.\n", "Hello,\n\nThank you for telling us, and we are sorry your visit was not up to standard. [Say what has been checked or fixed.]\n\nWe would like to talk about it with you: drop in or give us a call.\n") + signature,
      question: t("Bonjour,\n\nMerci pour votre question. [Répondre en une phrase.]\n\nSi vous avez une allergie, prévenez-nous avant votre venue pour que nous vérifiions ensemble.\n", "Hello,\n\nThank you for your question. [Answer in one sentence.]\n\nIf you have an allergy, let us know before you visit so we can check together.\n") + signature,
    };
    const type = $("#type-avis");
    const brouillon = $("#brouillon");
    const remplir = () => { brouillon.value = BROUILLONS[type.value]; };
    type.addEventListener("change", remplir);
    $("#copier-brouillon").addEventListener("click", () => copier(brouillon.value, $("#brouillon-retour")));
    remplir();

    // Horaires : aperçu côté client
    const lisible = (h) => (EN ? h.replace(/^0/, "").replace(":", ".") : h.replace(/^0/, "").replace(":", " h ").replace(" h 00", " h"));
    const apercu = () => {
      $("#apercu-horaires").replaceChildren(
        ...$$(".jour-reglage", bord).map((ligne) => {
          const [debut, fin] = $$("input[type=time]", ligne);
          const ouvert = $("input[type=checkbox]", ligne).checked;
          debut.disabled = fin.disabled = !ouvert;
          let texte = t("fermé", "closed");
          if (ouvert) texte = debut.value && fin.value && debut.value < fin.value ? `${lisible(debut.value)}${t(" à ", " to ")}${lisible(fin.value)}` : t("horaires à corriger", "hours to correct");
          const li = document.createElement("li");
          li.textContent = `${ligne.dataset.nom}${t(" : ", ": ")}${texte}`;
          return li;
        })
      );
    };
    $("#volet-horaires").addEventListener("input", apercu);
    apercu();

    // Carte : disponibilité répercutée dans Tablée
    $$("[data-dispo]", bord).forEach((c) => {
      c.checked = !memoire.epuises.includes(c.dataset.dispo);
      c.addEventListener("change", () => {
        memoire.epuises = $$("[data-dispo]:not(:checked)", bord).map((x) => x.dataset.dispo);
        garder();
        $("#dispo-retour").textContent = `${c.dataset.nom}${t(" : ", ": ")}${c.checked ? t("disponible", "available") : t("épuisé", "sold out")}. ${t("Tablée est à jour.", "Tablée is up to date.")}`;
      });
    });

    // Demandes : exemples, plus celle envoyée depuis Tablée dans cet onglet
    const compter = () => {
      const n = $$(".demande:not(.fait)", bord).length;
      $("#demandes-compte").textContent = n ? t(pluriel(n, "demande à traiter", "demandes à traiter"), pluriel(n, "request to handle", "requests to handle")) : t("Toutes les demandes sont traitées", "All requests are handled");
    };
    const ETATS = { oui: t("Confirmée", "Accepted"), non: t("Refusée", "Declined"), traite: t("Traitée", "Done") };
    const marquer = (ligne, rep) => {
      ligne.classList.add("fait");
      $(".etat", ligne).textContent = ETATS[rep];
    };
    const d = memoire.demande;
    if (d) {
      const ligne = $(".demande", bord).cloneNode(true);
      ligne.classList.add("nouvelle");
      const titre = `${t("Votre demande", "Your request")}${d.prenom ? `, ${d.prenom}` : ""}`;
      $("strong", ligne).textContent = titre;
      $("p", ligne).textContent = [groupe(d), moment(d), NOMS_FORMULE[d.formule], ...d.envies.map((e) => ENVIES[e])].join(", ");
      $("[data-rep=oui]", ligne).setAttribute("aria-label", `${t("Confirmer :", "Accept:")} ${titre}`);
      $("[data-rep=non]", ligne).setAttribute("aria-label", `${t("Refuser :", "Decline:")} ${titre}`);
      ligne.dataset.tablee = "";
      $("#demande-tablee").append(ligne);
      if (d.statut !== "attente") marquer(ligne, d.statut);
    }
    $("#volet-demandes").addEventListener("click", (e) => {
      const bouton = e.target.closest("[data-rep]");
      if (!bouton) return;
      const ligne = bouton.closest(".demande");
      marquer(ligne, bouton.dataset.rep);
      if ("tablee" in ligne.dataset) {
        memoire.demande.statut = bouton.dataset.rep;
        garder();
      }
      compter();
    });
    $("#remise-zero").addEventListener("click", () => {
      memoire = { epuises: [], demande: null };
      garder();
      location.reload();
    });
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
      zone.textContent = t("Le formulaire est bien rempli, mais rien n’a été envoyé : c’est une maquette de la démo Seinely. Pour joindre le café, utilisez le téléphone.", "The form is filled in correctly, but nothing was sent: this is a mock-up from the Seinely demo. To reach the café, use the phone.");
    });
  }
})();
