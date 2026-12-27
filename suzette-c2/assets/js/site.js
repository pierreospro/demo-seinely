/* Suzette, démonstration. Rien n'est envoyé : tout reste dans ce navigateur. */
(() => {
  'use strict';
  const fr = document.documentElement.lang === 'fr';
  const L = (a, b) => (fr ? a : b);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, txt, c) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (c) e.className = c; return e; };
  const CLE = 'suzette-c2';
  let memoire = {};
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return memoire; } };
  const ecrire = (o) => { memoire = { ...lire(), ...o }; try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch { /* navigation privée */ } };
  const euro = (n) => (fr ? n.toFixed(2).replace('.', ',') + '\u00a0€' : '€' + n.toFixed(2));

  /* menu */
  const menu = $('#menu'), ouvre = $('[data-menu]');
  if (menu?.showModal) {
    ouvre.setAttribute('role', 'button');
    ouvre.setAttribute('aria-haspopup', 'dialog');
    ouvre.addEventListener('click', (e) => { e.preventDefault(); menu.showModal(); });
    ouvre.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); menu.showModal(); } });
    $('[data-fermer]').addEventListener('click', () => menu.close());
  }

  /* horaires, à l'heure de Rouen, en minutes */
  const H = { 0: null, 1: [540, 1020], 2: [540, 1290], 3: [540, 1290], 4: [540, 1290], 5: [540, 1290], 6: [540, 1290] };
  const h = (m) => { const a = Math.floor(m / 60), b = m % 60;
    return fr ? a + 'h' + (b || '') : ((a + 11) % 12 + 1) + (b ? '.' + b : '') + (a < 12 ? 'am' : 'pm'); };
  const rouen = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const date = `${p.year}-${p.month}-${p.day}`; return { date, jour: new Date(date + 'T12:00Z').getUTCDay(), min: +p.hour * 60 + +p.minute }; };
  const now = rouen(), auj = H[now.jour];
  let etat;
  if (auj && now.min >= auj[0] && now.min < auj[1]) etat = L(`Ouvert d’habitude jusqu’à ${h(auj[1])}.`, `Usually open until ${h(auj[1])}.`);
  else if (auj && now.min < auj[0]) etat = L(`Ouvre d’habitude à ${h(auj[0])}.`, `Usually opens at ${h(auj[0])}.`);
  else { const lundi = now.jour === 6 || now.jour === 0;
    etat = lundi && now.jour === 6 ? L('Fermé. Retour lundi à 9h.', 'Closed. Back on Monday at 9am.') : L('Fermé. Retour demain à 9h.', 'Closed. Back tomorrow at 9am.'); }
  $$('[data-etat]').forEach((e) => { e.textContent = etat; });
  $(`tr[data-j="${now.jour}"]`)?.classList.add('auj');

  /* galette du moment sur la carte */
  const mom = $('[data-moment]'), m0 = lire().moment;
  if (mom && m0) {
    $('[data-m-nom]', mom).textContent = m0.nom;
    $('[data-m-quoi]', mom).textContent = m0.quoi;
    $('[data-m-prix]', mom).textContent = m0.prix ? euro(m0.prix) : L('prix en salle', 'price on site');
    mom.hidden = false;
  }

  /* tablée : l'ardoise */
  const compo = $('#compo'), choix = new Map();
  if (compo) {
    const peindre = () => {
      const liste = $('[data-a-liste]'); liste.textContent = '';
      let somme = 0, sans = 0;
      choix.forEach(({ n, prix }, nom) => {
        const li = el('li'); li.append(el('span', `${n} × ${nom}`), el('span', prix ? euro(n * prix) : L('en salle', 'on site'), 'nb')); liste.append(li);
        if (prix) somme += n * prix; else sans += n;
      });
      const rien = !choix.size, note = $('[data-a-note]');
      $('[data-a-vide]').hidden = !rien;
      $('[data-a-raz]').hidden = rien;
      $('[data-a-total]').hidden = !somme;
      $('[data-a-somme]').textContent = euro(somme);
      note.hidden = !sans;
      note.textContent = sans > 1 ? L(`Plus ${sans} plats au prix de la salle.`, `Plus ${sans} dishes at the on-site price.`) : L('Plus 1 plat au prix de la salle.', 'Plus 1 dish at the on-site price.');
    };
    compo.addEventListener('click', (e) => {
      const b = e.target.closest('[data-d]'); if (!b) return;
      const li = b.closest('[data-plat]'), nom = li.dataset.plat;
      const n = Math.min(20, Math.max(0, (choix.get(nom)?.n || 0) + +b.dataset.d));
      if (n) choix.set(nom, { n, prix: +li.dataset.prix }); else choix.delete(nom);
      $('output', li).textContent = n; peindre();
    });
    $('[data-a-raz]').addEventListener('click', () => { choix.clear(); $$('output', compo).forEach((o) => { o.textContent = 0; }); peindre(); $('[data-d="1"]', compo).focus(); });
  }

  const jourTxt = (d) => new Date(d + 'T12:00Z').toLocaleDateString(L('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const resume = (d) => { const [a, b] = d.heure.split(':'), m = +a * 60 + +b;
    return `${jourTxt(d.jour)}, ${h(m)}, ${d.pers} ${d.pers > 1 ? L('personnes', 'people') : L('personne', 'person')}, ${d.lieu === 'terrasse' ? L('terrasse', 'terrace') : L('salle', 'indoors')}`; };
  const STATUT = { attente: L('En attente de la maison.', 'Awaiting the owners’ reply.'), oui: L('Confirmée par la maison.', 'Confirmed by the owners.'), non: L('Refusée par la maison.', 'Declined by the owners.') };

  /* demande de table */
  const form = $('[data-form]');
  if (form) {
    const msg = $('[data-msg]'), suivi = $('[data-suivi]');
    const montrer = () => { suivi.textContent = ''; const d = (lire().demandes || []).at(-1); if (!d) return;
      const p = el('p', L('Votre dernière demande : ', 'Your latest request: ') + resume(d) + '. '); p.style.marginTop = '22px'; p.append(el('b', STATUT[d.statut])); suivi.append(p);
      if (d.statut === 'attente') { const a = el('a', L('Y répondre depuis Côté patron', 'Reply from Owner’s side'), 'lien'); a.href = 'cote-patron.html'; suivi.append(a); } };
    form.jour.min = now.date;
    const refuse = (c, t) => { c.setAttribute('aria-invalid', 'true'); msg.textContent = t; c.focus(); };
    form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      $$('[aria-invalid]', form).forEach((c) => c.removeAttribute('aria-invalid'));
      const { nom, tel, jour, heure, pers, lieu } = form.elements;
      if (!nom.value.trim()) return refuse(nom, L('Il manque votre nom.', 'Please add your name.'));
      if (!/^\+?\d{10,14}$/.test(tel.value.replace(/[\s.()-]/g, ''))) return refuse(tel, L('Ce numéro semble incomplet.', 'This number looks incomplete.'));
      if (!jour.value || jour.value < rouen().date) return refuse(jour, L('Choisissez un jour à venir.', 'Please choose a day to come.'));
      const o = H[new Date(jour.value + 'T12:00Z').getUTCDay()];
      if (!o) return refuse(jour, L('Suzette est fermée le dimanche.', 'Suzette is closed on Sundays.'));
      const [a, b] = heure.value.split(':'), m = +a * 60 + +b, n = rouen();
      if (!heure.value || m < o[0] || m >= o[1]) return refuse(heure, L(`Ce jour-là, la maison sert de ${h(o[0])} à ${h(o[1])}.`, `That day, food is served from ${h(o[0])} to ${h(o[1])}.`));
      if (jour.value === n.date && m <= n.min) return refuse(heure, L('Cette heure est déjà passée.', 'That time has already passed.'));
      const q = +pers.value;
      if (!Number.isInteger(q) || q < 1 || q > 20) return refuse(pers, L('Indiquez de 1 à 20 personnes.', 'Please enter 1 to 20 people.'));
      const plats = [...choix].map(([k, v]) => `${v.n} × ${k}`);
      ecrire({ demandes: [...(lire().demandes || []), { id: Date.now(), nom: nom.value.trim(), tel: tel.value.trim(), jour: jour.value, heure: heure.value, pers: q, lieu: lieu.value, plats, statut: 'attente' }].slice(-10) });
      msg.textContent = L('Demande enregistrée. Ce n’est pas encore une réservation : la maison doit confirmer.', 'Request saved. It is not a booking yet: the owners have to confirm.');
      montrer();
    });
    montrer();
  }

  /* fidélité */
  const pass = $('[data-pass]');
  if (pass) {
    let n = 8, v = 3;
    const peindre = () => {
      $$('[data-q]', pass).forEach((q) => { q.classList.toggle('on', +q.dataset.q < v); q.style.display = +q.dataset.q < n ? '' : 'none'; });
      $$('.crepes svg', pass).forEach((s, i) => { s.style.display = i * 4 < n ? '' : 'none'; });
      $('[data-p-txt]').textContent = v === n ? L('Carte pleine : le cadeau choisi par la maison.', 'Card full: the treat chosen by the owners.') : L(`${v} ${v > 1 ? 'visites' : 'visite'} sur ${n}`, `${v} ${v > 1 ? 'visits' : 'visit'} out of ${n}`);
      $('[data-p-plus]').textContent = v === n ? L('Recommencer', 'Start again') : L('Ajouter une visite', 'Add a visit');
      $$('[data-p-n]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.pN === n));
    };
    $('[data-p-plus]').addEventListener('click', () => { v = v === n ? 1 : v + 1; peindre(); });
    $$('[data-p-n]').forEach((b) => b.addEventListener('click', () => { n = +b.dataset.pN; v = Math.min(v, n); peindre(); }));
    peindre();
  }

  /* côté patron : demandes */
  const dem = $('[data-demandes]');
  if (dem) {
    const vide = [...dem.childNodes];
    const peindre = (cible) => {
      const l = lire().demandes || []; dem.textContent = '';
      if (!l.length) { dem.append(...vide); return; }
      [...l].reverse().forEach((d) => {
        const bloc = el('div', '', 'demande'); bloc.tabIndex = -1;
        bloc.append(el('b', d.nom), el('p', resume(d)), el('p', d.tel, 'petit'));
        if (d.plats.length) bloc.append(el('p', d.plats.join(', '), 'petit'));
        if (d.statut === 'attente') {
          const bts = el('div', '', 'bts');
          [['oui', L('Confirmer', 'Confirm'), 'bt'], ['non', L('Refuser', 'Decline'), 'bt clair']].forEach(([s, t, c]) => {
            const b = el('button', t, c); b.type = 'button'; b.setAttribute('aria-label', `${t} : ${d.nom}`);
            b.addEventListener('click', () => { ecrire({ demandes: (lire().demandes || []).map((x) => (x.id === d.id ? { ...x, statut: s } : x)) }); peindre(d.id); });
            bts.append(b);
          });
          bloc.append(bts);
        } else bloc.append(el('b', STATUT[d.statut]));
        dem.append(bloc); if (cible === d.id) bloc.focus({ preventScroll: true });
      });
      const raz = el('button', L('Effacer les essais', 'Clear the trials'), 'bt clair'); raz.type = 'button'; raz.style.marginTop = '24px';
      raz.addEventListener('click', () => { ecrire({ demandes: [] }); peindre(); }); dem.append(raz);
    };
    peindre();
  }

  /* côté patron : galette du moment */
  const mf = $('[data-moment-form]');
  if (mf) {
    const msg = $('[data-m-msg]');
    const lienCarte = (t) => { msg.textContent = t + ' '; const a = el('a', L('Voir la carte', 'See the menu')); a.href = 'carte.html'; msg.append(a); };
    if (m0) { mf.mnom.value = m0.nom; mf.mquoi.value = m0.quoi; mf.mprix.value = m0.prix ? m0.prix.toFixed(2).replace('.', L(',', '.')) : ''; }
    mf.addEventListener('submit', (e) => {
      e.preventDefault(); $$('[aria-invalid]', mf).forEach((c) => c.removeAttribute('aria-invalid'));
      const brut = mf.mprix.value.trim().replace(',', '.'), prix = brut ? +brut : 0;
      const non = (c, t) => { c.setAttribute('aria-invalid', 'true'); msg.textContent = t; c.focus(); };
      if (!mf.mnom.value.trim()) return non(mf.mnom, L('Donnez-lui un nom.', 'Give it a name.'));
      if (!/^\d{0,3}(\.\d{1,2})?$/.test(brut)) return non(mf.mprix, L('Écrivez un prix comme 12,50.', 'Write a price such as 12.50.'));
      ecrire({ moment: { nom: mf.mnom.value.trim(), quoi: mf.mquoi.value.trim(), prix } });
      lienCarte(L('Elle est à la carte, sur cet appareil.', 'It is on the menu, on this device.'));
    });
    $('[data-m-raz]').addEventListener('click', () => { ecrire({ moment: null }); mf.reset(); lienCarte(L('Retirée de la carte.', 'Removed from the menu.')); });
  }

  /* côté patron : relecture */
  const faits = $('[data-faits]');
  if (faits) {
    faits.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      const f = b.closest('[data-fait]'), i = $('input', f);
      $$('[data-r]', f).forEach((x) => x.setAttribute('aria-pressed', x === b));
      i.hidden = b.dataset.r !== 'non'; if (!i.hidden) i.focus();
    });
    $('[data-copie]').addEventListener('click', async () => {
      const txt = $$('[data-fait]', faits).map((f) => { const r = $('[aria-pressed=true]', f)?.dataset.r;
        const rep = !r ? L('pas relu', 'not checked') : r === 'ok' ? L('juste', 'correct') : L('à corriger', 'needs fixing') + ($('input', f).value.trim() ? ` → ${$('input', f).value.trim()}` : '');
        return `${f.dataset.fait}${L('\u00a0:', ':')} ${$('b', f).textContent} (${rep})`; }).join('\n');
      const s = $('[data-sortie]'); s.textContent = txt; s.hidden = false;
      try { await navigator.clipboard.writeText(txt); $('[data-c-msg]').textContent = L('Relecture copiée.', 'Checklist copied.'); }
      catch { $('[data-c-msg]').textContent = L('À copier ci-dessous.', 'Copy it from below.'); }
    });
  }
})();
