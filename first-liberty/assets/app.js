// Démo Seinely — First Liberty. Aucune donnée n'est envoyée : tout reste dans le navigateur.
const fmt = n => n.toFixed(2).replace('.', ',') + ' €';

// Panier click & collect (page commander.html)
const cart = {};
function renderCart() {
  const box = document.getElementById('cart-lines');
  if (!box) return;
  const lines = Object.values(cart).filter(i => i.qty > 0);
  box.innerHTML = lines.length
    ? lines.map(i => `<div class="cart-line"><span>${i.qty} × ${i.name}</span><b>${fmt(i.qty * i.price)}</b></div>`).join('')
    : '<p class="small">Votre panier est vide. Ajoutez un bagel ou un menu ci-contre.</p>';
  document.getElementById('cart-total').textContent = fmt(lines.reduce((s, i) => s + i.qty * i.price, 0));
}
document.querySelectorAll('[data-add]').forEach(btn => {
  btn.addEventListener('click', () => {
    const { add: name, price } = btn.dataset;
    cart[name] = cart[name] || { name, price: parseFloat(price), qty: 0 };
    cart[name].qty++;
    renderCart();
  });
});
renderCart();

// Formulaires de démonstration : confirmation locale, aucun envoi réel.
document.querySelectorAll('form.demo').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const alert = form.querySelector('.alert');
    if (alert) { alert.classList.add('show'); alert.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });
});

// Carte Wallet maquette : tamponner en cliquant.
const stampBtn = document.getElementById('add-stamp');
if (stampBtn) {
  let stamps = 4;
  const dots = document.querySelectorAll('.stamp-dot');
  const label = document.getElementById('stamp-label');
  stampBtn.addEventListener('click', () => {
    stamps = stamps >= 10 ? 0 : stamps + 1;
    dots.forEach((d, i) => { d.classList.toggle('on', i < stamps); d.textContent = i < stamps ? '🥯' : ''; });
    label.textContent = stamps >= 10
      ? 'Carte pleine : le prochain bagel est offert (programme à valider avec vous).'
      : `${stamps} tampon${stamps > 1 ? 's' : ''} sur 10 — encore ${10 - stamps} avant le bagel offert.`;
  });
}

// Année courante dans le pied de page.
document.querySelectorAll('.year').forEach(el => el.textContent = new Date().getFullYear());
