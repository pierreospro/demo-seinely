(function(){
  "use strict";
  var HOURS = {"1": [], "2": [["18:00", "26:00"]], "3": [["18:00", "26:00"]], "4": [["18:00", "26:00"]], "5": [["18:00", "26:00"]], "6": [["18:00", "26:00"]], "0": []};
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
  
  /* Repère « maintenant » sur la frise 18 h → 2 h. */
  (function(){
    var marker = document.querySelector('[data-now-marker]');
    if (!marker) return;
    var now = new Date();
    var parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',
      minute:'2-digit',hour12:false}).formatToParts(now);
    var h = 0, m = 0;
    for (var i=0;i<parts.length;i++){
      if (parts[i].type === 'hour') h = parseInt(parts[i].value,10) % 24;
      if (parts[i].type === 'minute') m = parseInt(parts[i].value,10);
    }
    var mins = h * 60 + m;
    if (mins < 120) mins += 1440;            /* après minuit : on reste sur l'échelle */
    var start = 18 * 60, end = 26 * 60;
    if (mins >= start && mins <= end){
      marker.style.left = ((mins - start) / (end - start) * 100) + '%';
      marker.hidden = false;
    }
  })();
  reveal('.amb-text, .amb-tiles li, .amb-photos figure, .menu-cols > div, .specials, .frise, .hor-grid, .quote');

})();
