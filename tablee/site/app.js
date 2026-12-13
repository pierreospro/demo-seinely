/* Site vitrine d'un client — rendu piloté par les données.
   Aucune dépendance. Les contenus variables (nom, adresse, horaires, services,
   événements, galerie, mentions) viennent de data/<id>.json via boot.js :
   ce fichier ne contient plus que la logique et les icônes. */
"use strict";

const CLIENT = (window.__CLIENT__ && window.__CLIENT__.site) || null;
if (!CLIENT) {
  // Un accès direct à /tablee/site/ sans identification ne doit pas afficher
  // un site vide : on renvoie vers la page d'accès.
  location.replace("../index.html");
  throw new Error("Client non chargé");
}

/* ------------------------------------------------------------------ icônes */

const ICONES = {
  cup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8zM16 9h2a2.5 2.5 0 0 1 0 5h-2M7 4.5c0-1 1-1.5 1-2.5M11 4.5c0-1 1-1.5 1-2.5"/></svg>',
  wine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10l-.8 6a4.2 4.2 0 0 1-8.4 0L7 3zM12 13v8M8.5 21h7"/></svg>',
  plate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/></svg>',
  glass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3l1 9a3 3 0 0 0 6 0l1-9M12 15v6M9 21h6M9.5 7h5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7L6 7zM9 7V5a3 3 0 0 1 6 0v2"/></svg>',
  paw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="8" cy="9" rx="1.6" ry="2.2"/><ellipse cx="12" cy="6.6" rx="1.6" ry="2.4"/><ellipse cx="16" cy="9" rx="1.6" ry="2.2"/><path d="M12 12c3 0 5 2 5 4.2 0 1.6-1.3 2.6-2.8 2.4-1-.1-1.7-.6-2.2-.6s-1.2.5-2.2.6C6.3 18.8 5 17.8 5 16.2 5 14 7 12 12 12z"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10 10 0 0 1 13 0M8.5 16a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM18 16l.9 2.1L21 19l-2.1.9L18 22l-.9-2.1L15 19l2.1-.9L18 16z"/></svg>'
};

/* ------------------------------------------------------------------ données */

// 0 = dimanche … 6 = samedi. Créneaux en minutes depuis minuit (fournis par le JSON).
const CONFIG = {
  name: CLIENT.nom,
  email: CLIENT.email,
  phoneDisplay: CLIENT.telephone,
  phoneHref: CLIENT.telephoneHref,
  address: CLIENT.adresse
};

// data/<id>.json nomme le jour « jour » ; tout le rendu ci-dessous attend `day`.
const HOURS = (CLIENT.horaires || []).map((h) => ({
  day: h.jour || h.day || "",
  slots: h.slots || []
}));

const SERVICES = (CLIENT.services || []).map((s) => ({
  ic: ICONES[s.icone] || ICONES.plate,
  title: s.titre,
  text: s.texte
}));

const EVENTS = (CLIENT.evenements || []).map((e) => ({
  tag: e.etiquette || "",
  title: e.titre,
  text: e.texte,
  img: e.image || "",
  link: e.lien || "#reservation"
}));

const GALLERY = (CLIENT.galerie || []).map((g) => ({ src: g.image, cap: g.legende }));

/* ------------------------------------------------------------------ outils */

const $ = (sel) => document.querySelector(sel);
const pad = (n) => String(n).padStart(2, "0");
// 24:00 doit se lire « minuit » : une taverne qui sert jusqu'à minuit affichait
// « fermeture à 24:00 », ce qui n'existe pas en français.
// 1440 = minuit ; au-delà, l'heure bascule sur le lendemain (une taverne
// ouverte jusqu'à 2 h déclare [1080, 1560] et doit afficher 02:00).
const hhmm = (min) => {
  if (min === 1440) return "minuit";
  const m = min > 1440 ? min - 1440 : min;
  return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
};

/* ------------------------------------------------------------------ horaires */

function todayIndex() { return new Date().getDay(); }

function renderHours() {
  const today = todayIndex();

  // Cartes : on met aujourd'hui en avant, puis les 6 autres jours dans l'ordre.
  const grid = $("#statusGrid");
  grid.replaceChildren();
  HOURS.forEach((h, i) => {
    const card = document.createElement("div");
    card.className = "status-card" + (i === today ? " today" : "");
    const label = h.slots.length
      ? h.slots.map((s) => "<b>" + hhmm(s[0]) + "</b> – <b>" + hhmm(s[1]) + "</b>").join(" et ")
      : "<span style='color:var(--terracotta);font-weight:700'>Fermé</span>";
    card.innerHTML = "<div class='day'>" + h.day + "</div><div class='hours'>" + label + "</div>";
    grid.appendChild(card);
  });
}

