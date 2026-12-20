
(function(){
  'use strict';
  var HOURS = window.__HOURS__;
  function paris(){var d=new Date();
    var p=new Date(d.toLocaleString('en-US',{timeZone:'Europe/Paris'}));
    return {day:p.getDay(),min:p.getHours()*60+p.getMinutes()};}
  function fmt(m){ if(m===1440) return 'minuit';
    if(m>1440) return Math.floor((m-1440)/60)+' h'+String(m%60).padStart(2,'0');
    return Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''); }
  var n=paris(),today=HOURS[n.day],prev=HOURS[(n.day+6)%7],open=false,i;
  for(i=0;i<today.length;i++){ if(n.min>=today[i][0]&&n.min<today[i][1]) open=true; }
  for(i=0;i<prev.length;i++){ if(n.min+1440>=prev[i][0]&&n.min+1440<prev[i][1]) open=true; }
  var chip=document.getElementById('status');
  if(chip){
    chip.dataset.open=open?'1':'0';
    var txt='Ouvert maintenant';
    if(!open){
      var next=null;
      for(i=0;i<today.length;i++){ if(today[i][0]>n.min){next=today[i][0];break;} }
      if(next===null&&today.length) next=today[0][0];
      txt=next===null?'Fermé':'Fermé · ouverture à '+fmt(next);
    }
    document.getElementById('status-txt').textContent=txt;
  }
  var days=document.querySelectorAll('.day');
  for(var k=0;k<days.length;k++){ if(Number(days[k].dataset.day)===n.day) days[k].dataset.today='1'; }
  var top=document.querySelector('.top');
  function onScroll(){ if(!top) return;
    top.classList.toggle('is-stuck', window.scrollY>18); }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
})();
