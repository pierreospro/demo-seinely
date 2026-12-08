(function(){
  "use strict";
  var HOURS = {"1": [["12:00", "14:00"], ["19:00", "22:30"]], "2": [["12:00", "14:00"], ["19:00", "22:30"]], "3": [["12:00", "14:00"], ["19:00", "22:30"]], "4": [["12:00", "14:00"], ["19:00", "22:30"]], "5": [["12:00", "14:00"], ["19:00", "22:30"]], "6": [["12:00", "14:00"], ["19:00", "22:30"]], "0": []};
  var DAYNAMES = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];

  /* Heure de Paris sans dépendre de l'heure locale (pas d'API). */
  function parisNow(){
    var parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',weekday:'short',
      hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
    var map = {Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
    var out = {day:0, min:0};
    for (var i=0;i<parts.length;i++){
      var p = parts[i];
      if (p.type === 'weekday' && map[p.value] !== undefined) out.day = map[p.value];
      if (p.type === 'hour') out.min = (parseInt(p.value,10) % 24) * 60;
      if (p.type === 'minute') out.min += parseInt(p.value,10);
    }
    return out;
  }

  function toMin(s){ var p = s.split(':'); return parseInt(p[0],10)*60 + parseInt(p[1],10); }
  function hhLabel(m){ m = m % 1440; var h = Math.floor(m/60), mm = m%60;
    return h + ' h' + (mm ? ' ' + (mm<10?'0':'') + mm : ''); }

  /* Créneaux d'un jour, minutes absolues ; un créneau qui dépasse minuit
     (ex. 18 h – 2 h) est contrôlé la veille au soir. */
  function slotsOf(day){ return (HOURS[day] || []).map(function(s){
    return [toMin(s[0]), toMin(s[1])]; }); }

  function currentSlot(now){
    var today = slotsOf(now.day), i;
    for (i=0;i<today.length;i++){
      if (now.min >= today[i][0] && now.min < today[i][1]) return today[i];
    }
    var yest = slotsOf((now.day + 6) % 7);
    for (i=0;i<yest.length;i++){
      if (now.min + 1440 >= yest[i][0] && now.min + 1440 < yest[i][1]) return yest[i];
    }
    return null;
  }

  function nextOpening(now){
    for (var d=0; d<8; d++){
      var day = (now.day + d) % 7, rows = slotsOf(day);
      for (var i=0;i<rows.length;i++){
        if (d === 0 && rows[i][0] <= now.min) continue;
        return {day:day, min:rows[i][0], today: d === 0};
      }
    }
    return null;
  }

  function paintStatus(){
    var now = parisNow(), slot = currentSlot(now), next = null, txt;
    if (slot){
      txt = 'Ouvert · jusqu\u2019à ' + hhLabel(slot[1]);
    } else {
      next = nextOpening(now);
      txt = next ? ('Fermé · ' + (next.today ? 'ouvre à ' : 'ouvre ' + DAYNAMES[next.day] + ' à ')
                   + hhLabel(next.min)) : 'Fermé';
    }
    var boxes = document.querySelectorAll('[data-status]');
    for (var i=0;i<boxes.length;i++){
      boxes[i].setAttribute('data-state', slot ? 'open' : 'closed');
      var t = boxes[i].querySelector('[data-status-text]');
      if (t) t.textContent = txt; else boxes[i].textContent = txt;
    }
    var rows = document.querySelectorAll('[data-day]');
    for (var r=0;r<rows.length;r++){
      if (parseInt(rows[r].getAttribute('data-day'),10) === now.day)
        rows[r].setAttribute('data-today','1');
    }
  }

  function reveal(selector){
    var items = document.querySelectorAll(selector);
    for (var i=0;i<items.length;i++) items[i].classList.add('reveal');
    if (!('IntersectionObserver' in window)){
      for (var j=0;j<items.length;j++) items[j].classList.add('in');
      return;
    }
    var io = new IntersectionObserver(function(entries){
      for (var n=0;n<entries.length;n++){
        if (entries[n].isIntersecting){
          entries[n].target.classList.add('in');
          io.unobserve(entries[n].target);
        }
      }
    },{rootMargin:'0px 0px -6% 0px', threshold:.05});
    for (var k=0;k<items.length;k++) io.observe(items[k]);
  }

  paintStatus();
  /* Le badge suit l'heure : on le recalcule chaque minute. */
  setInterval(paintStatus, 60000);
  
  /* Tuiles : la légende s'affiche sous la grille au clic (et au clavier). */
  var tiles = document.querySelectorAll('.tile');
  var cap = document.querySelector('[data-mosaic-caption]');
  function selectTile(t){
    for (var i=0;i<tiles.length;i++) tiles[i].classList.remove('is-active');
    t.classList.add('is-active');
    if (cap) cap.textContent = t.getAttribute('data-caption') || '';
  }
  for (var i=0;i<tiles.length;i++){
    tiles[i].addEventListener('click', function(e){ selectTile(e.currentTarget); });
    tiles[i].addEventListener('focus', function(e){ selectTile(e.currentTarget); });
  }
  if (cap) cap.textContent = 'Le Delhi, place Saint-Marc — six vues de la salle et de la table.';
  reveal('.servir-head, .col, .maison-grid, .fact, .avis-list, .infos-grid, .no-prices');

})();
