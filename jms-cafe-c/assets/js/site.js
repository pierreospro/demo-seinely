(function(){var D=Demo,$=D.$,J=D.$$(".jo");
function maj(){var n=J.filter(function(b){return b.getAttribute("aria-pressed")==="true"}).length;$("#eq").innerHTML="<b>"+n+"</b> \u00e0 table";var g=$("#go");g.href="reserver.html"+(n?"?n="+n:"");g.textContent=n?"Demander une table pour "+n:"Demander une table"}
J.forEach(function(b){b.addEventListener("click",function(){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true");maj()})});
var c=$("#c");if(c){var n=+new URLSearchParams(location.search).get("n"),o=function(){$("#nb").textContent=c.value||"?"};if(n>0&&n<61)c.value=n;o();c.addEventListener("input",o);c.form.addEventListener("demo:envoi",function(){setTimeout(o)})}
var nd=$("#nd");if(nd){var u=function(){nd.textContent=D.lire("demandes",[]).filter(function(x){return !x.etat}).length;$("#nm").textContent=D.lire("note-match","")?1:0};u();document.addEventListener("click",function(){setTimeout(u)});document.addEventListener("submit",function(){setTimeout(u)})}
})();