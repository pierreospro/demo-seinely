
(function(){
  // Europe/Paris, sans dépendance : on lit l'heure locale du visiteur et on la
  // décale de son écart avec Paris, pour que le badge reste juste en voyage.
  function parisNow(){
    var d=new Date();
    var p=new Date(d.toLocaleString('en-US',{timeZone:'Europe/Paris'}));
    return {day:p.getDay(), min:p.getHours()*60+p.getMinutes()};
  }
  var HOURS=window.__HOURS__;
  function openNow(){
    var n=parisNow(), today=HOURS[n.day], prev=HOURS[(n.day+6)%7];
    var i;
    for(i=0;i<today.length;i++){ if(n.min>=today[i][0] && n.min<today[i][1]) return {open:true,slots:today}; }
    for(i=0;i<prev.length;i++){ if(n.min+1440>=prev[i][0] && n.min+1440<prev[i][1]) return {open:true,slots:today}; }
    return {open:false,slots:today};
  }
  function fmt(m){
    if(m===1440) return 'minuit';
    if(m>1440) return (Math.floor((m-1440)/60))+' h '+String(m%60).padStart(2,'0');
    return Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
  }
  var st=openNow();
  var chip=document.getElementById('status');
  if(chip){
    chip.dataset.open=st.open?'1':'0';
    document.getElementById('status-txt').textContent = st.open ? 'Ouvert maintenant' : 'Fermé — '+(function(){
      var n=parisNow(), i, today=HOURS[n.day], nxt=null;
      for(i=0;i<today.length;i++) if(today[i][0]>n.min){ nxt=today[i][0]; break; }
      if(nxt===null){ var t=HOURS[n.day]; if(t.length) nxt=t[0][0]; }
      return nxt===null ? 'réouverture à vérifier' : 'ouverture à '+fmt(nxt);
    })();
  }
  // jour courant dans la timeline
  var todayIdx=parisNow().day;
  var rows=document.querySelectorAll('.hrow');
  for(var k=0;k<rows.length;k++){ if(Number(rows[k].dataset.day)===todayIdx) rows[k].dataset.today='1'; }

  // recherche du menu déroulant des mentions légales : fermeture native, rien à faire.
  window.__ok=true;
})();
