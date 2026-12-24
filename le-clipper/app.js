// Le Clipper — démonstration Seinely. Aucun envoi réseau : tout reste dans le navigateur.
document.addEventListener('DOMContentLoaded', () => {
  // Menu mobile
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav nav');
  if (burger && nav) burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });

  // Révélation douce au défilement
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Onglets de la carte
  const tabs = document.querySelectorAll('.tab[data-tab]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.setAttribute('aria-selected', x === t));
    document.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== t.dataset.tab);
  }));

  // Filtre agenda (La Boucle)
  const filters = document.querySelectorAll('.tab[data-filter]');
  filters.forEach(f => f.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-selected', x === f));
    document.querySelectorAll('.event[data-kind]').forEach(ev => {
      ev.hidden = f.dataset.filter !== 'tous' && ev.dataset.kind !== f.dataset.filter;
    });
  }));

  // Formulaires de démonstration : résumé local, aucun envoi
  document.querySelectorAll('form.demo').forEach(form => {
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const box = form.querySelector('.result');
      const lines = Object.entries(data).filter(([, v]) => String(v).trim())
        .map(([k, v]) => `<li><b>${k}</b> : ${String(v).replace(/</g, '&lt;')}</li>`).join('');
      box.innerHTML = `<div class="note"><b>Demande préparée (démonstration).</b>
        Rien n'a été envoyé : en production, cette demande arriverait directement
        dans l'espace « Côté patron » du Clipper, qui confirmerait en personne.
        <ul style="margin:.6rem 0 0 1.1rem">${lines}</ul></div>`;
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  // Côté patron : interrupteurs de démonstration
  document.querySelectorAll('[data-toggle-msg]').forEach(sw => {
    sw.addEventListener('change', () => {
      const out = document.getElementById('patron-log');
      if (!out) return;
      const label = sw.dataset.toggleMsg;
      out.innerHTML = `<div class="note">${sw.checked ? '✅' : '⏸️'} <b>${label}</b> ${sw.checked ? 'activé' : 'mis en pause'} — démonstration, aucun réglage réel modifié.</div>`;
    });
  });

  // Wallet : tampon de démonstration
  const stampBtn = document.getElementById('stamp-demo');
  if (stampBtn) stampBtn.addEventListener('click', () => {
    const next = document.querySelector('.stamp:not(.on)');
    const msg = document.getElementById('wallet-msg');
    if (next) { next.classList.add('on'); next.textContent = '⚓'; }
    const count = document.querySelectorAll('.stamp.on').length;
    if (msg) msg.textContent = count >= 8
      ? 'Carte pleine (démonstration) : la récompense serait définie avec l’équipage, rien n’est promis ici.'
      : `Tampon ${count}/8 ajouté en démonstration — aucune vraie carte n’existe encore.`;
  });

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
});
