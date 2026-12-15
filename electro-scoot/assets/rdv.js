/* Prise de rendez-vous atelier — maquette fonctionnelle (aucun envoi : page de démonstration). */
(function () {
  var hoursEl = document.getElementById('bk-hours');
  var form = document.getElementById('bk-form');
  if (!hoursEl || !form) return;

  var HOURS = JSON.parse(hoursEl.textContent);   // {"0":null,...,"4":["09:00","12:00","15:00","19:00"]}
  var typesEl = document.getElementById('bk-types');
  var daysEl = document.getElementById('bk-days');
  var slotsEl = document.getElementById('bk-slots');
  var submit = document.getElementById('bk-submit');
  var done = document.getElementById('bk-done');
  var nameEl = document.getElementById('bk-name');
  var telEl = document.getElementById('bk-tel');
  var noteEl = document.getElementById('bk-note');

  var state = { type: null, typeLabel: null, len: null, day: null, slot: null };

  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var WD_SHORT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MO = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toMin(hhmm) { return parseInt(hhmm.slice(0, 2), 10) * 60 + parseInt(hhmm.slice(3), 10); }
  function toLabel(min) { return Math.floor(min / 60) + 'h' + (min % 60 ? pad(min % 60) : ''); }

  function slotsFor(dayOfWeek, isToday) {
    var h = HOURS[String(dayOfWeek)];
    if (!h) return [];
    var out = [];
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    [[h[0], h[1]], [h[2], h[3]]].forEach(function (range) {
      var start = toMin(range[0]);
      var end = toMin(range[1]);
      for (var t = start; t <= end - 30; t += 30) {
        if (isToday && t <= nowMin + 60) continue;      // on laisse au moins 1 h au magasin
        out.push(t);
      }
    });
    return out;
  }

  // --- jours proposés : les 6 prochains jours ouvrés
  var days = [];
  var cursor = new Date();
  for (var guard = 0; guard < 30 && days.length < 6; guard++) {
    var d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + guard);
    if (!HOURS[String(d.getDay())]) continue;
    if (slotsFor(d.getDay(), guard === 0).length === 0) continue;
    days.push(d);
  }

  daysEl.innerHTML = days.map(function (d, i) {
    return '<button class="bk__day" type="button" data-i="' + i + '">' +
      '<small>' + WD_SHORT[d.getDay()] + '</small>' +
      '<b>' + d.getDate() + '</b>' +
      '<small>' + MO[d.getMonth()].slice(0, 4) + '</small>' +
      '</button>';
  }).join('');

  // --- interventions
  typesEl.querySelectorAll('.bk__type').forEach(function (b) {
    b.addEventListener('click', function () {
      typesEl.querySelectorAll('.bk__type').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      state.type = b.dataset.type;
      state.typeLabel = b.textContent.replace(b.querySelector('span').textContent, '').trim();
      state.len = b.dataset.len;
      render();
    });
  });

  // --- jours
  daysEl.addEventListener('click', function (e) {
    var b = e.target.closest('.bk__day');
    if (!b) return;
    daysEl.querySelectorAll('.bk__day').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', 'true');
    state.day = days[parseInt(b.dataset.i, 10)];
    state.slot = null;
    renderSlots();
    render();
  });

  function renderSlots() {
    if (!state.day) { slotsEl.innerHTML = '<span style="font-size:.86rem;color:var(--muted)">Choisissez d\u2019abord un jour.</span>'; return; }
    var isToday = state.day.toDateString() === new Date().toDateString();
    var list = slotsFor(state.day.getDay(), isToday);
    slotsEl.innerHTML = list.map(function (t) {
      return '<button class="bk__slot" type="button" data-t="' + t + '">' + toLabel(t) + '</button>';
    }).join('');
  }

  slotsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.bk__slot');
    if (!b) return;
    slotsEl.querySelectorAll('.bk__slot').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', 'true');
    state.slot = parseInt(b.dataset.t, 10);
    render();
  });

  function set(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }

  function render() {
    set('rc-type', state.typeLabel || '—');
    set('rc-day', state.day ? WD[state.day.getDay()] + ' ' + state.day.getDate() + ' ' + MO[state.day.getMonth()] : '—');
    set('rc-slot', state.slot != null ? toLabel(state.slot) : '—');
    set('rc-len', state.len || '—');
    var ok = state.type && state.day && state.slot != null && nameEl.value.trim().length > 1 && telEl.value.replace(/[^0-9+]/g, '').length >= 9;
    submit.disabled = !ok;
  }

  [nameEl, telEl].forEach(function (el) { el.addEventListener('input', render); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submit.disabled) return;
    document.getElementById('done-when').textContent =
      'RDV demandé : ' + WD[state.day.getDay()] + ' ' + state.day.getDate() + ' ' + MO[state.day.getMonth()] +
      ' à ' + toLabel(state.slot) + ' — ' + state.typeLabel;
    form.hidden = true;
    done.hidden = false;
    window.scrollTo({ top: done.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  });

  renderSlots();
  render();
})();
