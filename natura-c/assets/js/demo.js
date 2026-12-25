// Démo locale : tout reste dans l'onglet (sessionStorage), aucun envoi réseau.
(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  let mem = {};
  const lire = (k, d) => { try { return JSON.parse(sessionStorage.getItem('natura-' + k)) ?? d; } catch { return mem[k] ?? d; } };
  const ecrire = (k, v) => { mem[k] = v; try { sessionStorage.setItem('natura-' + k, JSON.stringify(v)); } catch {} };
  const el = (t, txt, c) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (c) e.className = c; return e; };
  const NOM = { fleurs: 'Fleurs', resines: 'Résines', cosmetiques: 'Cosmétiques' };
  const ETAT = { attente: 'En attente de la boutique', oui: 'Confirmée par la boutique (essai)', non: 'Refusée par la boutique (essai)' };

  const menu = $('.menu');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', $('#nav').classList.toggle('ouvert')));

  const pause = $('.pause');
  pause?.addEventListener('click', () => {
    const s = $('.scene').classList.toggle('stop');
    pause.textContent = s ? 'Relancer le disque' : 'Arrêter le disque';
  });
  pause?.removeAttribute('aria-pressed');

  const fermes = () => lire('fermes', []);
  $$('[data-rayon]').forEach((p) => { if (fermes().includes(p.dataset.rayon)) p.textContent = 'Fermé au retrait depuis Côté patron (essai).'; });

  const form = $('#demande');
  if (form) {
    fermes().forEach((k) => { const l = $(`[data-choix="${k}"]`); if (l) l.hidden = true, l.querySelector('input').disabled = true; });
    const voulu = new URLSearchParams(location.search).get('rayon');
    const r = [...form.elements.rayon].find((i) => i.value === voulu && !i.disabled);
    if (r) r.checked = true;
    const ticket = () => {
      const d = lire('demandes', []).at(-1), t = $('#ticket');
      if (!d) return;
      const a = el('a', 'Passer derrière le comptoir', 'lien'); a.href = 'patron.html';
      t.replaceChildren(el('p', `${NOM[d.rayon]}, ${d.quand}.`), ...(d.mot ? [el('p', `« ${d.mot} »`)] : []), el('p', ETAT[d.etat], 'etat'), el('p', 'Essai local : rien n’a été envoyé.'), a);
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(form);
      ecrire('demandes', [...lire('demandes', []), { rayon: f.get('rayon'), quand: f.get('quand'), mot: f.get('mot').trim(), etat: 'attente' }]);
      ticket(); $('.ticket').scrollIntoView({ block: 'nearest' });
    });
    ticket();
  }

  const liste = $('#liste');
  if (liste) {
    const rendre = () => {
      const ds = lire('demandes', []);
      liste.replaceChildren(...(ds.length ? ds.map((d, i) => {
        const b = el('div', '', 'dem'); b.append(el('b', NOM[d.rayon]), el('p', `Passage ${d.quand}`));
        if (d.mot) b.append(el('p', `« ${d.mot} »`));
        if (d.etat === 'attente') {
          const z = el('div', '', 'b');
          [['oui', 'Confirmer', 'bt'], ['non', 'Refuser', 'lien']].forEach(([v, t, c]) => {
            const x = el('button', t, c); x.type = 'button';
            x.onclick = () => { ds[i].etat = v; ecrire('demandes', ds); rendre(); }; z.append(x);
          });
          b.append(z);
        } else b.append(el('p', ETAT[d.etat]));
        return b;
      }).reverse() : [el('p', 'Aucune demande pour l’instant. Créez-en une depuis la page Retrait, ou avec le bouton ci-dessous.')]));
    };
    $('#exemple').onclick = () => { ecrire('demandes', [...lire('demandes', []), { rayon: 'fleurs', quand: 'en fin de journée', mot: 'Demande d’essai', etat: 'attente' }]); rendre(); };
    $('#vider').onclick = () => { ecrire('demandes', []); rendre(); };
    $$('[data-inter]').forEach((i) => {
      i.checked = !fermes().includes(i.dataset.inter);
      i.onchange = () => ecrire('fermes', $$('[data-inter]').filter((x) => !x.checked).map((x) => x.dataset.inter));
    });
    rendre();
  }

  if ($('#carte')) {
    let n = 0; const s = $$('.sillon'), nb = $('#nb');
    const maj = () => {
      const m = +nb.value; n = Math.min(n, m);
      s.forEach((c, i) => { c.classList.toggle('no', i >= m); c.classList.toggle('on', i < n); });
      $('#cpt').textContent = n === m ? 'Disque complet' : `${n} passage${n > 1 ? 's' : ''} sur ${m}`;
      $('#tampon').disabled = n === m;
    };
    $('#tampon').onclick = () => { n++; maj(); }; $('#raz').onclick = () => { n = 0; maj(); }; nb.onchange = maj; maj();
  }
})();
