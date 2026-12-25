(function(){"use strict";
var d=document,r=d.documentElement,S=d.body.dataset.slug;r.classList.add("js");
function $(q,c){return (c||d).querySelector(q)}function $$(q,c){return [].slice.call((c||d).querySelectorAll(q))}
function lire(k,f){try{var v=localStorage.getItem(S+"-"+k);return v?JSON.parse(v):f}catch(e){return f}}
function ecrire(k,v){try{localStorage.setItem(S+"-"+k,JSON.stringify(v));return true}catch(e){return false}}
function el(t,x,c){var e=d.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
window.Demo={$:$,$$:$$,lire:lire,ecrire:ecrire,el:el};
var mb=$(".mb"),nav=$("#nav");if(mb)mb.addEventListener("click",function(){var o=nav.classList.toggle("ouvert");mb.setAttribute("aria-expanded",o)});
d.addEventListener("keydown",function(e){if(e.key==="Escape"&&nav&&nav.classList.contains("ouvert")){nav.classList.remove("ouvert");mb.setAttribute("aria-expanded",false);mb.focus()}});
$$("input[type=date]").forEach(function(i){var n=new Date();i.min=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10)});
$$("form[data-demande]").forEach(function(f){f.addEventListener("submit",function(e){e.preventDefault();var o=$("[role=status]",f),l=[],bad=null;
 $$("input,select,textarea",f).forEach(function(i){if(i.type==="date"&&i.value&&f.dataset.ferme){var j=new Date(i.value+"T12:00").getDay();i.setCustomValidity(f.dataset.ferme.split(",").indexOf(String(j))>-1?f.dataset.fermemsg:"")}
  if(!bad&&!i.checkValidity())bad=i});
 if(!bad&&f.dataset.creneaux){var C=JSON.parse(f.dataset.creneaux),di=$("input[type=date]",f),hi=$("input[type=time]",f);if(di&&hi){var c=C[new Date(di.value+"T12:00").getDay()]||[];if(!c.some(function(x){return hi.value>=x[0]&&hi.value<=x[1]})){o.textContent=c.length?"Ce jour-l\u00e0, c\u2019est ouvert "+c.map(function(x){return "de "+x[0].replace(/^0/,"").replace(":","\u00a0h\u00a0").replace(/\u00a000$/,"")+" \u00e0 "+(x[2]||x[1].replace(":","\u00a0h\u00a0").replace(/\u00a000$/,""))}).join(" et ")+".":f.dataset.fermemsg;hi.focus();return}}}
 if(bad){o.textContent=bad.validationMessage||"Il manque une information.";bad.focus();return}
 $$("input,select,textarea",f).forEach(function(i){if((i.type==="radio"||i.type==="checkbox")&&!i.checked)return;if(i.value)l.push([i.dataset.nom||i.name,i.type==="date"?i.value.split("-").reverse().join("/"):i.value])});
 var a=lire("demandes",[]);a.unshift({id:Date.now(),titre:f.dataset.demande,lignes:l,etat:""});
 o.textContent=ecrire("demandes",a.slice(0,12))?f.dataset.ok:"Ce navigateur bloque l\u2019enregistrement : l\u2019essai ne peut pas continuer.";f.reset();f.dispatchEvent(new Event("demo:envoi"))})});
function liste(){var z=$("#demandes");if(!z)return;z.textContent="";var a=lire("demandes",[]);
 if(!a.length){z.appendChild(el("p",z.dataset.vide));return}
 a.forEach(function(x){var b=el("article",null,"demande");b.appendChild(el("h3",x.titre));x.lignes.forEach(function(l){var p=el("p");p.appendChild(el("b",l[0]+" : "));p.appendChild(d.createTextNode(l[1]));b.appendChild(p)});
  if(x.etat)b.appendChild(el("p",x.etat,"etat"));else (z.dataset.actions||"Confirmer|Refuser").split("|").forEach(function(t){var k=el("button",t);k.type="button";k.addEventListener("click",function(){var c=lire("demandes",[]);c.forEach(function(y){if(y.id===x.id)y.etat="R\u00e9ponse de l\u2019essai : "+t.toLowerCase()});ecrire("demandes",c);liste()});b.appendChild(k)});
  z.appendChild(b)})}
function notes(){$$("[data-note]").forEach(function(e){var v=lire("note-"+e.dataset.note,"");if(!e.dataset.def)e.dataset.def=e.textContent;e.textContent=v||e.dataset.def;e.classList.toggle("ecrit",!!v)})}
$$("form[data-ecrire]").forEach(function(f){$$("input,textarea",f).forEach(function(i){i.value=lire("note-"+i.name,"")});f.addEventListener("submit",function(e){e.preventDefault();$$("input,textarea",f).forEach(function(i){ecrire("note-"+i.name,i.value.trim())});$("[role=status]",f).textContent=f.dataset.ok;notes()})});
var tb=$("[data-tampon]");if(tb){var n=+tb.dataset.depart||0,cs=$$(".tp"),m=$("#tn");function t(){cs.forEach(function(c,i){c.classList.toggle("on",i<n)});m.textContent=n+" sur "+cs.length+(n===cs.length?" : "+tb.dataset.plein:"")}t();tb.addEventListener("click",function(){n=n>=cs.length?0:n+1;t()})}
var z=$("#raz");if(z)z.addEventListener("click",function(){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf(S+"-")===0)localStorage.removeItem(k)})}catch(e){}liste();notes();$$("form[data-ecrire]").forEach(function(f){f.reset()});$("#razok").textContent="Tout est effac\u00e9."});
addEventListener("storage",function(){liste();notes()});liste();notes();
})();