/* Statut « ouvert / fermé » calculé à la minute, mis à jour chaque minute. */
function renderStatus() {
  const now = new Date();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const chip = $("#statusChip");
  const text = $("#statusText");
  const h = HOURS[day];

  // Un créneau peut franchir minuit (18 h → 2 h = [1080, 1560]) : l'appartenance
  // se teste sur le créneau d'origine, pas sur une plage tronquée à minuit.
  const dedans = (s) => (s[1] <= 1440
    ? mins >= s[0] && mins < s[1]
    : mins >= s[0] || mins < s[1] - 1440);
  const creneauOuvert = h.slots.find(dedans);

  if (creneauOuvert) {
    chip.className = "status-chip open";
    text.textContent = "Ouvert — fermeture à " + hhmm(creneauOuvert[1]);
    return;
  }

  // Prochaine ouverture : aujourd'hui si un créneau reste à venir, sinon jours suivants.
  for (let d = 0; d < 8; d++) {
    const idx = (day + d) % 7;
    const slots = HOURS[idx].slots;
    const next = slots.find((s) => d > 0 || s[0] > mins);
    if (next) {
      const label = d === 0 ? "aujourd'hui" : (d === 1 ? "demain" : HOURS[idx].day.toLowerCase());
      chip.className = "status-chip closed";
      text.textContent = "Fermé — réouverture " + label + " à " + hhmm(next[0]);
      return;
    }
  }
  chip.className = "status-chip closed";
  text.textContent = "Fermé";
}

/* ------------------------------------------------------------------ contenus */

function renderServices() {
  const grid = $("#servicesGrid");
  grid.innerHTML = SERVICES.map((s) =>
    "<div class='serv-card'><div class='ic'>" + s.ic + "</div><h4>" + s.title +
    "</h4><p>" + s.text + "</p></div>"
  ).join("");
}

function renderEvents() {
  const grid = $("#eventsGrid");
  grid.innerHTML = EVENTS.map((e) =>
    "<article class='event-card'>" +
    (e.img
      ? "<img src='" + e.img + "' alt='" + e.title + "' loading='lazy'>"
      : "<div class='event-visual' aria-hidden='true'></div>") +
    "<div class='ev-body'><div class='event-tag'>" + e.tag + "</div><h3>" + e.title + "</h3>" +
    "<p>" + e.text + "</p><a class='btn primary' href='" + e.link + "'>Réserver</a></div></article>"
  ).join("");
}

let galleryExpanded = false;

function renderGallery() {
  const grid = $("#galerieGrid");
  const list = galleryExpanded ? GALLERY : GALLERY.slice(0, 6);
  grid.innerHTML = list.map((g, i) =>
    "<button class='gal-item' type='button' data-index='" + i + "' aria-label='Agrandir : " + g.cap + "'>" +
    (g.src
      ? "<img src='" + g.src + "' alt='" + g.cap + "' loading='lazy'>"
      : "<span class='gal-visual' aria-hidden='true'></span>") +
    "<span class='gal-cap'>" + g.cap + "</span></button>"
  ).join("");
  grid.querySelectorAll(".gal-item").forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(Number(btn.dataset.index), list));
  });
  // Une galerie de 6 vignettes ou moins n'a pas besoin de bouton : il ne faisait rien.
  const bouton = $("#viewAllBtn");
  if (bouton) {
    const inutile = GALLERY.length <= 6;
    bouton.parentElement.hidden = inutile;
    bouton.textContent = galleryExpanded ? "Afficher moins" : "Afficher tout";
  }
}

/* ------------------------------------------------------------------ lightbox */

let lbList = [], lbIndex = 0;

function openLightbox(i, list) {
  // Une vignette sans photo (visuel d'exemple) ne s'ouvre pas en grand.
  if (!list[i] || !list[i].src) return;
  lbList = list;
  lbIndex = i;
  updateLightbox();
  $("#lightbox").classList.add("open");
  document.body.style.overflow = "hidden";
  $("#closeLightbox").focus();
}

