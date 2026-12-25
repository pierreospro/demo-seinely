// Le Clipper -c : démonstration locale. Aucun envoi réseau, tout reste dans ce navigateur.
(function(){
var K='seinely-le-clipper-c',$=function(i){return document.getElementById(i)},mem={};
function lire(){try{mem=JSON.parse(localStorage.getItem(K))||mem}catch(e){}mem.d=mem.d||[];mem.off=mem.off||{};mem.w=mem.w||0;mem.ck=mem.ck||'';return mem}
function ecrire(s){mem=s;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}tout()}
function el(t,x,c){var e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e}
function bt(t,c,f){var b=el('button',t,'bt '+c);b.type='button';b.onclick=f;return b}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function date(s){return new Date(s+'T12:00')}
function jour(s){return date(s).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
var ET={attente:'En attente de l’équipage',oui:'Confirmée par l’équipage',non:'Refusée par l’équipage'};
function etat(x){return x.e==='autre'?'L’équipage propose '+x.h2:ET[x.e]}
var m=document.querySelector('.menu'),nav=$('nav');
m.onclick=function(){m.setAttribute('aria-expanded',nav.classList.toggle('ouvert'))};
var a=document.querySelector('.journal.sem [data-j="'+new Date().getDay()+'"]');if(a){a.classList.add('auj');a.setAttribute('aria-current','date')}
var f=$('resa');
if(f){var t=new Date();t.setDate(t.getDate()+1);f.d.min=iso(t);while([1,2].indexOf(t.getDay())>=0)t.setDate(t.getDate()+1);f.d.value=iso(t);
f.onsubmit=function(e){e.preventDefault();var er='',n=+f.n.value,j=f.d.value?date(f.d.value).getDay():-1;
if(!f.nom.value.trim())er='Indiquez un prénom ou un nom.';
else if(!f.d.value||f.d.value<f.d.min)er='Choisissez une date à partir de demain.';
else if(j===1||j===2)er='Le bar n’est pas annoncé ouvert le lundi ni le mardi. Choisissez du mercredi au dimanche.';
else if(!(n>=1&&n%1===0))er='Indiquez un nombre de personnes.';
else if(n>50)er='Les groupes sont annoncés jusqu’à 50 personnes. Au-delà, il faut en parler avec l’équipage.';
$('err').textContent=er;$('err').hidden=!er;if(er)return;
var s=lire();s.d.unshift({id:Date.now(),nom:f.nom.value.trim(),d:f.d.value,h:f.h.value,n:n,o:f.o.value,m:f.m.value.trim(),e:'attente'});ecrire(s);f.nom.value='';f.m.value='';$('suivi').scrollIntoView({block:'nearest'})}}
function fiche(x,patron){var b=el('div','','dem');b.append(el('h3',x.nom+', '+x.n+(x.n>1?' personnes':' personne')),el('p',jour(x.d)+' à '+x.h+'. '+x.o+'.'+(x.m?' « '+x.m+' »':'')),el('p',etat(x),'et '+x.e));
if(patron&&x.e==='attente'){var r=el('div','','bts'),s=el('select');s.setAttribute('aria-label','Autre heure pour '+x.nom);['17 h','18 h','19 h','20 h','21 h','22 h'].forEach(function(h){if(h!==x.h)s.append(el('option',h))});
var maj=function(e){return function(){var q=lire();q.d.forEach(function(y){if(y.id===x.id){y.e=e;if(e==='autre')y.h2=s.value}});ecrire(q)}};
r.append(bt('Confirmer','',maj('oui')),bt('Refuser','v',maj('non')),s,bt('Proposer cette heure','v',maj('autre')));b.append(r)}return b}
function tout(){var s=lire();
[['suivi',false],['demandes',true]].forEach(function(p){var z=$(p[0]);if(!z)return;z.textContent='';if(!s.d.length)z.append(el('p',p[1]?'Aucune demande. Envoyez-en une depuis la page Réserver.':'Votre demande d’essai s’affichera ici, avec la réponse de l’équipage.'));s.d.forEach(function(x){z.append(fiche(x,p[1]))})});
document.querySelectorAll('[data-s]').forEach(function(l){var o=!!s.off[l.dataset.s];l.classList.toggle('off',o);var n=l.querySelector('.pause');if(n)n.hidden=!o});
document.querySelectorAll('[data-t]').forEach(function(c){c.checked=!s.off[c.dataset.t]});
var k=$('ck');if(k){k.hidden=!s.ck;k.querySelector('b').textContent=s.ck}
document.querySelectorAll('#rose .br').forEach(function(g){g.classList.toggle('on',+g.dataset.i<s.w)});
if($('wn')){$('wn').textContent=s.w+' / 8';$('wm').textContent=s.w>=8?'Rose complète. La récompense reste à choisir avec l’équipage.':s.w?'Un passage, une branche. Encore '+(8-s.w)+'.':'Un passage au bar allume une branche.';$('tamp').textContent=s.w>=8?'Recommencer':'Simuler un passage'}}
document.querySelectorAll('[data-t]').forEach(function(c){c.onchange=function(){var s=lire();if(c.checked)delete s.off[c.dataset.t];else s.off[c.dataset.t]=1;ecrire(s)}});
if($('tamp'))$('tamp').onclick=function(){var s=lire();s.w=s.w>=8?0:s.w+1;ecrire(s)};
var c=$('fck');if(c){c.ck.value=lire().ck;c.onsubmit=function(e){e.preventDefault();var s=lire();s.ck=c.ck.value.trim();ecrire(s);$('ckok').textContent=s.ck?'Affiché sur la page Carte.':'Retiré de la page Carte.'}}
if($('raz'))$('raz').onclick=function(){mem={};try{localStorage.removeItem(K)}catch(e){}if(c){c.ck.value='';$('ckok').textContent=''}tout()};
window.addEventListener('storage',function(e){if(e.key===K||e.key===null){mem={};tout()}});
tout()})();
