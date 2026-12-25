// La Tasse Ronron -c2 : exemple fictif, démonstration locale. Aucun envoi réseau, tout reste dans ce navigateur.
(function(){
var K='seinely-tasse-ronron-c2',$=function(i){return document.getElementById(i)},mem={};
var SALLE={calme:['Salle calme','C’est le bon moment pour venir.'],sieste:['Grande sieste','Entrez doucement, on dort sur les étagères.'],pleine:['Salle pleine','Mieux vaut passer un peu plus tard.']};
var ET={attente:'En attente de réponse',oui:'Confirmée par le café',non:'Refusée par le café'};
function lire(){try{mem=JSON.parse(localStorage.getItem(K))||mem}catch(e){}mem.d=mem.d||[];mem.c=mem.c||[];mem.s=mem.s||'';mem.w=mem.w==null?3:mem.w;return mem}
function ecrire(s){mem=s;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}tout()}
function el(t,x,c){var e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e}
function bt(t,c,f){var b=el('button',t,'bt '+c);b.type='button';b.onclick=f;return b}
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function date(s){return new Date(s+'T12:00')}
function ferme(d){return d.getDay()<2}
function jour(s){return date(s).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
function chat(robe){var NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg'),u=document.createElementNS(NS,'use');s.setAttribute('viewBox','-90 -112 180 112');s.setAttribute('width','170');s.setAttribute('aria-hidden','true');s.setAttribute('class','cat eveil '+robe);u.setAttribute('href','#k-pain');s.append(u);return s}
var m=document.querySelector('.menu'),nav=$('nav');
m.onclick=function(){m.setAttribute('aria-expanded',nav.classList.toggle('ouvert'))};

// L'approche : le chat vient seulement si on ne bouge plus
var z=$('piece');
if(z){var go=$('go'),mot=$('mot'),en=document.documentElement.lang==='en',T=en?['Coming over. Stay still.','Too fast. He left again.','He came by himself. That is the whole idea.','I will stay still','Try again']:['Il s’approche. Ne bougez plus.','Trop vite. Il est reparti.','Il est venu tout seul. C’est tout le principe.','Je ne bouge plus','Recommencer'],timer,t0,p0,evs=['pointermove','pointerdown','wheel','touchmove','keydown'];
var fin=function(cls,i){clearTimeout(timer);evs.forEach(function(e){window.removeEventListener(e,bouge)});z.className='piece'+cls;mot.textContent=T[i];go.textContent=T[4];go.disabled=false};
var bouge=function(e){if(Date.now()-t0<700){p0=null;return}if(e.type==='pointermove'){if(!p0){p0=[e.clientX,e.clientY];return}if(Math.abs(e.clientX-p0[0])+Math.abs(e.clientY-p0[1])<14)return}fin('',1)};
go.onclick=function(){t0=Date.now();p0=null;z.className='piece attend';mot.textContent=T[0];go.disabled=true;evs.forEach(function(e){window.addEventListener(e,bouge,{passive:true})});timer=setTimeout(function(){fin(' venu',2)},6000)}}

var f=$('visite');
if(f){var t=new Date();t.setDate(t.getDate()+1);f.d.min=iso(t);while(ferme(t))t.setDate(t.getDate()+1);f.d.value=iso(t);
f.onsubmit=function(e){e.preventDefault();var er='';
if(!f.d.value||f.d.value<f.d.min)er='Choisissez un jour à partir de demain.';
else if(ferme(date(f.d.value)))er='Les sources se contredisent sur le dimanche et le lundi. Choisissez du mardi au samedi.';
else if(!f.nom.value.trim())er='Indiquez un prénom.';
else if(!f.ok.checked)er='Les trois règles protègent les chats : cochez la case pour continuer.';
$('err').textContent=er;$('err').hidden=!er;if(er)return;
var s=lire();s.d.unshift({id:Date.now(),nom:f.nom.value.trim(),n:f.n.value,d:f.d.value,h:f.h.value,o:f.o.value,e:'attente'});ecrire(s);f.nom.value='';f.ok.checked=false;$('suivi').scrollIntoView({block:'nearest'})}}
function demande(x,patron){var b=el('div','','dem '+x.e);
b.append(el('h3',x.nom+', '+x.n+(x.n==='1'?' personne':' personnes')),el('p',jour(x.d)+' à '+x.h),el('p',x.o),el('p',x.e==='autre'?'Le café propose '+x.h2:ET[x.e],'et'));
if(patron&&x.e==='attente'){var r=el('div','','bts'),s=el('select');s.setAttribute('aria-label','Autre heure pour '+x.nom);for(var h=10;h<18;h++)if(h+' h'!==x.h)s.append(el('option',h+' h'));
var maj=function(e){return function(){var q=lire();q.d.forEach(function(y){if(y.id===x.id){y.e=e;if(e==='autre')y.h2=s.value}});ecrire(q)}};
r.append(bt('Confirmer','',maj('oui')),bt('Refuser','v',maj('non')),s,bt('Proposer cette heure','v',maj('autre')));b.append(r)}return b}

var fc=$('fchat');
if(fc)fc.onsubmit=function(e){e.preventDefault();var n=fc.nom.value.trim();$('cerr').hidden=!!n;if(!n)return;var s=lire();s.c.push({id:Date.now(),n:n,r:fc.r.value,t:fc.t.value.trim(),s:fc.s.value});ecrire(s);fc.nom.value='';fc.t.value=''};
function fiche(x,patron){var l=el('li'),p=el('div','','pose');p.append(chat(x.r));l.append(p,el('h3',x.n),el('p',x.s,'st'));if(x.t)l.append(el('p',x.t));l.append(el('p','Fiche d’essai'));
if(patron){var r=el('div','','bts');r.append(bt('Retirer','v',function(){var s=lire();s.c=s.c.filter(function(y){return y.id!==x.id});ecrire(s)}));l.append(r)}return l}

document.querySelectorAll('[name=salle]').forEach(function(r){r.onchange=function(){var s=lire();s.s=r.value;ecrire(s)}});
if($('tamp'))$('tamp').onclick=function(){var s=lire();s.w=s.w>=8?0:s.w+1;ecrire(s)};
if($('raz'))$('raz').onclick=function(){mem={};try{localStorage.removeItem(K)}catch(e){}tout()};

function tout(){var s=lire();
[['suivi',false],['demandes',true]].forEach(function(p){var q=$(p[0]);if(!q)return;q.textContent='';if(!s.d.length)q.append(el('p',p[1]?'Aucune demande. Envoyez-en une depuis la page Visite.':'Votre demande d’essai s’affichera ici, avec la réponse du café.'));s.d.forEach(function(x){q.append(demande(x,p[1]))})});
[['murchats',false],['mesfiches',true]].forEach(function(p){var q=$(p[0]);if(!q)return;q.textContent='';s.c.forEach(function(x){q.append(fiche(x,p[1]))});var v=$(p[0]+'-vide');v.hidden=!!s.c.length});
if($('salle')){$('salle').hidden=!SALLE[s.s];if(SALLE[s.s]){$('salle-t').textContent=SALLE[s.s][0];$('salle-p').textContent=SALLE[s.s][1]}}
document.querySelectorAll('[name=salle]').forEach(function(r){r.checked=r.value===s.s});
if($('wn')){var x=s.w%2?232:88,y=404-s.w*44;$('grimpe').style.transform='translate('+(s.w?x:160)+'px,'+y+'px)';$('wn').textContent=s.w+' / 8';$('wm').textContent=s.w>=8?'Tout en haut. La récompense reste à choisir avec le café.':s.w?'Une visite, une étagère. Encore '+(8-s.w)+'.':'La première visite le fait grimper.';$('tamp').textContent=s.w>=8?'Redescendre':'Simuler une visite'}}
window.addEventListener('storage',function(e){if(e.key===K||e.key===null){mem={};tout()}});
tout()})();