function updateLightbox() {
  const item = lbList[lbIndex];
  $("#lightboxImg").src = item.src;
  $("#lightboxImg").alt = item.cap;
  $("#lightboxCap").textContent = item.cap + "  ·  " + (lbIndex + 1) + " / " + lbList.length;
}

function closeLightbox() {
  $("#lightbox").classList.remove("open");
  document.body.style.overflow = "";
}

/* ------------------------------------------------------------------ réservation */

const state = { people: "2", service: "", date: "", time: "" };

  function fillTimeSlots(dayIndex) {
  const sel = $("#resTime");
  const slots = HOURS[dayIndex].slots;
  sel.replaceChildren();
  if (!slots.length) {
    sel.innerHTML = "<option disabled selected>Fermé ce jour-là</option>";
    sel.disabled = true;
    return;
  }
  sel.disabled = false;
  sel.setCustomValidity("");
  let options = "";
  slots.forEach((s) => {
    // On ne propose pas de créneau après minuit sur un formulaire daté du jour :
    // la dernière heure réservable reste 23:30, la taverne reste ouverte au-delà.
    const fin = Math.min(s[1], 1440);
    for (let m = s[0]; m < fin; m += 30) options += "<option value='" + hhmm(m) + "'>" + hhmm(m) + "</option>";
  });
  sel.innerHTML = options;
  sel.value = sel.options.length ? sel.options[0].value : "";
}

function initChoices() {
  document.querySelectorAll(".choices").forEach((group) => {
    group.querySelectorAll(".choice").forEach((choice) => {
      choice.addEventListener("click", () => {
        group.querySelectorAll(".choice").forEach((c) => c.classList.remove("selected"));
        choice.classList.add("selected");
        choice.querySelector("input").checked = true;
      });
    });
  });
  // Valeurs par défaut : 2 personnes, et le premier service déclaré par le client
  // (les restaurants sans petit-déjeuner n'ont pas forcément de « Déjeuner »).
  selectDefault("people", "2");
  selectDefault("service", null);
}

/** Coche une valeur, ou la première disponible si `value` est absente ou inconnue. */
function selectDefault(name, value) {
  const inputs = Array.from(document.querySelectorAll("input[name='" + name + "']"));
  if (!inputs.length) return;
  const target = inputs.find((i) => i.value === value) || inputs[0];
  target.closest(".choice").classList.add("selected");
  target.checked = true;
}

function showStep(n) {
  [1, 2, 3].forEach((i) => {
    $("#step" + i).classList.toggle("active", i === n);
  });
}

function readStep1() {
  state.people = (document.querySelector("input[name='people']:checked") || {}).value || "2";
  state.service = (document.querySelector("input[name='service']:checked") || {}).value || "";
  state.date = $("#resDate").value;
  state.time = $("#resTime").value;

  if (!state.date) {
    $("#resDate").focus();
    $("#resDate").reportValidity();
    return false;
  }
  if (!state.time || $("#resTime").disabled) {
    $("#resDate").focus();
    try { $("#resDate").setCustomValidity("La maison est fermée ce jour-là."); } catch (e) {}
    $("#resDate").reportValidity();
    return false;
  }
  return true;
}

function buildRecap() {
  const first = document.querySelector("input[name='firstname']").value.trim();
  const last = document.querySelector("input[name='lastname']").value.trim();
  const email = document.querySelector("input[name='email']").value.trim();
  const phone = document.querySelector("input[name='phone']").value.trim();
  const motif = document.querySelector("select[name='motif']").value;

  const d = new Date(state.date + "T12:00:00");
  const dateFr = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return {
    lines: [
      ["Nom", first + " " + last],
      ["Date", dateFr],
      ["Heure", state.time],
      ["Personnes", state.people],
      ["Service", state.service].concat(motif ? [] : []),
      ["Motif", motif || "—"],
      ["E-mail", email],
      ["Téléphone", phone]
    ].filter((l) => l[0] !== "Service" || state.service !== "Tous les services"),
    subject: "Demande de réservation — " + dateFr + " à " + state.time + " (" + state.people + " pers.)",
    body: [
      "Bonjour,",
      "",
      "Je souhaite réserver une table.",
      "",
      "Nom : " + first + " " + last,
      "Date : " + dateFr,
      "Heure : " + state.time,
      "Nombre de personnes : " + state.people,
      "Service : " + state.service,
      motif ? "Motif : " + motif : "",
      "",
      "E-mail : " + email,
      "Téléphone : " + phone,
      "",
      "Merci de me confirmer la disponibilité.",
      "",
      "Bien cordialement,",
      first + " " + last
    ].filter((l) => l !== "").join("\n")
  };
}

