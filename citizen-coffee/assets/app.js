// Citizen Coffee — démonstration Seinely : interactions locales uniquement, aucune donnée envoyée.
(function(){
  "use strict";
  // Filtres de la carte
  var filters=document.querySelectorAll("[data-filter]");
  if(filters.length){
    filters.forEach(function(btn){
      btn.addEventListener("click",function(){
        filters.forEach(function(b){b.setAttribute("aria-pressed","false")});
        btn.setAttribute("aria-pressed","true");
        var f=btn.getAttribute("data-filter");
        document.querySelectorAll("[data-cat]").forEach(function(card){
          card.style.display=(f==="tout"||card.getAttribute("data-cat")===f)?"":"none";
        });
      });
    });
  }
  // Créneaux (Tablée / précommande)
  document.querySelectorAll(".slots").forEach(function(group){
    group.querySelectorAll("button").forEach(function(btn){
      btn.addEventListener("click",function(){
        group.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed","false")});
        btn.setAttribute("aria-pressed","true");
        var hidden=document.getElementById(group.getAttribute("data-target"));
        if(hidden) hidden.value=btn.textContent.trim();
      });
    });
  });
  // Formulaires de démonstration : résumé local, aucun envoi
  document.querySelectorAll("form[data-demo-form]").forEach(function(form){
    form.addEventListener("submit",function(ev){
      ev.preventDefault();
      var out=document.getElementById(form.getAttribute("data-demo-form"));
      if(!out) return;
      var parts=[];
      new FormData(form).forEach(function(v,k){ if(String(v).trim()) parts.push(k+" : "+v); });
      out.innerHTML="<strong>Maquette — rien n'a été envoyé.</strong><br>"+
        (parts.length?parts.join("<br>"):"Complétez le formulaire pour voir le résumé.")+
        "<br><span>En production, cette demande arriverait dans Côté patron, avec confirmation par l'équipe Citizen.</span>";
      out.classList.add("show");
      out.scrollIntoView({behavior:"smooth",block:"nearest"});
    });
  });
  // Tampons Wallet (maquette)
  var stampBtn=document.getElementById("stamp-add");
  if(stampBtn){
    var stamps=document.querySelectorAll(".stamp"),count=document.getElementById("stamp-count");
    var update=function(){
      var on=document.querySelectorAll(".stamp.on").length;
      if(count) count.textContent=on+" / "+stamps.length+" tampons (maquette)";
    };
    stampBtn.addEventListener("click",function(){
      var next=document.querySelector(".stamp:not(.on)");
      if(next){next.classList.add("on");next.textContent="☕";}
      update();
    });
    var reset=document.getElementById("stamp-reset");
    if(reset) reset.addEventListener("click",function(){
      stamps.forEach(function(s,i){s.classList.toggle("on",i<3);s.textContent=i<3?"☕":"·";});
      update();
    });
    update();
  }
  // Interrupteurs Côté patron (état local de maquette)
  document.querySelectorAll(".switch button").forEach(function(btn){
    btn.addEventListener("click",function(){
      var on=btn.getAttribute("aria-pressed")==="true";
      btn.setAttribute("aria-pressed",String(!on));
      btn.textContent=!on?"Activé":"En pause";
    });
  });
  // Calculateur offre : total année 1
  var planSel=document.getElementById("plan-select");
  if(planSel){
    var out=document.getElementById("plan-total");
    var render=function(){
      var o=planSel.options[planSel.selectedIndex];
      var setup=+o.getAttribute("data-setup"),month=+o.getAttribute("data-month");
      out.innerHTML="<strong>"+o.text+"</strong><br>Frais d'installation fondateur : "+setup+" € + "+month+" €/mois."+
        "<br>Total première année : <strong>"+(setup+month*12)+" €</strong> (hors options). Acompte 50 % à la commande : "+(setup/2)+" €.";
    };
    planSel.addEventListener("change",render);render();
  }
})();
