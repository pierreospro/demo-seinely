// Les Copines -c : démonstration locale. Aucun envoi réseau, tout reste dans ce navigateur.
(function(){
var K='seinely-les-copines-c',$=function(i){return document.getElementById(i)},mem={};
document.documentElement.classList.add('js');
function lire(){try{mem=JSON.parse(localStorage.getItem(K))||mem}catch(e){}mem.d=mem.d||[];mem.a=mem.a||[];mem.w=mem.w==null?3:mem.w;return mem}
function ecrire(s){mem=s;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}tout()}
function el(t,x,c){var e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e}
function bt(t,c,f){var b=el('button',t,'bt '+c);b.type='button';b.onclick=f;return b}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function jour(s){return new Date(s+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function demain(){var t=new Date();t.setDate(t.getDate()+1);return iso(t)}
var m=document.querySelector('.menu');
m.onclick=function(){m.setAttribute('aria-expanded',$('nav').classList.toggle('ouvert'))};

// Étagère de l'accueil : un objet, son étiquette.
var bs=document.querySelectorAll('#etagere button');
bs.forEach(function(b){b.onclick=function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('etiq').textContent='';$('etiq').append(el('b',b.dataset.t),document.createTextNode(b.dataset.x))}});

// Idées cadeaux
var ch=document.querySelectorAll('.choix button');
ch.forEach(function(b){b.onclick=function(){var n=0;ch.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
document.querySelectorAll('.idee').forEach(function(i){var v=b.dataset.p==='tous'||i.dataset.p.split(' ').indexOf(b.dataset.p)>-1;i.hidden=!v;if(v)n++});$('nb').textContent=n+(n>1?' idées':' idée')}});
document.querySelectorAll('.demander').forEach(function(b){b.onclick=function(){$('objet').value=b.dataset.o;$('prenom').focus();$('demande').scrollIntoView({block:'start'})}});

function envoi(f,fab){if(!f)return;f.onsubmit=function(e){e.preventDefault();var x=fab(f),er=$('err');er.textContent=typeof x==='string'?x:'';er.hidden=typeof x!=='string';if(typeof x==='string')return;
x.id=Date.now();x.e='attente';var s=lire();s.d.unshift(x);ecrire(s);f.reset();$('suivi').scrollIntoView({block:'nearest'})}}
envoi($('fcadeau'),function(f){var p=f.prenom.value.trim(),o=f.objet.value.trim();return !p?'Indiquez votre prénom.':!o?'Dites ce que vous cherchez.':{t:'piece',p:p,o:o}});
envoi($('fatelier'),function(f){var p=f.prenom.value.trim(),a=lire().a.filter(function(y){return 'a'+y.id===f.sujet.value})[0],q=f.precision.value.trim();
return !p?'Indiquez votre prénom.':(f.sujet.value==='autre'&&!q)?'Précisez votre idée d’atelier.':{t:'atelier',p:p,o:a?a.t+', '+jour(a.d)+' à '+a.h:f.sujet.value==='autre'?q:'Personnaliser un bijou',q:f.sujet.value==='autre'?'':q,n:f.nombre.value}});

var ET={piece:{attente:'En attente de réponse de la boutique',oui:'Mise de côté en boutique',non:'Pas disponible en ce moment'},atelier:{attente:'En attente de réponse de la boutique',oui:'Inscription confirmée par la boutique',non:'Pas possible cette fois'}};
function dem(x,patron){var b=el('div','','dem');b.append(el('h3',x.p+(x.n?', '+x.n+(x.n==='1'?' place':' places'):'')),el('p',(x.t==='piece'?'Pièce : ':'Atelier : ')+x.o));if(x.q)b.append(el('p','« '+x.q+' »'));b.append(el('p',ET[x.t][x.e],'et'));
if(patron&&x.e==='attente'){var r=el('div','','bts'),maj=function(e){return function(){var s=lire();s.d.forEach(function(y){if(y.id===x.id)y.e=e});ecrire(s)}};r.append(bt(x.t==='piece'?'Mettre de côté':'Confirmer','',maj('oui')),bt('Répondre non','v',maj('non')));b.append(r)}return b}

var fp=$('fpub');
if(fp){fp.date.min=demain();fp.onsubmit=function(e){e.preventDefault();var t=fp.titre.value.trim(),er=!t?'Donnez un titre à l’atelier.':(!fp.date.value||fp.date.value<demain())?'Choisissez une date à partir de demain.':!fp.heure.value?'Indiquez l’heure.':'';
$('perr').textContent=er;$('perr').hidden=!er;$('pok').textContent='';if(er)return;var s=lire();s.a.push({id:Date.now(),t:t,d:fp.date.value,h:fp.heure.value.replace(':',' h '),n:fp.places.value});s.a.sort(function(a,b){return a.d<b.d?-1:1});ecrire(s);fp.reset();$('pok').textContent='L’atelier est affiché sur la page Ateliers.'}}

if($('passage'))$('passage').onclick=function(){var s=lire();s.w=s.w>=10?0:s.w+1;ecrire(s)};
if($('raz'))$('raz').onclick=function(){mem={};try{localStorage.removeItem(K)}catch(e){}if(fp){fp.reset();$('pok').textContent=''}tout()};

function tout(){var s=lire();
[['suivi',false],['demandes',true]].forEach(function(p){var q=$(p[0]);if(!q)return;var l=p[1]?s.d:s.d.filter(function(x){return x.t===q.dataset.t});q.textContent='';if(!l.length)q.append(el('p',p[1]?'Aucune demande pour l’instant. Envoyez-en une depuis Cadeaux ou Ateliers, elle arrivera ici.':'Votre demande d’essai s’affichera ici, avec la réponse de la boutique.'));l.forEach(function(x){q.append(dem(x,p[1]))})});
var ag=$('agenda');if(ag){ag.textContent='';$('agenda-vide').hidden=!!s.a.length;s.a.forEach(function(x){var b=el('div','','dem');b.append(el('h3',x.t),el('p',jour(x.d)+' à '+x.h+', '+x.n+(x.n==='1'?' place':' places')));if(ag.dataset.patron)b.append(bt('Retirer','v',function(){var q=lire();q.a=q.a.filter(function(y){return y.id!==x.id});ecrire(q)}));ag.append(b)});if(s.a.length)ag.append(el('p','Atelier d’essai, visible dans ce navigateur seulement.','source'));
var su=$('sujet');if(su){var v=su.value;su.querySelectorAll('.pub').forEach(function(o){o.remove()});s.a.slice().reverse().forEach(function(x){var o=el('option',x.t+', '+jour(x.d),'pub');o.value='a'+x.id;su.prepend(o)});su.value=v;if(!su.value)su.selectedIndex=0}}
if($('tampons')){[].forEach.call($('tampons').children,function(g,i){g.className=i<s.w?'on':''});$('wn').textContent=s.w+' sur 10';$('wm').textContent=s.w>=10?'L’étagère est pleine. La récompense reste à choisir avec la boutique.':'Un passage, un objet sur l’étagère.';$('passage').textContent=s.w>=10?'Vider l’étagère':'Ajouter un passage'}}
window.addEventListener('storage',function(e){if(e.key===K||e.key===null){mem={};tout()}});
tout()})();