function renderRecap() {
  const r = buildRecap();
  const rows = r.lines.map((l) =>
    "<div class='detail'><span style='color:var(--muted);font-weight:400;font-size:0.78rem;display:block;letter-spacing:0.1em;text-transform:uppercase'>" +
    l[0] + "</span>" + l[1] + "</div>"
  ).join("");
  $("#confirmBox").innerHTML = "<h3>Vérifiez votre demande</h3>" + rows;
}

function openMail(subject, body) {
  const url = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  window.location.href = url;
}

/* ------------------------------------------------------------------ contact */

function initContact() {
  const msg = document.querySelector("#contactForm textarea");
  const counter = $("#contactCount");
  msg.addEventListener("input", () => {
    counter.textContent = msg.value.length + " / 500";
  });
}

/* ------------------------------------------------------------------ cookies */

function initCookies() {
  const banner = $("#cookies");
  const stored = localStorage.getItem("lbe.cookies");
  if (stored) banner.style.display = "none";
  const decide = (v) => {
    localStorage.setItem("lbe.cookies", v);
    banner.style.display = "none";
  };
  $("#acceptCookies").addEventListener("click", () => decide("accepted"));
  $("#denyCookies").addEventListener("click", () => decide("refused"));
  $("#openCookies").addEventListener("click", (e) => {
    e.preventDefault();
    banner.style.display = "block";
  });
}

/* ------------------------------------------------------------------ navigation */

function initNav() {
  const toggle = $("#menuToggle");
  const nav = $("#mainNav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ------------------------------------------------------------------ démarrage */

/* Démarrage : le script est injecté par boot.js une fois les données du client
   chargées, donc potentiellement après DOMContentLoaded. On gère les deux cas. */
function demarrer() {
  renderHours();
  renderStatus();
  setInterval(renderStatus, 60000);
  renderServices();
  renderEvents();
  renderGallery();
  initNav();
  initCookies();
  initContact();
  fillTimeSlots(todayIndex());
  initChoices();

  // date minimale = aujourd'hui
  const today = new Date();
  $("#resDate").min = today.toISOString().slice(0, 10);
  $("#resDate").value = $("#resDate").min;
  fillTimeSlots(todayIndex());

  $("#resDate").addEventListener("change", () => {
    state.date = $("#resDate").value;
    fillTimeSlots(new Date(state.date).getDay());
  });

  // "Afficher tout" / "Afficher moins" de la galerie
  $("#viewAllBtn").addEventListener("click", () => {
    galleryExpanded = !galleryExpanded;
    renderGallery();
  });

  // lightbox : fermeture, clavier
  $("#closeLightbox").addEventListener("click", closeLightbox);
  $("#lightbox").addEventListener("click", (e) => {
    if (e.target.id === "lightbox") closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!$("#lightbox").classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") { lbIndex = (lbIndex + 1) % lbList.length; updateLightbox(); }
    if (e.key === "ArrowLeft") { lbIndex = (lbIndex - 1 + lbList.length) % lbList.length; updateLightbox(); }
  });

  // parcours réservation
  showStep(1);
  $("#next1").addEventListener("click", () => {
    if (readStep1()) showStep(2);
  });
  $("#resDate").addEventListener("change", () => { state.date = $("#resDate").value; });

  $("#prev2").addEventListener("click", () => showStep(1));
  $("#next2").addEventListener("click", () => {
    const form = $("#resForm2");
    if (!form.reportValidity()) return;
    renderRecap();
    showStep(3);
  });
  $("#prev3").addEventListener("click", () => showStep(2));
  $("#sendRes").addEventListener("click", () => {
    const r = buildRecap();
    openMail(r.subject, r.body);
    $("#resOk").style.display = "block";
    $("#resErr").style.display = "none";
  });

  // formulaire de contact
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    openMail("Message depuis le site — " + CONFIG.name, "Nom : " + (document.querySelector("#contactForm input[name='name']").value || "") + "\n\n" + (document.querySelector("#contactForm textarea").value || ""));
    $("#contactOk").style.display = "block";
    $("#contactErr").style.display = "none";
  });
  $("#resetContact").addEventListener("click", () => {
    $("#contactForm").reset();
    $("#contactCount").textContent = "0 / 500";
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", demarrer, { once: true });
} else {
  demarrer();
}
