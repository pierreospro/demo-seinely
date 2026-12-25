(function(){
var K='seinely-a-la-beauvoisine-c',$=function(i){return document.getElementById(i)},mem={};
function lire(){try{mem=JSON.parse(localStorage.getItem(K))||mem}catch(e){}mem.d=mem.d||[];mem.ep=mem.ep||{};mem.w=mem.w||0;return mem}
function ecrire(s){mem=s;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}tout()}
function el(t,txt,c){var e=document.createElement(t);if(txt)e.textContent=txt;if(c)e.className=c;return e}
function bouton(t,c,f){var b=el('button',t,c);b.type='button';b.onclick=f;return b}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function jour(s){return new Date(s+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
function prochain(n){var d=new Date();d.setDate(d.getDate()+n);if(d.getDay()===0)d.setDate(d.getDate()+1);return iso(d)}
var ET={attente:'En attente de la boutique',oui:'Confirmée par la boutique',non:'Refusée par la boutique'};
function etat(x){return x.e==='autre'?'La boutique propose '+x.h2:ET[x.e]}
// menu
var m=document.querySelector('.menu'),nav=$('nav');
m.onclick=function(){var o=nav.classList.toggle('ouvert');m.setAttribute('aria-expanded',o)};
// couteau
var c=$('couteau');
if(c){var coupe=function(){var x=1+c.value/100*618;$('lame').setAttribute('width',x+20);$('fil').setAttribute('d','M'+x+' 22V378')};c.oninput=coupe;coupe()}
// jour courant
var a=document.querySelector('.semaine [data-j="'+new Date().getDay()+'"]');if(a){a.classList.add('auj');a.setAttribute('aria-current','date')}
// commande
var f=$('cmd');
if(f){f.d.min=prochain(1);f.d.value=prochain(3);
f.onsubmit=function(e){e.preventDefault();var er='',p=f.querySelector('[name=p]:checked'),n=+f.n.value;
if(!p)er='Choisissez un produit disponible.';
else if(!(n>=1&&n<=60&&n%1===0))er='Indiquez un nombre entre 1 et 60.';
else if(!f.d.value||f.d.value<f.d.min)er='Choisissez un jour à partir de demain.';
else if(new Date(f.d.value+'T12:00').getDay()===0)er='Aucune ouverture n’est annoncée le dimanche. Choisissez un autre jour.';
else if(!f.nom.value.trim())er='Ajoutez un prénom pour le retrait.';
$('err').textContent=er;$('err').hidden=!er;if(er)return;
var s=lire();s.d.unshift({id:Date.now(),p:p.value,n:n,d:f.d.value,h:f.h.value,nom:f.nom.value.trim(),m:f.m.value.trim(),e:'attente'});ecrire(s);f.nom.value='';f.m.value='';
document.querySelector('.ticket').scrollIntoView({block:'nearest'})}}
function fiche(x){var b=el('div','','carnet');b.append(el('p',x.p+', pour '+x.n),el('p',jour(x.d)+' à '+x.h+', '+x.nom));if(x.m)b.append(el('p','«\u00a0'+x.m+'\u00a0»'));b.append(el('p',etat(x),'etat'));return b}
function maj(id,fn){var s=lire();s.d.forEach(function(x){if(x.id===id)fn(x)});ecrire(s)}
// patron
if($('exemple'))$('exemple').onclick=function(){var s=lire();s.d.unshift({id:Date.now(),p:'Entremets',n:8,d:prochain(3),h:'10\u00a0h\u00a030',nom:'Client d’essai',m:'',e:'attente'});ecrire(s)};
if($('vider'))$('vider').onclick=function(){ecrire({d:[],ep:{},w:0,mot:''})};
document.querySelectorAll('.inters input').forEach(function(i){i.onchange=function(){var s=lire();s.ep[i.dataset.k]=!i.checked;ecrire(s)}});
if($('fmot'))$('fmot').onsubmit=function(e){e.preventDefault();var s=lire();s.mot=$('mot').value.trim();ecrire(s);$('motok').textContent=s.mot?'Affiché en vitrine.':'Mot retiré.'};
// wallet
if($('part')){$('part').onclick=function(){var s=lire();if(s.w<8)s.w++;ecrire(s)};$('razw').onclick=function(){var s=lire();s.w=0;ecrire(s)}}
function tout(){var s=lire();
document.querySelectorAll('[data-mot]').forEach(function(p){p.hidden=!s.mot;p.textContent=s.mot||''});
document.querySelectorAll('[data-p]').forEach(function(x){var k=!!s.ep[x.dataset.p];x.classList.toggle('epuise',k);var q=x.querySelector('.ep');if(q)q.hidden=!k;var r=x.querySelector('input');if(r){r.disabled=k;if(k)r.checked=false}});
document.querySelectorAll('.inters input').forEach(function(i){i.checked=!s.ep[i.dataset.k]});
if($('mot')&&document.activeElement!==$('mot'))$('mot').value=s.mot||'';
if($('suivi')){var v=$('suivi');v.textContent='';if(s.d.length)s.d.forEach(function(x){v.append(fiche(x))});else v.append(el('p','Elle s’affichera ici, avec la réponse de la boutique.'));if(s.d.length){var l=el('a','Répondre côté patron','lien');l.href='patron.html';v.append(l)}}
if($('liste')){var L=$('liste');L.textContent='';if(!s.d.length)L.append(el('p','Aucune demande pour le moment.'));
s.d.forEach(function(x){var b=fiche(x);if(x.e==='attente'){var z=el('div','','act'),se=el('select');se.setAttribute('aria-label','Autre heure');['8\u00a0h','10\u00a0h','12\u00a0h','14\u00a0h','16\u00a0h','18\u00a0h'].forEach(function(h){se.append(el('option',h))});
z.append(bouton('Confirmer','bt',function(){maj(x.id,function(y){y.e='oui'})}),bouton('Refuser','lien',function(){maj(x.id,function(y){y.e='non'})}),se,bouton('Proposer cette heure','lien',function(){var h=se.value;maj(x.id,function(y){y.e='autre';y.h2=h})}));b.append(z)}L.append(b)})}
if($('gateau')){document.querySelectorAll('.part,.fr').forEach(function(x,i){x.classList.toggle('on',i%8<s.w)});$('compte').textContent=s.w===8?'Gâteau complet':s.w+(s.w>1?' parts':' part')+' sur 8'}}
window.addEventListener('storage',tout);tout();
})();
