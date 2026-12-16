/* Electro-Scoot — interface */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- opening hours (Europe/Paris) ---------- */
  // Mon–Fri 09:00–12:00 / 14:00–19:00, closed Sat & Sun
  const HOURS = { 1: [[9, 12], [14, 19]], 2: [[9, 12], [14, 19]], 3: [[9, 12], [14, 19]], 4: [[9, 12], [14, 19]], 5: [[9, 12], [14, 19]] };

  function parisNow() {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t)?.value;
    const days = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 };
    return { day: days[get('weekday')], h: +get('hour') % 24, m: +get('minute') };
  }

  function initStatus() {
    const el = $('.js-status');
    if (!el) return;
    const { day, h, m } = parisNow();
    const cur = h + m / 60;
    const slots = HOURS[day] || [];
    const open = slots.some(([a, b]) => cur >= a && cur < b);
    const label = $('.js-status-text', el);
    if (open) {
      const close = slots.find(([a, b]) => cur >= a && cur < b)[1];
      label.textContent = `Ouvert maintenant — jusqu'à ${close}h`;
      el.classList.remove('status--closed');
    } else {
      const next = slots.find(([a]) => cur < a);
      if (next) label.textContent = `Fermé — réouverture à ${next[0]}h`;
      else label.textContent = day === 6 ? 'Fermé le samedi' : day === 0 ? 'Fermé le dimanche' : 'Fermé — à demain 9h';
      el.classList.add('status--closed');
    }
  }

  /* ---------- today in the hours table ---------- */
  function initToday() {
    const { day } = parisNow();
    $$('[data-day]').forEach(row => {
      if (+row.dataset.day === day) row.classList.add('is-today');
    });
  }

  /* ---------- sticky header ---------- */
  function initHead() {
    const head = $('.head');
    if (!head) return;
    const onScroll = () => head.classList.toggle('is-stuck', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile nav ---------- */
  function initNav() {
    const burger = $('.burger');
    if (!burger) return;
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('.mobile-nav a').forEach(a => a.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      burger.setAttribute('aria-expanded', 'false');
    }));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') document.body.classList.remove('nav-open');
    });
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(i => i.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(i => io.observe(i));
    window.__revealAll = () => items.forEach(i => i.classList.add('in'));
  }

  /* ---------- catalogue ---------- */
  const state = { types: new Set(), brands: new Set(), q: '', sort: 'default' };

  function initCatalogue() {
    const grid = $('#catalogue-grid');
    if (!grid) return;
    const cards = $$('.card', grid);
    const countEl = $('#result-count');
    const emptyEl = $('#empty');
    const search = $('#search');

    function apply() {
      let shown = 0;
      cards.forEach(card => {
        const types = (card.dataset.types || '').split(' ');
        const brand = card.dataset.brand || '';
        const hay = (card.dataset.search || '') + ' ' + card.textContent.toLowerCase();
        const okType = !state.types.size || types.some(t => state.types.has(t));
        const okBrand = !state.brands.size || state.brands.has(brand);
        const okQ = !state.q || hay.includes(state.q);
        const show = okType && okBrand && okQ;
        card.classList.toggle('is-hidden', !show);
        if (show) shown++;
      });
      if (countEl) countEl.textContent = shown;
      if (emptyEl) emptyEl.hidden = shown !== 0;
      applySort();
      syncUrl();
    }

    function applySort() {
      const visible = cards.filter(c => !c.classList.contains('is-hidden'));
      // toSorted() : même résultat que [...visible].sort(), sans copie manuelle.
      const sorted = visible.toSorted((a, b) => {
        if (state.sort === 'price-asc') return +a.dataset.price - +b.dataset.price;
        if (state.sort === 'price-desc') return +b.dataset.price - +a.dataset.price;
        return 0;
      });
      if (state.sort !== 'default') sorted.forEach(c => grid.appendChild(c));
      else visible.forEach(c => grid.appendChild(c));
    }

    function syncUrl() {
      const p = new URLSearchParams();
      if (state.types.size) p.set('type', [...state.types].join(','));
      if (state.brands.size) p.set('marque', [...state.brands].join(','));
      if (state.q) p.set('q', state.q);
      if (state.sort !== 'default') p.set('tri', state.sort);
      const qs = p.toString();
      history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
    }

    // chips
    $$('[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.group;
        const val = btn.dataset.filter;
        const set = group === 'type' ? state.types : state.brands;
        if (set.has(val)) set.delete(val); else set.add(val);
        btn.setAttribute('aria-pressed', String(set.has(val)));
        apply();
      });
    });

    // sort
    const sortSel = $('#sort');
    if (sortSel) sortSel.addEventListener('change', () => { state.sort = sortSel.value; apply(); });

    // search
    if (search) {
      let t;
      search.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(() => { state.q = search.value.trim().toLowerCase(); apply(); }, 120);
      });
    }

    // deep link ?type=ville
    const p = new URLSearchParams(location.search);
    if (p.get('type')) p.get('type').split(',').filter(Boolean).forEach(v => {
      state.types.add(v);
      const b = $(`[data-group="type"][data-filter="${v}"]`);
      if (b) b.setAttribute('aria-pressed', 'true');
    });
    if (p.get('marque')) p.get('marque').split(',').filter(Boolean).forEach(v => {
      state.brands.add(v);
      const b = $(`[data-group="brand"][data-filter="${v}"]`);
      if (b) b.setAttribute('aria-pressed', 'true');
    });
    if (p.get('q') && search) { state.q = p.get('q').toLowerCase(); search.value = p.get('q'); }
    if (p.get('tri') && sortSel) { state.sort = p.get('tri'); sortSel.value = p.get('tri'); }

    apply();
  }

  /* ---------- product modal ---------- */
  function initModal() {
    const modal = $('#product-modal');
    if (!modal) return;
    const data = JSON.parse($('#catalogue-data')?.textContent || '[]');
    const byId = Object.fromEntries(data.map(p => [p.id, p]));
    let lastFocus = null;

    function open(id) {
      const p = byId[id];
      if (!p) return;
      lastFocus = document.activeElement;
      $('.modal__media img', modal).src = p.img;
      $('.modal__media img', modal).alt = p.name;
      $('.js-m-name', modal).textContent = p.name;
      $('.js-m-brand', modal).textContent = p.brand;
      $('.js-m-price', modal).innerHTML = (p.from ? '<small>à partir de</small> ' : '') + p.priceLabel;
      $('.js-m-desc', modal).textContent = p.desc || '';
      const specs = $('.specs', modal);
      specs.innerHTML = p.specs.map(s => `<div><dt>${s.k}</dt><dd>${s.v}</dd></div>`).join('');
      const mail = $('.js-m-mail', modal);
      if (mail) mail.href = `mailto:contact@electro-scoot.fr?subject=${encodeURIComponent('Essai ' + p.name)}&body=${encodeURIComponent('Bonjour,\n\nJe souhaite essayer le ' + p.name + '.\n\nMerci !')}`;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      $('.modal__close', modal).focus();
      history.replaceState(null, '', `#${p.id}`);
    }

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      lastFocus?.focus();
    }

    $$('[data-product]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault();
      open(el.dataset.product);
    }));
    $$('.modal__close, .modal__backdrop', modal).forEach(el => el.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('is-open')) close(); });

    if (location.hash.length > 1) {
      const id = location.hash.slice(1);
      if (byId[id]) setTimeout(() => open(id), 250);
    }
    window.__openProduct = open;
  }

  /* ---------- contact form ---------- */
  function initForm() {
    const form = $('#contact-form');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form);
      const body = [
        `Nom : ${d.get('name')}`,
        `Email : ${d.get('email')}`,
        `Téléphone : ${d.get('phone') || '—'}`,
        `Sujet : ${d.get('subject')}`,
        '',
        d.get('message')
      ].join('\n');
      location.href = `mailto:contact@electro-scoot.fr?subject=${encodeURIComponent('[Site] ' + d.get('subject'))}&body=${encodeURIComponent(body)}`;
      $('.form__ok').classList.add('is-on');
    });
  }

  /* ---------- avis qui tournent sur l'accueil ---------- */
  function initReviews() {
    const box = $('.gquotes[data-rotate]');
    const dataEl = $('#rev-data');
    if (!box || !dataEl) return;
    let items = [];
    try { items = JSON.parse(dataEl.textContent); } catch (e) { return; }
    if (items.length <= 3) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function make(r) {
      const a = document.createElement('article');
      a.className = 'gquote';
      a.style.opacity = '0';
      const st = document.createElement('span');
      st.className = 'gquote__stars';
      st.setAttribute('aria-label', r.rating + ' sur 5');
      st.textContent = '\u2605'.repeat(r.rating);
      const p = document.createElement('p');
      p.textContent = r.text;
      const f = document.createElement('footer');
      f.textContent = r.author;
      const sp = document.createElement('span');
      sp.textContent = 'Avis Google \u00b7 ' + r.when + (r.tag ? ' \u00b7 ' + r.tag : '');
      f.appendChild(sp);
      a.append(st, p, f);
      return a;
    }
    let next = 3, slot = 0;
    setInterval(() => {
      if (document.hidden || box.matches(':hover') || box.contains(document.activeElement)) return;
      const old = box.children[slot];
      if (!old) return;
      slot = (slot + 1) % 3;
      const el = make(items[next % items.length]);
      next++;
      old.style.transition = 'opacity .35s ease';
      old.style.opacity = '0';
      setTimeout(() => {
        box.replaceChild(el, old);
        requestAnimationFrame(() => { el.style.transition = 'opacity .35s ease'; el.style.opacity = '1'; });
      }, 380);
    }, 7000);
  }

  function initYear() {
    $$('.js-year').forEach(el => el.textContent = new Date().getFullYear());
  }

  initStatus(); initToday(); initHead(); initNav(); initReveal();
  initCatalogue(); initModal(); initForm(); initReviews(); initYear();
})();
