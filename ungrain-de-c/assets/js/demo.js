// Un Grain de… -c : démonstration locale. Aucun envoi réseau, tout reste dans ce navigateur.
(function(){
var K='seinely-ungrain-de-c',$=function(i){return document.getElementById(i)},mem={},en=document.documentElement.lang==='en';
document.documentElement.classList.add('js');
function lire(){try{mem=JSON.parse(localStorage.getItem(K))||mem}catch(e){}mem.d=mem.d||[];mem.a=mem.a||null;mem.w=mem.w==null?3:mem.w;return mem}
function ecrire(s){mem=s;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}tout()}
function el(t,x,c){var e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e}
function bt(t,c,f){var b=el('button',t,'bt '+c);b.type='button';b.onclick=f;return b}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function date(s){return new Date(s+'T12:00')}
function repos(d){return d.getDay()<2}
var FERIES=['01-01','05-01','05-08','07-14','08-15','11-01','11-11','12-25'];
function ferie(d){return FERIES.indexOf(iso(d).slice(5))>-1}
function jour(s){return date(s).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
var m=document.querySelector('.menu');
m.onclick=function(){m.setAttribute('aria-expanded',$('nav').classList.toggle('ouvert'))};

// Le nom est une phrase inachevée : l'ardoise la termine.
var MOTS=en?[['ginger','in the prawn crème brûlée','€6.50'],['basil','in the panna cotta with avocado and smoked salmon','€7'],['thyme','in the sorbet served with breaded camembert','€5.50'],['vanilla','in one of the sauces for the fish of the day','€14.50'],['mint','in the ice cream on the strawberry pavlova','€6.50'],['pistachio','in the raspberry crème brûlée','€7']]
:[['gingembre','dans la crème brûlée aux crevettes','6,50 €'],['basilic','dans la panna cotta au tartare d’avocat et saumon fumé','7 €'],['thym','dans le sorbet du camembert pané','5,50 €'],['vanille','dans une des sauces du poisson','14,50 €'],['menthe','dans la glace de la pavlova aux fraises','6,50 €'],['pistache','dans la crème brûlée aux framboises','7 €']];
if($('grain')){var n=0;$('grain').onclick=function(){n=(n+1)%MOTS.length;$('mot').textContent=MOTS[n][0];$('plat').textContent=MOTS[n][1]+', ';$('pp').textContent=MOTS[n][2];var p=$('phrase');p.classList.add('saute');setTimeout(function(){p.classList.remove('saute')},260)}}

var f=$('resa');
if(f){var t=new Date();t.setDate(t.getDate()+1);f.d.min=iso(t);while(repos(t)||ferie(t))t.setDate(t.getDate()+1);f.d.value=iso(t);
f.onsubmit=function(e){e.preventDefault();var er='';
if(!f.d.value||f.d.value<f.d.min)er='Choisissez un jour à partir de demain.';
else if(repos(date(f.d.value)))er='Le restaurant est fermé le dimanche et le lundi. Choisissez du mardi au samedi.';
else if(ferie(date(f.d.value)))er='Les horaires des jours fériés ne sont pas publiés. Pour cette date, il faudrait appeler le restaurant.';
else if(!f.nom.value.trim())er='Indiquez un nom pour la table.';
$('err').textContent=er;$('err').hidden=!er;if(er)return;
var s=lire();s.d.unshift({id:Date.now(),nom:f.nom.value.trim(),n:f.n.value,d:f.d.value,h:f.h.value,o:f.o.value.trim(),e:'attente'});ecrire(s);f.nom.value='';f.o.value='';$('suivi').scrollIntoView({block:'nearest'})}}
var MIDI=['12 h','12 h 30','13 h','13 h 30'],SOIR=['19 h','19 h 30','20 h','20 h 30','21 h'],ET={attente:'En attente de réponse',oui:'Confirmée par le restaurant',non:'Refusée par le restaurant'};
function demande(x,patron){var b=el('div','','dem '+x.e);
b.append(el('h3',x.nom+', '+x.n+(x.n==='1'?' personne':' personnes')),el('p',jour(x.d)+' à '+x.h));if(x.o)b.append(el('p','« '+x.o+' »'));
b.append(el('p',x.e==='autre'?'Le restaurant propose '+x.h2:ET[x.e],'et'));
if(patron&&x.e==='attente'){var r=el('div','','bts'),s=el('select');s.setAttribute('aria-label','Autre heure pour '+x.nom);
(MIDI.indexOf(x.h)>-1?MIDI:SOIR).forEach(function(h){if(h!==x.h)s.append(el('option',h))});
var maj=function(e){return function(){var q=lire();q.d.forEach(function(y){if(y.id===x.id){y.e=e;if(e==='autre')y.h2=s.value}});ecrire(q)}};
r.append(bt('Confirmer','',maj('oui')),bt('Refuser','v',maj('non')),s,bt('Proposer cette heure','v',maj('autre')));b.append(r)}return b}

var a=$('fardoise');
if(a){var s0=lire().a||{};['e','p','de'].forEach(function(k){a[k].value=s0[k]||''});
a.onsubmit=function(e){e.preventDefault();var v={e:a.e.value.trim(),p:a.p.value.trim(),de:a.de.value.trim()},vide=!v.e&&!v.p&&!v.de;$('aok').textContent=vide?'Écrivez au moins un plat.':'C’est à l’ardoise de l’accueil et de la carte.';if(vide)return;var s=lire();s.a=v;ecrire(s)}}

if($('repas'))$('repas').onclick=function(){var s=lire();s.w=s.w>=10?0:s.w+1;ecrire(s)};
if($('raz'))$('raz').onclick=function(){mem={};try{localStorage.removeItem(K)}catch(e){}if(a){a.reset();['e','p','de'].forEach(function(k){a[k].value=''});$('aok').textContent=''}tout()};

function tout(){var s=lire();
[['suivi',false],['demandes',true]].forEach(function(p){var q=$(p[0]);if(!q)return;q.textContent='';if(!s.d.length)q.append(el('p',p[1]?'Aucune demande. Envoyez-en une depuis la page Réserver, elle arrivera ici.':'Votre demande d’essai s’affichera ici, avec la réponse du restaurant.'));s.d.forEach(function(x){q.append(demande(x,p[1]))})});
var j=$('jour');if(j){j.textContent='';$('jour-vide').hidden=!!s.a;$('jour-ok').hidden=!s.a;if(s.a)[['e','Entrée'],['p','Plat'],['de','Dessert']].forEach(function(k){if(s.a[k[0]]){var l=el('li');l.append(el('strong',k[1]+' : '),document.createTextNode(s.a[k[0]]));j.append(l)}})}
if($('grains')){[].forEach.call($('grains').children,function(g,i){g.setAttribute('class',i<s.w?'on':'')});$('wn').textContent=s.w+' sur 10';$('wm').textContent=s.w>=10?'Carte pleine. La récompense reste à choisir avec le restaurant.':'Un repas, un grain.';$('repas').textContent=s.w>=10?'Recommencer la carte':'Ajouter un repas'}}
window.addEventListener('storage',function(e){if(e.key===K||e.key===null){mem={};tout()}});
tout()})();
