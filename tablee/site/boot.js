/* boot.js — charge le client identifié puis rend le site.
   Le client est résolu dans cet ordre : ?c=<id> dans l'URL, puis localStorage
   (posé par la page d'accès), sinon retour à l'écran d'identification.
   Aucun mot de passe : l'identifiant suffit, c'est une démonstration. */
"use strict";

const CLE_SESSION = "seinely.demo.client";

// Incrémenter à chaque publication touchant app.js/style.css/theme.css : GitHub Pages
// sert ces fichiers avec 10 minutes de cache, un correctif resterait invisible.
const VERSION = "3";

const params = new URLSearchParams(location.search);
const idDemande = (params.get("c") || params.get("client") || "").trim();
const idStocke = (localStorage.getItem(CLE_SESSION) || "").trim();
const id = idDemande || idStocke;

/** Lecture d'un chemin pointé : "entetes.horaires.titre". */
function lire(objet, chemin) {
  return String(chemin)
    .split(".")
    .reduce((acc, cle) => (acc == null ? undefined : acc[cle]), objet);
}

function retourAcces(motif) {
  const url = "../index.html" + (motif ? "?erreur=" + encodeURIComponent(motif) : "");
  location.replace(url);
}

async function chargerClient(identifiant) {
  const res = await fetch("../data/" + encodeURIComponent(identifiant) + ".json", { cache: "no-store" });
  if (!res.ok) throw new Error("identifiant inconnu (" + res.status + ")");
  return res.json();
}

function appliquerTheme(site) {
  const theme = site.theme || {};
  const racine = document.documentElement.style;
  if (theme.accent) racine.setProperty("--client-accent", theme.accent);
  if (theme.accentFonce) racine.setProperty("--client-accent-deep", theme.accentFonce);
  if (theme.accentClair) racine.setProperty("--client-accent-light", theme.accentClair);
  if (theme.voile) racine.setProperty("--hero-veil", theme.voile);
  if (site.heroImage) {
    racine.setProperty("--hero-image", "url('" + site.heroImage + "')");
  } else {
    document.body.classList.add("sans-photo");
  }
  if (!site.logo) document.body.classList.add("sans-logo");
  document.body.dataset.monogramme = site.monogramme || "";
  if (theme.sombre) document.querySelector('meta[name="theme-color"]').setAttribute("content", theme.sombre);
}

/**
 * Champs dérivés : certains blocs du gabarit attendent une valeur qui n'a pas
 * à être répétée dans chaque fichier client. `adresseHtml` est reconstruit à
 * partir de `adresseLignes` (sinon la carte « Nous trouver » restait vide).
 */
function champsDerives(site) {
  const adresse = site.adresseLignes || [];
  return Object.assign({}, site, {
    adresseHtml: site.adresseHtml || adresse.join("<br>")
  });
}

function lierTextes(site) {
  document.querySelectorAll("[data-f]").forEach((el) => {
    const valeur = lire(site, el.dataset.f);
    if (valeur == null) return;
    el.textContent = String(valeur);
  });

  // Champs contenant un peu de balisage : {tel} et {email} deviennent des liens.
  document.querySelectorAll("[data-f-html]").forEach((el) => {
    const brut = lire(site, el.dataset.fHtml);
    if (brut == null) return;
    el.innerHTML = String(brut)
      .replace(/\{tel\}/g, '<a href="' + site.telephoneHref + '">' + site.telephone + "</a>")
      .replace(/\{email\}/g, '<a href="mailto:' + site.email + '">' + site.email + "</a>");
  });

  document.querySelectorAll("[data-href-tel]").forEach((a) => { a.href = site.telephoneHref; });
  document.querySelectorAll("[data-href-mail]").forEach((a) => { a.href = "mailto:" + site.email; });
  document.querySelectorAll("[data-href-maps]").forEach((a) => {
    a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(site.rechercheMaps);
  });
  document.querySelectorAll("[data-src]").forEach((img) => {
    const src = lire(site, img.dataset.src);
    if (src) img.src = src;
  });
  document.querySelectorAll("[data-src-maps]").forEach((iframe) => {
    iframe.src = "https://www.google.com/maps?q=" + encodeURIComponent(site.rechercheMaps) + "&output=embed&hl=fr";
    iframe.title = "Carte — " + site.adresse;
  });
  const adresse = document.querySelector("[data-adresse-lignes]");
  if (adresse) {
    adresse.innerHTML = (site.adresseLignes || []).map((l) => "<li>" + l + "</li>").join("");
  }
}

function lierListes(site) {
  const paiements = document.getElementById("payStrip");
  if (paiements) {
    paiements.innerHTML = (site.paiements || []).map((p) => "<span>" + p + "</span>").join("");
  }

  const services = document.getElementById("serviceChoices");
  if (services) {
    services.innerHTML = (site.creneauxReservation || [])
      .map((s) =>
        "<div class='choice'><input type='radio' name='service' value='" + s + "'><span>" + s + "</span></div>")
      .join("");
  }

  const mentions = document.querySelector("#mentionsTable tbody");
  if (mentions) {
    mentions.innerHTML = (site.mentions || [])
      .map((m) => "<tr><td>" + m.intitule + "</td><td>" + m.valeur + "</td></tr>")
      .join("");
  }
}

function lierEntete(site) {
  const base = location.href.replace(/[?#].*$/, "");
  document.title = site.titrePage || site.nom;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && site.metaDescription) meta.setAttribute("content", site.metaDescription);

  const ogImage = document.querySelector('meta[property="og:image"]');
  if (ogImage && site.heroImage) ogImage.setAttribute("content", base + site.heroImage);
  const ogAlt = document.querySelector('meta[property="og:image:alt"]');
  if (ogAlt) ogAlt.setAttribute("content", site.ogAlt || site.nom);
  const twImage = document.querySelector('meta[name="twitter:image"]');
  if (twImage && site.heroImage) twImage.setAttribute("content", base + site.heroImage);

  const jsonld = document.getElementById("jsonld");
  if (jsonld) {
    jsonld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: site.nom,
      image: site.heroImage ? base + site.heroImage : undefined,
      address: {
        "@type": "PostalAddress",
        streetAddress: (site.adresseLignes || [])[0] || "",
        postalCode: (site.adresseLignes || [])[1] || "",
        addressLocality: site.ville || "",
        addressCountry: "FR"
      },
      telephone: site.telephone,
      email: site.email,
      url: base,
      servesCuisine: site.cuisines || [],
      paymentAccepted: site.paiements || []
    });
  }
}

async function demarrer() {
  if (!id) return retourAcces("identification");
  let client;
  try {
    client = await chargerClient(id);
  } catch (err) {
    console.warn("Client introuvable :", id, err);
    return retourAcces("inconnu");
  }

  // Source unique : le site et le tableau de bord lisent le même fichier.
  window.__CLIENT__ = client;
  localStorage.setItem(CLE_SESSION, client.id);

  const site = champsDerives(client.site);
  appliquerTheme(site);
  lierEntete(site);
  lierTextes(site);
  lierListes(site);

  // app.js est chargé après les données : il lit window.__CLIENT__.
  const script = document.createElement("script");
  script.src = "app.js?v=" + VERSION;
  script.defer = false;
  document.body.appendChild(script);
}

demarrer();
