(function(){var D=Demo,$=D.$,r=$("#rg"),h=$("#h");
if(r){var P=D.$$(".pa");function maj(){var v=+r.value,H=11+Math.floor(v/12),m=v%12*5,mm=(m<10?"0":"")+m,t=H+"\u00a0h\u00a0"+mm;$("#hh").textContent=H;$("#mm").textContent=mm;$("#gh").textContent=t;r.setAttribute("aria-valuetext",t);$("#go").href="commande.html?h="+H+":"+mm;P.forEach(function(p,i){p.classList.toggle("on",i===v%12)})}
P.forEach(function(p,i){p.addEventListener("click",function(){r.value=Math.floor(+r.value/12)*12+i;maj()})});r.addEventListener("input",maj);maj()}
if(h){var q=new URLSearchParams(location.search).get("h");if(/^1[1-3]:[0-5]\d$/.test(q||""))h.value=q}
})();