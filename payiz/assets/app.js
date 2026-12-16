
(function(){
  // Onglets de la carte — un seul panneau visible, ARIA tenue à jour.
  var tabs=[].slice.call(document.querySelectorAll('[role="tab"]'));
  function select(id){
    tabs.forEach(function(t){
      var on=t.getAttribute('id')===id;
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
      var p=document.getElementById(t.getAttribute('aria-controls'));
      if(p){p.hidden=!on;}
    });
  }
  tabs.forEach(function(t){
    t.addEventListener('click',function(){select(t.id);});
    t.addEventListener('keydown',function(e){
      if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
      var i=tabs.indexOf(t),n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];
      n.focus();select(n.id);
    });
  });
  if(tabs.length&&!document.querySelector('[aria-selected="true"]'))select(tabs[0].id);

  // Ligne « aujourd’hui » calculée en Europe/Paris, une seule ligne marquée.
  try{
    var now=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}));
    var idx=(now.getDay()+6)%7;             // 0 = lundi
    var rows=document.querySelectorAll('[data-day]');
    rows.forEach(function(r){ if(Number(r.dataset.day)===idx) r.classList.add('is-today'); });
  }catch(e){}
})();
