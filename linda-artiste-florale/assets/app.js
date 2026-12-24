// Linda Artiste Florale — démonstration Seinely (statique, aucun envoi réel)
document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.burger');
  const links = document.querySelector('nav.links');
  if (burger && links) burger.addEventListener('click', () => links.classList.toggle('open'));

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Mot de saison rotatif (hero)
  const rot = document.getElementById('rotator');
  if (rot) {
    const words = rot.dataset.words.split('|'); let i = 0;
    setInterval(() => { i = (i + 1) % words.length; rot.style.opacity = 0;
      setTimeout(() => { rot.textContent = words[i]; rot.style.opacity = 1; }, 260); }, 2600);
    rot.style.transition = 'opacity .26s';
  }

  // Filtres Carte des créations
  const fbtns = document.querySelectorAll('.filters button');
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.classList.remove('on')); b.classList.add('on');
    document.querySelectorAll('[data-cat]').forEach(c => {
      c.style.display = (b.dataset.f === 'tout' || c.dataset.cat.includes(b.dataset.f)) ? '' : 'none';
    });
  }));

  // Précommande : récapitulatif vivant + lien SMS (rien n'est envoyé sans le geste du client)
  const form = document.getElementById('preco');
  if (form) {
    const out = document.getElementById('recap-list');
    const sms = document.getElementById('sms-link');
    const budget = document.getElementById('budget');
    const budgetOut = document.getElementById('budget-out');
    const render = () => {
      const d = new FormData(form);
      budgetOut.textContent = budget.value + ' €';
      const lines = [
        ['Occasion', d.get('occasion')], ['Style', d.get('style')],
        ['Couleurs aimées', d.get('couleurs') || 'à discuter avec Linda'],
        ['Budget choisi par vous', budget.value + ' €'],
        ['Date souhaitée', d.get('date') || 'à préciser'],
        ['Retrait / livraison', d.get('retrait')],
        ['Message', d.get('message') || '—']
      ];
      out.innerHTML = lines.map(([k, v]) => `<li><b>${k} :</b> ${v}</li>`).join('');
      const body = encodeURIComponent('Bonjour Linda, je précommande via la démo : ' +
        lines.map(([k, v]) => `${k} : ${v}`).join(' · '));
      sms.href = `sms:+33675838774?&body=${body}`;
    };
    form.addEventListener('input', render); render();
  }

  // Wallet : tampons de démonstration
  const dots = document.querySelectorAll('.stamp-dot');
  const addBtn = document.getElementById('add-stamp');
  const stampMsg = document.getElementById('stamp-msg');
  if (addBtn) {
    let n = 3;
    const paint = () => dots.forEach((d, i) => d.classList.toggle('full', i < n));
    paint();
    addBtn.addEventListener('click', () => {
      if (n < dots.length) { n++; paint();
        stampMsg.textContent = n === dots.length
          ? 'Carte pleine (démo) : la récompense serait définie par Linda.'
          : `Tampon ${n}/${dots.length} ajouté — démonstration, aucune carte réelle émise.`;
      } else { n = 3; paint(); stampMsg.textContent = 'Démo réinitialisée à 3 tampons.'; }
    });
  }

  // Côté patron : onglets maquette
  const tabs = document.querySelectorAll('.dash aside button');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('on')); t.classList.add('on');
    document.querySelectorAll('.dash-panel').forEach(p =>
      p.style.display = p.id === 'panel-' + t.dataset.panel ? '' : 'none');
  }));
  const tog = document.getElementById('open-toggle');
  if (tog) tog.addEventListener('change', () => {
    document.getElementById('open-state').textContent = tog.checked
      ? 'Boutique affichée ouverte (maquette — rien n’est publié).'
      : 'Boutique affichée fermée / au marché (maquette — rien n’est publié).';
  });
});
